# Builds the state guide pages from tools/states-data.json (researched December 2026, every fact sourced).
# The 10 hand-written state pages (Florida, Texas, ...) are left alone.
# Run: python3 tools/gen_states.py
import html, json, os, re

HERE = os.path.dirname(__file__)
ROOT = os.path.join(HERE, '..', 'public')
SITE = 'https://dv-copilot.vercel.app'
DATA = json.load(open(os.path.join(HERE, 'states-data.json')))
HAND = ['florida', 'texas', 'california', 'new-york', 'georgia', 'north-carolina', 'washington', 'pennsylvania', 'illinois', 'arizona']
e = lambda s: html.escape(str(s), quote=True)


def sup(src):
    return '<sup>' + ', '.join(f'<a href="#s{i}">{i}</a>' for i in src) + '</sup>' if src else ''


def chip(x):
    v, a = x['verdict'], x['third_party']['answer'].lower()
    if v == 'yes': return 'yes', 'Claims allowed'
    if v == 'capped': return 'hard', 'Capped at $3,000'
    if v == 'no': return 'hard', 'Generally not allowed'
    return 'hard', 'Unsettled' if a.startswith('unsettled') else 'Hard to win'


def bottom(x):
    v, label = x['verdict'], chip(x)[1]
    if v == 'yes': return 'You can claim from the at-fault driver’s insurer'
    if v == 'capped': return 'Up to $3,000, from the at-fault driver'
    if v == 'no': return 'Generally not on top of repair costs'
    return 'Allowed in principle, untested in court' if label == 'Unsettled' else 'Possible, but hard to win'


def short_limit(sc):
    if 'no limit' in sc['limit'].lower(): return 'No cap for car damage'
    m = re.search(r'\$[\d,]+', sc['limit'])
    return m.group(0) if m else sc['limit']


def short_fault(f):
    if f['type'].startswith('contributory'): return 'Any fault = nothing'
    p = f['plain'].split(';')[0].strip()
    return p if len(p) <= 34 else {'other': 'Only if your fault was slight'}.get(f['type'], p[:34].rsplit(' ', 1)[0] + '…')


def summary(x):
    n = x['deadline']['years']
    return f"{x['third_party']['detail']} You have {n} year{'s' if n != 1 else ''} to sue."


def steps(x):
    st, n, lim, court = x['state'], x['deadline']['years'], short_limit(x['small_claims']), x['small_claims']['court']
    if x['verdict'] == 'no':
        return [('Claim every cost you can', 'Repair cost, towing, and a rental or loss of use while the car was in the shop are the usual measure here.'),
                ('Check if repair restored the car', 'If the car can’t be fully repaired, or repair costs more than the drop in value, the before-and-after market value can apply instead.'),
                ('Keep the evidence anyway', 'The repair invoice, structural lines on the estimate, photos and local listings help if an insurer negotiates or the rules change.'),
                ('Mind the deadline', f'{n} years from the crash to sue the at-fault driver in {st}.')]
    first = [('Collect the repair file', 'Final invoice, the estimate with any structural or frame lines, photos, and the insurer’s claim number.'),
             ('Price your car before the crash', 'Local listings for the same year, model, trim and mileage, each one linked.')]
    if x['verdict'] == 'capped':
        mid = [('Send a written demand to the driver', 'The mini-tort claim is against the at-fault driver, for vehicle damage your insurance didn’t pay, up to $3,000.')]
    elif x['verdict'] == 'hard':
        mid = [('Send a written demand', f'Ask for the market loss with your evidence. Courts in {st} haven’t clearly settled this, so the evidence has to carry the claim.')]
    else:
        mid = [('Send a written demand', 'Ask the at-fault driver’s insurer for the market loss, with your evidence attached.')]
    return first + mid + [('Answer the low offer', 'Rebut the 17c multipliers point by point, in writing, with a deadline to reply.'),
                          ('Small claims if needed', f'{court}: up to {lim}, against the at-fault driver, within {n} years of the crash.')]


def others(slug):
    allp = sorted([(x['state'], x['slug']) for x in DATA] + [(s.replace('-', ' ').title(), s) for s in HAND])
    i = [s for _, s in allp].index(slug)
    near = [allp[(i + k) % len(allp)] for k in (-4, -3, -2, -1, 1, 2, 3, 4)]
    return ''.join(f'<a href="/diminished-value/{s}">{e(n)}</a>' for n, s in near) + '<a href="/diminished-value">All states</a>'


def page(x):
    st, slug = x['state'], x['slug']
    url = f'{SITE}/diminished-value/{slug}'
    cc, cl = chip(x)
    desc = summary(x)
    meta = desc if len(desc) <= 200 else desc[:197].rsplit(' ', 1)[0] + '…'
    title = f'Diminished value claims in {st} (2026 guide) | Divi Copilot AI'
    tp, fp, dl, sc, fr = x['third_party'], x['first_party'], x['deadline'], x['small_claims'], x['fault_rule']
    q1 = f'Does {st} allow diminished value claims?'
    a1 = tp['detail'] + ('' if fp['answer'].lower().startswith('no') else f" Your own insurer: {fp['detail']}")
    q2 = f'What is the deadline for a diminished value claim in {st}?'
    a2 = f"{dl['years']} years from the accident to file suit, under {dl['cite']}."
    ld = [{"@context": "https://schema.org", "@type": "FAQPage", "mainEntity": [
            {"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": a}} for q, a in ((q1, a1), (q2, a2))]},
          {"@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": [
            {"@type": "ListItem", "position": 1, "name": "Home", "item": SITE + '/'},
            {"@type": "ListItem", "position": 2, "name": "Diminished value by state", "item": SITE + '/diminished-value'},
            {"@type": "ListItem", "position": 3, "name": st, "item": url}]}]
    fpc = fp['cite'] or 'No state rule requiring it found'
    facts = [('From the at-fault driver’s insurer', tp['answer'], tp['cite']),
             ('From your own insurer', fp['answer'], fpc),
             ('Deadline to sue', f"{dl['years']} years", dl['cite']),
             ('Small claims limit', short_limit(sc), sc['court'] + ('; check your county' if sc.get('varies') else '')),
             ('If you were partly at fault', short_fault(fr), fr['cite'])]
    fact_html = '<div>' + '</div><div>'.join(f'<dt>{e(k)}</dt><dd>{e(v)}<small>{e(c)}</small></dd>' for k, v, c in facts) + '</div>'
    notes = ''.join(f'<p>{e(n["text"])}{sup(n["src"])}</p>' for n in x['notes'])
    rules = (f'<p><b>Against the at-fault driver.</b> {e(tp["detail"])}{sup(tp["src"])}</p>'
             f'<p><b>Your own insurer.</b> {e(fp["detail"])}{sup(fp["src"])}</p>'
             f'<p><b>Deadline.</b> {dl["years"]} years from the crash to sue, under {e(dl["cite"])}.{sup(dl["src"])}</p>'
             f'<p><b>Small claims.</b> {e(sc["court"])}, up to {e(sc["limit"])}.{sup(sc["src"])}</p>'
             f'<p><b>Shared fault.</b> {e(fr["plain"])} ({e(fr["type"])}).{sup(fr["src"])}</p>')
    step_html = ''.join(f'<li><b>{e(a)}</b>{e(b)}</li>' for a, b in steps(x))
    faq = ''.join(f'<h3 style="font-size:19px;margin:18px 0 6px">{e(q)}</h3><p style="margin:0;color:var(--mut)">{e(a)}</p>' for q, a in ((q1, a1), (q2, a2)))
    src = ''.join(f'<li id="s{i}"><a href="{e(s["url"])}" rel="noopener">{e(s["title"])}</a></li>' for i, s in enumerate(x['sources'], 1))
    q = e(st).replace(' ', '%20')
    lede = {'yes': f'{e(tp["detail"])} Your own policy is usually a different story.',
            'no': f'{e(tp["detail"])} You can still claim repair costs and loss of use.',
            'capped': f'{e(tp["detail"])}',
            'hard': f'{e(tp["detail"])} That makes evidence more important here than in most states.'}[x['verdict']]
    aside = ('<p>Free, 30 seconds. See what the insurer’s 17c formula would offer and what you can claim.</p>' if x['verdict'] == 'no' else
             f'<p>Free, 30 seconds. Then, if it’s worth it, get local market evidence and ready-to-send letters for a flat $49, with a full refund if we can’t find at least 5 comparable cars.</p>')
    out = f'''<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>{e(title)}</title>
<meta name="description" content="{e(meta)}">
<link rel="canonical" href="{url}">
<meta property="og:type" content="article"><meta property="og:title" content="{e(title)}"><meta property="og:description" content="{e(meta)}"><meta property="og:url" content="{url}"><meta property="og:site_name" content="Divi Copilot AI">
<meta name="twitter:card" content="summary">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@500;700&family=Inter:wght@400;500;600&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/site.css">
<script type="application/ld+json">{json.dumps(ld, ensure_ascii=False).replace('</', '<\\/')}</script>
<script defer src="/_vercel/insights/script.js"></script>
<link rel="manifest" href="/manifest.webmanifest"><meta name="theme-color" content="#ffffff" media="(prefers-color-scheme: light)"><meta name="theme-color" content="#0b0c0c" media="(prefers-color-scheme: dark)"><link rel="apple-touch-icon" href="/icons/apple-touch-icon.png"><script src="/pwa.js" defer></script>
</head>
<body>
<header class="top">
  <a class="logo" href="/"><i>DV</i>Divi Copilot AI</a>
  <nav><a href="/diminished-value-guide">Guide</a><a href="/diminished-value" class="keep">By state</a><a href="/insurers">Insurers</a><a href="/#pricing">Pricing</a><a href="/support">Help</a><a class="pill" href="/#check">Free check</a></nav>
</header>

<main>
<section class="band"><div class="wrap">
  <div class="crumbs"><a href="/">Home</a> / <a href="/diminished-value">By state</a> / {e(st)}</div>
  <div class="shero">
    <div><span class="chip {cc}">{cl}</span>
      <h1>Diminished value claims in {e(st)}</h1>
      <p class="lede">{lede}</p>
      <a class="cta" href="/?state={q}#check">Check my claim, free</a>
    </div>
    <div class="bottom"><div class="k">The bottom line</div><div class="v">{bottom(x)}</div><p>{e(desc)}</p></div>
  </div>
</div></section>
<section class="band" style="padding-top:0"><div class="wrap">
  <dl class="facts">{fact_html}</dl>
</div></section>
<section class="band soft"><div class="wrap two">
  <div class="prose"><h2>The rules in {e(st)}</h2>{rules}
    <h2 style="margin-top:36px">What’s different in {e(st)}</h2>{notes}
    <h2 style="margin-top:36px">How to make the claim</h2><ol class="steps2">{step_html}</ol>
    <h2 style="margin-top:36px">Common questions</h2>{faq}
  </div>
  <aside class="aside"><h3>See what the insurer will offer</h3>{aside}<a class="cta" href="/?state={q}#check">Check my {e(st)} claim</a><p style="margin:12px 0 0;font-size:14px"><a href="/report.html?demo=1">See a sample value report</a></p></aside>
</div></section>
<section class="band"><div class="wrap two">
  <div class="prose"><h2>Sources</h2><ol class="src">{src}</ol><p class="src">Last reviewed December 2026. This page is general information, not legal advice. Laws, court limits and deadlines change; confirm them with the court or a lawyer before you file.</p></div>
  <div><h2 style="font-size:22px;margin-bottom:14px">Other states</h2><div class="others">{others(slug)}</div></div>
</div></section>
</main>
<footer class="band foot"><div class="wrap">
  <div class="cols">
    <div><h4>Divi Copilot AI</h4><p style="margin:0;max-width:40ch">Check your diminished value claim free, then get the market evidence and letters to answer a low offer. Flat $49.</p></div>
    <div><h4>Diminished value by state</h4><ul><li><a href="/diminished-value-guide">Complete guide</a></li><li><a href="/diminished-value">All states</a></li><li><a href="/total-loss-calculator">Total loss calculator</a></li><li><a href="/sell-car-with-accident-history">Sell a repaired car</a></li><li><a href="/insurers">Guides by insurer</a></li><li><a href="/diminished-value/florida">Florida</a></li><li><a href="/diminished-value/texas">Texas</a></li><li><a href="/diminished-value/california">California</a></li></ul></div>
    <div><h4>Product</h4><ul><li><a href="/#check">Free check</a></li><li><a href="/report.html?demo=1">Sample value report</a></li><li><a href="/#pricing">Pricing</a></li><li><a href="/#faq">FAQ</a></li><li><a href="/reviews">Customer reviews</a></li><li><a href="/support">Help and support</a></li></ul></div>
  </div>
  <p class="legal">Divi Copilot AI provides information and self-help tools. We don’t file, negotiate or handle claims for you. It is not a law firm, an insurer, a public adjuster or a licensed appraiser, and nothing here is legal advice. Laws and court limits change; confirm your state's current rules and deadlines before you file. Last reviewed December 2026.</p>
</div></footer>
<script src="/chat.js" defer></script>
</body>
</html>
'''
    open(os.path.join(ROOT, 'diminished-value', slug + '.html'), 'w').write(out)


def index_cards():
    """Rebuild the card grid on /diminished-value with all 51 jurisdictions, keeping the hand-written cards' text."""
    p = os.path.join(ROOT, 'diminished-value', 'index.html')
    s = open(p).read()
    grid = re.search(r'<div class="sgrid">(.*?)</div>\n</div></section>', s, re.S)
    old = {m.group(1): m.group(0) for m in re.finditer(r'<a class="scard" href="/diminished-value/([a-z-]+)">.*?</a>', grid.group(1), re.S) if m.group(1) in HAND}
    cards = []
    for name, slug in sorted([(x['state'], x['slug']) for x in DATA] + [(s_.replace('-', ' ').title(), s_) for s_ in HAND]):
        if slug in old: cards.append(old[slug]); continue
        x = next(d for d in DATA if d['slug'] == slug)
        cc, cl = chip(x)
        cards.append(f'<a class="scard" href="/diminished-value/{slug}"><span class="chip {cc}">{cl}</span><h2>{e(name)}</h2><p>{e(summary(x))}</p><span class="go">Read the {e(name)} guide →</span></a>')
    s = s[:grid.start(1)] + ''.join(cards) + s[grid.end(1):]
    s = s.replace('Detailed guides for the four biggest states, with sources.', 'A guide for every state and DC, with sources.')
    open(p, 'w').write(s)


def sitemap():
    p = os.path.join(ROOT, 'sitemap.xml')
    s = open(p).read()
    add = ''.join(f'  <url><loc>{SITE}/diminished-value/{x["slug"]}</loc><lastmod>2026-12-07</lastmod></url>\n'
                  for x in DATA if f'/diminished-value/{x["slug"]}<' not in s)
    s = s.replace('</urlset>', add + '</urlset>')
    open(p, 'w').write(s)


def report_table():
    """Small claims limit and deadline for every state, used in the paid report's next-steps section."""
    p = os.path.join(ROOT, 'report.html')
    s = open(p).read()
    start = s.index('const SC = {')
    end = s.index('};', start)
    body = s[start:end]
    slugs = {x['slug'] for x in DATA}
    kept = ''.join(l for l in body.splitlines(True) if not any(f"guide: '{g}'" in l for g in slugs))
    s = s[:start] + kept + s[end:]
    end = start + len(kept)
    lines = []
    for x in DATA:
        m = re.search(r'\$([\d,]+)', x['small_claims']['limit'])
        lim = int(m.group(1).replace(',', '')) if m else 0
        note = x['small_claims']['court'].rstrip('.') + '.'
        if 'no limit' in x['small_claims']['limit'].lower(): note += ' The cap does not apply to property damage caused by a motor vehicle.'
        if x['fault_rule']['type'].startswith('contributory'): note += ' Any fault on your side can bar the claim.'
        lines.append(f"  {json.dumps(x['state'], ensure_ascii=False)}: {{ limit: {lim}, years: {x['deadline']['years']}, guide: '{x['slug']}', note: {json.dumps(note, ensure_ascii=False)} }},\n")
    s = s[:end] + ''.join(lines) + s[end:]
    open(p, 'w').write(s)


if __name__ == '__main__':
    for x in DATA: page(x)
    index_cards(); sitemap(); report_table()
    print('wrote', len(DATA), 'state pages')
