# Japan Car Help (English site for foreign residents). Run: python3 tools/gen_jch.py
import json, os
ROOT = os.path.join(os.path.dirname(__file__), '..', 'sites', 'japan-car-help')
SITE = 'https://japan-car-help.vercel.app'
NAME = 'Japan Car Help'
UPDATED = 'December 2026'
NAV = '<a href="/car-accident-japan">Accidents</a><a href="/license-conversion">License</a><a href="/car-insurance-japan">Insurance</a><a class="pill" href="/#calc">Kakuochi calculator</a>'
FOOT = f'''<footer class="band foot"><div class="wrap">
  <div class="cols">
    <div><h4>{NAME}</h4><p style="margin:0;max-width:40ch">Plain-English guides and free tools for foreign residents who drive in Japan.</p></div>
    <div><h4>Guides</h4><ul><li><a href="/car-accident-japan">After a car accident</a></li><li><a href="/diminished-value-japan">Diminished value (kakuochi)</a></li><li><a href="/license-conversion">Driving license and IDP</a></li><li><a href="/car-insurance-japan">Car insurance and shaken</a></li><li><a href="/selling-your-car-japan">Selling your car</a></li></ul></div>
    <div><h4>About</h4><ul><li><a href="/about">About, disclaimer and privacy</a></li><li><a href="https://kakuochi-navi.vercel.app/">日本語：格落ちナビ</a></li></ul></div>
  </div>
  <p class="legal">{NAME} is an independent information site. It is not a law firm, insurer, government office or licensed appraiser, and nothing here is legal advice. Rules change: always confirm with the official office. Last reviewed {UPDATED}.</p>
</div></footer>'''

def S(*n):
    return '<sup>' + ', '.join(f'<a href="#s{i}">{i}</a>' for i in n) + '</sup>'

def page(path, title, desc, h1, lede, body, sources=None, crumbs=None, alt_ja=None, script=''):
    url = SITE + ('' if path == '/' else path)
    src = ''
    if sources:
        src = '<section class="band"><div class="wrap prose"><h2>Sources</h2><ol class="src">' + ''.join(f'<li id="s{i}"><a href="{u}" rel="noopener">{t}</a></li>' for i, (t, u) in enumerate(sources, 1)) + f'</ol><p class="src">General information, not a prediction of your outcome. Last reviewed {UPDATED}.</p></div></section>'
    cr = ('<div class="crumbs">' + ' / '.join(f'<a href="{u}">{t}</a>' if u else t for t, u in crumbs) + '</div>') if crumbs else ''
    alt = f'<link rel="alternate" hreflang="en" href="{url}">\n<link rel="alternate" hreflang="ja" href="{alt_ja}">\n' if alt_ja else ''
    ld = json.dumps({"@context": "https://schema.org", "@type": "WebPage" if path == '/' else "Article", "name": title, "inLanguage": "en", "url": url})
    html = f'''<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>{title}</title>
<meta name="description" content="{desc}">
<link rel="canonical" href="{url}">
{alt}<meta property="og:type" content="website"><meta property="og:title" content="{title}"><meta property="og:description" content="{desc}"><meta property="og:url" content="{url}"><meta property="og:site_name" content="{NAME}">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@500;700&family=Inter:wght@400;500;600&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/site.css">
<style>.prose h2{{margin-top:36px}}.prose h2:first-child{{margin-top:0}}.callout{{border:1.5px solid var(--ink);border-radius:14px;padding:16px 18px;margin:20px 0;background:var(--bg)}}.prose table{{width:100%;border-collapse:collapse;font-size:15px}}.prose td,.prose th{{border-bottom:1px solid var(--line);padding:8px 6px;text-align:left;vertical-align:top}}.jp{{font-family:"Hiragino Sans","Noto Sans JP",sans-serif}}</style>
<script type="application/ld+json">{ld}</script>
<script defer src="/_vercel/insights/script.js"></script>
</head>
<body>
<header class="top">
  <a class="logo" href="/"><i>JP</i>{NAME}</a>
  <nav>{NAV}</nav>
</header>
<main>
<section class="band"><div class="wrap">
  {cr}
  <h1 style="font-size:clamp(32px,5vw,52px);margin:8px 0 14px;max-width:20ch">{h1}</h1>
  <p class="lede" style="font-size:18px;color:var(--mut);max-width:62ch">{lede}</p>
</div></section>
{body}
{src}
</main>
{FOOT}
{script}
<script src="/chat-config.js"></script>
<script src="/chat.js" defer></script>
</body>
</html>
'''
    out = os.path.join(ROOT, 'index.html' if path == '/' else path.strip('/') + '.html')
    open(out, 'w').write(html)
    print('wrote', out)

PARTNERS = '''<section class="band soft" id="partners" hidden><div class="wrap">
  <h2 style="font-size:clamp(22px,3vw,30px)">Services that can help <small style="font-size:13px;color:var(--mut);font-weight:400">Ad</small></h2>
  <div class="pgrid" id="pgrid"></div>
  <p class="src">These are affiliate links: we may earn a commission if you sign up. It doesn’t change our guides or the calculator.</p>
</div></section>
<script src="/partners.js"></script>
<script>(function(){const P=window.JCH_PARTNERS||[],g=document.getElementById('pgrid');const L=P.filter(p=>p.url);if(!L.length)return;for(const p of L){const a=document.createElement('a');a.className='pcard';a.href=p.url;a.rel='sponsored noopener';a.target='_blank';const b=document.createElement('b');b.textContent=p.title;const s=document.createElement('span');s.textContent=p.desc;a.append(b,s);g.append(a);}document.getElementById('partners').hidden=false;})();</script>
<style>.pgrid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,260px),1fr));gap:14px;margin:14px 0}.pcard{display:block;border:1.5px solid var(--line);border-radius:14px;padding:16px;background:var(--bg);text-decoration:none;color:var(--ink)}.pcard b{display:block;margin-bottom:6px}.pcard span{font-size:14px;color:var(--mut)}</style>'''

CALC = '''<section class="band soft" id="calc"><div class="wrap">
  <div class="kgrid">
    <form class="kpanel" id="kf" onsubmit="return false">
      <h2>Was your car hit? Estimate your diminished value (kakuochi)</h2>
      <div class="kg">
        <div><label for="repair">Repair cost (yen)</label><input id="repair" inputmode="numeric" value="800,000"></div>
        <div><label for="years">Time since first registration</label><select id="years"><option value="0.5">Under 1 year</option><option value="1.5" selected>1–2 years</option><option value="2.5">2–3 years</option><option value="4">3–5 years</option><option value="6">5–7 years</option><option value="9">Over 7 years</option></select><div class="hint">On your shakensho (車検証): 初度登録年月</div></div>
        <div><label for="km">Mileage (km)</label><input id="km" inputmode="numeric" value="20,000"></div>
        <div><label for="type">Type of car</label><select id="type"><option value="import">Imported or luxury Japanese car</option><option value="popular" selected>Popular Japanese model</option><option value="other">Other Japanese car or kei car</option></select></div>
        <div class="full"><label for="frame">Was the frame (body structure) repaired?</label><select id="frame"><option value="yes">Yes: the car now has a repair history (修復歴)</option><option value="unknown" selected>Not sure</option><option value="no">No: only outer panels like the bumper or a door</option></select><div class="hint">Look for サイドメンバー, ピラー or フロアパネル on the repair invoice.</div></div>
        <div class="full"><label for="fault">Fault split (other driver : you)</label><select id="fault"><option value="0" selected>100 : 0 (not your fault)</option><option value="10">90 : 10</option><option value="20">80 : 20</option><option value="30">70 : 30</option><option value="40">60 : 40</option></select></div>
      </div>
    </form>
    <aside class="kres" aria-live="polite">
      <div class="kk">Rough diminished value</div>
      <div class="kbig" id="amt">—</div>
      <div class="kpct" id="pct"></div>
      <div class="klevel" id="lvl"></div>
      <ul class="kwhy" id="why"></ul>
      <a class="cta" href="/diminished-value-japan" style="margin-top:8px">How to claim it</a>
      <p class="hint" style="margin-top:12px">Our own rule of thumb from published court cases. Insurers and courts may decide differently.</p>
    </aside>
  </div>
</div></section>
<style>
.kgrid{display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,.9fr);gap:22px;align-items:start}
@media(max-width:860px){.kgrid{grid-template-columns:minmax(0,1fr)}}
.kpanel{border:1.5px solid var(--line);border-radius:16px;padding:20px;background:var(--bg)}
.kpanel h2{font-size:clamp(20px,2.6vw,26px);margin:0 0 14px}
.kg{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,220px),1fr));gap:12px 16px}.kg .full{grid-column:1/-1}
.kg label{display:block;font-weight:600;font-size:14px;margin-bottom:4px}
.kg input,.kg select{width:100%;min-height:48px;font-size:16px;border:1.5px solid var(--line);border-radius:10px;padding:8px 12px;background:var(--bg);color:var(--ink);font-family:inherit}
.hint{font-size:13px;color:var(--mut);margin-top:4px}
.kres{border-radius:16px;padding:22px;background:#0b0c0c;color:#fff;position:sticky;top:84px}
@media(max-width:860px){.kres{position:static}}
.kk{font-size:14px;color:#b8f5d0;font-weight:700}.kbig{font:700 clamp(32px,5vw,50px)/1.1 "Space Grotesk",sans-serif;margin:6px 0}
.kpct{color:rgba(255,255,255,.82);font-size:15px}.klevel{margin:14px 0 6px;font-weight:700;font-size:17px}
.kwhy{margin:0 0 10px;padding-left:20px;font-size:15px;color:rgba(255,255,255,.88)}.kwhy li{margin-bottom:4px}
.kres .hint{color:rgba(255,255,255,.7)}.kres .cta{background:#b8f5d0;color:#0b0c0c;border-color:#b8f5d0}
</style>'''
CALC_JS = '''<script src="/calc.js"></script>
<script>
(function(){
  const $ = s => document.querySelector(s), num = v => Number(String(v).replace(/[^0-9]/g, '')) || 0;
  const yen = n => '¥' + n.toLocaleString('en-US');
  const LV = { high: 'Courts often accept claims like this', mid: 'A claim may be accepted', low: 'Hard to get accepted', verylow: 'Hard to get accepted' };
  function calc(){
    const e = KakuochiCalc.estimate({ repair: num($('#repair').value), years: Number($('#years').value), km: num($('#km').value), type: $('#type').value, frame: $('#frame').value, myFault: Number($('#fault').value) });
    $('#amt').textContent = e.high ? (e.low ? yen(e.low) + ' – ' + yen(e.high) : '¥0 – ' + yen(e.high)) : '¥0';
    $('#pct').textContent = Math.round(e.lo * 100) + '–' + Math.round(e.hi * 100) + '% of the repair cost' + (e.share < 1 ? ', less your share of fault' : '');
    $('#lvl').textContent = LV[e.level];
    const w = [], f = $('#frame').value;
    if (f === 'yes') w.push('A frame repair (修復歴) is the strongest factor in getting diminished value paid.');
    if (f === 'unknown') w.push('Check the repair invoice for frame parts. If there are any, the estimate goes up.');
    if (f === 'no') w.push('Claims for outer-panel repairs alone are often refused.');
    w.push(e.young ? 'The car is fairly new with low mileage, which helps.' : 'Older or high-mileage cars rarely get diminished value.');
    if (e.share < 1) w.push('Your share of fault reduces what the other side pays.');
    const ul = $('#why'); ul.textContent = ''; for (const t of w) { const li = document.createElement('li'); li.textContent = t; ul.append(li); }
  }
  document.querySelectorAll('#kf input, #kf select').forEach(el => { el.addEventListener('input', calc); el.addEventListener('change', calc); });
  for (const id of ['#repair', '#km']) $(id).addEventListener('blur', e => { const n = num(e.target.value); e.target.value = n ? n.toLocaleString('en-US') : ''; });
  calc();
})();
</script>'''

DV_SRC = [
    ('Daylight Law Office: What is diminished value (評価損) and how much is paid? (Japanese)', 'https://www.daylight-law.jp/accident/qa/qa197/'),
    ('Financial Field: Can you claim the drop in value after a rear-end collision? (Japanese)', 'https://financial-field.com/insurance/entry-525024'),
    ('Car-me: The correct definition of a repair-history car, 修復歴 (Japanese)', 'https://car-me.jp/satei/articles/10485'),
    ('CREX: Getting a diminished value certificate from JAAI (Japanese)', 'https://crexgroup.com/ja/car-kaitori/?p=1874'),
    ('Daylight Law Office: Time limits for accident damage claims (Japanese)', 'https://www.daylight-law.jp/accident/qa/qa206/'),
]

# ---------------------------------------------------------------- Home
page('/', f'Japan Car Help: car accidents, license and insurance for foreigners in Japan',
  'Plain-English help for foreign residents who drive in Japan: what to do after an accident, a free diminished value (kakuochi) calculator, license conversion and car insurance.',
  'Driving in Japan, explained in English',
  f'Japan has a record 4.28 million foreign residents, and the paperwork for cars is almost all in Japanese.{S(1)} Here’s what to do after an accident, how to claim the value your car lost, and how licenses and insurance work, in plain English.',
  CALC + f'''
<section class="band"><div class="wrap">
  <div class="others" style="margin-top:4px">
    <a href="/car-accident-japan">Had an accident? What to do, step by step</a>
    <a href="/diminished-value-japan">Diminished value (kakuochi): claim the lost value</a>
    <a href="/license-conversion">Converting your license (new 2025 rules)</a>
    <a href="/car-insurance-japan">Car insurance and shaken, explained</a>
    <a href="/selling-your-car-japan">Selling your car before you leave Japan</a>
  </div>
</div></section>''' + PARTNERS,
  sources=[('Nippon.com / Jiji Press: Foreign residents in Japan hit record 4.28 million (October 2026)', 'https://www.nippon.com/en/news/yjj2026101600225/foreign-residents-in-japan-hit-record-4-28-m.html')],
  alt_ja='https://kakuochi-navi.vercel.app/', script=CALC_JS)

# ---------------------------------------------------------------- Accident
page('/car-accident-japan', f'Car accident in Japan: what to do, step by step | {NAME}',
  'In a car accident in Japan? Call 110 even for minor crashes, get the accident certificate, deal with insurers, and know the time limits. A plain-English guide for foreigners.',
  'Had a car accident in Japan? Do this',
  'Japanese rules after an accident are strict and the paperwork matters later. Here’s the order to do things in.',
  f'''<section class="band soft"><div class="wrap prose">
  <h2>At the scene</h2>
  <ol class="steps2">
    <li><b>Stop, and help anyone injured</b>Call <b>119</b> for an ambulance if anyone is hurt.{S(1)}</li>
    <li><b>Call the police on 110, even for a minor crash</b>Reporting every accident is required by law in Japan, including property-only accidents.{S(2, 3)} If you don’t speak Japanese, tell the operator your nationality and language first.{S(4)}</li>
    <li><b>Don’t leave before the police arrive</b>Wait in a safe place nearby, then explain what happened and let them investigate.{S(1)}</li>
    <li><b>Exchange details</b>The other driver’s name, address, phone, license plate and insurance company. Take photos of the cars, the road and any dashcam footage.</li>
    <li><b>Call your insurer</b>Or the rental car company, if it’s a rental.{S(5)}</li>
  </ol>
  <h2>After the accident</h2>
  <ul>
    <li><b>Get the accident certificate</b> (交通事故証明書, <i>kōtsū jiko shōmeisho</i>). You need it for insurance claims. It’s issued by the Japan Safe Driving Center, and only for accidents reported to the police.{S(6, 7)} The fee is ¥800 per copy (plus a transfer fee if you pay at the post office).{S(7)}</li>
    <li><b>Your insurer usually negotiates with the other side,</b> which is how most claims are settled in Japan.{S(1)}</li>
    <li><b>Not your fault at all?</b> In a “mora-i jiko” (もらい事故) where you have 0% fault, your own insurer can’t negotiate for you, because of Japan’s Attorney Act. A lawyer’s-fees rider (弁護士費用特約) on your policy pays for a lawyer instead. Check your policy.{S(8)}</li>
    <li><b>Ask about diminished value.</b> If your car was repaired, it may now be worth less. You can claim this, but the insurer usually won’t offer it unless you ask.{S(8)} <a href="/diminished-value-japan">How to claim it</a>.</li>
  </ul>
  <h2>Time limits</h2>
  <p>Claims for damage to your car expire 3 years after you learn of the damage and who caused it. Injury claims expire after 5 years.{S(9)}</p>
</div></section>''' + PARTNERS, sources=[
    ('Aichi Prefecture: Living guide for foreign residents (accidents)', 'https://www.pref.aichi.jp/syakaikatsudo/tabunka/yokosoaichi/en/forpeople/text06.pdf'),
    ('JAF: Emergency measures (call 110)', 'https://english.jaf.or.jp/driving-in-japan/emergencymeasures'),
    ('Daylight Law Office: Property damage accidents, duty to report under Road Traffic Act art. 72 (Japanese)', 'https://www.daylight-law.jp/accident/qa/qa263/'),
    ('Yamagata University: Traffic accidents guide for international students', 'https://www.yamagata-u.ac.jp/en/files/7214/5742/6743/ryugakusei_en_13.pdf'),
    ('Hokkaido Government: What to do in a traffic accident', 'https://www.pref.hokkaido.lg.jp/ks/dms/kat/safety-drive/en/accident.htm'),
    ('Iwate Prefecture: Traffic accidents (accident certificate)', 'https://www.pref.iwate.jp/kyouikubunka/kokusai/1006971/1006994/1006997/1007002.html'),
    ('Fukushima Prefectural Police: Applying for an accident certificate (Japanese)', 'https://www.police.pref.fukushima.jp/03.tetuduki/-kotu/jikosyoumei/tetuduki.pdf'),
    ('Financial Field: Claiming diminished value, Attorney Act and lawyer’s-fees rider (Japanese)', 'https://financial-field.com/insurance/entry-525024'),
    ('Daylight Law Office: Time limits for accident damage claims (Japanese)', 'https://www.daylight-law.jp/accident/qa/qa206/')],
  crumbs=[('Home', '/'), ('Car accident', None)])

# ---------------------------------------------------------------- Diminished value
page('/diminished-value-japan', f'Diminished value (kakuochi) in Japan: how to claim it | {NAME}',
  'Your car was repaired but now sells for less? In Japan this is hyōkason or kakuochi. When courts accept it, typical amounts, the JAAI certificate, and how to claim it.',
  'Diminished value (kakuochi) in Japan',
  'Even after a perfect repair, a car with an accident history sells for less. In Japan this loss is called 評価損 (hyōkason) or 格落ち (kakuochi), and you can sometimes claim it from the driver who hit you.',
  f'''<section class="band soft"><div class="wrap prose">
  <h2>When courts accept it</h2>
  <p>Japanese courts look at the type of car, its mileage, time since first registration, where and how badly it was damaged, the repair, and its value at the time.{S(1)} Claims are most likely to succeed for newer, low-mileage, popular or imported cars, especially when the frame was repaired.{S(2)}</p>
  <h2>“Repair history” (修復歴) means frame repairs</h2>
  <p>In the used-car trade, 修復歴 means the car’s body structure was repaired or replaced: side members, cross members, pillars, the dash panel, roof, floor or trunk floor panels. A replaced bumper or door doesn’t count.{S(3)}</p>
  <h2>How much</h2>
  <p>Courts usually award a percentage of the repair cost. In a June 2024 Tokyo District Court case, a Mini Cooper about 17 months old got ¥270,000, roughly 20% of its ¥1.36 million repair bill. The owner’s claim of ¥500,000 based on a dealer’s quote was rejected because the method wasn’t explained.{S(2)} Use the <a href="/#calc">calculator</a> for a rough estimate.</p>
  <h2>How to claim it</h2>
  <ol class="steps2">
    <li><b>Gather proof</b>Your shakensho (first registration date), mileage, the itemized repair invoice showing frame work, and photos.{S(2)}</li>
    <li><b>Get a diminished value certificate</b>The Japan Automobile Appraisal Institute (JAAI, 日本自動車査定協会) issues a 事故減価額証明書 showing how much value the car lost. It’s strong evidence because insurers rarely accept diminished value without proof.{S(4)}</li>
    <li><b>Claim in writing</b>Send it to the other driver’s insurer with your evidence. If you had 0% fault, your own insurer can’t negotiate for you; a lawyer’s-fees rider can pay for a lawyer.{S(2)}</li>
    <li><b>Mind the deadline</b>Property damage claims expire 3 years after you knew of the damage and who caused it.{S(5)}</li>
  </ol>
  <p>Read Japanese? Our sister site <a href="https://kakuochi-navi.vercel.app/">格落ちナビ</a> has the same tools in Japanese.</p>
</div></section>''' + PARTNERS, sources=DV_SRC, crumbs=[('Home', '/'), ('Diminished value', None)], alt_ja='https://kakuochi-navi.vercel.app/hyokason')

# ---------------------------------------------------------------- License
page('/license-conversion', f'Driving in Japan with a foreign license: IDP and conversion (2025 rules) | {NAME}',
  'Can you drive in Japan on an International Driving Permit, and for how long? How foreign license conversion (gaimen kirikae) works after the stricter October 2025 rules.',
  'Your license in Japan: IDP and conversion',
  'Most foreign residents can drive on an International Driving Permit for up to a year. After that you need a Japanese license, and converting got much harder in October 2025.',
  f'''<section class="band soft"><div class="wrap prose">
  <h2>Driving on an International Driving Permit (IDP)</h2>
  <ul>
    <li>Japan only accepts IDPs issued under the 1949 Geneva Convention.{S(1)}</li>
    <li>You can drive for one year from your entry into Japan or until the IDP expires, whichever comes first.{S(1, 2)}</li>
    <li>After a year you can’t simply get a new IDP. You must have spent at least three consecutive months outside Japan before a new one counts.{S(2)}</li>
    <li>Carry your passport with your IDP.{S(3)}</li>
    <li>Licenses from Switzerland, Germany, France, Belgium, Monaco and Taiwan can be used with an official Japanese translation instead of an IDP.{S(4)}</li>
  </ul>
  <div class="callout"><b>Driving on an expired or invalid permit counts as driving without a license,</b> which can mean up to three years in prison or a fine of up to ¥500,000.{S(5)}</div>
  <h2>Converting your license (外免切替, gaimen kirikae)</h2>
  <p>To keep driving after your first year, convert your home license to a Japanese one at your prefecture’s license center. The rules tightened on October 1, 2025:{S(6, 7)}</p>
  <ul>
    <li><b>Tourists are no longer eligible.</b> You need to be a registered resident.{S(8)}</li>
    <li><b>The written test is now 50 questions with a 90% pass mark,</b> up from 10 illustrated questions with 70%.{S(7)}</li>
    <li><b>Pass rates dropped sharply:</b> in the first three months the written test pass rate fell from 92.5% to 42.8%, and the practical test pass rate was 13.1%.{S(9)}</li>
    <li><b>29 countries and regions are exempt from the tests,</b> needing only an eye test and document check.{S(10)}</li>
  </ul>
  <h2>What you’ll need</h2>
  <ul>
    <li>Your valid foreign license and a Japanese translation from an approved source, such as your embassy or JAF.{S(6)}</li>
    <li>Your passports, including old ones covering when you got your license, to prove you lived in that country at least three months after getting it.{S(6)}</li>
    <li>Your residence certificate and photos; each prefecture publishes its exact list.{S(6)}</li>
  </ul>
  <p>Fees vary by prefecture; issuing the license itself was ¥2,350 in Ibaraki, plus test fees.{S(6)} Check your prefecture’s police website before you go.</p>
</div></section>''' + PARTNERS, sources=[
    ('Tokyo Metropolitan Police: Valid International Driving Permits in Japan', 'https://www.keishicho.metro.tokyo.lg.jp/multilingual/english/traffic_safety/drivers_licenses/index.files/kokusaimenkyo_english.pdf'),
    ('OIST: Driving in Japan with an IDP', 'https://oist.jp/node/44712'),
    ('OIST: Resource Center, driving', 'https://www.oist.jp/resource-center/driving'),
    ('JAF: Valid driving licenses in Japan', 'https://english.jaf.or.jp/use-jaf-more/drive-in-japan'),
    ('Saitama Prefectural Police: Driving with an IDP', 'https://www.police.pref.saitama.lg.jp/documents/25887/2kokusaimenkyo_english.pdf'),
    ('Ibaraki Prefectural Police: Conversion of a foreign driver’s license (October 2025)', 'https://www.pref.ibaraki.jp/kenkei/a03_license/exam/documents/englishver202510.pdf'),
    ('Housing Japan: How to convert your foreign license (after the October 2025 rules)', 'https://housingjapan.com/blog/how-to-transfer-your-foreign-drivers-license-to-a-japanese-drivers-licence/'),
    ('SoraNews24: Japan excludes tourists from license conversions (July 2025)', 'https://soranews24.com/2025/07/11/japan-to-make-foreign-drivers-license-conversions-more-difficult-exclude-tourists-from-eligibility/'),
    ('The Sun: Pass rates plummet under the stricter conversion test', 'https://thesun.my/news/world-news/asia/japan-tightens-drivers-licence-test-for-foreigners-pass-rates-plummet/'),
    ('Housing Japan: 29 exempt countries and regions', 'https://housingjapan.com/blog/how-to-transfer-your-foreign-drivers-license-to-a-japanese-drivers-licence/')],
  crumbs=[('Home', '/'), ('License', None)])

# ---------------------------------------------------------------- Insurance
page('/car-insurance-japan', f'Car insurance in Japan explained: jibaiseki, voluntary insurance and shaken | {NAME}',
  'Japan has two kinds of car insurance. What compulsory jibaiseki covers (and doesn’t), why you need voluntary insurance, the lawyer’s-fees rider, and how shaken inspections work.',
  'Car insurance in Japan, explained',
  'Every car in Japan carries compulsory insurance, but it doesn’t cover much. Here’s what you actually need.',
  f'''<section class="band soft"><div class="wrap prose">
  <h2>Two kinds of insurance</h2>
  <table><tr><th></th><th>Compulsory (自賠責, jibaiseki)</th><th>Voluntary (任意保険, nin’i hoken)</th></tr>
  <tr><td>Required?</td><td>Yes, for every car</td><td>No, but strongly advised</td></tr>
  <tr><td>Covers</td><td>Injuries to other people only. It doesn’t apply to property-only accidents.{S(1)}</td><td>Damage to other cars and property, your own car, and higher injury limits, depending on the policy</td></tr>
  <tr><td>Typical cost</td><td>¥18,560 for 24 months for a private car, from November 2026{S(2)}</td><td>Households of two or more paid about ¥41,000 a year on average in 2025{S(2)}</td></tr></table>
  <h2>Riders worth having</h2>
  <ul>
    <li><b>Lawyer’s-fees rider (弁護士費用特約):</b> if someone hits you and you have 0% fault, your insurer can’t negotiate for you. This rider pays for a lawyer to do it.{S(3)}</li>
    <li><b>English support:</b> some insurers offer English-language claims support. Ask before you buy.</li>
  </ul>
  <h2>Shaken (車検): the vehicle inspection</h2>
  <p>A new car needs its first shaken after three years, then every two years. Along with the inspection, you pay weight tax and compulsory insurance at the same time, which is why shaken is expensive.{S(4)}</p>
  <h2>After an accident</h2>
  <p>See <a href="/car-accident-japan">what to do after an accident</a>, and if your car was repaired, <a href="/diminished-value-japan">whether you can claim diminished value</a>.</p>
</div></section>''' + PARTNERS, sources=[
    ('Daylight Law Office: Property vs injury accidents (compulsory insurance doesn’t apply to property damage) (Japanese)', 'https://www.daylight-law.jp/accident/qa/qa263/'),
    ('LIMO: Compulsory insurance rates rise from November 2026 (Japanese)', 'https://limo.media/articles/-/143919'),
    ('Financial Field: Attorney Act and the lawyer’s-fees rider (Japanese)', 'https://financial-field.com/insurance/entry-525024'),
    ('Business Insider Japan: Japan’s shaken system (Japanese)', 'https://www.businessinsider.jp/article/the-second-life-of-japans-clunkers-why-valueless-autos-find-fortune-abroad/')],
  crumbs=[('Home', '/'), ('Insurance', None)])

# ---------------------------------------------------------------- Selling
page('/selling-your-car-japan', f'Selling your car in Japan (including before you leave) | {NAME}',
  'Selling a car in Japan as a foreign resident: why repair history (shūfukureki) matters, honest disclosure, comparing buyers, and claiming diminished value before you sell.',
  'Selling your car in Japan',
  'Leaving Japan or upgrading? Here’s how to get a fair price, especially if your car has been in an accident.',
  f'''<section class="band soft"><div class="wrap prose">
  <h2>Claim diminished value before you sell</h2>
  <p>If another driver damaged your car, claim the lost value from their insurer before selling. <a href="/#calc">Estimate it here</a>.</p>
  <h2>Repair history vs accident history</h2>
  <p>Dealers in Japan must show whether a used car has a repair history (修復歴, a frame repair), but there’s no legal duty to disclose every accident.{S(1)} When you sell, don’t hide a frame repair: appraisers usually find it, and a false statement can lead to the sale being cancelled or the price cut later.{S(2)}</p>
  <h2>Compare several buyers</h2>
  <p>Buyers partner with different resellers, so offers for the same car can differ a lot. Get several quotes. Online “bulk quote” services (一括査定) save time, but expect many sales calls after you sign up.{S(3)}</p>
  <h2>Give yourself time if you’re leaving</h2>
  <p>Start a few weeks before you move. The buyer usually handles the registration transfer, but you’ll need your shakensho (車検証) and other documents they’ll list. Ask early, since some documents come from your city office.</p>
</div></section>''' + PARTNERS, sources=[
    ('Motor-Fan: The pitfalls of repair history vs accident history (Japanese)', 'https://motor-fan.jp/?p=1232516'),
    ('Best Car Web: Be honest about accident and repair history (Japanese)', 'https://bestcarweb.jp/feature/column/533061'),
    ('WEB CARTOP: Pros and cons of bulk car quote sites (Japanese)', 'https://www.webcartop.jp/?p=1245149')],
  crumbs=[('Home', '/'), ('Selling your car', None)])

# ---------------------------------------------------------------- About
page('/about', f'About, disclaimer and privacy | {NAME}', f'About {NAME}, our disclaimer, advertising and privacy policy.',
  f'About {NAME}', f'{NAME} explains driving, accidents and insurance in Japan in plain English for the foreign residents who need it.',
  f'''<section class="band soft"><div class="wrap prose">
  <h2>Who runs it</h2>
  <p>An independent developer (the maker of Divi Copilot AI). Contact us through the <a href="https://dv-copilot.vercel.app/support">contact form</a>.</p>
  <h2>Disclaimer</h2>
  <ul>
    <li>We are not a law firm, insurer, government office or appraiser, and we don’t negotiate claims.</li>
    <li>The calculator is our own rule of thumb from published court cases. It doesn’t guarantee what an insurer or court will decide.</li>
    <li>Rules and fees change. Always confirm with the official office, such as your prefecture’s license center.</li>
  </ul>
  <h2>Advertising</h2>
  <p>Some pages include affiliate links, marked “Ad”. We may earn a commission; it never changes our guides or calculator.</p>
  <h2 id="privacy">Privacy</h2>
  <p>What you type into the calculator stays on your device. We use Vercel Web Analytics, which counts page views without cookies and without identifying you.</p>
</div></section>''', crumbs=[('Home', '/'), ('About', None)])

page('/404', f'Page not found | {NAME}', 'Page not found.', 'Page not found', 'The link may be old or mistyped.',
  '<section class="band soft"><div class="wrap prose"><ul><li><a href="/#calc">Diminished value calculator</a></li><li><a href="/car-accident-japan">After a car accident</a></li><li><a href="/license-conversion">Driving license and IDP</a></li></ul></div></section>')
s = open(os.path.join(ROOT, '404.html')).read().replace('<link rel="canonical"', '<meta name="robots" content="noindex">\n<link rel="canonical"', 1)
open(os.path.join(ROOT, '404.html'), 'w').write(s)
open(os.path.join(ROOT, 'robots.txt'), 'w').write(f'User-agent: *\nAllow: /\nSitemap: {SITE}/sitemap.xml\n')
urls = ['', '/car-accident-japan', '/diminished-value-japan', '/license-conversion', '/car-insurance-japan', '/selling-your-car-japan', '/about']
open(os.path.join(ROOT, 'sitemap.xml'), 'w').write('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + ''.join(f'  <url><loc>{SITE}{u}</loc></url>\n' for u in urls) + '</urlset>\n')
if not os.path.exists(os.path.join(ROOT, 'partners.js')):
    open(os.path.join(ROOT, 'partners.js'), 'w').write('''// Affiliate links. Only entries with a url are shown on the site (marked "Ad").
window.JCH_PARTNERS = [
  { title: 'Car insurance with English support', desc: 'Compare policies that include a lawyer’s-fees rider and English claims help.', url: '' },
  { title: 'Sell your car: compare buyers', desc: 'Get several offers before you sell, especially for a repaired car.', url: '' },
  { title: 'License translation and conversion help', desc: 'Get the official Japanese translation of your foreign license.', url: '' },
];
''')
