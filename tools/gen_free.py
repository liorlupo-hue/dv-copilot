#!/usr/bin/env python3
"""Writes the free-report offer pages in English and Spanish: public/free-report.html and public/es/informe-gratis.html"""
import json, os, re
P = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'public')
STATES = re.search(r'const STATES = (\[.*?\]);', open(P + '/embed.html').read())[1].replace("'", '"')
foot = lambda f: re.search(r'<footer class="band foot">.*?</footer>', open(f).read(), re.S)[0]
EN = dict(lang='en', path='/free-report', file='free-report.html', foot=P + '/guarantee.html', alt='/es/informe-gratis', home='/', css='',
 title='Free report for the first 10 people | Divi Copilot AI', desc='The first 10 full reports are free. In return, tell us what the insurer answered.',
 nav='<a href="/diminished-value-guide">Guide</a><a href="/total-loss-guide">Total loss</a><a href="/support" class="keep">Help</a><a class="pill" href="/#check">Free check</a>',
 h1='Get the full report free', lede='It normally costs $49. Divi Copilot AI is new, so we’re giving 10 away to learn how insurers answer.',
 getsh='What you get', gets=['Cars like yours for sale near you, each with a link to the listing', 'The insurer’s math, explained line by line', 'Letters to send the insurer, ready for your details', 'Replies for when they say no'],
 askh='What we ask', asks='When the insurer answers, reply to our email and tell us what they said, even if it was no. A review is welcome but optional, and a bad one is fine too.',
 who='For cars insured in the US. We don’t contact the insurer for you, and this isn’t legal advice.', sample='See a sample report first', shref='/report?demo=1',
 formh='Your car', prod='What happened?', dv='It was repaired after someone hit me', tl='The insurer totaled it', year='Year', make='Make', model='Model', trim='Trim (optional)', miles='Miles', zip='ZIP code', state='State', pick='Choose',
 fault='Who caused the accident?', f=['The other driver', 'Both of us, or not sure', 'Me'], dmg='Damage', d=['Severe structural (frame, airbags)', 'Major structural and panel', 'Moderate structural and panel', 'Minor structural or panel', 'Cosmetic only'],
 val='Value before the accident, USD (optional)', offer='The insurer’s offer, USD', email='Your email', eh='We send the report here, and use it only for this.', btn='Send me the free report',
 js=dict(left='%n of %m still available', full='All 10 free reports have been claimed. You can still use the free check.', sending='Sending…', ok='Check your email', okp='We sent the link to %e. It should arrive within a few minutes. If you don’t see it, look in your spam folder.', net='Connection problem. Please try again.',
  miss=dict(year='Enter the year, like 2021.', make='Enter the make.', model='Enter the model.', miles='Enter the miles.', zip='Enter a 5-digit ZIP code.', state='Choose the state.', offer='Enter the insurer’s offer.', email='Enter a valid email.')))
ES = dict(lang='es', path='/es/informe-gratis', file='es/informe-gratis.html', foot=P + '/es/perdida-total.html', alt='/free-report', home='/es', css='',
 title='Informe gratis para las primeras 10 personas | Divi Copilot AI', desc='Los primeros 10 informes completos son gratis. A cambio, cuéntenos qué respondió la aseguradora.',
 nav='<a href="/es" class="keep">Inicio</a><a href="/es/guia-valor-disminuido">Guía</a><a href="/es/valor-disminuido">Estados</a><a class="pill" href="/es#calculadora">Revisión gratis</a>',
 h1='Reciba el informe completo gratis', lede='Normalmente cuesta $49. Divi Copilot AI es nuevo, y regalamos 10 para aprender cómo responden las aseguradoras.',
 getsh='Qué recibe', gets=['Carros como el suyo en venta cerca de usted, cada uno con su enlace', 'El cálculo de la aseguradora, explicado línea por línea', 'Cartas para enviar a la aseguradora, listas para completar', 'Respuestas para cuando le digan que no'],
 askh='Qué pedimos', asks='Cuando la aseguradora responda, conteste nuestro correo y cuéntenos qué dijo, aunque haya dicho que no. La reseña es opcional, y puede ser mala.',
 who='El informe y las cartas están en inglés, porque van a la aseguradora. Para carros asegurados en Estados Unidos. No contactamos a la aseguradora por usted, y esto no es asesoría legal.', sample='Ver primero un informe de ejemplo', shref='/report?demo=1',
 formh='Su carro', prod='¿Qué pasó?', dv='Me chocaron y lo repararon', tl='La aseguradora lo declaró pérdida total', year='Año', make='Marca', model='Modelo', trim='Versión (opcional)', miles='Millas', zip='Código postal (ZIP)', state='Estado', pick='Elija',
 fault='¿Quién causó el choque?', f=['El otro conductor', 'Los dos, o no estoy seguro', 'Yo'], dmg='Daño', d=['Estructural severo (chasis, bolsas de aire)', 'Estructural y de paneles mayor', 'Estructural y de paneles moderado', 'Estructural o de paneles menor', 'Solo cosmético'],
 val='Valor antes del choque, USD (opcional)', offer='La oferta de la aseguradora, USD', email='Su correo', eh='Ahí le enviamos el informe. Solo lo usamos para esto.', btn='Envíenme el informe gratis',
 js=dict(left='Quedan %n de %m', full='Ya se entregaron los 10 informes gratis. Todavía puede usar la revisión gratis.', sending='Enviando…', ok='Revise su correo', okp='Enviamos el enlace a %e. Debe llegar en unos minutos. Si no lo ve, busque en la carpeta de spam.', net='Problema de conexión. Intente de nuevo.',
  miss=dict(year='Escriba el año, por ejemplo 2021.', make='Escriba la marca.', model='Escriba el modelo.', miles='Escriba las millas.', zip='Escriba un código postal de 5 dígitos.', state='Elija el estado.', offer='Escriba la oferta de la aseguradora.', email='Escriba un correo válido.')))
def page(t):
    fld = lambda id, lab, attrs='', cls='', extra='': f'<div class="{cls}" id="w-{id}"><label for="{id}">{lab}</label><input id="{id}" {attrs}>{extra}</div>'
    opts = lambda vals, labs: ''.join(f'<option value="{v}">{l}</option>' for v, l in zip(vals, labs))
    en, es = (t['path'], t['alt']) if t['lang'] == 'en' else (t['alt'], t['path'])
    U = 'https://divicopilot.com'
    return f'''<!DOCTYPE html>
<html lang="{t['lang']}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>{t['title']}</title>
<meta name="description" content="{t['desc']}">
<meta name="robots" content="noindex">
<link rel="canonical" href="{U}{t['path']}">
<link rel="alternate" hreflang="en" href="{U}{en}"><link rel="alternate" hreflang="es" href="{U}{es}">
<meta property="og:type" content="website"><meta property="og:title" content="{t['title']}"><meta property="og:description" content="{t['desc']}"><meta property="og:url" content="{U}{t['path']}"><meta property="og:site_name" content="Divi Copilot AI">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@500;700&family=Inter:wght@400;500;600&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/site.css">
<style>
.fr{{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.1fr);gap:clamp(28px,5vw,64px);align-items:start}}@media(max-width:820px){{.fr{{grid-template-columns:minmax(0,1fr)}}}}
.fr h1{{margin-bottom:12px}}.fr h2{{font-size:20px;margin:24px 0 8px}}.fr ul{{margin:0;padding-left:20px}}.fr li{{margin:6px 0}}.fr form h2{{margin-top:0;font-size:24px}}
.fr form{{border:1.5px solid var(--ink);border-radius:16px;padding:22px 20px}}
.g{{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:14px 12px}}.w{{grid-column:1/-1}}
.g label{{display:block;font-weight:600;font-size:15px;margin-bottom:5px}}
.g input,.g select{{width:100%;box-sizing:border-box;min-height:48px;font:inherit;font-size:16px;padding:0 12px;border:1.5px solid var(--line);border-radius:10px;background:var(--bg);color:var(--ink)}}
.g .bad{{border-color:var(--warn)}}.ferr{{font-size:14px;font-weight:600;margin-top:5px}}
.fr .cta{{width:100%;margin-top:18px}}.left{{font-weight:600;margin:0 0 16px}}.small{{font-size:14px;color:var(--mut)}}#fmsg{{margin:12px 0 0;font-weight:600}}#fmsg:empty{{display:none}}
.hp{{position:absolute;left:-9999px}}[hidden]{{display:none!important}}
</style>
<script src="/funnel.js"></script>
<script defer src="/_vercel/insights/script.js"></script>
</head>
<body>
<header class="top">
  <a class="logo" href="{t['home']}"><i>DV</i>Divi Copilot AI</a>
  <nav>{t['nav']}</nav>
</header>
<main><section class="band"><div class="wrap fr">
  <div>
    <h1>{t['h1']}</h1><p class="lede">{t['lede']}</p>
    <h2>{t['getsh']}</h2><ul>{''.join('<li>' + x + '</li>' for x in t['gets'])}</ul>
    <p><a href="{t['shref']}">{t['sample']}</a></p>
    <h2>{t['askh']}</h2><p>{t['asks']}</p>
    <p class="small">{t['who']}</p>
  </div>
  <div>
  <form id="ff" novalidate>
    <h2>{t['formh']}</h2><p class="left" id="left" role="status"></p>
    <div class="g">
      <div class="w"><label for="product">{t['prod']}</label><select id="product"><option value="dv">{t['dv']}</option><option value="tl">{t['tl']}</option></select></div>
      {fld('year', t['year'], 'inputmode="numeric" maxlength="4"')}
      {fld('make', t['make'], 'maxlength="40" list="mks" autocomplete="off"', extra='<datalist id="mks"></datalist>')}
      {fld('model', t['model'], 'maxlength="40" list="mds" autocomplete="off"', extra='<datalist id="mds"></datalist>')}
      {fld('trim', t['trim'], 'maxlength="40"')}
      {fld('miles', t['miles'], 'inputmode="numeric" maxlength="9"')}
      {fld('zip', t['zip'], 'inputmode="numeric" maxlength="5" autocomplete="postal-code"')}
      <div class="w"><label for="state">{t['state']}</label><select id="state"><option value="">{t['pick']}</option></select></div>
      <div class="w dv"><label for="fault">{t['fault']}</label><select id="fault">{opts(['no', 'part', 'me'], t['f'])}</select></div>
      <div class="w dv"><label for="damage">{t['dmg']}</label><select id="damage">{opts(['severe', 'major', 'moderate', 'minor', 'none'], t['d'])}</select></div>
      {fld('value', t['val'], 'inputmode="numeric" maxlength="10"', 'w dv')}
      {fld('offer', t['offer'], 'inputmode="numeric" maxlength="10"', 'w tl')}
      {fld('email', t['email'], 'type="email" maxlength="120" autocomplete="email" aria-describedby="eh"', 'w', f'<p class="small" id="eh" style="margin:5px 0 0">{t["eh"]}</p>')}
      <input class="hp" id="website" tabindex="-1" autocomplete="off" aria-hidden="true">
    </div>
    <button class="cta" id="send">{t['btn']}</button><p id="fmsg" role="alert"></p>
  </form>
  <div id="done" hidden tabindex="-1"><h2 style="margin-top:0;font-size:28px"></h2><p></p></div>
  </div>
</div></section></main>
{foot(t['foot'])}
<script>
const T = {json.dumps(t['js'], ensure_ascii=False)}, LANG = '{t['lang']}', $ = s => document.querySelector(s), track = s => window.dvTrack && dvTrack(s, true);
const STATES = {STATES};
const MAKES = 'Acura,Audi,BMW,Buick,Cadillac,Chevrolet,Chrysler,Dodge,Fiat,Ford,Genesis,GMC,Honda,Hyundai,Infiniti,Jaguar,Jeep,Kia,Land Rover,Lexus,Lincoln,Maserati,Mazda,Mercedes-Benz,Mini,Mitsubishi,Nissan,Polestar,Porsche,Ram,Rivian,Scion,Subaru,Tesla,Toyota,Volkswagen,Volvo'.split(',');
const opt = v => {{ const o = document.createElement('option'); o.value = o.textContent = v; return o; }};
$('#state').append(...STATES.map(opt)); $('#mks').append(...MAKES.map(opt)); $('#damage').value = 'major';
const mode = () => {{ const tl = $('#product').value === 'tl'; document.querySelectorAll('.dv').forEach(e => e.hidden = tl); document.querySelectorAll('.tl').forEach(e => e.hidden = !tl); }};
const q = new URLSearchParams(location.search); if (q.get('type') === 'tl') $('#product').value = 'tl';
$('#product').addEventListener('change', mode); mode();
const num = v => Number(String(v).replace(/[^0-9]/g, '')) || 0;
['miles', 'value', 'offer'].forEach(id => $('#' + id).addEventListener('blur', e => {{ const n = num(e.target.value); e.target.value = n ? n.toLocaleString('en-US') : ''; }}));
$('#year').addEventListener('blur', e => {{ if (e.target.value && window.dvYear) e.target.value = dvYear(e.target.value); }});
let mkey = '';
const models = async () => {{
  const y = $('#year').value.trim(), m = $('#make').value.trim(), k = y + '|' + m; if (!/^\\d{{4}}$/.test(y) || m.length < 2 || k === mkey) return; mkey = k;
  try {{ const r = await fetch('/api/models?year=' + encodeURIComponent(y) + '&make=' + encodeURIComponent(m)), j = await r.json(); if (r.ok && k === mkey) $('#mds').replaceChildren(...(j.models || []).map(opt)); }} catch (e) {{}}
}};
['year', 'make'].forEach(id => $('#' + id).addEventListener('change', models)); $('#model').addEventListener('focus', models);
const full = () => {{ $('#left').textContent = T.full; $('#send').disabled = true; }};
fetch('/api/checkout?free=1').then(r => r.json()).then(j => {{ if (j.left > 0) $('#left').textContent = T.left.replace('%n', j.left).replace('%m', j.max); else full(); }}).catch(() => {{}});
$('#ff').addEventListener('input', () => track('free-started'));
$('#ff').addEventListener('submit', async e => {{
  e.preventDefault(); const tl = $('#product').value === 'tl', v = id => $('#' + id).value.trim();
  const ok = {{ year: num(v('year')) >= 1990 && num(v('year')) <= new Date().getFullYear() + 1, make: v('make'), model: v('model'), miles: num(v('miles')), zip: /^\\d{{5}}$/.test(v('zip')), state: v('state'), offer: !tl || num(v('offer')), email: /^[^\\s@]+@[^\\s@]+\\.[^\\s@]{{2,}}$/.test(v('email')) }};
  $('#fmsg').textContent = '';
  if (!dvCheckFields(Object.keys(ok).map(k => ['#' + k, Boolean(ok[k]), T.miss[k]]))) return;
  const b = $('#send'), txt = b.textContent; b.disabled = true; b.textContent = T.sending;
  const body = {{ free: true, lang: LANG, product: tl ? 'tl' : 'dv', website: $('#website').value }};
  ['year', 'make', 'model', 'trim', 'miles', 'zip', 'state', 'email'].forEach(k => body[k] = v(k));
  if (tl) body.offer = v('offer'); else Object.assign(body, {{ fault: v('fault'), damage: v('damage'), value: v('value') }});
  try {{
    const r = await fetch('/api/checkout', {{ method: 'POST', headers: {{ 'Content-Type': 'application/json' }}, body: JSON.stringify(body) }}), j = await r.json().catch(() => ({{}}));
    if (r.ok) {{ $('#ff').hidden = true; const d = $('#done'); d.querySelector('h2').textContent = T.ok; d.querySelector('p').textContent = T.okp.replace('%e', body.email); d.hidden = false; d.focus(); d.scrollIntoView({{ block: 'center' }}); track('free-claimed'); return; }}
    b.textContent = txt; if (j.full) return full(); $('#fmsg').textContent = j.error || T.net;
  }} catch (err) {{ b.textContent = txt; $('#fmsg').textContent = T.net; }}
  b.disabled = false;
}});
track('free-view');
</script>
</body>
</html>
'''
for t in (EN, ES): open(os.path.join(P, t['file']), 'w').write(page(t))
