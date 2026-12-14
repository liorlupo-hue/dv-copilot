# Builds the guide pages added in December 2026. Run: python3 tools/gen_guides.py
import json, os
ROOT = os.path.join(os.path.dirname(__file__), '..', 'public')
SITE = 'https://dv-copilot.vercel.app'

def page(path, title, desc, h1, lede, tip_k, tip, body, aside, sources, others, crumbs, lang='en', alt=None):
    url = SITE + path
    alt_links = ''
    if alt:
        alt_links = ''.join(f'<link rel="alternate" hreflang="{l}" href="{SITE}{p}">\n' for l, p in alt)
    ld = json.dumps({"@context": "https://schema.org", "@type": "Article", "headline": h1, "dateModified": "2026-12-06",
                     "author": {"@type": "Organization", "name": "Divi Copilot AI"}, "mainEntityOfPage": url}, ensure_ascii=False)
    src = ''.join(f'<li id="s{i}"><a href="{u}" rel="noopener">{t}</a></li>' for i, (t, u) in enumerate(sources, 1))
    oth = ''.join(f'<a href="{u}">{t}</a>' for t, u in others)
    crumb = ' / '.join(f'<a href="{u}">{t}</a>' if u else t for t, u in crumbs)
    es = lang == 'es'
    nav = ('<a href="/es" class="keep">Inicio</a><a href="/es/guia-valor-disminuido">Guía</a><a href="/es/valor-disminuido">Estados</a><a class="pill" href="/es#calculadora">Revisión gratis</a>' if es else
           '<a href="/diminished-value-guide">Guide</a><a href="/total-loss-guide">Total loss</a><a href="/insurers" class="keep">Insurers</a><a href="/support">Help</a><a class="pill" href="/#check">Free check</a>')
    foot = ('''<footer class="band foot"><div class="wrap">
  <p>© 2026 Divi Copilot AI · <a href="/es">Inicio</a> · <a href="/es/guia-valor-disminuido">Guía de valor disminuido</a> · <a href="/es/valor-disminuido">Por estado</a> · <a href="/es/formula-17c">Fórmula 17c</a> · <a href="/es/carta-de-reclamo">Carta de reclamo</a> · <a href="/es/plazos-por-estado">Plazos por estado</a> · <a href="/es/perdida-total">Pérdida total</a> · <a href="/es/vender-carro-con-accidente">Vender un carro con accidente</a> · <a href="/support">Ayuda</a></p>
  <p class="legal">Divi Copilot AI es software de autoayuda, independiente y sin relación con ninguna aseguradora. No presentamos, negociamos ni manejamos reclamos, y no somos abogados, aseguradora, ajustadores ni tasadores. Nada aquí es asesoría legal. Revisado en diciembre de 2026.</p>
</div></footer>''' if es else '''<footer class="band foot"><div class="wrap">
  <div class="cols">
    <div><h4>Divi Copilot AI</h4><p style="margin:0;max-width:40ch">Check your diminished value claim free, then get the market evidence and letters to answer a low offer. Flat $49.</p></div>
    <div><h4>Guides and tools</h4><ul><li><a href="/diminished-value-guide">Diminished value guide</a></li><li><a href="/diminished-value-offer-too-low">Offer too low? Answer 17c</a></li><li><a href="/diminished-value-appraisal">Do you need an appraisal?</a></li><li><a href="/total-loss-guide">Total loss guide</a></li><li><a href="/total-loss-calculator">Total loss calculator</a></li><li><a href="/sell-car-with-accident-history">Sell a repaired car</a></li><li><a href="/insurers">Guides by insurer</a></li><li><a href="/diminished-value">Guides by state</a></li><li><a href="/17c-formula">The 17c formula</a></li><li><a href="/diminished-value-demand-letter">Sample demand letter</a></li><li><a href="/diminished-value-deadlines">Deadlines by state</a></li><li><a href="/total-loss-valuation-dispute">Dispute a valuation report</a></li></ul></div>
    <div><h4>Product</h4><ul><li><a href="/#check">Free check</a></li><li><a href="/report?demo=1">Sample value report</a></li><li><a href="/report?demo=tl">Sample total loss report</a></li><li><a href="/#pricing">Pricing</a></li><li><a href="/reviews">Customer reviews</a></li><li><a href="/guarantee">Our guarantee</a></li><li><a href="/partners">Free calculator for your site</a></li><li><a href="/support">Help and support</a></li></ul></div>
  </div>
  <p class="legal">Divi Copilot AI is independent and not affiliated with any insurer named on this site. It provides information and self-help tools, is not a law firm, an insurer, a public adjuster or a licensed appraiser, and nothing here is legal advice. Last reviewed December 2026.</p>
</div></footer>''')
    note = ('Cada caso es distinto; esto es información pública, no una predicción de su resultado. Revisado en diciembre de 2026.' if es else
            'Every claim is different; these are public sources, not a prediction of your outcome. Last reviewed December 2026.')
    html = f'''<!DOCTYPE html>
<html lang="{lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>{title}</title>
<meta name="description" content="{desc}">
<link rel="canonical" href="{url}">
{alt_links}<meta property="og:type" content="article"><meta property="og:title" content="{title}"><meta property="og:description" content="{desc}"><meta property="og:url" content="{url}"><meta property="og:site_name" content="Divi Copilot AI">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@500;700&family=Inter:wght@400;500;600&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/site.css">
<style>.prose h2{{margin-top:36px}}.prose h2:first-child{{margin-top:0}}.callout{{border:1.5px solid var(--ink);border-radius:14px;padding:16px 18px;margin:20px 0;background:var(--bg)}}</style>
<script type="application/ld+json">{ld}</script>
<script defer src="/_vercel/insights/script.js"></script>
<link rel="manifest" href="/manifest.webmanifest"><meta name="theme-color" content="#ffffff" media="(prefers-color-scheme: light)"><meta name="theme-color" content="#0b0c0c" media="(prefers-color-scheme: dark)"><link rel="apple-touch-icon" href="/icons/apple-touch-icon.png"><script src="/pwa.js" defer></script>
</head>
<body>
<header class="top">
  <a class="logo" href="{'/es' if es else '/'}"><i>DV</i>Divi Copilot AI</a>
  <nav>{nav}</nav>
</header>

<main>
<section class="band"><div class="wrap">
  <div class="crumbs">{crumb}</div>
  <div class="shero">
    <div><h1>{h1}</h1><p class="lede">{lede}</p>{aside[2]}</div>
    <div class="bottom"><div class="k">{tip_k}</div><p style="margin-top:8px;font-size:16px">{tip}</p></div>
  </div>
</div></section>
<section class="band soft"><div class="wrap two">
  <div class="prose">
{body}
  </div>
  <aside class="aside"><h3>{aside[0]}</h3>{aside[1]}</aside>
</div></section>
<section class="band"><div class="wrap two">
  <div class="prose"><h2>{'Fuentes' if es else 'Sources'}</h2><ol class="src">{src}</ol><p class="src">{note}</p></div>
  <div><h2 style="font-size:22px;margin-bottom:14px">{'Más guías' if es else 'Related guides'}</h2><div class="others">{oth}</div></div>
</div></section>
</main>
{foot}
<script src="/chat.js" defer></script>
</body>
</html>
'''
    out = os.path.join(ROOT, path.strip('/') + '.html')
    os.makedirs(os.path.dirname(out), exist_ok=True)
    open(out, 'w').write(html)
    print('wrote', out)

S = lambda *n: '<sup>' + ', '.join(f'<a href="#s{i}">{i}</a>' for i in n) + '</sup>'

# ---------------------------------------------------------------- Total loss guide
TL_ASIDE = ('Check your total loss offer',
  '<p>Free calculator first. Then, for a flat $49: comparable cars for sale near you, the gap to the insurer’s offer, and a counter-offer letter and an appraisal-clause letter, ready to send.</p><a class="cta" href="/total-loss-calculator#tlr">Get the total loss report</a><p style="margin:12px 0 0;font-size:14px"><a href="/report?demo=tl">See a sample total loss report</a></p>',
  '<a class="cta" href="/total-loss-calculator">Check my offer, free</a>')
page('/total-loss-guide',
  'Car totaled? How to challenge the offer | Divi Copilot AI',
  'How insurers value a totaled car, what to check in the valuation report, the taxes and fees you may be owed, and how to push back on a low offer.',
  'Car totaled? How to check and challenge the offer',
  'When your car is declared a total loss, the insurer pays its “actual cash value”: what a car like yours sold for just before the crash. That number comes from a valuation report, and you can check every line of it.',
  'The one thing to do first',
  'Ask the adjuster in writing for the full valuation report, not just the final number. Every fix below starts with the comparable cars and adjustments in that report.',
  f'''<h2>When is a car a “total loss”?</h2>
<p>An insurer can total a car when repairing it would cost close to, or more than, the car is worth. {S(1)} States set this in two ways: some use a fixed percentage threshold of the car’s value, and others use a formula that compares the repair cost plus the salvage value with the car’s value. {S(2)} Either way, the insurer then owes you the car’s actual cash value, not the repair cost.</p>

<h2>How the offer is calculated</h2>
<p>Most insurers don’t price your car by hand. They order a market valuation report from a software vendor, most often CCC One, and the report lists comparable cars for sale, then adjusts their prices for mileage, options and condition. {S(3)} Mitchell and other vendors make similar reports.</p>
<p>Some states make insurers show their work. Connecticut, for example, requires the insurer to give you a detailed copy of its calculation, any non-public valuation report it relied on, and a notice that you can dispute the settlement through the state insurance department. {S(4)} Even where your state doesn’t require it, ask for the report: you can’t argue with a number you can’t see.</p>

<h2>What to check in the valuation report</h2>
<ol class="steps2">
<li><b>Your car’s details</b>Trim, engine, packages and options. A missing package or the wrong trim can cost you thousands.</li>
<li><b>The comparable cars</b>Same year, make, model and trim, similar mileage, and sold or listed near you. Look up each one: is the listing real, and is it really the same car?</li>
<li><b>Condition adjustments</b>Many reports knock money off for condition. Ask what each deduction is based on. Arbitrary condition adjustments are at the center of several class actions against insurers. {S(5, 6)}</li>
<li><b>Hidden discounts</b>In Washington, American Family paid $5.7 million in 2021 to settle claims that it used a “typical negotiation discount” when setting actual cash values. {S(7)} Any unexplained deduction is worth questioning.</li>
<li><b>Mileage and options</b>Check the direction of every adjustment: a car with lower mileage than the comparables should be adjusted up, not down.</li>
</ol>

<h2>Sales tax, title and registration fees</h2>
<p>Replacing your car costs more than its price. Many states require insurers to add sales tax and title and registration fees to a total loss payment, but the rules differ:</p>
<ul>
<li><b>Colorado:</b> state law says the insurer must pay title fees, sales tax, and other transfer or registration fees on a total loss. {S(8)}</li>
<li><b>Kansas:</b> the insurance department says a cash settlement must include the sales tax and the title and registration fees for a comparable car. {S(9)}</li>
<li><b>Illinois:</b> if you buy or lease a replacement within 30 days of the cash settlement, the insurer pays the tax, title and transfer fees, up to the amount for a car of the same value. {S(10)}</li>
</ul>
<p>Leaving these out has cost insurers a lot: GEICO, for example, has settled class actions over unpaid sales tax and fees in California, Florida and Georgia. {S(11, 12, 13)} Check your state insurance department’s website for your rule, and ask the adjuster to list tax and fees as separate lines.</p>

<h2>How to push back</h2>
<ol class="steps2">
<li><b>Find your own comparables</b>Collect listings for cars that really match yours, near you, from the weeks before the crash. Dealer listings with VINs are the strongest.</li>
<li><b>Send a written counter-offer</b>Name the amount you want, show how you got it, and list each error in their report. Ask them to reply in writing with their reasons.</li>
<li><b>Use the appraisal clause, if your policy has one</b>Most auto policies do. Each side hires an appraiser; if the two can’t agree, an umpire decides, and any two of the three settle the amount. {S(14)} You pay your appraiser and usually half the umpire, so it makes sense when the gap is large. Not every policy has this clause, so read yours. {S(15)}</li>
<li><b>Complain to your state insurance department</b>If the insurer won’t explain its numbers or stalls, a complaint is free.</li>
</ol>
<div class="callout"><b>The other driver’s insurer?</b> The appraisal clause is part of <i>your own</i> policy. If the at-fault driver’s insurer totaled your car, you negotiate with evidence, and if that fails, you can sue the at-fault driver, often in small claims court. Some experts say that when the other driver’s fault is clear, a third-party claim is usually the better route. {S(16)}</div>

<h2>If you owe more than the car is worth</h2>
<p>The insurer pays the car’s value, and your lender is paid first. If your loan balance is higher, you still owe the difference unless you have gap insurance. Check your policy and loan papers for gap coverage before you agree to a number.</p>

<h2>Mistakes to avoid</h2>
<ul>
<li>Accepting the first number without seeing the report.</li>
<li>Signing a release or title transfer before the amount is agreed.</li>
<li>Arguing about what you paid for the car or what you still owe. Only its market value just before the crash counts.</li>
<li>Forgetting your own costs: aftermarket parts with receipts, recent new tires or major repairs can support a higher condition rating.</li>
</ul>''',
  TL_ASIDE,
  [('Maine Bureau of Insurance: Auto claims FAQ', 'https://www.maine.gov/pfr/insurance/frequently-asked-questions/auto-claims'),
   ('Montana Legislature, Economic Affairs Committee: Introduction to the appraisal clause (March 2026)', 'https://archive.legmt.gov/content/Committees/Interim/2025-2026/EAIC/March_10_2026/ACS_Presentation.pdf'),
   ('Insurify: CCC valuation lawsuits and how insurers use CCC One', 'https://insurify.com/car-insurance/news/ccc-lawsuits/'),
   ('Connecticut OLR report 2017-R-0165: Total loss settlements', 'https://www.cga.ct.gov/2017/rpt/2017-R-0165.htm'),
   ('Insurance Business: GEICO faces claims it underpaid Ohio total loss settlements', 'https://www.insurancebusinessmag.com/us/news/claims/geico-faces-claims-it-underpaid-ohio-total-loss-settlements-with-hidden-deductions-554995.aspx'),
   ('Insurance Journal: GEICO avoids class action over totaled vehicle payouts in New Jersey (2026)', 'https://www.insurancejournal.com/magazines/mag-features/2026/09/21/885525.htm'),
   ('Claims Journal: Appellate panel upholds total loss valuations using CCC software (2023)', 'https://www.claimsjournal.com/news/southeast/2023/07/06/317896.htm'),
   ('Colorado Revised Statutes § 10-4-639', 'https://codes.findlaw.com/co/title-10-insurance/co-rev-st-sect-10-4-639/'),
   ('Kansas Insurance Department Bulletin 2013-1', 'https://insurance.ks.gov/department/LegalIssues/bulletins/2013-1.pdf'),
   ('Illinois Department of Insurance: Total loss auto claims', 'https://idoi.illinois.gov/consumers/consumerinsurance/total-loss-auto-claim.html'),
   ('Insurance Business: GEICO settlement in California sales tax class action', 'https://insurancebusinessmag.com/us/news/breaking-news/revealed--geico-settlement-in-sales-tax-class-action-case-421896.aspx'),
   ('ClassAction.org: GEICO $27M settlement over title and tag fees in Florida', 'https://www.classaction.org/news/lawsuit-geico-miscalculates-values-of-totaled-vehicles'),
   ('Insurance Journal: GEICO $5.1M Georgia ad valorem tax settlement (2023)', 'https://www.insurancejournal.com/news/southeast/2023/12/08/751267.htm'),
   ('Maine Bureau of Insurance: What is the appraisal clause?', 'https://www.maine.gov/pfr/insurance/frequently-asked-questions/auto-claims'),
   ('Autobody News: What happens when a customer invokes the right to appraisal', 'https://www.autobodynews.com/regional/midwest-regional-news/what-happens-when-a-customer-invokes-the-right-to-appraisal-clause'),
   ('Repairer Driven News: Experts explain the appraisal clause process and pitfalls (2021)', 'https://www.repairerdrivennews.com/2021/02/13/experts-explain-appraisal-clause-process-and-pitfalls-to-avoid/')],
  [('Total loss calculator', '/total-loss-calculator'), ('Diminished value guide', '/diminished-value-guide'), ('Guía de pérdida total (español)', '/es/perdida-total'), ('GEICO', '/insurers/geico'), ('USAA', '/insurers/usaa')],
  [('Home', '/'), ('Total loss guide', None)],
  alt=[('en', '/total-loss-guide'), ('es', '/es/perdida-total'), ('x-default', '/total-loss-guide')])

# ---------------------------------------------------------------- Offer too low / 17c
DV_ASIDE = ('Answer the low offer with evidence',
  '<p>Free check first. Then, for a flat $49: comparable cars for sale near you, the 17c math laid bare, a reply-to-a-low-offer letter and a final notice. Add a $24 letter review to check your reply before you send it.</p><a class="cta" href="/#check">Start the free check</a><p style="margin:12px 0 0;font-size:14px"><a href="/report?demo=1">See a sample value report</a></p>',
  '<a class="cta" href="/#check">Check my claim, free</a>')
page('/diminished-value-offer-too-low',
  'Diminished value offer too low? Answer 17c | Divi Copilot AI',
  'Got a low diminished value offer? How to spot the 17c formula, why it pays so little, and how to reply in writing with market evidence.',
  'Diminished value offer too low? How to answer 17c',
  'If the at-fault driver’s insurer offered a few hundred dollars for your car’s lost value, the number almost always comes from a formula called 17c. You don’t have to accept it, and you don’t have to argue about the formula: answer it with evidence.',
  'The fastest way to tell it’s 17c',
  'Ask for the calculation in writing. If it starts with 10% of the car’s value and then multiplies by a “damage” and a “mileage” factor, it’s 17c.',
  f'''<h2>Where 17c comes from</h2>
<p>17c traces back to <i>State Farm v. Mabry</i>, a 2001 Georgia Supreme Court case about State Farm’s own policyholders. The trial court gave State Farm a choice of methods, and the formula it picked was named after the paragraph where it appeared: 17, section c. {S(1, 2)} It was a shortcut for handling thousands of claims, not a method for valuing one car.</p>
<p>Courts have noticed its limits. In 2022, a federal appeals court refused to certify a class action over State Farm’s use of 17c, but the case record showed appraisers for both plaintiffs finding a diminished value far higher than the formula’s number. {S(3)}</p>

<h2>Why the formula pays so little</h2>
<ul>
<li><b>The 10% cap.</b> The loss can never be more than 10% of the car’s value, and nothing in the formula explains why. {S(4)}</li>
<li><b>The damage factor.</b> Only structural damage gets the full multiplier. Big cosmetic repairs that still show on a history report count for little.</li>
<li><b>The mileage factor.</b> It cuts the result as mileage rises and drops it to zero past 100,000 miles, even for cars that still sell for good money.</li>
<li><b>No market data.</b> It never looks at what buyers actually pay for a car like yours with an accident on its record.</li>
</ul>
<p>See the full formula and a calculator in our <a href="/diminished-value-guide">diminished value guide</a>.</p>

<h2>How to reply</h2>
<ol class="steps2">
<li><b>Don’t cash the check yet</b>Ask whether cashing it settles the diminished value part of your claim. If it does, or the check says “full and final”, don’t deposit it until you have an answer in writing.</li>
<li><b>Ask for their math in writing</b>The car value they started from, the damage and mileage factors, and the source of each.</li>
<li><b>Show the market</b>Comparable listings near you for the same year, make, model and trim set the pre-accident value. Add the repair estimate’s structural and frame lines and the photos.</li>
<li><b>Send a written counter-offer</b>One amount, how you got it, and a deadline to reply, such as 15 business days. Stay factual: no threats, no anger.</li>
<li><b>Consider an independent appraisal</b>For an expensive car or a big gap, a written appraisal is evidence the adjuster can’t wave away. See <a href="/diminished-value-appraisal">when an appraisal is worth it</a>.</li>
<li><b>Final notice, then small claims</b>If they won’t move, send a final notice and then consider small claims court against the at-fault driver.</li>
</ol>

<div class="callout"><b>A real example.</b> A North Carolina driver was offered $417 for her diminished value by USAA, the at-fault driver’s insurer. She didn’t accept it, and after she pushed back with help from a consumer reporter, USAA offered $6,000. {S(5)} Not every claim moves that much, but the first offer is rarely the last.</div>

<h2>What adjusters often say</h2>
<ul>
<li><b>“17c is our policy.”</b> Their internal method doesn’t limit what the at-fault driver owes you. Ask them to address your market evidence.</li>
<li><b>“Your car was repaired properly.”</b> Diminished value is about resale value with an accident on the record, not about repair quality.</li>
<li><b>“Your mileage is too high.”</b> Answer with comparables at similar mileage: the market already prices it in.</li>
<li><b>“This offer is final.”</b> Ask for the reasons in writing, then send your final notice.</li>
</ul>''',
  DV_ASIDE,
  [('Justia: State Farm Mut. Auto. Ins. Co. v. Mabry, 274 Ga. 498 (2001)', 'https://law.justia.com/cases/georgia/supreme-court/2001/s01a0982-1.html'),
   ('YourMechanic: How to calculate the diminished value of your car', 'https://www.yourmechanic.com/article/how-to-calculate-the-diminished-value-of-your-car-by-elan-mcafee'),
   ('Repairer Driven News: Appeals court denies class action in Georgia DV suit against State Farm (2022)', 'https://www.repairerdrivennews.com/2022/09/26/appeals-court-denies-class-action-bid-in-georgia-dv-suit-against-state-farm-but-acknowledges-fundamental-flaws-in-formula/'),
   ('YourMechanic: the 10% cap in the 17c formula', 'https://www.yourmechanic.com/article/how-to-calculate-the-diminished-value-of-your-car-by-elan-mcafee'),
   ('ABC11: Why a Durham driver’s diminished value claim went from $413 to $6,000 (2025)', 'https://abc11.com/post/diminished-value-nc-drivers-claim-went-413-6000-20k-damage-car-wasnt-fault/16240852/')],
  [('Diminished value guide', '/diminished-value-guide'), ('Do you need an appraisal?', '/diminished-value-appraisal'), ('State Farm', '/insurers/state-farm'), ('GEICO', '/insurers/geico'), ('USAA', '/insurers/usaa')],
  [('Home', '/'), ('Guide', '/diminished-value-guide'), ('Offer too low', None)])

# ---------------------------------------------------------------- Appraisal
AP_ASIDE = ('Start with the evidence, add an appraiser if needed',
  '<p>Our $49 value report gives you local comparable cars, the 17c math and ready-to-send letters, which is enough for many claims. If yours needs more, ask us for a referral to a certified appraiser.</p><a class="cta" href="/#check">Start the free check</a><p style="margin:12px 0 0;font-size:14px"><a href="/support?topic=appraisal">Ask for an appraiser referral</a></p>',
  '<a class="cta" href="/support?topic=appraisal">Ask for an appraiser referral</a>')
page('/diminished-value-appraisal',
  'Do you need a diminished value appraisal? | Divi Copilot AI',
  'When your own evidence is enough for a diminished value claim, when a certified appraisal is worth paying for, and how to choose an appraiser.',
  'Do you need a diminished value appraisal?',
  'A diminished value appraisal is a written report from an independent appraiser on how much value your car lost. It can be strong evidence, but it costs money, so it pays to know when you need one.',
  'Rule of thumb',
  'If the gap between their offer and a fair number is small, your own market evidence is usually enough. If it’s thousands of dollars, the car is expensive, or you may end up in court, an appraisal is worth pricing.',
  f'''<h2>What an appraisal is, and what it isn’t</h2>
<p>An independent appraiser inspects the car or the repair records, prices it before the crash, and estimates its value after repair with the accident on its record. The written report is evidence, and the appraiser can usually testify if your claim goes to court.</p>
<p>It’s not the same as the <b>appraisal clause</b> in an insurance policy. That clause is a dispute process in your own policy: each side picks an appraiser, and an umpire decides if they disagree. {S(1)} It mostly applies to repair costs and total loss values, and in some states to diminished value, but only on your own policy. {S(2)} For a diminished value claim against the at-fault driver’s insurer, there is no appraisal clause, just your evidence and, if needed, court.</p>

<h2>When your own evidence is usually enough</h2>
<ul>
<li>The repair was mostly cosmetic, and the gap to the insurer’s offer is a few hundred dollars.</li>
<li>You can find several comparable cars for sale near you to show the pre-accident value.</li>
<li>The insurer is negotiating in good faith and has explained its numbers.</li>
</ul>

<h2>When an appraisal is worth it</h2>
<ul>
<li><b>Big gap or expensive car.</b> The higher the value, the more an appraisal can add, and its cost becomes a small share of the claim.</li>
<li><b>Structural or frame damage, or airbags deployed.</b> These hit resale value hardest and are the hardest to prove with listings alone.</li>
<li><b>The insurer asks for proof.</b> State Farm, for example, has said it may require proof of the loss in market value. {S(3)}</li>
<li><b>You’re heading to small claims court.</b> A written opinion from a qualified appraiser carries weight with a judge. In one reported case, appraisers hired by plaintiffs found diminished values well above the insurer’s 17c figure. {S(4)}</li>
</ul>

<h2>How to choose an appraiser</h2>
<ol class="steps2">
<li><b>Check licensing</b>Some states license motor vehicle damage appraisers; ask for the license number where your state has one. {S(2)}</li>
<li><b>Ask for a sample report</b>A good report shows comparables, explains each adjustment and names its method. Be wary of a report that is just a formula.</li>
<li><b>Ask about testifying</b>Will they answer the adjuster’s questions, and appear in small claims court if needed? At what cost?</li>
<li><b>Get the price up front</b>Fees vary. Ask what’s included, and be cautious of anyone who promises a specific payout.</li>
<li><b>Keep it independent</b>The appraiser should work for you, not the repair shop or the insurer.</li>
</ol>

<div class="callout"><b>Can you get the appraisal fee back?</b> Sometimes. Many people add the appraisal fee to their demand as part of the loss. Whether the insurer pays it varies by state and by claim, so ask the adjuster or a local attorney.</div>''',
  AP_ASIDE,
  [('Maine Bureau of Insurance: What is the appraisal clause?', 'https://www.maine.gov/pfr/insurance/frequently-asked-questions/auto-claims'),
   ('FenderBender: The appraisal clause, what body shops need to know (2017)', 'https://www.fenderbender.com/33028364'),
   ('Insure.com: Diminished car value, with State Farm’s statement', 'https://www.insure.com/car-insurance/diminished-car-value.html'),
   ('Repairer Driven News: Appeals court denies class action in Georgia DV suit against State Farm (2022)', 'https://www.repairerdrivennews.com/2022/09/26/appeals-court-denies-class-action-bid-in-georgia-dv-suit-against-state-farm-but-acknowledges-fundamental-flaws-in-formula/')],
  [('Offer too low? Answer 17c', '/diminished-value-offer-too-low'), ('Diminished value guide', '/diminished-value-guide'), ('Total loss guide', '/total-loss-guide'), ('Guides by state', '/diminished-value')],
  [('Home', '/'), ('Guide', '/diminished-value-guide'), ('Appraisal', None)])

# ---------------------------------------------------------------- GEICO
INS_ASIDE = lambda name: (f'Build your claim against {name}',
  '<p>Free check first. Then, for a flat $49: local comparable listings, an estimate checker, three letters and a small claims kit. Money back if the insurer doesn’t pay at least $49 more than its first offer (<a href="/guarantee">terms</a>).</p><a class="cta" href="/#check">Start the free check</a><p style="margin:12px 0 0;font-size:14px"><a href="/report?demo=1">See a sample value report</a></p>',
  '<a class="cta" href="/#check">Check my claim, free</a>')
STEPS = lambda name: f'''<h2>How to claim diminished value from {name}</h2><ol class="steps2"><li><b>Use the claim already opened</b>Diminished value is part of the property damage claim against the at-fault driver’s policy. Have the claim number and adjuster’s name ready.</li><li><b>Wait for repairs to finish</b>Then collect the final invoice, the estimate with every line, and photos.</li><li><b>Price your car before the crash</b>Comparable listings near you are the evidence adjusters find hardest to dismiss.</li><li><b>Send a written demand</b>Ask for a specific amount and, if they disagree, for their full calculation in writing.</li><li><b>Answer the reply</b>Rebut a 17c offer point by point (see <a href="/diminished-value-offer-too-low">how to answer a low offer</a>). If they go quiet, send a final notice, then consider small claims court against their insured.</li></ol>'''
page('/insurers/geico',
  'GEICO diminished value and total loss claims | Divi Copilot AI',
  'How to claim diminished value from GEICO when its driver hit you, and what public court records show about GEICO total loss payouts, taxes and fees.',
  'GEICO diminished value and total loss claims',
  'GEICO is one of the largest auto insurers in the US, so if another driver hit you there’s a good chance it’s their insurer. Here’s how to make a diminished value claim, and what court records show about how GEICO has paid totaled cars.',
  'Our tip for GEICO claims',
  'Put everything in writing and lead with market evidence. If your car was totaled, check the valuation report line by line, especially condition adjustments, sales tax and fees.',
  f'''<h2>What’s on the record</h2>
<p><b>No published diminished value formula.</b> We couldn’t find a public GEICO statement on how it calculates diminished value. Expect a formula-based first offer, often similar to 17c, and ask for the calculation in writing.</p>
<p><b>Total loss taxes and fees.</b> GEICO has settled several class actions over leaving taxes and fees out of total loss payments: $19.1 million over sales tax in California, {S(1)} a Florida settlement over title and tag transfer fees, after which GEICO agreed to include transfer fees on first-party total loss claims there for five years, {S(2)} and $5.1 million over Georgia’s ad valorem tax. {S(3)}</p>
<p><b>Condition adjustments.</b> A proposed class action filed in Ohio alleges that GEICO lowered total loss values with condition adjustments to the comparable cars in CCC reports, without inspecting those cars. These are allegations, not findings. {S(4)} A similar New Jersey case was not allowed to proceed as a class action in 2026. {S(5)}</p>
{STEPS('GEICO')}
<p>If GEICO totaled your car, see our <a href="/total-loss-guide">total loss guide</a> and <a href="/total-loss-calculator">calculator</a>.</p>''',
  INS_ASIDE('GEICO'),
  [('Insurance Business: GEICO settlement in California sales tax class action', 'https://insurancebusinessmag.com/us/news/breaking-news/revealed--geico-settlement-in-sales-tax-class-action-case-421896.aspx'),
   ('ClassAction.org: GEICO settlement with Florida total loss claimants over transfer fees', 'https://www.classaction.org/news/lawsuit-geico-miscalculates-values-of-totaled-vehicles'),
   ('Insurance Journal: GEICO $5.1M Georgia ad valorem tax settlement (2023)', 'https://www.insurancejournal.com/news/southeast/2023/12/08/751267.htm'),
   ('Insurance Business: GEICO faces claims it underpaid Ohio total loss settlements', 'https://www.insurancebusinessmag.com/us/news/claims/geico-faces-claims-it-underpaid-ohio-total-loss-settlements-with-hidden-deductions-554995.aspx'),
   ('Insurance Journal: GEICO avoids class action over totaled vehicle payouts in New Jersey (2026)', 'https://www.insurancejournal.com/magazines/mag-features/2026/09/21/885525.htm')],
  [('State Farm', '/insurers/state-farm'), ('Progressive', '/insurers/progressive'), ('Allstate', '/insurers/allstate'), ('USAA', '/insurers/usaa'), ('All insurers', '/insurers')],
  [('Home', '/'), ('Insurers', '/insurers'), ('GEICO', None)])

# ---------------------------------------------------------------- USAA
page('/insurers/usaa',
  'USAA diminished value claim for non-members | Divi Copilot AI',
  'Hit by a USAA member? How to file a third-party diminished value claim, what USAA says about these claims, and how to answer a low offer.',
  'USAA diminished value claims',
  'You don’t need to be a USAA member to claim from USAA. If a USAA member caused the accident, you file a third-party claim against their policy, and diminished value is part of it.',
  'Our tip for USAA claims',
  'USAA says it weighs vehicle condition, prior accident history and market assessments. Give it exactly that: the car’s clean history, the repair records and local comparable listings.',
  f'''<h2>What’s on the record</h2>
<p><b>Non-members can file directly.</b> USAA runs a third-party claims process for drivers hit by its members. It asks for the member’s name and policy number, the accident date, the vehicles involved and basic details of the accident. {S(1)} If USAA accepts responsibility, it says you can get rental reimbursement when your car isn’t drivable or once repairs start. {S(2)}</p>
<p><b>A low first offer can move.</b> A North Carolina driver was sent $417 for diminished value by USAA. After she pushed back with help from a consumer reporter, USAA offered $6,000. USAA said it carefully evaluates diminished value claims, including vehicle condition, prior accident history and market assessments. {S(3)}</p>
<p><b>Total losses.</b> In 2022 USAA settled a Mississippi class action alleging it didn’t pay full actual cash value on totaled cars; the terms weren’t disclosed. In that case USAA argued its policy didn’t promise to pay taxes and dealer fees on a total loss. {S(4)} If USAA totaled your car, read your state’s rules on taxes and fees in our <a href="/total-loss-guide">total loss guide</a>.</p>
{STEPS('USAA')}
<p>USAA’s third-party claim line is 800-531-8722. {S(5)}</p>''',
  INS_ASIDE('USAA'),
  [('USAA: Third-party auto claims', 'https://www.usaa.com/support/insurance/claims/auto/third-party/'),
   ('USAA: Third-party claims FAQ', 'https://www.usaa.com/support/insurance/claims/auto/third-party/faq/'),
   ('ABC11: Why a Durham driver’s diminished value claim went from $413 to $6,000 (2025)', 'https://abc11.com/post/diminished-value-nc-drivers-claim-went-413-6000-20k-damage-car-wasnt-fault/16240852/'),
   ('Insurance Journal: USAA settles Mississippi total loss class action (2022)', 'https://www.insurancejournal.com/news/southeast/2022/08/29/682331.htm'),
   ('USAA: Third-party auto insurance claims', 'https://www.usaa.com/inet/wc/non-policyholder-auto-claims')],
  [('State Farm', '/insurers/state-farm'), ('GEICO', '/insurers/geico'), ('Progressive', '/insurers/progressive'), ('Allstate', '/insurers/allstate'), ('All insurers', '/insurers')],
  [('Home', '/'), ('Insurers', '/insurers'), ('USAA', None)])

# ---------------------------------------------------------------- Spanish total loss
page('/es/perdida-total',
  'Pérdida total: cómo reclamar la oferta | Divi Copilot AI',
  '¿Su carro es pérdida total? Cómo calculan la oferta, qué revisar en el informe de valuación, los impuestos y cargos que le deben, y cómo reclamar.',
  'Pérdida total: cómo revisar y reclamar la oferta',
  'Cuando la aseguradora declara su carro pérdida total (“total loss”), le debe su valor real en efectivo (“actual cash value”): lo que costaba un carro como el suyo justo antes del choque. Ese número sale de un informe que usted puede revisar línea por línea.',
  'Lo primero que debe hacer',
  'Pida por escrito el informe de valuación completo, no solo la cifra final. Todo lo demás depende de los carros comparables y los ajustes de ese informe.',
  f'''<h2>¿Cuándo es pérdida total?</h2>
<p>La aseguradora puede declarar pérdida total cuando reparar el carro costaría casi lo mismo o más de lo que vale. {S(1)} Unos estados usan un porcentaje fijo del valor y otros una fórmula que suma el costo de reparación y el valor de salvamento. {S(2)}</p>

<h2>Cómo calculan la oferta</h2>
<p>La mayoría de las aseguradoras piden un informe de valuación a una empresa de software, muy a menudo CCC One. El informe usa carros parecidos en venta y les aplica ajustes por millaje, equipo y condición. {S(3)}</p>

<h2>Qué revisar en el informe</h2>
<ol class="steps2">
<li><b>Los datos de su carro</b>Versión (“trim”), motor, paquetes y equipo. Un error aquí puede costarle miles.</li>
<li><b>Los carros comparables</b>Mismo año, marca, modelo y versión, millaje parecido y cerca de usted. Busque cada anuncio: ¿existe y es realmente el mismo carro?</li>
<li><b>Los ajustes por condición</b>Pregunte en qué se basa cada descuento. Varias demandas colectivas contra aseguradoras tratan justamente de estos ajustes. {S(4)}</li>
</ol>

<h2>Impuestos y cargos</h2>
<p>Muchos estados obligan a la aseguradora a sumar el impuesto de venta y los cargos de título y registro, pero las reglas cambian. Colorado, por ejemplo, lo exige por ley. {S(5)} En Illinois se pagan si usted compra o arrienda otro carro dentro de 30 días del pago. {S(6)} Consulte el departamento de seguros de su estado y pida que estos montos aparezcan por separado.</p>

<h2>Cómo reclamar</h2>
<ol class="steps2">
<li><b>Busque sus propios comparables</b>Anuncios de carros iguales al suyo, cerca de usted, de las semanas antes del choque.</li>
<li><b>Envíe una contraoferta por escrito</b>Con el monto que pide, cómo lo calculó y cada error del informe.</li>
<li><b>Use la cláusula de tasación si su póliza la tiene</b>Cada parte contrata un tasador; si no se ponen de acuerdo, decide un árbitro (“umpire”). {S(7)} Solo aplica con su propia aseguradora.</li>
<li><b>Presente una queja</b>Si la aseguradora no explica sus números, puede quejarse gratis ante el departamento de seguros de su estado.</li>
</ol>
<div class="callout"><b>Si debe más de lo que vale el carro:</b> la aseguradora paga el valor del carro y primero le paga al banco. Si su préstamo es mayor, usted debe la diferencia, salvo que tenga seguro “gap”.</div>
<p>Nuestro informe de pérdida total ($49, en inglés) busca carros comparables cerca de usted y prepara una contraoferta y una carta de tasación listas para enviar.</p>''',
  ('Revise su oferta de pérdida total',
   '<p>Calculadora gratis primero. Después, por $49: carros comparables en venta cerca de usted, la diferencia con la oferta y cartas listas para enviar (en inglés).</p><a class="cta" href="/total-loss-calculator#tlr">Pedir el informe</a><p style="margin:12px 0 0;font-size:14px"><a href="/report?demo=tl">Ver un informe de ejemplo</a></p>',
   '<a class="cta" href="/total-loss-calculator">Revisar mi oferta gratis</a>'),
  [('Maine Bureau of Insurance: Auto claims FAQ (inglés)', 'https://www.maine.gov/pfr/insurance/frequently-asked-questions/auto-claims'),
   ('Legislatura de Montana: Introducción a la cláusula de tasación, 2026 (inglés)', 'https://archive.legmt.gov/content/Committees/Interim/2025-2026/EAIC/March_10_2026/ACS_Presentation.pdf'),
   ('Insurify: demandas sobre valuaciones de CCC (inglés)', 'https://insurify.com/car-insurance/news/ccc-lawsuits/'),
   ('Insurance Business: demanda contra GEICO en Ohio por ajustes de condición (inglés)', 'https://www.insurancebusinessmag.com/us/news/claims/geico-faces-claims-it-underpaid-ohio-total-loss-settlements-with-hidden-deductions-554995.aspx'),
   ('Colorado Revised Statutes § 10-4-639 (inglés)', 'https://codes.findlaw.com/co/title-10-insurance/co-rev-st-sect-10-4-639/'),
   ('Illinois Department of Insurance: Total loss auto claims (inglés)', 'https://idoi.illinois.gov/consumers/consumerinsurance/total-loss-auto-claim.html'),
   ('Maine Bureau of Insurance: What is the appraisal clause? (inglés)', 'https://www.maine.gov/pfr/insurance/frequently-asked-questions/auto-claims')],
  [('Guía de valor disminuido', '/es/guia-valor-disminuido'), ('Revisión gratis', '/es#calculadora'), ('Vender un carro con accidente', '/es/vender-carro-con-accidente'), ('Total loss guide (English)', '/total-loss-guide')],
  [('Inicio', '/es'), ('Pérdida total', None)], lang='es',
  alt=[('en', '/total-loss-guide'), ('es', '/es/perdida-total'), ('x-default', '/total-loss-guide')])
LETTER_TXT = "[date]\n\n[At-fault driver\u2019s insurer]\nAttn: Claims Department\n\nRe: Claim [claim number] \u2014 Your insured: [at-fault driver] \u2014 Date of loss: [date]\nVehicle: 2022 Toyota Camry SE\n\nDear Claims Adjuster,\n\nI am making a claim for the diminished value of my vehicle, which was damaged in the accident on [date] caused by your insured, [at-fault driver].\n\nRepairs costing $6,200 have been completed. Even after repair, the accident appears on the vehicle\u2019s history, and the car is worth less on the resale market than it was before the accident. This loss in market value is part of the damage your insured caused.\n\nThe repair estimate includes work that buyers and dealers treat as structural damage:\n\n\u2022 Rear body panel replacement\n\u2022 Frame straightening\n\nPre-accident value. Comparable 2022 Toyota Camry vehicles with clean titles, listed for sale within 100 miles of ZIP 75201 with similar mileage, have a median asking price of $24,990 (37 listings; examples enclosed).\n\nDemand. I request payment of $3,460, made up of:\n\n\u2022 Diminished value: $3,100\n\u2022 Loss of use (8 days at $45 a day): $360\n\nIf your evaluation results in a lower amount, please send me in writing the method and every figure used, including the pre-accident value, any damage or mileage modifiers, and the source of each.\n\nPlease respond within 30 days of the date of this letter. If the claim cannot be resolved, I reserve the right to pursue it by other means, including small claims court.\n\nSincerely,\n\n[Your name]\n\nEnclosures: repair estimate and final invoice; photos of the damage; comparable vehicle listings."

# ================================================================ SEO pages (Dec 2026)
CHECK_ASIDE = ('Check your own claim',
  '<p>Free check first: the insurer’s likely 17c offer, what you can likely claim, and your state’s rules. Then, for a flat $49: local comparable listings, letters for every step, and a reply for every excuse the adjuster gives. Money back if the insurer doesn’t pay at least $49 more than its first offer (<a href="/guarantee">terms</a>).</p><a class="cta" href="/#check">Start the free check</a><p style="margin:12px 0 0;font-size:14px"><a href="/report?demo=1">See a sample value report</a></p>',
  '<a class="cta" href="/#check">Check my claim, free</a>')
TL_ASIDE = ('Check your total loss offer',
  '<p>Free calculator first. Then, for a flat $49: cars like yours for sale near you, each linked, a counter-offer letter, an appraisal clause letter and a reply for whatever the insurer says next. Money back if the insurer doesn’t pay at least $49 more (<a href="/guarantee">terms</a>).</p><a class="cta" href="/total-loss-calculator">Open the calculator</a><p style="margin:12px 0 0;font-size:14px"><a href="/report?demo=tl">See a sample total loss report</a></p>',
  '<a class="cta" href="/total-loss-calculator">Check my offer, free</a>')

# ---------------------------------------------------------------- 17c formula explainer + calculator
CALC17 = """<div class="callout" id="c17"><b>Try the 17c math</b>
<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;margin:12px 0">
<label style="font-size:14px;font-weight:600">Car value (USD)<input id="c17v" inputmode="numeric" value="30,000" style="width:100%;min-height:44px;font-size:16px;border:1.5px solid var(--line);border-radius:10px;padding:0 10px;background:var(--bg);color:var(--ink)"></label>
<label style="font-size:14px;font-weight:600">Damage<select id="c17d" style="width:100%;min-height:44px;font-size:16px;border:1.5px solid var(--line);border-radius:10px;padding:0 8px;background:var(--bg);color:var(--ink)"><option value="1">Severe structural (1.00)</option><option value="0.75" selected>Major structural and panel (0.75)</option><option value="0.5">Moderate structural and panel (0.50)</option><option value="0.25">Minor structural or panel (0.25)</option><option value="0">No structural damage (0.00)</option></select></label>
<label style="font-size:14px;font-weight:600">Miles<input id="c17m" inputmode="numeric" value="30,000" style="width:100%;min-height:44px;font-size:16px;border:1.5px solid var(--line);border-radius:10px;padding:0 10px;background:var(--bg);color:var(--ink)"></label></div>
<p id="c17o" style="margin:0;font-size:17px"></p></div>
<script>(function(){var n=function(x){return Number(String(x).replace(/[^0-9]/g,''))||0},u=function(x){return '$'+Math.round(x).toLocaleString('en-US')};
var B=[[20000,1],[40000,.8],[60000,.6],[80000,.4],[100000,.2]];function mm(m){for(var i=0;i<B.length;i++)if(m<B[i][0])return B[i][1];return 0}
function c(){var v=n(document.getElementById('c17v').value),d=Number(document.getElementById('c17d').value),m=n(document.getElementById('c17m').value),k=mm(m),o=v*.1*d*k;
document.getElementById('c17o').textContent=v?('10% cap '+u(v*.1)+' × damage '+d.toFixed(2)+' × mileage '+k.toFixed(2)+' = '+u(o)+'. A reported accident at this damage level often costs '+(d>=1?'20–25':d>=.75?'15–20':d>=.5?'10–15':d>=.25?'5–10':'2–5')+'% of the car’s value on the market, about '+u(v*(d>=1?.2:d>=.75?.15:d>=.5?.1:d>=.25?.05:.02))+' to '+u(v*(d>=1?.25:d>=.75?.2:d>=.5?.15:d>=.25?.1:.05))+'.'):'Enter the car’s value.'}
['c17v','c17d','c17m'].forEach(function(id){var e=document.getElementById(id);e.addEventListener('input',c);e.addEventListener('change',c)});c()})();</script>"""
page('/17c-formula',
  'The 17c formula: how insurers calculate diminished value (with calculator) | Divi Copilot AI',
  'What the 17c diminished value formula is, where it came from (Mabry v. State Farm), how each multiplier works, and why it usually comes in low. Free 17c calculator.',
  'The 17c formula, explained',
  'If an insurer offered you a small amount for your car’s lost value, there’s a good chance it used the “17c” formula. Here’s where it comes from, how the math works, and why it usually comes in far below what buyers actually knock off a car with an accident on record.',
  'In one line',
  '17c caps your loss at 10% of the car’s value, then cuts it down twice: once for damage and once for mileage. Past 100,000 miles it pays nothing.',
  f"""<h2>Where 17c comes from</h2>
<p>In 2001 the Georgia Supreme Court ruled in <i>State Farm v. Mabry</i> that State Farm’s Georgia policies covered post-repair diminished value, and that State Farm had to assess that loss along with the repair. {S(1)} The trial court then ordered State Farm to use a formula to assess it, and State Farm still uses that court-ordered formula on Georgia claims. {S(2)} It takes its name from paragraph 17(c) of that order. Other insurers in other states picked up the same method.</p>
<p>It was never meant as a measure of market value. In a 2022 decision, a federal appeals court refused class status in a Georgia suit against State Farm over 17c, saying the plaintiffs hadn’t shown the formula <i>always</i> undervalued claims. {S(3)} That leaves room to argue it undervalued <i>yours</i>, with evidence.</p>
<h2>How the math works</h2>
<ol class="steps2"><li><b>Base loss: 10% of the car’s value</b>State Farm’s process starts with a “base loss of value” of ten percent of the pre-loss value. {S(4)} This is a cap: nothing that follows can raise it.</li>
<li><b>Damage multiplier, from 1.00 to 0.00</b>Severe structural damage keeps the full base; minor damage keeps a quarter; no structural damage, nothing.</li>
<li><b>Mileage multiplier, from 1.00 to 0.00</b>Under 20,000 miles keeps the full amount, then it drops by 0.20 for every 20,000 miles. At 100,000 miles and above, the result is $0.</li></ol>
{CALC17}
<p>Real example: a published State Farm 17c letter on a car with a $19,925 value applied a 10% damage modifier and a 21% mileage modifier, for an assessment of $41.84. {S(5)}</p>
<h2>Why 17c usually comes in low</h2>
<ul><li><b>The 10% cap.</b> Market losses on cars with structural repairs often exceed 10% of value, but 17c can never pay more than that.</li>
<li><b>Two cuts in a row.</b> Damage and mileage multipliers are applied on top of each other, so a moderate hit on a 50,000-mile car keeps only 30% of the capped amount.</li>
<li><b>No look at the market.</b> Nothing in the formula asks what buyers pay for cars like yours with an accident on the record.</li></ul>
<h2>How to answer a 17c offer</h2>
<p>Don’t argue the multipliers. Replace the formula with market evidence: cars like yours for sale near you, the repair invoice showing structural work, and a written demand asking for the insurer’s full calculation. See <a href="/diminished-value-offer-too-low">how to answer a low offer</a>.</p>""",
  CHECK_ASIDE,
  [('Justia: Baker v. State Farm (M.D. Ga. 2021), discussing Mabry', 'https://law.justia.com/cases/federal/district-courts/georgia/gamdce/4:2019cv00014/109259/34/'),
   ('Repairer Driven News: court order in Baker v. State Farm (PDF)', 'https://www.repairerdrivennews.com/wp-content/uploads/2021/09/05314174443.pdf'),
   ('Insurance Journal: appeals court on State Farm’s use of 17(c) (2022)', 'https://www.insurancejournal.com/news/southeast/2022/09/28/687040.htm'),
   ('Justia: Baker v. State Farm, State Farm’s 17(c) process', 'https://law.justia.com/cases/federal/district-courts/georgia/gamdce/4:2019cv00014/109259/34/'),
   ('Diminished Value of Georgia: published State Farm 17c letter (PDF)', 'https://diminishedvalueofgeorgia.com/wp-content/uploads/State-Farm-17c-Letter.pdf')],
  [('Offer too low? Answer 17c', '/diminished-value-offer-too-low'), ('Deadlines by state', '/diminished-value-deadlines'), ('Sample demand letter', '/diminished-value-demand-letter'), ('Diminished value guide', '/diminished-value-guide')],
  [('Home', '/'), ('Guide', '/diminished-value-guide'), ('17c formula', None)])

# ---------------------------------------------------------------- Total loss valuation report dispute
page('/total-loss-valuation-dispute',
  'How to dispute a CCC, Mitchell or Audatex total loss valuation | Divi Copilot AI',
  'Your insurer’s total loss offer comes from a valuation report by CCC One, Mitchell or Audatex. What to check line by line, the condition adjustment fight, and how to push back.',
  'How to dispute a total loss valuation report',
  'When your car is totaled, the offer usually comes from a valuation report made by a vendor such as CCC One, Mitchell or Audatex. You can ask for that report and check it line by line, and many drivers find adjustments they can challenge.',
  'Our tip',
  'Ask for the complete valuation report in writing, then check three things: the comparable cars, the condition adjustment, and whether sales tax and fees are included.',
  f"""<h2>How these reports work</h2>
<p>CCC’s system, for example, uses recent dealer-advertised prices for comparable vehicles to set a base value, then applies a uniform “condition adjustment” for the difference between dealer-ready cars and privately owned ones. {S(1)} Similar reports come from Mitchell (used by State Farm and others) and Audatex. {S(2, 3)}</p>
<h2>What to check, line by line</h2>
<ol class="steps2"><li><b>The comparable cars</b>Same year, make, model and trim? Similar miles and options? Close to you? A comparable from far away or with fewer options drags your value down.</li>
<li><b>The condition adjustment</b>Look for deductions applied to the comparable cars’ prices. These are the subject of many lawsuits (below).</li>
<li><b>Options and packages</b>Make sure every option your car had is listed. Missing packages lower the value.</li>
<li><b>Mileage adjustments</b>Check the direction and size of each one.</li>
<li><b>Sales tax, title and registration</b>Ask whether the settlement includes them; many disputes are about fees left out.</li></ol>
<h2>The condition adjustment fight</h2>
<p>Several class actions say these adjustments lower payouts. A 2025 North Carolina suit alleges State Farm cut a CCC valuation by $3,328 through a condition adjustment, and says North Carolina rules allow adjusting only for the totaled car’s actual condition, not the prices of the comparable cars. {S(4)} State Farm denies the allegations. {S(5)} A similar suit in Ohio targets GEICO. {S(6)}</p>
<p>Courts have been split. A Florida appeals panel upheld total loss valuations made with CCC software. {S(1)} Federal appeals courts in several circuits have refused to let these disputes proceed as class actions, which means most drivers still have to push back on their own claim. {S(7)}</p>
<h2>How to push back</h2>
<p>Write to the adjuster, reject the offer, and ask for the full report with every comparable car and adjustment. Send your own list of cars like yours for sale near you. If you still can’t agree, most policies have an appraisal clause. See the <a href="/total-loss-guide">total loss guide</a> and try the <a href="/total-loss-calculator">free calculator</a>.</p>""",
  TL_ASIDE,
  [('Claims Journal: divided appellate panel upholds total loss valuations using CCC software (2023)', 'https://www.claimsjournal.com/news/southeast/2023/07/06/317896.htm'),
   ('Top Class Actions: State Farm class action over Mitchell valuation reports (2018)', 'https://topclassactions.com/lawsuit-settlements/insurance/state-farm-class-action-argues-underpaid-total-loss-claims/'),
   ('Repairer Driven News: class action complaint citing Audatex valuations (PDF)', 'https://www.repairerdrivennews.com/wp-content/uploads/2022/03/1-22-cv-01422-2.pdf'),
   ('Lawyer Monthly: State Farm sued in North Carolina over CCC valuations (2025)', 'https://www.lawyer-monthly.com/2025/10/state-farm-north-carolina-class-action-2025/'),
   ('Repairer Driven News: State Farm denies North Carolina ACV suit allegations (2026)', 'https://www.repairerdrivennews.com/2026/03/13/state-farm-denies-north-carolina-actual-cash-value-suit-allegations-says-relief-sought-not-justified/'),
   ('Insurance Business: GEICO faces claims over Ohio total loss settlements', 'https://www.insurancebusinessmag.com/us/news/claims/geico-faces-claims-it-underpaid-ohio-total-loss-settlements-with-hidden-deductions-554995.aspx'),
   ('Kilpatrick Townsend: courts rejecting class certification in total loss disputes (2026)', 'https://ktslaw.com/blog/classaction/2026/9/southern-district-of-ohio-joins-numerous-courts-in-rejecting-class-certification')],
  [('Total loss guide', '/total-loss-guide'), ('Total loss calculator', '/total-loss-calculator'), ('GEICO', '/insurers/geico'), ('Liberty Mutual', '/insurers/liberty-mutual')],
  [('Home', '/'), ('Total loss', '/total-loss-guide'), ('Valuation report', None)])

# ---------------------------------------------------------------- Deadlines by state
DEAD_ROWS = "<tr><td><a href=\"/diminished-value/alabama\">Alabama</a></td><td>2 years</td><td>$6,000</td><td>District Court, small claims docket. Any fault on your side can bar the claim.</td></tr><tr><td><a href=\"/diminished-value/alaska\">Alaska</a></td><td>2 years</td><td>$10,000</td><td>District Court, small claims.</td></tr><tr><td><a href=\"/diminished-value/arizona\">Arizona</a></td><td>2 years</td><td>$3,500</td><td>Justice court small claims division; some guides cite $5,000. Larger claims can use the regular justice court docket.</td></tr><tr><td><a href=\"/diminished-value/arkansas\">Arkansas</a></td><td>3 years</td><td>$5,000</td><td>District Court, small claims division.</td></tr><tr><td><a href=\"/diminished-value/california\">California</a></td><td>3 years</td><td>$12,500</td><td>$6,250 if you\u2019re suing as a business. No lawyers allowed.</td></tr><tr><td><a href=\"/diminished-value/colorado\">Colorado</a></td><td>3 years</td><td>$7,500</td><td>County Court, small claims division.</td></tr><tr><td><a href=\"/diminished-value/connecticut\">Connecticut</a></td><td>2 years</td><td>$5,000</td><td>Superior Court, Small Claims Session.</td></tr><tr><td><a href=\"/diminished-value/delaware\">Delaware</a></td><td>2 years</td><td>$25,000</td><td>Justice of the Peace Court (civil).</td></tr><tr><td><a href=\"/diminished-value/district-of-columbia\">District of Columbia</a></td><td>3 years</td><td>$10,000</td><td>D.C. Superior Court, Small Claims Branch. Any fault on your side can bar the claim.</td></tr><tr><td><a href=\"/diminished-value/florida\">Florida</a></td><td>2 years</td><td>$8,000</td><td>County court. Plan on 2 years since the 2023 reform.</td></tr><tr><td><a href=\"/diminished-value/georgia\">Georgia</a></td><td>4 years</td><td>$15,000</td><td>Magistrate court.</td></tr><tr><td><a href=\"/diminished-value/hawaii\">Hawaii</a></td><td>2 years</td><td>$5,000</td><td>District Court, Small Claims Division.</td></tr><tr><td><a href=\"/diminished-value/idaho\">Idaho</a></td><td>3 years</td><td>$15,000</td><td>Small claims department of the magistrate division.</td></tr><tr><td><a href=\"/diminished-value/illinois\">Illinois</a></td><td>5 years</td><td>$10,000</td><td>Small claims in circuit court.</td></tr><tr><td><a href=\"/diminished-value/indiana\">Indiana</a></td><td>2 years</td><td>$10,000</td><td>Small claims docket of circuit/superior courts; Marion County Small Claims Courts.</td></tr><tr><td><a href=\"/diminished-value/iowa\">Iowa</a></td><td>5 years</td><td>$6,500</td><td>Small claims, Iowa District Court.</td></tr><tr><td><a href=\"/diminished-value/kansas\">Kansas</a></td><td>2 years</td><td>$10,000</td><td>District court, small claims procedure.</td></tr><tr><td><a href=\"/diminished-value/kentucky\">Kentucky</a></td><td>2 years</td><td>$2,500</td><td>District Court small claims division.</td></tr><tr><td><a href=\"/diminished-value/louisiana\">Louisiana</a></td><td>2 years</td><td>$5,000</td><td>City court small claims division.</td></tr><tr><td><a href=\"/diminished-value/maine\">Maine</a></td><td>6 years</td><td>$10,000</td><td>District Court small claims.</td></tr><tr><td><a href=\"/diminished-value/maryland\">Maryland</a></td><td>3 years</td><td>$5,000</td><td>District Court of Maryland, small claims. Any fault on your side can bar the claim.</td></tr><tr><td><a href=\"/diminished-value/massachusetts\">Massachusetts</a></td><td>3 years</td><td>$7,000</td><td>Small claims session of the District Court, Boston Municipal Court or Housing Court. The cap does not apply to property damage caused by a motor vehicle.</td></tr><tr><td><a href=\"/diminished-value/michigan\">Michigan</a></td><td>3 years</td><td>$7,000</td><td>Small claims division of the district court.</td></tr><tr><td><a href=\"/diminished-value/minnesota\">Minnesota</a></td><td>6 years</td><td>$20,000</td><td>Conciliation court (district court).</td></tr><tr><td><a href=\"/diminished-value/mississippi\">Mississippi</a></td><td>3 years</td><td>$3,500</td><td>Justice court.</td></tr><tr><td><a href=\"/diminished-value/missouri\">Missouri</a></td><td>5 years</td><td>$5,000</td><td>Small claims court (associate circuit judge).</td></tr><tr><td><a href=\"/diminished-value/montana\">Montana</a></td><td>2 years</td><td>$7,000</td><td>Small claims court (justice court).</td></tr><tr><td><a href=\"/diminished-value/nebraska\">Nebraska</a></td><td>4 years</td><td>$7,500</td><td>Small claims court (county court).</td></tr><tr><td><a href=\"/diminished-value/nevada\">Nevada</a></td><td>3 years</td><td>$10,000</td><td>Justice court small claims.</td></tr><tr><td><a href=\"/diminished-value/new-hampshire\">New Hampshire</a></td><td>3 years</td><td>$10,000</td><td>Circuit Court, District Division (small claims).</td></tr><tr><td><a href=\"/diminished-value/new-jersey\">New Jersey</a></td><td>6 years</td><td>$5,000</td><td>Superior Court, Law Division, Special Civil Part (Small Claims Section).</td></tr><tr><td><a href=\"/diminished-value/new-mexico\">New Mexico</a></td><td>4 years</td><td>$10,000</td><td>Magistrate Court; Bernalillo County Metropolitan Court in Albuquerque.</td></tr><tr><td><a href=\"/diminished-value/new-york\">New York</a></td><td>3 years</td><td>$10,000</td><td>In NYC. $5,000 in city courts outside NYC; $3,000 in town and village courts.</td></tr><tr><td><a href=\"/diminished-value/north-carolina\">North Carolina</a></td><td>3 years</td><td>$10,000</td><td>Magistrate court; some counties set a lower limit. Any fault on your side can bar the claim.</td></tr><tr><td><a href=\"/diminished-value/north-dakota\">North Dakota</a></td><td>6 years</td><td>$15,000</td><td>Small Claims Court (district court judge or referee).</td></tr><tr><td><a href=\"/diminished-value/ohio\">Ohio</a></td><td>2 years</td><td>$6,000</td><td>Small claims division of municipal or county court.</td></tr><tr><td><a href=\"/diminished-value/oklahoma\">Oklahoma</a></td><td>2 years</td><td>$10,000</td><td>District court, small claims procedure.</td></tr><tr><td><a href=\"/diminished-value/oregon\">Oregon</a></td><td>6 years</td><td>$10,000</td><td>Circuit court small claims department.</td></tr><tr><td><a href=\"/diminished-value/pennsylvania\">Pennsylvania</a></td><td>2 years</td><td>$12,000</td><td>Magisterial district court.</td></tr><tr><td><a href=\"/diminished-value/rhode-island\">Rhode Island</a></td><td>10 years</td><td>$5,000</td><td>District Court small claims.</td></tr><tr><td><a href=\"/diminished-value/south-carolina\">South Carolina</a></td><td>3 years</td><td>$7,500</td><td>Magistrate court.</td></tr><tr><td><a href=\"/diminished-value/south-dakota\">South Dakota</a></td><td>6 years</td><td>$12,000</td><td>Small claims (magistrate court).</td></tr><tr><td><a href=\"/diminished-value/tennessee\">Tennessee</a></td><td>3 years</td><td>$25,000</td><td>General sessions court.</td></tr><tr><td><a href=\"/diminished-value/texas\">Texas</a></td><td>2 years</td><td>$20,000</td><td>Justice court.</td></tr><tr><td><a href=\"/diminished-value/utah\">Utah</a></td><td>3 years</td><td>$20,000</td><td>Small claims court (justice or district court).</td></tr><tr><td><a href=\"/diminished-value/vermont\">Vermont</a></td><td>3 years</td><td>$10,000</td><td>Superior court, small claims.</td></tr><tr><td><a href=\"/diminished-value/virginia\">Virginia</a></td><td>5 years</td><td>$5,000</td><td>General district court, small claims division. Any fault on your side can bar the claim.</td></tr><tr><td><a href=\"/diminished-value/washington\">Washington</a></td><td>3 years</td><td>$10,000</td><td>Small claims department of district court.</td></tr><tr><td><a href=\"/diminished-value/west-virginia\">West Virginia</a></td><td>2 years</td><td>$20,000</td><td>Magistrate court.</td></tr><tr><td><a href=\"/diminished-value/wisconsin\">Wisconsin</a></td><td>3 years</td><td>$5,000</td><td>Circuit court, small claims.</td></tr><tr><td><a href=\"/diminished-value/wyoming\">Wyoming</a></td><td>4 years</td><td>$6,000</td><td>Circuit court, small claims.</td></tr>"
page('/diminished-value-deadlines',
  'Diminished value claim deadlines and small claims limits by state | Divi Copilot AI',
  'How long you have to file a diminished value claim in every US state, and the most you can ask for in small claims court. With links to each state guide.',
  'Diminished value deadlines by state',
  'A diminished value claim against the at-fault driver is a property damage claim, so it has a filing deadline (the statute of limitations). Miss it and you lose the right to sue. Here are the deadlines and small claims limits for every state.',
  'Before you wait on the insurer',
  'The deadline runs while the insurer “reviews” your claim. If it’s getting close, small claims court is the backstop. Each state guide has the statute citation.',
  f"""<h2>Deadlines and small claims limits</h2>
<p>The deadline is how long you have to file in court for property damage, counted from the accident in most states. The small claims limit is the most you can ask for there without a lawyer. Rules change and some have exceptions, so open your state’s guide for the citation and details. {S(1)}</p>
<div style="overflow-x:auto"><table class="vt" style="table-layout:auto;min-width:520px"><thead><tr><th>State</th><th>Deadline</th><th>Small claims limit</th><th>Note</th></tr></thead><tbody>{DEAD_ROWS}</tbody></table></div>
<h2>What this means for your claim</h2>
<p>Insurers often take weeks to answer. Send your demand early, keep copies, and put a date on everything. If the deadline is within a few months and the claim isn’t settled, consider filing in small claims court; the insurer usually steps in to defend its driver.</p>""",
  CHECK_ASIDE,
  [('Divi Copilot AI state guides, with statute citations for each state', 'https://dv-copilot.vercel.app/diminished-value')],
  [('Guides by state', '/diminished-value'), ('17c formula', '/17c-formula'), ('Sample demand letter', '/diminished-value-demand-letter'), ('Diminished value guide', '/diminished-value-guide')],
  [('Home', '/'), ('States', '/diminished-value'), ('Deadlines', None)])

# ---------------------------------------------------------------- Do you have to sell?
page('/diminished-value-without-selling',
  'Do you have to sell your car to claim diminished value? | Divi Copilot AI',
  'Adjusters sometimes say you have no loss until you sell. Why diminished value is measured at the time of the accident, and how to answer “you haven’t sold the car.”',
  'Do you have to sell your car to claim diminished value?',
  'A common reply from adjusters is that you have no loss because you haven’t sold the car. In a claim against the at-fault driver, that isn’t how property damage is usually measured.',
  'Short answer',
  'In most states, the loss is measured as the drop in your car’s market value caused by the accident, whether or not you sell. Keeping the car means you carry that loss.',
  f"""<h2>How courts measure the loss</h2>
<p>A claim against the at-fault driver’s insurer is a claim for damages caused by their driver (a tort claim), which is different from a claim under your own policy. {S(1)} In that setting, courts in many states measure damage to a car as the drop in its market value from just before to just after the accident, or the repair cost plus any value still lost after the repair. Each of our <a href="/diminished-value">state guides</a> gives the rule and the case for that state. {S(2)}</p>
<p>Nothing in that measure depends on a sale. The car is worth less the moment the accident is on its history report; selling only turns the loss into cash you didn’t get.</p>
<h2>How to answer “you haven’t sold it”</h2>
<p>Reply in writing:</p>
<div class="callout" style="font-family:Georgia,serif">You stated that I have no loss unless I sell the vehicle. The loss is in the vehicle’s market value now: any buyer, dealer or lender looking at its history report today would value it lower than the same car without the accident. Keeping the car does not restore that value. If you rely on a specific policy provision or law that requires a sale before this loss is paid, please identify it in writing.</div>
<p>Attach evidence of the market value before the accident, like comparable cars for sale near you. Every Divi Copilot AI report includes a reply letter that answers this and other common excuses.</p>
<h2>Exceptions to know</h2>
<ul><li><b>Your own insurer.</b> Most states don’t require your own insurer to pay diminished value under a standard policy; Georgia is the main exception. {S(3)}</li>
<li><b>Nebraska</b> doesn’t allow diminished value claims against the other driver’s insurer.</li>
<li><b>Salvage or rebuilt title.</b> If the car was totaled and rebuilt, the claim works differently. {S(3)}</li></ul>""",
  CHECK_ASIDE,
  [('McCormick, Wolf & Leonhardt: Diminution in value in all 50 states (PDF)', 'https://www.mwl-law.com/wp-content/uploads/2018/02/DIMINUTION-IN-VALUE-IN-ALL-50-STATES.pdf'),
   ('Divi Copilot AI state guides, with the measure of damages and case citations', 'https://dv-copilot.vercel.app/diminished-value'),
   ('IRMI: Inherent diminished value claims for personal autos', 'https://www.irmi.com/articles/expert-commentary/inherent-diminished-value-claims-for-personal-autos')],
  [('Offer too low? Answer 17c', '/diminished-value-offer-too-low'), ('17c formula', '/17c-formula'), ('Sample demand letter', '/diminished-value-demand-letter'), ('Guides by state', '/diminished-value')],
  [('Home', '/'), ('Guide', '/diminished-value-guide'), ('Without selling', None)])

# ---------------------------------------------------------------- Sample demand letter
page('/diminished-value-demand-letter',
  'Diminished value demand letter: free sample and template | Divi Copilot AI',
  'A free sample diminished value demand letter to the at-fault driver’s insurer, what to include, and what to send with it. Copy it, or get one filled in with your car and local listings.',
  'Diminished value demand letter: free sample',
  'A short, factual letter works best: what happened, the repair, what your car was worth, how much you’re asking for and why, and a request for the insurer’s calculation if they disagree. Here’s a sample you can adapt.',
  'What makes it work',
  'A specific dollar amount, evidence of the car’s pre-accident value, and a request for their full calculation in writing. Adjusters answer evidence, not anger.',
  f"""<h2>Sample letter</h2>
<p>This is a real letter from our letter builder, with placeholders in [brackets]. The figures are from our sample report for a 2022 Toyota Camry SE near Dallas.</p>
<pre style="white-space:pre-wrap;font-family:Georgia,'Times New Roman',serif;font-size:15px;line-height:1.55;background:var(--bg);border:1px solid var(--line);border-radius:12px;padding:18px">__LETTER__</pre>
<h2>What to send with it</h2>
<ul><li>The repair estimate and final invoice, so the structural work is visible</li><li>Photos of the damage</li><li>Comparable cars for sale near you, showing the pre-accident value</li><li>Receipts for any other costs you’re claiming, like towing or a rental</li></ul>
<h2>How much to ask for</h2>
<p>Ask for a specific amount backed by the market: a reported accident with structural repairs often costs 10–25% of a car’s value, depending on damage. The <a href="/#check">free check</a> gives you a range for your car, and the <a href="/17c-formula">17c page</a> shows what the insurer is likely to offer.</p>
<h2>After you send it</h2>
<p>Expect a counter-offer, often built on the 17c formula. Answer it in writing; see <a href="/diminished-value-offer-too-low">how to answer a low offer</a>. If you get nowhere, a final notice and then <a href="/diminished-value-deadlines">small claims court</a> are the next steps.</p>""".replace('__LETTER__', LETTER_TXT),
  CHECK_ASIDE,
  [('McCormick, Wolf & Leonhardt: Diminution in value in all 50 states (PDF)', 'https://www.mwl-law.com/wp-content/uploads/2018/02/DIMINUTION-IN-VALUE-IN-ALL-50-STATES.pdf')],
  [('Offer too low? Answer 17c', '/diminished-value-offer-too-low'), ('17c formula', '/17c-formula'), ('Deadlines by state', '/diminished-value-deadlines'), ('Do I have to sell first?', '/diminished-value-without-selling')],
  [('Home', '/'), ('Guide', '/diminished-value-guide'), ('Demand letter', None)])

# ---------------------------------------------------------------- More insurers
INS_OTHERS = [('State Farm', '/insurers/state-farm'), ('GEICO', '/insurers/geico'), ('Progressive', '/insurers/progressive'), ('Allstate', '/insurers/allstate'), ('All insurers', '/insurers')]
page('/insurers/farmers',
  'Farmers Insurance diminished value claim | Divi Copilot AI',
  'How to claim diminished value from Farmers Insurance when its driver hit you, and what court records show about Farmers and diminished value.',
  'Farmers Insurance diminished value claims',
  'If a Farmers policyholder caused your accident, you can claim your car’s lost value as part of the property damage claim against their policy. Farmers has a long court history on diminished value, mostly about its own customers.',
  'Our tip for Farmers claims',
  'Keep it about the market: comparable cars for sale near you and the structural repairs on the invoice. Ask for any counter-offer’s calculation in writing.',
  f"""<h2>What’s on the record</h2>
<p><b>Washington Supreme Court, 2011.</b> In <i>Moeller v. Farmers</i>, a policyholder sued after Farmers repaired his car and refused to pay the value it lost. {S(1)} The court rejected Farmers’ argument that its policy’s limit of liability ruled out diminished value. {S(2)}</p>
<p><b>A Washington settlement.</b> In 2016, Farmers Insurance Co. of Washington and Mid-Century settled a class action alleging they didn’t pay diminished value under comprehensive and collision coverage, while denying wrongdoing. {S(3)}</p>
<p><b>California is different for policyholders.</b> A 1988 California case against Farmers is still cited for the view that standard policies don’t cover diminished value for the insurer’s own customer. {S(4)} That concerns first-party claims; if Farmers’ driver hit you, you’re making a third-party claim.</p>
{STEPS('Farmers')}""",
  INS_ASIDE('Farmers'),
  [('Justia: Moeller v. Farmers Ins. Co. of Wash. (2011)', 'https://law.justia.com/cases/washington/supreme-court/2011/84500-0-1.html'),
   ('Claims Journal: coverage for diminished value after post-crash repairs (2012)', 'https://www.claimsjournal.com/news/west/2012/08/28/212739.htm'),
   ('Top Class Actions: Washington Farmers / Mid-Century diminished value settlement (2016)', 'https://topclassactions.com/lawsuit-settlements/closed-settlements/washington-farmers-mid-century-insurance-diminished-value-settlement'),
   ('Sheppard Mullin via vLex: third-party diminished value claims in California (2023)', 'https://vlex.com/vid/are-third-party-diminished-1025794757')],
  INS_OTHERS, [('Home', '/'), ('Insurers', '/insurers'), ('Farmers', None)])

page('/insurers/liberty-mutual',
  'Liberty Mutual diminished value and total loss claims | Divi Copilot AI',
  'How to claim diminished value from Liberty Mutual, and what lawsuits say about Liberty Mutual total loss payments, taxes, fees and condition adjustments.',
  'Liberty Mutual diminished value and total loss claims',
  'If a Liberty Mutual driver hit you, diminished value is part of your property damage claim against their policy. If Liberty Mutual totaled your own car, check its valuation report and whether taxes and fees are included.',
  'Our tip for Liberty Mutual claims',
  'Put everything in writing. On a total loss, ask for the full valuation report and check the condition adjustments and fees line by line.',
  f"""<h2>What’s on the record</h2>
<p><b>Taxes and fees on totaled cars.</b> Several proposed class actions say Liberty Mutual left sales tax, title or registration fees out of total loss payments, including cases in Ohio (2020), Florida (2019) and Georgia (2021). {S(1, 2, 3)} These are allegations, not findings.</p>
<p><b>Condition adjustments.</b> In 2022 a federal appeals court refused class status in a case against Liberty Mutual and CCC over condition adjustments on totaled cars, because each driver would have to prove their own harm. {S(4)} So disputes over an adjustment are usually settled claim by claim, which is why checking your own report matters.</p>
{STEPS('Liberty Mutual')}
<p>Car totaled? See <a href="/total-loss-valuation-dispute">how to dispute a valuation report</a>.</p>""",
  INS_ASIDE('Liberty Mutual'),
  [('ClassAction.org: Liberty Mutual excludes taxes, title, registration fees, Middleton (2020)', 'https://www.classaction.org/news/lawsuit-claims-liberty-mutual-excludes-taxes-title-registration-fees-from-total-loss-payments'),
   ('ClassAction.org: Glover v. Liberty Mutual, total loss fees (2019)', 'https://www.classaction.org/news/liberty-mutual-insurance-co.-sued-over-alleged-underpayment-of-total-loss-claims'),
   ('ClassAction.org: Liberty Mutual underpaid Georgia total loss claims (2021)', 'https://www.classaction.org/news/class-action-alleges-liberty-mutual-underpaid-georgia-drivers-total-loss-claims'),
   ('Top Class Actions: Liberty Mutual escapes class action over totaled cars (2022)', 'https://topclassactions.com/lawsuit-settlements/insurance/liberty-mutual-escapes-class-action-over-totaled-cars-decision-could-impact-other-cases')],
  INS_OTHERS, [('Home', '/'), ('Insurers', '/insurers'), ('Liberty Mutual', None)])

page('/insurers/nationwide',
  'Nationwide diminished value and total loss claims | Divi Copilot AI',
  'How to claim diminished value from Nationwide when its driver hit you, and what a lawsuit says about title and registration fees on Nationwide total losses.',
  'Nationwide diminished value claims',
  'If a Nationwide policyholder caused your accident, your car’s lost value is part of the property damage claim against their policy. Here’s how to make it, and one issue to watch if Nationwide totals your own car.',
  'Our tip for Nationwide claims',
  'Lead with market evidence and a specific amount. On a total loss, check that title and registration fees are part of the payment.',
  f"""<h2>What’s on the record</h2>
<p><b>Title and registration fees.</b> A 2017 proposed class action against Nationwide Agribusiness Insurance alleged it failed to pay title and registration fees after a policyholder’s car was totaled. {S(1)} The complaint says these fees are owed when Nationwide declares a total loss. {S(2)} These are allegations, not findings.</p>
<p><b>No published diminished value method.</b> We couldn’t find a public Nationwide statement on how it calculates diminished value. Expect a formula-based first offer and ask for the calculation in writing.</p>
{STEPS('Nationwide')}
<p>Car totaled? See <a href="/total-loss-valuation-dispute">how to dispute a valuation report</a>.</p>""",
  INS_ASIDE('Nationwide'),
  [('ClassAction.org: Nationwide failed to pay fees for totaled vehicle (2017)', 'https://classaction.org/news/lawsuit-nationwide-failed-to-pay-fees-for-totaled-vehicle'),
   ('Bushman v. Nationwide Agribusiness Insurance Co., complaint (PDF)', 'https://www.classaction.org/media/bushman-v-nationwide-agribusiness-insurance-company.pdf')],
  INS_OTHERS, [('Home', '/'), ('Insurers', '/insurers'), ('Nationwide', None)])

page('/insurers/american-family',
  'American Family (AmFam) diminished value and total loss claims | Divi Copilot AI',
  'How to claim diminished value from American Family Insurance, and what its $5.7 million Washington settlement over total loss “negotiation discounts” means for you.',
  'American Family diminished value and total loss claims',
  'If an American Family driver hit you, your car’s lost value is part of the property damage claim against their policy. If AmFam totaled your own car, check its valuation for discounts on the comparable cars.',
  'Our tip for American Family claims',
  'On a total loss, look for any “negotiation” or condition discount applied to the comparable cars, and ask for it in writing.',
  f"""<h2>What’s on the record</h2>
<p><b>Total loss settlement.</b> In 2021 American Family Mutual agreed to pay $5.7 million to settle a lawsuit alleging it underpaid total loss claims in Washington by applying a “typical negotiation discount” when setting actual cash values. {S(1)}</p>
<p><b>No published diminished value method.</b> We couldn’t find a public American Family statement on how it calculates diminished value. Ask for any counter-offer’s calculation in writing.</p>
{STEPS('American Family')}
<p>Car totaled? See <a href="/total-loss-valuation-dispute">how to dispute a valuation report</a>.</p>""",
  INS_ASIDE('American Family'),
  [('Insurance Journal: appeals panel on CCC software, noting the American Family settlement (2023)', 'https://www.insurancejournal.com/news/southeast/2023/07/07/728866.htm')],
  INS_OTHERS, [('Home', '/'), ('Insurers', '/insurers'), ('American Family', None)])

# ================================================================ Spanish pages (Dec 2026)
ES_ASIDE = ('Revise su reclamo',
  '<p>Primero la revisión gratis: la oferta probable de la aseguradora con la fórmula 17c, cuánto podría reclamar y las reglas de su estado. Después, por $49: carros comparables en venta cerca de usted, cartas para cada paso y una respuesta para cada excusa del ajustador. Le devolvemos su dinero si la aseguradora no paga al menos $49 más que su primera oferta (<a href="/guarantee">términos, en inglés</a>).</p><a class="cta" href="/es#calculadora">Revisión gratis</a><p style="margin:12px 0 0;font-size:14px">El informe y las cartas están en inglés, porque se envían a aseguradoras de EE. UU.</p>',
  '<a class="cta" href="/es#calculadora">Revisar mi reclamo gratis</a>')
ES_STATES_OTHERS = [('Guía de valor disminuido', '/es/guia-valor-disminuido'), ('Todos los estados', '/es/valor-disminuido'), ('Plazos por estado', '/es/plazos-por-estado'), ('Fórmula 17c', '/es/formula-17c')]
ES_STEPS = """<h2>Cómo hacer el reclamo</h2>
<ol class="steps2"><li><b>Reúna el expediente de la reparación</b>La factura final, el presupuesto con las reparaciones estructurales, fotos y el número de reclamo de la aseguradora del otro conductor.</li>
<li><b>Ponga precio a su carro antes del choque</b>Anuncios de carros del mismo año, modelo, versión y millaje en venta cerca de usted, cada uno con su enlace.</li>
<li><b>Envíe una carta de reclamo por escrito</b>Al ajustador del conductor culpable. Pida la pérdida de valor en el mercado y, si no está de acuerdo, su cálculo completo. Vea la <a href="/es/carta-de-reclamo">carta de ejemplo</a>.</li>
<li><b>Responda a la oferta baja</b>Muchas aseguradoras ofrecen con la <a href="/es/formula-17c">fórmula 17c</a>. Responda por escrito con evidencia del mercado.</li>
<li><b>Si hace falta, vaya a la corte de reclamos menores</b>Contra el conductor culpable, antes del plazo. Normalmente no necesita abogado.</li></ol>"""

def es_state(slug, name, verdict_label, h1_lede, rows, diffs, faq, sources, en_path=None):
    tbl = ''.join('<tr><th scope="row" style="font-weight:500;text-align:left">%s</th><td><b>%s</b><br><small style="color:var(--mut)">%s</small></td></tr>' % r for r in rows)
    body = ('<h2>En resumen</h2><div style="overflow-x:auto"><table class="vt kv" style="table-layout:auto">' + tbl + '</table></div>'
            '<h2>Qué cambia en ' + name + '</h2><ul>' + ''.join('<li>%s</li>' % d for d in diffs) + '</ul>' + ES_STEPS +
            '<h2>Preguntas frecuentes</h2>' + ''.join('<h3>%s</h3><p>%s</p>' % qa for qa in faq))
    en = en_path or '/diminished-value/' + slug
    page('/es/valor-disminuido/' + slug,
      'Valor disminuido en %s: cómo reclamar | Divi Copilot AI' % name,
      'Cómo reclamar el valor disminuido de su carro en %s: si se permite, el plazo, el límite de la corte de reclamos menores y qué pasa si usted tuvo parte de la culpa.' % name,
      'Valor disminuido en ' + name,
      h1_lede, verdict_label, rows[0][1] + '. ' + rows[0][2] + '.',
      body, ES_ASIDE, sources, ES_STATES_OTHERS,
      [('Inicio', '/es'), ('Por estado', '/es/valor-disminuido'), (name, None)], lang='es',
      alt=[('en', en), ('es', '/es/valor-disminuido/' + slug), ('x-default', en)])

MWL = ('Matthiesen, Wickert & Lehrer: Diminution of value in all 50 states (2023)', 'https://www.mwl-law.com/wp-content/uploads/2018/02/DIMINUTION-OF-VALUE-IN-ALL-50-STATES-00219945x9EBBF.pdf')
NOLO = ('Nolo: Small claims court dollar limits in the 50 states', 'https://www.nolo.com/legal-encyclopedia/small-claims-suits-how-much-30031.html')
JUSTIA = ('Justia: Comparative and contributory negligence laws, 50-state survey', 'https://justia.com/injury/negligence-theory/comparative-contributory-negligence-laws-50-state-survey')
SL = ('Super Lawyers: Statute of limitations for property damage, by state', 'https://www.superlawyers.com/resources/personal-injury-plaintiff/what-is-the-statute-of-limitations-for-property-damage/')

ES_ST = [
 ('texas', 'Texas', 'Se puede reclamar',
  'Texas es uno de los estados más claros para el valor disminuido: el Departamento de Seguros de Texas dijo por escrito que la aseguradora del conductor culpable puede deberlo. Con su propia póliza es distinto.',
  [('A la aseguradora del culpable', 'Sí', 'Boletín B-0027-00 del Departamento de Seguros de Texas (TDI)'), ('A su propia aseguradora', 'No, si el carro quedó bien reparado', 'Mismo boletín'),
   ('Plazo para demandar', '2 años', 'Civ. Prac. & Rem. Code §16.003'), ('Límite de reclamos menores', '$20,000', 'Corte de justicia (justice court), Gov’t Code §27.031'), ('Si usted tuvo parte de la culpa', 'Más del 50% = nada', 'Responsabilidad proporcional, capítulo 33')],
  ['<b>El regulador lo dijo por escrito.</b> En el Boletín B-0027-00, el TDI dijo que una aseguradora puede deber a un tercero la pérdida de valor de mercado, se repare o no el carro. Cítelo en su carta.',
   '<b>Una queja ante el TDI tiene peso.</b> Si el ajustador se niega a considerar la pérdida de valor, puede presentar una queja ante el TDI; la aseguradora tiene que responder.',
   '<b>El límite de la corte de justicia es alto.</b> Con $20,000, casi cualquier reclamo de valor disminuido cabe ahí, y usted puede representarse a sí mismo.'],
  [('¿Texas permite reclamar el valor disminuido?', 'Sí, a la aseguradora del conductor culpable, según el Boletín B-0027-00 del TDI. Su propia aseguradora normalmente no lo debe si el carro quedó bien reparado.'),
   ('¿Cuánto tiempo tengo en Texas?', 'Dos años desde el accidente para demandar, según el Civil Practice and Remedies Code §16.003.')],
  [('Texas Department of Insurance, Bulletin B-0027-00', 'https://www.tdi.texas.gov/bulletins/2000/b-0027-0.html'), ('Tex. Civ. Prac. & Rem. Code ch. 16 (§16.003)', 'https://statutes.capitol.texas.gov/Docs/CP/htm/CP.16.htm'), ('Tex. Gov’t Code ch. 27 (§27.031)', 'https://statutes.capitol.texas.gov/Docs/GV/htm/GV.27.htm'), ('Tex. Civ. Prac. & Rem. Code ch. 33', 'https://statutes.capitol.texas.gov/Docs/CP/htm/CP.33.htm')]),
 ('california', 'California', 'Se puede reclamar, con evidencia',
  'California no tiene una regla clara de los tribunales sobre el valor disminuido de terceros, pero muchas aseguradoras lo pagan. Un reclamo bien documentado y la corte de reclamos menores le dan ventaja.',
  [('A la aseguradora del culpable', 'En general, sí', 'Muchas aseguradoras pagan; hay poca jurisprudencia'), ('A su propia aseguradora', 'En general, no', 'Ray v. Farmers Ins. Exch. (1988)'),
   ('Plazo para demandar', '3 años', 'Code of Civil Procedure §338'), ('Límite de reclamos menores', '$12,500', 'Para personas; $6,250 para empresas'), ('Si usted tuvo parte de la culpa', 'Se reduce, no se pierde', 'Culpa comparativa pura')],
  ['<b>No hay abogados en reclamos menores.</b> En la corte de reclamos menores de California ninguna de las partes puede llevar abogado, así que un buen paquete de evidencia pesa mucho.',
   '<b>La culpa parcial no termina el reclamo.</b> Si usted tuvo el 20% de la culpa, aún puede recuperar el 80% de la pérdida.',
   '<b>Su propia póliza normalmente no paga.</b> Reclame a la aseguradora del otro conductor.'],
  [('¿Se puede reclamar el valor disminuido en California?', 'Normalmente sí, a la aseguradora del conductor culpable. Hay poca jurisprudencia, pero muchas aseguradoras pagan. Los reclamos a su propia aseguradora suelen fracasar.'),
   ('¿Cuál es el límite de reclamos menores en California?', '$12,500 para personas y $6,250 para empresas. Ninguna parte puede llevar abogado.')],
  [('California Courts Self-Help: Small claims', 'https://selfhelp.courts.ca.gov/small-claims'), ('Cal. Code of Civil Procedure §338', 'https://leginfo.legislature.ca.gov/faces/codes_displaySection.xhtml?sectionNum=338.&lawCode=CCP')]),
 ('florida', 'Florida', 'Se puede reclamar',
  'Florida permite reclamar el valor disminuido al conductor culpable, pero la reforma de 2023 acortó el plazo y cambió la regla de la culpa.',
  [('A la aseguradora del culpable', 'Sí', 'Reclamo de terceros por la pérdida de valor de mercado'), ('A su propia aseguradora', 'No', 'Siegle v. Progressive (Fla. 2002)'),
   ('Plazo para demandar', 'Cuente con 2 años', 'Límite por negligencia desde la ley HB 837 (2023)'), ('Límite de reclamos menores', '$8,000', 'Corte del condado'), ('Si usted tuvo parte de la culpa', 'Más del 50% = nada', 'Culpa comparativa modificada desde 2023')],
  ['<b>El plazo es más corto.</b> La ley HB 837 redujo de cuatro a dos años el plazo para demandar por negligencia en accidentes después del 24 de marzo de 2023. Hay otro plazo de cuatro años en la ley y los abogados no se ponen de acuerdo, así que no se arriesgue: resuelva o demande antes de dos años.',
   '<b>Tener la mayor parte de la culpa termina el reclamo.</b> Si se determina que usted tuvo más del 50% de la culpa, no recupera nada.',
   '<b>Cuidado con quién negocia por usted.</b> Los reguladores de Florida consideran que quien negocia un reclamo por usted a cambio de pago puede necesitar licencia de ajustador público. Divi Copilot AI no negocia: usted envía las cartas.'],
  [('¿Puedo reclamar a mi propio seguro en Florida?', 'En general no. En Siegle v. Progressive (2002), la Corte Suprema de Florida decidió que la promesa de “reparar o reemplazar” no incluye la pérdida de valor.'),
   ('¿Cuánto tiempo tengo en Florida?', 'Cuente con dos años desde el accidente, por la reforma de 2023.')],
  [('Florida Senate: CS/CS/HB 837 (2023) bill summary', 'https://www.flsenate.gov/Committees/BillSummaries/2023/html/837'), ('Florida Statutes §95.11', 'https://www.flsenate.gov/Laws/Statutes/2025/95.11'), ('American Bar Association: Florida tort reform, three key changes', 'https://www.americanbar.org/groups/litigation/resources/newsletters/mass-torts/florida-tort-reform-three-key-changes/')]),
 ('arizona', 'Arizona', 'Se puede reclamar',
  'Arizona permite reclamar el valor disminuido al conductor que causó el accidente. Su límite de reclamos menores es bajo, así que revise dónde presentar el caso.',
  [('A la aseguradora del culpable', 'Sí', 'Farmers v. R.B.L. Inv. (1983)'), ('A su propia aseguradora', 'No', 'Johnson v. State Farm (1988)'),
   ('Plazo para demandar', '2 años', 'Daños a la propiedad, A.R.S. § 12-542'), ('Límite de reclamos menores', '$3,500 a $5,000', 'Corte de justicia; las fuentes no coinciden'), ('Si usted tuvo parte de la culpa', 'Se reduce, no se pierde', 'Culpa comparativa pura')],
  ['<b>Costo de reparación más la pérdida de valor comprobada.</b> Los tribunales de Arizona permiten el costo de reparación más cualquier pérdida de valor que usted pueda probar, y también la pérdida de uso.',
   '<b>Revise el límite de reclamos menores.</b> La ley fija $3,500 en la división de reclamos menores; algunas guías dicen $5,000. Los reclamos más grandes pueden ir al registro civil normal de la corte de justicia.'],
  [('¿Arizona permite reclamar el valor disminuido?', 'Sí, a la aseguradora del conductor culpable: costo de reparación más la pérdida de valor comprobada, y la pérdida de uso.'),
   ('¿Cuánto tiempo tengo en Arizona?', 'Dos años desde el accidente, según A.R.S. § 12-542.')],
  [MWL, SL, NOLO, JUSTIA]),
 ('illinois', 'Illinois', 'Se puede reclamar',
  'Illinois tiene uno de los plazos más largos del país para daños a la propiedad, y sus tribunales permiten el valor disminuido además del costo de reparación.',
  [('A la aseguradora del culpable', 'Sí', 'Trailmobile v. Higgs (1973)'), ('A su propia aseguradora', 'No', 'Sims v. Allstate (Ill. App. 2006)'),
   ('Plazo para demandar', '5 años', '735 ILCS 5/13-205'), ('Límite de reclamos menores', '$10,000', 'Reclamos menores de la corte de circuito'), ('Si usted tuvo parte de la culpa', 'Más del 50% = nada', 'Culpa comparativa modificada')],
  ['<b>Costo de reparación más la pérdida de valor.</b> Los tribunales de Illinois permiten el costo de reparación, la pérdida de uso y, si el carro vale menos después de la reparación, la diferencia de valor.',
   '<b>Cinco años para demandar.</b> Es mucho tiempo, pero los precios de carros como el suyo cambian rápido; ponga precio a su carro pronto.'],
  [('¿Illinois permite reclamar el valor disminuido?', 'Sí, a la aseguradora del conductor culpable: costo de reparación, pérdida de uso y la baja del valor de mercado.'),
   ('¿Cuánto tiempo tengo en Illinois?', 'Cinco años desde el accidente, según 735 ILCS 5/13-205.')],
  [MWL, SL, NOLO, JUSTIA]),
 ('new-york', 'Nueva York', 'Difícil de ganar',
  'Nueva York es el más difícil de los estados grandes para el valor disminuido. Esta es la regla de los tribunales, la excepción, y lo que todavía puede hacer.',
  [('Indemnización de la corte después de una reparación completa', 'En general, no', 'Freitas v Ahmed (4th Dept 2024)'), ('Excepción', 'Carros raros o que suben de valor', 'Franklin Corp. v Prahler (2011)'),
   ('Plazo para demandar', '3 años', 'CPLR 214'), ('Límite de reclamos menores', '$10,000 en la ciudad de Nueva York', '$5,000 en cortes de ciudad; $3,000 en cortes de pueblo'), ('Si usted tuvo parte de la culpa', 'Se reduce, no se pierde', 'Culpa comparativa pura, CPLR 1411')],
  ['<b>La regla de los tribunales.</b> Nueva York mide el daño al carro como lo menor entre el costo de reparación y la baja de valor. En 2024, en Freitas v Ahmed, se decidió que si la reparación deja bien el carro, el dueño no puede cobrar además el menor precio de reventa.',
   '<b>La excepción es estrecha.</b> Aplica a bienes que subían de valor, como un carro de colección.',
   '<b>Todavía puede pedirlo.</b> Algunas aseguradoras hacen un pequeño pago si se lo piden por escrito, pero usted tiene poca ventaja.'],
  [('¿Nueva York permite reclamar el valor disminuido?', 'Los tribunales de apelación de Nueva York en general no conceden la pérdida de valor de reventa después de una reparación completa (Freitas v Ahmed, 2024), salvo carros raros o de colección.'),
   ('¿Cuál es el límite de reclamos menores en Nueva York?', 'Hasta $10,000 en la ciudad de Nueva York, $5,000 en cortes de ciudad y $3,000 en cortes de pueblo.')],
  [('Freitas v Ahmed, 2024 NY Slip Op 01628', 'https://www.nycourts.gov/reporter/3dseries/2024/2024_01628.htm'), ('NY Courts: Small claims guide for NYC', 'https://www.nycourts.gov/COURTS/nyc/smallclaims/pdfs/smallclaims.pdf'), ('NY Courts: Guide to small claims in city, town and village courts', 'https://www.nycourts.gov/legacypdfs/courthelp/pdfs/smallclaimshandbook.pdf')]),
 ('georgia', 'Georgia', 'Se puede reclamar a ambas aseguradoras',
  'En Georgia nació la fórmula 17c, y es el estado más favorable para el valor disminuido: puede reclamar a la aseguradora del conductor culpable o a la suya.',
  [('A la aseguradora del culpable', 'Sí', 'Perma Ad Ideas v. Mayville (1981)'), ('A su propia aseguradora', 'Sí', 'State Farm v. Mabry (Ga. 2001)'),
   ('Plazo para demandar', '4 años', 'Daños a la propiedad, O.C.G.A. § 9-3-31'), ('Límite de reclamos menores', '$15,000', 'Corte de magistrados'), ('Si usted tuvo parte de la culpa', '50% o más = nada', 'Culpa comparativa modificada')],
  ['<b>Su propia póliza lo cubre.</b> En Mabry, la Corte Suprema de Georgia decidió que las aseguradoras deben pagar el valor disminuido junto con la reparación, aunque usted no lo pida.',
   '<b>La fórmula 17c no es obligatoria.</b> Usarla no es mala fe de la aseguradora, pero usted puede rechazar el número y probar una pérdida mayor.',
   '<b>Plazo largo y límite alto.</b> Cuatro años para demandar y $15,000 en la corte de magistrados.'],
  [('¿Puedo reclamar a mi propio seguro en Georgia?', 'Sí. Según State Farm v. Mabry (2001), las aseguradoras de Georgia deben pagar el valor disminuido junto con la reparación. También puede reclamar a la aseguradora del culpable.'),
   ('¿Cuánto tiempo tengo en Georgia?', 'Cuatro años desde el accidente, según O.C.G.A. § 9-3-31.')],
  [MWL, ('State Farm v. Mabry, 274 Ga. 498 (2001)', 'https://law.justia.com/cases/georgia/supreme-court/2001/s01a0982-1.html'), SL, NOLO, JUSTIA]),
 ('new-mexico', 'Nuevo México', 'Se puede reclamar',
  'Nuevo México permite recuperar el valor que el carro pierde después de la reparación, con un tope, y la culpa parcial solo reduce lo que recibe.',
  [('A la aseguradora del culpable', 'Sí', 'Hubbard v. Albuquerque Truck Ctr. (1998)'), ('A su propia aseguradora', 'No', 'Davis v. Farmers Ins. Co. of Ariz. (2006)'),
   ('Plazo para demandar', '4 años', 'N.M. Stat. § 37-1-4'), ('Límite de reclamos menores', '$10,000', 'Corte de magistrados; Corte Metropolitana en Albuquerque'), ('Si usted tuvo parte de la culpa', 'Se reduce, no se pierde', 'Culpa comparativa pura, Scott v. Rizzo (1981)')],
  ['<b>Hay un tope.</b> Se recupera lo menor entre (1) la reparación más la depreciación que queda después y (2) la baja del valor de mercado.',
   '<b>La culpa parcial no termina el reclamo.</b> Nuevo México usa culpa comparativa pura.'],
  [('¿Nuevo México permite reclamar el valor disminuido?', 'Sí, a la aseguradora del conductor culpable, con el tope de la baja del valor de mercado.'), ('¿Cuánto tiempo tengo?', 'Cuatro años, según N.M. Stat. § 37-1-4.')],
  [("Hubbard v. Albuquerque Truck Center (N.M. Ct. App. 1998), FindLaw", "https://caselaw.findlaw.com/nm-court-of-appeals/1007092.html"), ("Davis v. Farmers Ins. Co. of Arizona, 2006-NMCA-099, NMOneSource", "https://nmonesource.com/nmos/nmca/en/371524/1/document.do"), ("N.M. Stat. § 37-1-4, Justia", "https://law.justia.com/codes/new-mexico/2021/chapter-37/article-1/section-37-1-4"), ("N.M. Stat. § 35-3-3 (magistrate court jurisdiction), Justia", "https://law.justia.com/codes/new-mexico/2019/chapter-35/article-3/section-35-3-3/"), ("N.M. Stat. § 34-8A-3 (metropolitan court jurisdiction), Justia", "https://law.justia.com/codes/new-mexico/2020/chapter-34/article-8a/section-34-8a-3/"), ("Scott v. Rizzo (N.M. 1981), Justia", "https://law.justia.com/cases/new-mexico/supreme-court/1981/96-n-m-682.html")]),
 ('nevada', 'Nevada', 'Se puede reclamar',
  'La División de Seguros de Nevada dice que la pérdida de valor puede pagarse en un reclamo a la póliza del conductor culpable, según las circunstancias.',
  [('A la aseguradora del culpable', 'Sí, según el caso', 'Guía de autos 2024 de la División de Seguros de Nevada'), ('A su propia aseguradora', 'No', 'Depende de su póliza'),
   ('Plazo para demandar', '3 años', 'Nev. Rev. Stat. § 11.190(3)(c)'), ('Límite de reclamos menores', '$10,000', 'Corte de justicia, NRS § 73.010'), ('Si usted tuvo parte de la culpa', 'Más del 50% = nada', 'NRS § 41.141')],
  ['<b>Puede declarar el valor usted mismo.</b> En Dugan v. Gotsopoulos (2001), la Corte Suprema de Nevada decidió que el dueño puede declarar el valor del carro sin perito, y que Kelley Blue Book es admisible.',
   '<b>Pérdida de uso sin haber rentado.</b> El mismo caso permite cobrar la pérdida de uso con el costo razonable de una renta, aunque usted no haya rentado un carro.'],
  [('¿Nevada permite reclamar el valor disminuido?', 'Sí, en un reclamo a la aseguradora del conductor culpable, según las circunstancias.'), ('¿Cuánto tiempo tengo?', 'Tres años, según NRS § 11.190.')],
  [("Nevada Division of Insurance: 2024 Auto Guide", "https://doi.nv.gov/uploadedFiles/doi.nv.gov/Content/Consumers/Automobile_Insurance/2024_Auto_Guide_FINAL.pdf"), ("Dugan v. Gotsopoulos (Nev. 2001) (FindLaw)", "https://caselaw.findlaw.com/court/nv-supreme-court/1366797.html"), ("Matthiesen, Wickert & Lehrer: Nevada law summary (diminution of value)", "https://www.mwl-law.com/state/nevada"), ("Nev. Rev. Stat. § 11.190 (Justia, 2024)", "https://law.justia.com/codes/nevada/chapter-11/statute-11-190"), ("Nev. Rev. Stat. ch. 73 (Nevada Legislature)", "https://www.leg.state.nv.us/nrs/nrs-073.html"), ("Nev. Rev. Stat. § 41.141 (Justia, 2024)", "https://law.justia.com/codes/nevada/chapter-41/statute-41-141")]),
 ('colorado', 'Colorado', 'Se puede reclamar',
  'Los tribunales de Colorado miden el daño al carro como la baja de su valor antes y después del choque, y han aceptado evidencia de que el carro perdió valor por el accidente.',
  [('A la aseguradora del culpable', 'Sí', 'Trujillo v. Wilson (Colo. 1948)'), ('A su propia aseguradora', 'Depende de la póliza', 'Hyden v. Farmers Ins. Exch. (2000)'),
   ('Plazo para demandar', '3 años', 'C.R.S. § 13-80-101(1)(n)'), ('Límite de reclamos menores', '$7,500', 'Corte del condado, división de reclamos menores'), ('Si usted tuvo parte de la culpa', '50% o más = nada', 'C.R.S. § 13-21-111(1)')],
  ['<b>No hay ley de seguros sobre esto.</b> La División de Seguros de Colorado dice que ninguna ley de seguros del estado trata el valor disminuido, así que los reclamos se basan en decisiones de los tribunales.',
   '<b>Tres años para choques de auto.</b> Más que el plazo de dos años de muchos otros daños.'],
  [('¿Colorado permite reclamar el valor disminuido?', 'Sí, a la aseguradora del conductor culpable: la baja de valor antes y después del choque.'), ('¿Cuánto tiempo tengo?', 'Tres años para daños a la propiedad por un vehículo, según C.R.S. § 13-80-101.')],
  [("Diminution in Value in All 50 States, Matthiesen, Wickert & Lehrer (law firm survey)", "https://www.mwl-law.com/wp-content/uploads/2018/02/DIMINUTION-OF-VALUE-IN-ALL-50-STATES-00220869x9EBBF.pdf"), ("Hyden v. Farmers Ins. Exchange (Colo. App. 2000), vLex", "https://case-law.vlex.com/vid/hyden-v-farmers-ins-892990267"), ("C.R.S. § 13-80-101, Colorado Public Law", "https://colorado.public.law/statutes/crs_13-80-101"), ("Small Claims information, Colorado Judicial Branch", "https://www.coloradojudicial.gov/sites/default/files/2026-10/SmallClaimsInfoFor%20Website2026.pdf"), ("C.R.S. § 13-21-111, Colorado Public Law", "https://colorado.public.law/statutes/crs_13-21-111"), ("Auto Insurance, Colorado Division of Insurance", "https://doi.colorado.gov/insurance-products/auto-insurance"), ("Goodyear Tire & Rubber Co. v. Holmes, No. 07SC263 (Colo. 2008)", "https://coloradojudicial.gov/sites/default/files/2024-05/07SC263.pdf")]),
 ('new-jersey', 'Nueva Jersey', 'Se puede reclamar, con prueba',
  'En Nueva Jersey, un tribunal de apelación decidió que la pérdida de valor por el historial de accidente se puede cobrar al culpable, aun después de una reparación completa, si se prueba bien.',
  [('A la aseguradora del culpable', 'Sí, con prueba suficiente', 'Fin. Servs. Vehicle Tr. v. Panter (2019)'), ('A su propia aseguradora', 'No', 'Kieffer v. High Point Ins. Co. (2011)'),
   ('Plazo para demandar', '6 años', 'N.J.S.A. 2A:14-1'), ('Límite de reclamos menores', '$5,000', 'Sección de reclamos menores, Parte Civil Especial'), ('Si usted tuvo parte de la culpa', 'Más del 50% = nada', 'N.J.S.A. 2A:15-5.1')],
  ['<b>La “letra escarlata” se puede cobrar.</b> En Panter (2019), el tribunal dijo que la pérdida de valor por el historial de accidente no es demasiado especulativa, pero hay que probarla con evidencia competente.',
   '<b>Seis años para demandar,</b> uno de los plazos más largos del país.'],
  [('¿Nueva Jersey permite reclamar el valor disminuido?', 'Sí, a la aseguradora del conductor culpable, si se prueba con evidencia suficiente (Panter, 2019).'), ('¿Cuánto tiempo tengo?', 'Seis años, según N.J.S.A. 2A:14-1.')],
  [("Financial Services Vehicle Trust v. Panter, App. Div. opinion (Feb. 28, 2019)", "https://www.njcourts.gov/system/files/court-opinions/2019/a2142-17a2691-17a2709-17a3487-17.pdf"), ("Kieffer v. High Point Ins. Co. (App. Div. 2011), Leagle", "https://www.leagle.com/decision/innjco20110830301"), ("Marshall Dennehey case alert on Kieffer v. High Point", "https://marshalldennehey.com/articles/where-it-explicitly-excluded-diminution-value-coverage-insurance-policys-exclusionary"), ("N.J.S.A. 2A:14-1, Justia", "https://law.justia.com/codes/new-jersey/title-2a/section-2a-14-1/"), ("N.J. Courts FAQ: What is small claims court?", "https://www.njcourts.gov/faq/what-small-claims-court"), ("N.J.S.A. 2A:15-5.1, Justia", "https://law.justia.com/codes/new-jersey/title-2a/section-2a-15-5-1/"), ("N.J. Courts FAQ: What is the Special Civil Part?", "https://www.njcourts.gov/faq/what-special-civil-part")]),
]
for st in ES_ST: es_state(*st)

# Spanish state index
cards = ''.join('<a class="scard" href="/es/valor-disminuido/%s"><h2>%s</h2><p>%s</p><span class="go">Ver guía →</span></a>' % (st[0], st[1], st[2]) for st in ES_ST)
page('/es/valor-disminuido',
  'Valor disminuido por estado: guías en español | Divi Copilot AI',
  'Guías en español para reclamar el valor disminuido de su carro en Texas, California, Florida, Arizona, Illinois, Nueva York, Georgia, Nuevo México, Nevada, Colorado y Nueva Jersey.',
  'Valor disminuido por estado',
  'Las reglas cambian de un estado a otro: si se puede reclamar, el plazo, el límite de la corte de reclamos menores y qué pasa si usted tuvo parte de la culpa. Elija su estado.',
  'Su estado no está en la lista',
  'Tenemos guías en inglés para los 50 estados. La revisión gratis también le muestra las reglas de su estado en español.',
  '<div class="sgrid">' + cards + '</div><p style="margin-top:18px">Otros estados: <a href="/diminished-value" lang="en">guías en inglés para los 50 estados</a>.</p>',
  ES_ASIDE, [MWL], [('Guía de valor disminuido', '/es/guia-valor-disminuido'), ('Plazos por estado', '/es/plazos-por-estado'), ('Fórmula 17c', '/es/formula-17c'), ('Carta de reclamo', '/es/carta-de-reclamo')],
  [('Inicio', '/es'), ('Por estado', None)], lang='es',
  alt=[('en', '/diminished-value'), ('es', '/es/valor-disminuido'), ('x-default', '/diminished-value')])

# Spanish 17c
CALC17_ES = CALC17.replace('Try the 17c math', 'Pruebe la cuenta de la 17c').replace('Car value (USD)', 'Valor del carro (USD)').replace('>Damage<', '>Daño<').replace('>Miles<', '>Millas<') \
  .replace('Severe structural', 'Estructural severo').replace('Major structural and panel', 'Estructural y de paneles mayor').replace('Moderate structural and panel', 'Estructural y de paneles moderado').replace('Minor structural or panel', 'Estructural o de paneles menor').replace('No structural damage', 'Sin daño estructural') \
  .replace("'10% cap '", "'Tope del 10%: '").replace("' × damage '", "' × daño '").replace("' × mileage '", "' × millaje '").replace("'. A reported accident at this damage level often costs '", "'. Un accidente reportado con este daño suele costar '") \
  .replace("'% of the car’s value on the market, about '", "'% del valor del carro en el mercado, unos '").replace("' to '", "' a '").replace("'Enter the car’s value.'", "'Escriba el valor del carro.'").replace("toLocaleString('en-US')", "toLocaleString('en-US')")
page('/es/formula-17c',
  'La fórmula 17c: cómo calculan el valor disminuido las aseguradoras | Divi Copilot AI',
  'Qué es la fórmula 17c del valor disminuido, de dónde viene (Mabry v. State Farm), cómo funciona cada multiplicador y por qué suele dar poco. Con calculadora.',
  'La fórmula 17c, explicada',
  'Si la aseguradora le ofreció poco por el valor que perdió su carro, es muy probable que haya usado la fórmula “17c”. Aquí le explicamos de dónde viene, cómo se calcula y por qué suele dar mucho menos de lo que los compradores realmente descuentan por un accidente.',
  'En una línea',
  'La 17c pone un tope del 10% del valor del carro y luego lo reduce dos veces: por el daño y por el millaje. Con más de 100,000 millas, no paga nada.',
  f"""<h2>De dónde viene la 17c</h2>
<p>En 2001, la Corte Suprema de Georgia decidió en <i>State Farm v. Mabry</i> que las pólizas de State Farm en Georgia cubrían el valor disminuido después de la reparación. {S(1)} Luego un tribunal ordenó a State Farm usar una fórmula para evaluarlo, y State Farm sigue usándola en Georgia. {S(2)} El nombre viene del párrafo 17(c) de esa orden. Otras aseguradoras de otros estados adoptaron el mismo método.</p>
<p>Nunca fue una medida del valor de mercado. En 2022, un tribunal federal de apelaciones negó el estatus de demanda colectiva en un caso contra State Farm por la 17c, porque no se demostró que la fórmula <i>siempre</i> diera de menos. {S(3)} Eso deja espacio para demostrar, con evidencia, que dio de menos en <i>su</i> caso.</p>
<h2>Cómo se calcula</h2>
<ol class="steps2"><li><b>Base: 10% del valor del carro</b>El proceso de State Farm empieza con una pérdida base del diez por ciento del valor antes del choque. {S(4)} Es un tope: nada de lo que sigue lo puede subir.</li>
<li><b>Multiplicador de daño, de 1.00 a 0.00</b>Daño estructural severo mantiene toda la base; daño menor, una cuarta parte; sin daño estructural, nada.</li>
<li><b>Multiplicador de millaje, de 1.00 a 0.00</b>Con menos de 20,000 millas se mantiene todo; luego baja 0.20 por cada 20,000 millas. Con 100,000 millas o más, el resultado es $0.</li></ol>
{CALC17_ES}
<p>Ejemplo real: una carta de State Farm publicada, para un carro de $19,925, aplicó un modificador de daño del 10% y uno de millaje del 21%, y ofreció $41.84. {S(5)}</p>
<h2>Por qué la 17c suele dar poco</h2>
<ul><li><b>El tope del 10%.</b> La pérdida real de un carro con reparaciones estructurales suele pasar del 10%, pero la 17c nunca paga más.</li>
<li><b>Dos recortes seguidos.</b> Un daño moderado en un carro con 50,000 millas se queda con solo el 30% del tope.</li>
<li><b>No mira el mercado.</b> La fórmula no pregunta cuánto pagan los compradores por un carro como el suyo con un accidente en el historial.</li></ul>
<h2>Cómo responder a una oferta 17c</h2>
<p>No discuta los multiplicadores: reemplace la fórmula con evidencia del mercado. Carros como el suyo en venta cerca de usted, la factura que muestra la reparación estructural y una carta que pida el cálculo completo. Vea la <a href="/es/carta-de-reclamo">carta de ejemplo</a>.</p>""",
  ES_ASIDE,
  [('Justia: Baker v. State Farm (M.D. Ga. 2021), discussing Mabry', 'https://law.justia.com/cases/federal/district-courts/georgia/gamdce/4:2019cv00014/109259/34/'),
   ('Repairer Driven News: court order in Baker v. State Farm (PDF)', 'https://www.repairerdrivennews.com/wp-content/uploads/2021/09/05314174443.pdf'),
   ('Insurance Journal: appeals court on State Farm’s use of 17(c) (2022)', 'https://www.insurancejournal.com/news/southeast/2022/09/28/687040.htm'),
   ('Justia: Baker v. State Farm, State Farm’s 17(c) process', 'https://law.justia.com/cases/federal/district-courts/georgia/gamdce/4:2019cv00014/109259/34/'),
   ('Diminished Value of Georgia: published State Farm 17c letter (PDF)', 'https://diminishedvalueofgeorgia.com/wp-content/uploads/State-Farm-17c-Letter.pdf')],
  [('Carta de reclamo', '/es/carta-de-reclamo'), ('Plazos por estado', '/es/plazos-por-estado'), ('Por estado', '/es/valor-disminuido'), ('Guía de valor disminuido', '/es/guia-valor-disminuido')],
  [('Inicio', '/es'), ('Guía', '/es/guia-valor-disminuido'), ('Fórmula 17c', None)], lang='es',
  alt=[('en', '/17c-formula'), ('es', '/es/formula-17c'), ('x-default', '/17c-formula')])

# Spanish demand letter
page('/es/carta-de-reclamo',
  'Carta de reclamo por valor disminuido: ejemplo gratis | Divi Copilot AI',
  'Ejemplo gratis de una carta de reclamo por valor disminuido a la aseguradora del conductor culpable, explicada en español. Qué incluir y qué enviar con ella.',
  'Carta de reclamo por valor disminuido: ejemplo gratis',
  'La carta va en inglés, porque la lee un ajustador de una aseguradora de EE. UU. Aquí está un ejemplo real y lo que dice cada parte en español, para que sepa exactamente qué está enviando.',
  'Lo que hace que funcione',
  'Una cantidad exacta, evidencia del valor de su carro antes del choque y una petición del cálculo completo de la aseguradora por escrito.',
  """<h2>Qué dice cada parte</h2>
<ol class="steps2"><li><b>El reclamo</b>Usted reclama el valor disminuido de su carro, dañado en el accidente que causó el asegurado de ellos.</li>
<li><b>La reparación</b>El carro ya se reparó, pero el accidente aparece en su historial y vale menos en el mercado. Esa pérdida es parte del daño.</li>
<li><b>El daño estructural</b>La lista de reparaciones que los compradores consideran daño estructural.</li>
<li><b>El valor antes del choque</b>El precio medio de carros comparables en venta cerca de usted, con ejemplos adjuntos.</li>
<li><b>La cantidad que pide</b>El valor disminuido más otros gastos, como la pérdida de uso.</li>
<li><b>Si no están de acuerdo</b>Les pide el método y cada cifra por escrito, y que respondan en 30 días.</li></ol>
<h2>El ejemplo (en inglés, como se envía)</h2>
<pre lang="en" style="white-space:pre-wrap;font-family:Georgia,'Times New Roman',serif;font-size:15px;line-height:1.55;background:var(--bg);border:1px solid var(--line);border-radius:12px;padding:18px">__LETTER__</pre>
<h2>Qué enviar con la carta</h2>
<ul><li>El presupuesto y la factura final de la reparación</li><li>Fotos del daño</li><li>Carros comparables en venta cerca de usted</li><li>Recibos de otros gastos, como grúa o renta de carro</li></ul>
<h2>Después de enviarla</h2>
<p>Espere una contraoferta, muchas veces con la <a href="/es/formula-17c">fórmula 17c</a>. Respóndala por escrito. Si no avanza, el siguiente paso es un aviso final y luego la corte de reclamos menores; vea los <a href="/es/plazos-por-estado">plazos por estado</a>. Con el informe de $49, las cartas se llenan con los datos de su carro y anuncios reales de su zona.</p>""".replace('__LETTER__', LETTER_TXT),
  ES_ASIDE, [MWL],
  [('Fórmula 17c', '/es/formula-17c'), ('Plazos por estado', '/es/plazos-por-estado'), ('Por estado', '/es/valor-disminuido'), ('Guía de valor disminuido', '/es/guia-valor-disminuido')],
  [('Inicio', '/es'), ('Guía', '/es/guia-valor-disminuido'), ('Carta de reclamo', None)], lang='es',
  alt=[('en', '/diminished-value-demand-letter'), ('es', '/es/carta-de-reclamo'), ('x-default', '/diminished-value-demand-letter')])

# Spanish deadlines
ES_NAMES = {'District of Columbia': 'Distrito de Columbia', 'Hawaii': 'Hawái', 'Louisiana': 'Luisiana', 'Michigan': 'Míchigan', 'Mississippi': 'Misisipi', 'Missouri': 'Misuri', 'New Hampshire': 'Nuevo Hampshire', 'New Jersey': 'Nueva Jersey', 'New Mexico': 'Nuevo México', 'New York': 'Nueva York', 'North Carolina': 'Carolina del Norte', 'North Dakota': 'Dakota del Norte', 'Oregon': 'Oregón', 'Pennsylvania': 'Pensilvania', 'South Carolina': 'Carolina del Sur', 'South Dakota': 'Dakota del Sur', 'Tennessee': 'Tennessee', 'Virginia': 'Virginia', 'West Virginia': 'Virginia Occidental'}
ES_HAVE = {st[0] for st in ES_ST}
_sc = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'small-claims.json')))
ES_ROWS = ''.join('<tr><td><a href="%s">%s</a></td><td>%s</td><td>%s</td></tr>' % (
    ('/es/valor-disminuido/' + (v.get('guide') or k.lower().replace(' ', '-'))) if (v.get('guide') or k.lower().replace(' ', '-')) in ES_HAVE else '/diminished-value/' + (v.get('guide') or k.lower().replace(' ', '-')),
    ES_NAMES.get(k, k), (str(v['years']) + ' años') if v.get('years') else 'Ver guía',
    ('$' + format(v['limit'], ',')) if isinstance(v.get('limit'), int) else (v.get('limit') or 'Varía')) for k, v in sorted(_sc.items(), key=lambda kv: ES_NAMES.get(kv[0], kv[0])))
page('/es/plazos-por-estado',
  'Plazos para reclamar el valor disminuido por estado | Divi Copilot AI',
  'Cuánto tiempo tiene para reclamar el valor disminuido de su carro en cada estado de EE. UU., y el máximo que puede pedir en la corte de reclamos menores.',
  'Plazos para reclamar por estado',
  'Un reclamo de valor disminuido al conductor culpable es un reclamo por daños a la propiedad, así que tiene un plazo para demandar. Si se le pasa, pierde el derecho. Estos son los plazos y los límites de reclamos menores de cada estado.',
  'Antes de esperar a la aseguradora',
  'El plazo corre mientras la aseguradora “revisa” su reclamo. Si se acerca, la corte de reclamos menores es su respaldo.',
  f"""<h2>Plazos y límites de reclamos menores</h2>
<p>El plazo es el tiempo que tiene para demandar por daños a la propiedad, contado desde el accidente en la mayoría de los estados. El límite es lo máximo que puede pedir en la corte de reclamos menores, donde normalmente no necesita abogado. Las reglas cambian y algunas tienen excepciones: abra la guía de su estado para ver la cita legal. {S(1)}</p>
<div style="overflow-x:auto"><table class="vt" style="table-layout:auto;min-width:360px"><thead><tr><th>Estado</th><th>Plazo</th><th>Límite de reclamos menores</th></tr></thead><tbody>{ES_ROWS}</tbody></table></div>
<p class="hint">Los estados con enlace en español tienen guía en español; los demás enlazan a la guía en inglés.</p>""",
  ES_ASIDE, [('Divi Copilot AI: state guides with statute citations (English)', 'https://dv-copilot.vercel.app/diminished-value')],
  [('Por estado', '/es/valor-disminuido'), ('Fórmula 17c', '/es/formula-17c'), ('Carta de reclamo', '/es/carta-de-reclamo'), ('Guía de valor disminuido', '/es/guia-valor-disminuido')],
  [('Inicio', '/es'), ('Plazos por estado', None)], lang='es',
  alt=[('en', '/diminished-value-deadlines'), ('es', '/es/plazos-por-estado'), ('x-default', '/diminished-value-deadlines')])

# Re-add the "why pay" sections (one of them lives on a generated page).
import os as _os, runpy as _runpy, sys as _sys
_sys.argv = [_sys.argv[0], _os.path.join(_os.path.dirname(_os.path.abspath(__file__)), '..', 'public')]
_runpy.run_path(_os.path.join(_os.path.dirname(_os.path.abspath(__file__)), 'add_value_sections.py'))
