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
                     "author": {"@type": "Organization", "name": "DV Copilot"}, "mainEntityOfPage": url}, ensure_ascii=False)
    src = ''.join(f'<li id="s{i}"><a href="{u}" rel="noopener">{t}</a></li>' for i, (t, u) in enumerate(sources, 1))
    oth = ''.join(f'<a href="{u}">{t}</a>' for t, u in others)
    crumb = ' / '.join(f'<a href="{u}">{t}</a>' if u else t for t, u in crumbs)
    es = lang == 'es'
    nav = ('<a href="/es" class="keep">Inicio</a><a href="/es/guia-valor-disminuido">Guía</a><a href="/total-loss-guide" lang="en">English</a><a class="pill" href="/total-loss-calculator#tlr">Informe</a>' if es else
           '<a href="/diminished-value-guide">Guide</a><a href="/total-loss-guide">Total loss</a><a href="/insurers" class="keep">Insurers</a><a href="/support">Help</a><a class="pill" href="/#check">Free check</a>')
    foot = ('''<footer class="band foot"><div class="wrap">
  <p>© 2026 DV Copilot · <a href="/es">Inicio</a> · <a href="/es/guia-valor-disminuido">Guía de valor disminuido</a> · <a href="/support">Ayuda</a></p>
  <p class="legal">DV Copilot es software de autoayuda, independiente y sin relación con ninguna aseguradora. No presentamos, negociamos ni manejamos reclamos, y no somos abogados, aseguradora, ajustadores ni tasadores. Nada aquí es asesoría legal. Revisado en diciembre de 2026.</p>
</div></footer>''' if es else '''<footer class="band foot"><div class="wrap">
  <div class="cols">
    <div><h4>DV Copilot</h4><p style="margin:0;max-width:40ch">Check your diminished value claim free, then get the market evidence and letters to answer a low offer. Flat $49.</p></div>
    <div><h4>Guides and tools</h4><ul><li><a href="/diminished-value-guide">Diminished value guide</a></li><li><a href="/diminished-value-offer-too-low">Offer too low? Answer 17c</a></li><li><a href="/diminished-value-appraisal">Do you need an appraisal?</a></li><li><a href="/total-loss-guide">Total loss guide</a></li><li><a href="/total-loss-calculator">Total loss calculator</a></li><li><a href="/sell-car-with-accident-history">Sell a repaired car</a></li><li><a href="/insurers">Guides by insurer</a></li><li><a href="/diminished-value">Guides by state</a></li></ul></div>
    <div><h4>Product</h4><ul><li><a href="/#check">Free check</a></li><li><a href="/report?demo=1">Sample value report</a></li><li><a href="/report?demo=tl">Sample total loss report</a></li><li><a href="/#pricing">Pricing</a></li><li><a href="/reviews">Customer reviews</a></li><li><a href="/guarantee">Our guarantee</a></li><li><a href="/support">Help and support</a></li></ul></div>
  </div>
  <p class="legal">DV Copilot is independent and not affiliated with any insurer named on this site. It provides information and self-help tools, is not a law firm, an insurer, a public adjuster or a licensed appraiser, and nothing here is legal advice. Last reviewed December 2026.</p>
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
{alt_links}<meta property="og:type" content="article"><meta property="og:title" content="{title}"><meta property="og:description" content="{desc}"><meta property="og:url" content="{url}"><meta property="og:site_name" content="DV Copilot">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@500;700&family=Inter:wght@400;500;600&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/site.css">
<style>.prose h2{{margin-top:36px}}.prose h2:first-child{{margin-top:0}}.callout{{border:1.5px solid var(--ink);border-radius:14px;padding:16px 18px;margin:20px 0;background:var(--bg)}}</style>
<script type="application/ld+json">{ld}</script>
<script defer src="/_vercel/insights/script.js"></script>
</head>
<body>
<header class="top">
  <a class="logo" href="{'/es' if es else '/'}"><i>DV</i>DV Copilot</a>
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
  'Car totaled? How to challenge the offer | DV Copilot',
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
  'Diminished value offer too low? Answer 17c | DV Copilot',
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
  'Do you need a diminished value appraisal? | DV Copilot',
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
  '<p>Free check first. Then, for a flat $49: local comparable listings, an estimate checker, three letters and a small claims kit. Full refund if we can’t find at least 5 comparable cars.</p><a class="cta" href="/#check">Start the free check</a><p style="margin:12px 0 0;font-size:14px"><a href="/report?demo=1">See a sample value report</a></p>',
  '<a class="cta" href="/#check">Check my claim, free</a>')
STEPS = lambda name: f'''<h2>How to claim diminished value from {name}</h2><ol class="steps2"><li><b>Use the claim already opened</b>Diminished value is part of the property damage claim against the at-fault driver’s policy. Have the claim number and adjuster’s name ready.</li><li><b>Wait for repairs to finish</b>Then collect the final invoice, the estimate with every line, and photos.</li><li><b>Price your car before the crash</b>Comparable listings near you are the evidence adjusters find hardest to dismiss.</li><li><b>Send a written demand</b>Ask for a specific amount and, if they disagree, for their full calculation in writing.</li><li><b>Answer the reply</b>Rebut a 17c offer point by point (see <a href="/diminished-value-offer-too-low">how to answer a low offer</a>). If they go quiet, send a final notice, then consider small claims court against their insured.</li></ol>'''
page('/insurers/geico',
  'GEICO diminished value and total loss claims | DV Copilot',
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
  'USAA diminished value claim for non-members | DV Copilot',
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
  'Pérdida total: cómo reclamar la oferta | DV Copilot',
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

# Re-add the "why pay" sections (one of them lives on a generated page).
import os as _os, runpy as _runpy, sys as _sys
_sys.argv = [_sys.argv[0], _os.path.join(_os.path.dirname(_os.path.abspath(__file__)), '..', 'public')]
_runpy.run_path(_os.path.join(_os.path.dirname(_os.path.abspath(__file__)), 'add_value_sections.py'))
