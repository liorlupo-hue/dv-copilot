# Inserts the "why pay" sections into the three product pages. Idempotent (replaces an existing one).
import re, sys
ROOT = sys.argv[1] if len(sys.argv) > 1 else 'public'
Y = '<span class="y" aria-label="Included">✓</span>'
N = '<span class="no" aria-label="Not included">—</span>'

def table(free_name, paid_name, rows):
    out = ['<table class="vt"><thead><tr><th scope="col">What you get</th><th scope="col">' + free_name + '</th><th scope="col" class="paid">' + paid_name + '</th></tr></thead><tbody>']
    for label, f, p in rows:
        cell = lambda v: Y if v is True else (N if v is False else '<small>' + v + '</small>')
        out.append('<tr><th scope="row" style="font-weight:500">' + label + '</th><td>' + cell(f) + '</td><td class="paid">' + cell(p) + '</td></tr>')
    out.append('</tbody></table>')
    return ''.join(out)

def section(sid, h2, lead, cards, tbl, math, cta):
    c = ''.join('<div><span class="n">%d</span><h3>%s</h3><p>%s</p></div>' % (i + 1, t, d) for i, (t, d) in enumerate(cards))
    return ('<section class="band val" id="%s" aria-labelledby="%sh"><div class="wrap">\n<h2 id="%sh">%s</h2>\n<p class="lead">%s</p>\n'
            '<div class="valcards">%s</div>\n<div class="valgrid">%s%s</div>\n<div class="valcta">%s</div>\n</div></section>\n') % (sid, sid, sid, h2, lead, c, tbl, math, cta)

ALT = lambda rows: '<ul class="valalt">' + ''.join('<li><span>%s</span><b>%s</b></li>' % r for r in rows) + '</ul>'

DV = section('value', 'Why pay $49 when the check is free?',
  'The free check gives you a number. An insurer won’t pay more because a website gave you a number. They respond to evidence they can check. The value report gives you that evidence, the letters to ask for your money, and a plan if they say no.',
  [('Proof the insurer can check', 'Real cars like yours for sale near you, each one linked, showing what your car was worth before the crash. That’s much harder to dismiss than a figure you typed in.'),
   ('The exact words to send', 'A demand letter, a reply to a low offer and a final notice, filled in with your car, your numbers and your state’s rules. Read, sign and send.'),
   ('A plan if they still say no', 'A small claims kit: your state’s limit and deadline, a list of exhibits, and a short script for the hearing. No lawyer needed to file.')],
  table('Free check', 'Value report $49', [
    ('Whether your state allows the claim', True, True),
    ('The insurer’s likely 17c offer', True, 'Broken down line by line so you can challenge it'),
    ('How much value your car lost', 'Rule-of-thumb range', 'From live listings near you'),
    ('Comparable cars, each linked, to send as proof', False, True),
    ('Repair estimate check for structural work', False, True),
    ('Demand, reply and final-notice letters', False, True),
    ('Loss of use, rental and other costs', False, True),
    ('Small claims kit and court script', False, True),
    ('PDF to download or email to the insurer', False, True),
    ('Money-back guarantee', '—', 'Full refund if we find fewer than 5 comparable cars'),
  ]),
  '<div class="valmath"><h3>What’s at stake, on an example</h3><p style="margin:0 0 10px;color:var(--mut)">A $30,000 car, major structural damage, 30,000 miles:</p><dl>'
  '<dt>What the 17c formula would offer</dt><dd>about $1,800</dd>'
  '<dt>Typical market loss at this damage level</dt><dd>$4,500–$6,000</dd>'
  '<dt>Left on the table if you accept 17c</dt><dd class="big">up to $4,200</dd></dl>'
  '<p style="margin:0"><b>The report costs $49 once.</b> No percentage of what you recover.</p>'
  + ALT([('Certified diminished value appraiser', 'usually a few hundred $'), ('Attorney or public adjuster', 'often a share of your payout'), ('Doing it yourself', 'hours of searching and writing'), ('DV Copilot value report', '$49 flat')]) +
  '<p class="fine">Example uses the same formulas as the free check. Your numbers will differ, and no one can promise what an insurer will pay. DV Copilot is self-help software, not a law firm or appraiser.</p></div>',
  '<button class="cta" data-open>Get my value report: $49</button><a href="/report?demo=1">See a full sample report first</a><span class="g">Money-back guarantee if we can’t find 5 comparable cars</span>')

TL = section('tlvalue', 'Why pay $49 when the calculator is free?',
  'The free calculator checks the insurer’s math with the numbers you give it. The total loss report finds the evidence for you: real cars like yours for sale near you. It shows how far below market the offer is and gives you a letter that asks for the difference.',
  [('Know if the offer is fair', 'See the offer next to cars like yours that are actually for sale near you. You’ll know in minutes whether it’s close to market or well below it.'),
   ('Push back with proof', 'A counter-offer letter built on linked listings, asking for the insurer’s valuation report, plus sales tax and fees where your state requires them.'),
   ('Your next step is ready', 'If they won’t move, the report explains the appraisal clause in your policy and gives you a letter to start it.')],
  table('Free calculator', 'Total loss report $49', [
    ('Check the offer against your own numbers', True, True),
    ('Comparable cars for sale near you', 'You search and type them in', 'Found for you, each linked'),
    ('Sales tax, title and fees', True, True),
    ('How far below market the offer is', 'Based on what you enter', 'Based on live local listings'),
    ('Counter-offer letter', False, True),
    ('Appraisal clause explained, with a letter', False, True),
    ('PDF to download or email to the insurer', False, True),
    ('Money-back guarantee', '—', 'Full refund if we find fewer than 5 comparable cars'),
  ]),
  '<div class="valmath"><h3>What’s at stake, on an example</h3><dl>'
  '<dt>Insurer’s offer</dt><dd>$18,000</dd>'
  '<dt>Similar cars for sale near you</dt><dd>around $19,500</dd>'
  '<dt>Difference to ask for</dt><dd class="big">$1,500</dd></dl>'
  '<p style="margin:0"><b>That’s 30 times the price of the report,</b> before sales tax and fees, which many states require insurers to include.</p>'
  + ALT([('Independent appraiser (appraisal clause)', 'often a few hundred $'), ('Public adjuster or attorney', 'often a share of your payout'), ('DV Copilot total loss report', '$49 flat')]) +
  '<p class="fine">An illustration, not a prediction. The real gap depends on your car and market, and no one can promise what an insurer will pay.</p></div>',
  '<a class="cta" href="#tlr">Get the total loss report: $49</a><a href="/report?demo=tl">See a sample total loss report</a><span class="g">Money-back guarantee if we can’t find 5 comparable cars</span>')

SK = section('skvalue', 'Why pay $29 when the estimate is free?',
  'The free estimate tells you roughly what your car may bring. The sell-ready kit helps you actually get that price: a price built from real local listings, a listing that’s honest about the accident, and answers for the buyers who ask about it.',
  [('Don’t settle for the lowest offer', 'See trade-in, instant offer and private sale side by side, with an asking price and a walk-away price, so you know which offers to turn down.'),
   ('Sell faster by being upfront', 'A ready-to-post listing that discloses the accident the right way. Buyers see it on the history report anyway, and honesty with records builds trust.'),
   ('Answer buyers with confidence', 'Clear answers to the questions buyers ask about the accident, and a repair proof PDF with your records to show them.')],
  table('Free estimate', 'Sell-ready kit $29', [
    ('Rough price by how you sell', True, 'From live listings near you'),
    ('Similar cars listed near you, each linked', False, True),
    ('Your asking price and walk-away price', False, True),
    ('Ready-to-post listing that discloses the accident', False, True),
    ('Answers to buyers’ questions about the accident', False, True),
    ('Repair proof PDF to show buyers', False, True),
  ]),
  '<div class="valmath"><h3>What’s at stake, on an example</h3><p style="margin:0 0 10px;color:var(--mut)">A car worth $25,000 before a moderate accident, now repaired:</p><dl>'
  '<dt>Dealer trade-in</dt><dd>about $16,400–$18,300</dd>'
  '<dt>Instant online offer</dt><dd>about $17,950–$19,150</dd>'
  '<dt>Private sale with repair records</dt><dd>about $21,900–$23,500</dd>'
  '<dt>Possible difference</dt><dd class="big">$3,600+</dd></dl>'
  '<p style="margin:0"><b>The kit costs $29 once</b> ($19 if you add it to a value or total loss report).</p>'
  '<p class="fine">Estimates from the same rules of thumb as the free estimator. Private sales take more time and effort, and real prices depend on your car, its condition and your area.</p></div>',
  '<a class="cta" href="#skr">Get the sell-ready kit: $29</a><a href="/report?demo=sk">See a sample kit</a>')

def put(fname, sec, before_pat, sid):
    p = ROOT + '/' + fname; s = open(p).read()
    s = re.sub(r'<section class="band val" id="%s".*?</section>\n' % sid, '', s, flags=re.S)
    i = s.find(before_pat); assert i > 0, (fname, before_pat)
    s = s[:i] + sec + s[i:]
    open(p, 'w').write(s)

put('index.html', DV, '<section id="how" class="band how">', 'value')
put('total-loss-calculator.html', TL, '<section class="band" id="tlr"', 'tlvalue')
put('sell-car-with-accident-history.html', SK, '<section class="band" id="skr"', 'skvalue')
print('ok')
