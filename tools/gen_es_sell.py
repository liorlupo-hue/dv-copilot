# Builds /es/vender-carro-con-accidente from the English sell page's styles, with Spanish content.
# The paid kit itself is in English, so the order goes to the English form (prefilled via ?val=&dmg=).
import re, os
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'public')
en = open(os.path.join(ROOT, 'sell-car-with-accident-history.html')).read()
head_css = ''.join(re.findall(r'<style>.*?</style>\n', en.split('</head>')[0], flags=re.S))

URL = 'https://dv-copilot.vercel.app/es/vender-carro-con-accidente'
T = 'Vender un carro con accidente por más dinero | Divi Copilot AI'
D = '¿Va a vender un carro reparado con un accidente en Carfax? Vea cuánto podría recibir con trade-in, oferta instantánea o venta privada, y cómo ayudan los registros de reparación.'
FAQ = [
 ('¿Un carro pierde valor después de un accidente aunque esté reparado?', 'Normalmente sí. Los compradores pagan menos por un carro con un accidente en su historial, aun con una buena reparación, porque no pueden ver qué se arregló. Mientras más grave el daño, mayor el descuento. Los registros claros lo reducen.'),
 ('¿Conviene venderlo en privado o entregarlo como trade-in?', 'Una venta privada con todos los registros suele dar más dinero. Los concesionarios y las ofertas instantáneas calculan el peor caso más su propio margen. Son más rápidos y fáciles, así que muchos dueños usan esa oferta como mínimo mientras intentan una venta privada.'),
 ('¿Puedo borrar un accidente de Carfax?', 'No, si de verdad ocurrió. Puede pedir que corrijan información equivocada. Ocultarle a un comprador un accidente conocido puede ser ilegal; decirlo desde el principio, con los registros de reparación, es la mejor estrategia.'),
]
import json
ld = json.dumps({"@context": "https://schema.org", "@type": "FAQPage", "inLanguage": "es", "mainEntity": [{"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": a}} for q, a in FAQ]}, ensure_ascii=False)

DOCS = [('invoice', 'Factura final de la reparación con cada línea'), ('oem', 'Piezas de fábrica (OEM), no genéricas'), ('cert', 'Reparado en un taller certificado por la marca'),
        ('frame', 'Medidas del chasis o la estructura después de la reparación'), ('calib', 'Sensores de seguridad y alineación revisados después'), ('warranty', 'Garantía escrita del taller'),
        ('photos', 'Fotos de antes y después'), ('inspect', 'Inspección independiente reciente')]
DMG = [('severe', 'Daño estructural severo (chasis, bolsas de aire)'), ('major', 'Daño estructural y de paneles mayor'), ('moderate', 'Daño estructural y de paneles moderado'), ('minor', 'Daño estructural o de paneles menor'), ('none', 'Solo cosmético, sin reparación estructural')]

html = f'''<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>{T}</title>
<meta name="description" content="{D}">
<link rel="canonical" href="{URL}">
<link rel="alternate" hreflang="en" href="https://dv-copilot.vercel.app/sell-car-with-accident-history"><link rel="alternate" hreflang="es" href="{URL}"><link rel="alternate" hreflang="x-default" href="https://dv-copilot.vercel.app/sell-car-with-accident-history">
<meta property="og:type" content="website"><meta property="og:title" content="Vender un carro con accidente por más dinero"><meta property="og:description" content="Dónde vender un carro reparado, cuánto podría recibir y cómo ayudan los registros. Estimado gratis."><meta property="og:url" content="{URL}"><meta property="og:locale" content="es_US"><meta property="og:site_name" content="Divi Copilot AI">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@500;700&family=Inter:wght@400;500;600&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/site.css">
<script type="application/ld+json">{ld}</script>
{head_css}<script src="/funnel.js"></script>
<script defer src="/_vercel/insights/script.js"></script>
<link rel="manifest" href="/manifest.webmanifest"><meta name="theme-color" content="#ffffff" media="(prefers-color-scheme: light)"><meta name="theme-color" content="#0b0c0c" media="(prefers-color-scheme: dark)"><link rel="apple-touch-icon" href="/icons/apple-touch-icon.png"><script src="/pwa.js" defer></script>
</head>
<body>
<header class="top">
  <a class="logo" href="/es"><i>DV</i>Divi Copilot AI</a>
  <nav><a href="/es" class="keep">Inicio</a><a href="/es/guia-valor-disminuido">Guía</a><a href="/sell-car-with-accident-history" lang="en">English</a><a class="pill" href="/es#calculadora">Revisión gratis</a></nav>
</header>
<main>
<section class="band"><div class="wrap">
  <div class="crumbs"><a href="/es">Inicio</a> / Vender un carro con accidente</div>
  <div class="th">
    <div>
      <h1>¿Va a vender un carro reparado? Saque más por él</h1>
      <p class="lede">Un accidente en el historial le quita valor, pero cuánto depende de dónde lo venda y de lo que pueda probar sobre la reparación. Vea un estimado para su carro. Es gratis y nada sale de su dispositivo.</p>
      <div class="panel">
        <h2>Su carro</h2>
        <div class="g">
          <div><label for="val">Valor con historial limpio (USD)</label><input id="val" inputmode="numeric" value="25,000"><div class="hint">Valor de venta privada en Kelley Blue Book o similar</div></div>
          <div><label for="dmg">Daño que se reparó</label><select id="dmg">{''.join('<option value="%s"%s>%s</option>' % (v, ' selected' if v == 'moderate' else '', l) for v, l in DMG)}</select></div>
        </div>
        <h2 style="margin-top:22px">Registros de reparación que tiene</h2>
        <p class="hint" style="margin:0 0 6px;font-size:14px">Marque lo que puede mostrarle a un comprador. Cada uno responde una pregunta que hacen los compradores.</p>
        <ul class="docs" id="docs">{''.join('<li><label><input type="checkbox" value="%s"> %s</label></li>' % d for d in DOCS)}</ul>
      </div>
    </div>
    <aside class="res sk-out" aria-live="polite">
      <div class="k">Cuánto podría recibir, según dónde lo venda</div>
      <table id="chan"></table>
      <dl>
        <div><dt>Precio de venta sugerido (venta privada)</dt><dd id="ask"></dd></div>
        <div><dt>No acepte menos de (venta privada)</dt><dd id="floor"></dd></div>
        <div><dt>Confianza del comprador</dt><dd id="conf"></dd></div>
      </dl>
      <p class="say" id="say"></p>
      <p class="hint">Un estimado basado en descuentos típicos por accidente, no un avalúo. Pida dos o tres cotizaciones reales antes de decidir.</p>
    </aside>
  </div>
</div></section>

<section class="band" id="pedir"><div class="wrap">
  <div class="tlbox">
    <div>
      <h2>El kit para vender: $29</h2>
      <p class="lead">Todo lo que necesita para vender su carro reparado de forma honesta y al mejor precio, hecho para su carro y su zona.</p>
      <ul class="tlul">
        <li>Carros como el suyo anunciados cerca de usted, cada uno con enlace</li>
        <li>Precio esperado por trade-in, oferta instantánea y venta privada, con su precio de venta y su precio mínimo</li>
        <li>Un anuncio listo para publicar que menciona el accidente de la forma correcta</li>
        <li>Respuestas a las preguntas que hacen los compradores sobre el accidente</li>
        <li>Un PDF con las pruebas de la reparación para mostrar a los compradores</li>
      </ul>
    </div>
    <div>
      <p class="note" style="margin-top:0"><b>El kit está en inglés.</b> El anuncio y las respuestas se escriben en inglés, porque la mayoría de los compradores en EE. UU. buscan en inglés. El formulario de pedido también está en inglés: solo pide el año, la marca, el modelo, las millas, el código postal y el estado.</p>
      <p><a class="cta" id="esorder" href="/sell-car-with-accident-history#skr">Pedir el kit: $29</a></p>
      <p class="hint">Pago seguro con tarjeta o PayPal. ¿Ya compró un informe de valor o de pérdida total? Agregue el kit desde su informe por $19. <a href="/report?demo=sk">Ver un kit de ejemplo</a>.</p>
    </div>
  </div>
</div></section>

<section class="band soft"><div class="wrap prose">
  <h2>Cómo vender un carro con accidente por más dinero</h2>
  <ol class="steps2">
    <li><b>Reclame primero el valor disminuido</b>Si otra persona causó el accidente, su aseguradora podría deberle el valor que perdió su carro. Reclámelo antes de vender, para que le paguen la pérdida de todas formas. <a href="/es#calculadora">Revise su reclamo gratis</a>.</li>
    <li><b>Reúna los registros de la reparación</b>La factura final, la lista de piezas, las medidas del chasis, la calibración y la alineación, y la garantía del taller. Pida al taller lo que le falte; la mayoría guarda los registros por años.</li>
    <li><b>Haga una inspección independiente</b>Un informe reciente de un mecánico que no hizo la reparación responde la pregunta más importante del comprador: ¿quedó bien arreglado?</li>
    <li><b>Ponga el precio con anuncios reales</b>Mire carros como el suyo en venta cerca de usted. Pida un poco más de lo que espera recibir y decida de antemano su precio mínimo.</li>
    <li><b>Dígalo desde el principio, con pruebas</b>El comprador verá el accidente en el historial de todas formas. Decirlo primero, con los registros listos, genera confianza y evita que se retiren al final.</li>
    <li><b>Pida cotizaciones en varios lugares</b>Aunque venda en privado, pida una oferta instantánea en línea y una cotización del concesionario. Son su mínimo y una salida rápida.</li>
  </ol>
  <h2>Qué decir sobre el accidente</h2>
  <p>Sea breve y concreto: qué pasó, qué se reparó, dónde y qué registros tiene. Por ejemplo: “Choque por detrás en 2025. Reparado en un taller certificado por la marca con piezas de fábrica. Se midió el chasis y se hizo la alineación y la calibración de sensores después de la reparación. Factura completa y fotos disponibles.” Evite palabras vagas como “menor” si los registros no lo muestran.</p>
  <div class="callout" style="border:1.5px solid var(--ink);border-radius:14px;padding:16px 18px;margin:20px 0;background:var(--bg)"><b>Nunca oculte un accidente conocido.</b> Mentir sobre el historial de un carro puede ser ilegal y puede anular la venta. Si un historial muestra un accidente que no ocurrió, puede pedir a la empresa que lo corrija.</div>
  <h2>Preguntas</h2>
  {''.join('<h3>%s</h3><p>%s</p>' % qa for qa in FAQ)}
  <p class="hint">Relacionado: <a href="/es/guia-valor-disminuido">Guía de valor disminuido</a> · <a href="/es/perdida-total">Guía de pérdida total</a> · <a href="/sell-car-with-accident-history" lang="en">Sell a car with accident history (English)</a></p>
</div></section>
</main>
<footer class="band foot"><div class="wrap">
  <p>© 2026 Divi Copilot AI · <a href="/es">Inicio</a> · <a href="/es/guia-valor-disminuido">Guía de valor disminuido</a> · <a href="/es/perdida-total">Pérdida total</a> · <a href="/support">Ayuda</a></p>
  <p class="legal">Divi Copilot AI es software de autoayuda independiente. No compramos, vendemos ni tasamos carros, no tenemos relación con Carfax, Carvana, CarMax ni ningún concesionario, y nada aquí es asesoría legal. Los estimados son aproximados, basados en descuentos típicos por accidente, no avalúos.</p>
</div></footer>
<script>
(function(){{
  const $ = s => document.querySelector(s), num = v => Number(String(v).replace(/[^0-9]/g, '')) || 0;
  const usd = n => '$' + Math.round(n).toLocaleString('en-US');
  // Same rules of thumb as the English page and the paid kit (lib/dv.js sellEstimate).
  const LOSS = {{ severe: [0.20, 0.25], major: [0.15, 0.20], moderate: [0.10, 0.15], minor: [0.05, 0.10], none: [0.02, 0.05] }};
  const r50 = n => Math.max(0, Math.round(n / 50) * 50);
  function est(value, damage) {{
    const [lo, hi] = LOSS[damage]; const mid = (lo + hi) / 2;
    return [
      ['Venta privada, con todos los registros', r50(value * (1 - mid)), r50(value * (1 - lo * 0.6))],
      ['Venta privada, sin registros', r50(value * (1 - hi)), r50(value * (1 - mid))],
      ['Oferta instantánea en línea', r50(value * 0.86 * (1 - hi * 1.1)), r50(value * 0.90 * (1 - hi))],
      ['Trade-in en el concesionario', r50(value * 0.80 * (1 - hi * 1.2)), r50(value * 0.86 * (1 - hi))],
    ];
  }}
  function calc() {{
    const v = num($('#val').value), d = $('#dmg').value, rows = est(v, d);
    const docs = [...document.querySelectorAll('#docs input')]; const have = docs.filter(x => x.checked).length;
    const t = $('#chan'); t.textContent = '';
    rows.forEach(([label, lo, hi], i) => {{
      const tr = document.createElement('tr'); if (i === 0) tr.className = 'best';
      const a = document.createElement('td'); a.textContent = label; const b = document.createElement('td'); b.className = 'n'; b.textContent = v ? usd(lo) + ' – ' + usd(hi) : '—';
      tr.append(a, b); t.append(tr);
    }});
    $('#ask').textContent = v ? usd(r50(rows[0][2] * 1.04)) : '—';
    $('#floor').textContent = v ? usd(rows[0][1]) : '—';
    $('#conf').textContent = have + ' de ' + docs.length + ' registros';
    const missing = docs.filter(x => !x.checked).map(x => x.parentNode.textContent.trim());
    const gap = v ? usd(rows[0][2] - rows[3][2]) : '';
    $('#say').textContent = !v ? 'Escriba el valor de su carro con historial limpio para ver el estimado.'
      : have >= 6 ? 'Buenos registros. Una venta privada debería acercarse a lo más alto de la primera fila, hasta ' + gap + ' más que un trade-in típico.'
      : 'Una venta privada con registros podría darle hasta ' + gap + ' más que un trade-in típico. Los registros más fáciles de conseguir ahora: ' + missing.slice(0, 2).map(x => x.charAt(0).toLowerCase() + x.slice(1)).join('; ') + '.';
    $('#esorder').href = '/sell-car-with-accident-history?val=' + (v || '') + '&dmg=' + d + '&from=es#skr';
  }}
  document.querySelectorAll('.panel input, .panel select').forEach(el => {{ el.addEventListener('input', calc); el.addEventListener('change', calc); el.addEventListener('input', () => window.dvTrack && dvTrack('es-sk-calculator-used', true)); }});
  $('#val').addEventListener('blur', e => {{ const n = num(e.target.value); e.target.value = n ? n.toLocaleString('en-US') : ''; }});
  document.querySelectorAll('a[href*="sell-car-with-accident-history"][class~="cta"], #esorder').forEach(a => a.addEventListener('click', () => window.dvTrack && dvTrack('es-sk-order-click')));
  calc();
}})();
</script>
<script src="/chat.js" defer></script>
</body>
</html>
'''
open(os.path.join(ROOT, 'es', 'vender-carro-con-accidente.html'), 'w').write(html)
print('ok')

import runpy, sys
sys.argv = [sys.argv[0], ROOT]
runpy.run_path(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'add_value_sections.py'))
