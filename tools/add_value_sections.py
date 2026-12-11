# Inserts the "why pay" sections into the product pages (English and Spanish). Run again after tools/gen_guides.py. Idempotent (replaces an existing one).
import re, sys
ROOT = sys.argv[1] if len(sys.argv) > 1 else 'public'
Y = '<span class="y" aria-label="Included">✓</span>'
N = '<span class="no" aria-label="Not included">—</span>'

def table(free_name, paid_name, rows, first='What you get'):
    out = ['<table class="vt"><thead><tr><th scope="col">' + first + '</th><th scope="col">' + free_name + '</th><th scope="col" class="paid">' + paid_name + '</th></tr></thead><tbody>']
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

ES_DV = section('valor', '¿Por qué pagar $49 si la revisión es gratis?',
  'La revisión gratis le da un número. La aseguradora no va a pagar más porque una página web le dio un número: responde a pruebas que puede verificar. El informe le da esas pruebas, las cartas para pedir su dinero y un plan si le dicen que no.',
  [('Pruebas que la aseguradora puede verificar', 'Carros como el suyo en venta cerca de usted, cada uno con su enlace, que muestran cuánto valía su carro antes del choque. Es mucho más difícil de ignorar que una cifra que usted escribió.'),
   ('Las palabras exactas para enviar', 'Una carta de reclamo, una respuesta a una oferta baja y un aviso final, con los datos de su carro, sus números y las reglas de su estado. Léalas, fírmelas y envíelas.'),
   ('Un plan si aun así dicen que no', 'Un kit para la corte de reclamos menores: el límite y el plazo de su estado, la lista de pruebas y un guion corto para la audiencia. No necesita abogado para presentar el caso.')],
  table('Revisión gratis', 'Informe $49', [
    ('Si su estado permite el reclamo', True, True),
    ('La oferta probable con la fórmula 17c', True, 'Desglosada línea por línea para que pueda cuestionarla'),
    ('Cuánto valor perdió su carro', 'Rango aproximado', 'Con anuncios reales cerca de usted'),
    ('Carros comparables con enlace, para enviar como prueba', False, True),
    ('Revisión del presupuesto de reparación (daño estructural)', False, True),
    ('Cartas de reclamo, respuesta y aviso final', False, True),
    ('Pérdida de uso, carro de alquiler y otros gastos', False, True),
    ('Kit para la corte de reclamos menores', False, True),
    ('PDF para descargar o enviar a la aseguradora', False, True),
    ('Garantía de devolución', '—', 'Reembolso total si encontramos menos de 5 carros comparables'),
  ], 'Qué recibe'),
  '<div class="valmath"><h3>Lo que está en juego, con un ejemplo</h3><p style="margin:0 0 10px;color:var(--mut)">Un carro de $30,000, daño estructural mayor, 30,000 millas:</p><dl>'
  '<dt>Lo que ofrecería la fórmula 17c</dt><dd>unos $1,800</dd>'
  '<dt>Pérdida típica en el mercado con ese daño</dt><dd>$4,500–$6,000</dd>'
  '<dt>Lo que deja sobre la mesa si acepta la 17c</dt><dd class="big">hasta $4,200</dd></dl>'
  '<p style="margin:0"><b>El informe cuesta $49 una sola vez.</b> Sin porcentaje de lo que reciba.</p>'
  + ALT([('Tasador certificado de valor disminuido', 'normalmente unos cientos de $'), ('Abogado o ajustador público', 'a menudo un porcentaje de su pago'), ('Hacerlo usted mismo', 'horas buscando y escribiendo'), ('Informe de DV Copilot', '$49 fijo')]) +
  '<p class="fine">El ejemplo usa las mismas fórmulas que la revisión gratis. Sus números serán distintos y nadie puede prometer lo que pagará una aseguradora. El informe y las cartas están en inglés, porque se envían a aseguradoras de EE. UU. DV Copilot es un programa de autoayuda, no un bufete de abogados ni un tasador.</p></div>',
  '<a class="cta" href="/?buy=1" onclick="window.dvTrack && dvTrack(\'es-cta-click\'); try { sessionStorage.setItem(\'dv-buy-intent\', \'1\') } catch (e) {}">Obtener mi informe: $49</a><a href="/report?demo=1">Ver un informe de ejemplo</a><span class="g">Garantía de devolución si no encontramos 5 carros comparables</span>')

ES_TL = section('valorpt', '¿Por qué pagar $49 si la calculadora es gratis?',
  'La calculadora gratis revisa la cuenta de la aseguradora con los números que usted le da. El informe de pérdida total busca las pruebas por usted: carros como el suyo en venta cerca de usted. Le muestra cuánto está la oferta por debajo del mercado y le da una carta para pedir la diferencia.',
  [('Sepa si la oferta es justa', 'Vea la oferta al lado de carros como el suyo que de verdad están en venta cerca de usted. En minutos sabrá si está cerca del mercado o muy por debajo.'),
   ('Reclame con pruebas', 'Una carta de contraoferta basada en anuncios con enlace, que pide el informe de valuación de la aseguradora y el impuesto de venta y los cargos donde su estado lo exige.'),
   ('El siguiente paso, listo', 'Si no ceden, el informe le explica la cláusula de tasación (“appraisal clause”) de su póliza y le da una carta para iniciarla.')],
  table('Calculadora gratis', 'Informe $49', [
    ('Revisar la oferta con sus propios números', True, True),
    ('Carros comparables en venta cerca de usted', 'Usted los busca y los escribe', 'Los buscamos por usted, con enlace'),
    ('Impuesto de venta, título y cargos', True, True),
    ('Cuánto está la oferta por debajo del mercado', 'Según lo que usted escriba', 'Según anuncios reales cerca de usted'),
    ('Carta de contraoferta', False, True),
    ('Cláusula de tasación explicada, con carta', False, True),
    ('PDF para descargar o enviar a la aseguradora', False, True),
    ('Garantía de devolución', '—', 'Reembolso total si encontramos menos de 5 carros comparables'),
  ], 'Qué recibe'),
  '<div class="valmath"><h3>Lo que está en juego, con un ejemplo</h3><dl>'
  '<dt>Oferta de la aseguradora</dt><dd>$18,000</dd>'
  '<dt>Carros parecidos en venta cerca de usted</dt><dd>unos $19,500</dd>'
  '<dt>Diferencia para reclamar</dt><dd class="big">$1,500</dd></dl>'
  '<p style="margin:0"><b>Es 30 veces el precio del informe,</b> antes del impuesto de venta y los cargos, que muchos estados exigen incluir.</p>'
  + ALT([('Tasador independiente (cláusula de tasación)', 'a menudo unos cientos de $'), ('Ajustador público o abogado', 'a menudo un porcentaje de su pago'), ('Informe de pérdida total de DV Copilot', '$49 fijo')]) +
  '<p class="fine">Es una ilustración, no una predicción. La diferencia real depende de su carro y su mercado, y nadie puede prometer lo que pagará una aseguradora. El informe y las cartas están en inglés.</p></div>',
  '<a class="cta" href="/total-loss-calculator#tlr">Pedir el informe de pérdida total: $49</a><a href="/report?demo=tl">Ver un informe de ejemplo</a><span class="g">Garantía de devolución si no encontramos 5 carros comparables</span>')

ES_SK = section('valorsk', '¿Por qué pagar $29 si el estimado es gratis?',
  'El estimado gratis le dice más o menos cuánto podría recibir. El kit le ayuda a conseguir ese precio: un precio basado en anuncios reales cerca de usted, un anuncio honesto sobre el accidente y respuestas para los compradores que pregunten.',
  [('No acepte la oferta más baja', 'Vea trade-in, oferta instantánea y venta privada lado a lado, con su precio de venta y su precio mínimo, para saber qué ofertas rechazar.'),
   ('Venda más rápido diciendo la verdad', 'Un anuncio listo para publicar que menciona el accidente de la forma correcta. El comprador lo verá en el historial de todas formas, y la honestidad con registros genera confianza.'),
   ('Responda con seguridad', 'Respuestas claras a lo que preguntan los compradores sobre el accidente, y un PDF con las pruebas de la reparación para mostrarles.')],
  table('Estimado gratis', 'Kit $29', [
    ('Precio aproximado según dónde venda', True, 'Con anuncios reales cerca de usted'),
    ('Carros parecidos anunciados cerca, con enlace', False, True),
    ('Su precio de venta y su precio mínimo', False, True),
    ('Anuncio listo que menciona el accidente', False, True),
    ('Respuestas a las preguntas de los compradores', False, True),
    ('PDF con las pruebas de la reparación', False, True),
  ], 'Qué recibe'),
  '<div class="valmath"><h3>Lo que está en juego, con un ejemplo</h3><p style="margin:0 0 10px;color:var(--mut)">Un carro que valía $25,000 antes de un accidente moderado, ya reparado:</p><dl>'
  '<dt>Trade-in en el concesionario</dt><dd>unos $16,400–$18,300</dd>'
  '<dt>Oferta instantánea en línea</dt><dd>unos $17,950–$19,150</dd>'
  '<dt>Venta privada con registros</dt><dd>unos $21,900–$23,500</dd>'
  '<dt>Diferencia posible</dt><dd class="big">$3,600+</dd></dl>'
  '<p style="margin:0"><b>El kit cuesta $29 una sola vez</b> ($19 si lo agrega a un informe de valor o de pérdida total).</p>'
  '<p class="fine">Estimados con las mismas reglas que el estimado gratis. Una venta privada toma más tiempo y esfuerzo, y el precio real depende de su carro, su estado y su zona. El kit está en inglés.</p></div>',
  '<a class="cta" href="#pedir">Pedir el kit: $29</a><a href="/report?demo=sk">Ver un kit de ejemplo</a>')

put('index.html', DV, '<section id="how" class="band how">', 'value')
put('total-loss-calculator.html', TL, '<section class="band" id="tlr"', 'tlvalue')
put('sell-car-with-accident-history.html', SK, '<section class="band" id="skr"', 'skvalue')
put('es/index.html', ES_DV, '<section class="band" style="background:var(--soft)"><div class="wrap">\n  <h2>Cómo funciona', 'valor')
put('es/perdida-total.html', ES_TL, '<section class="band"><div class="wrap two">\n  <div class="prose"><h2>Fuentes</h2>', 'valorpt')
p_es = ROOT + '/es/vender-carro-con-accidente.html'
import os
if os.path.exists(p_es): put('es/vender-carro-con-accidente.html', ES_SK, '<section class="band" id="pedir"', 'valorsk')
print('ok')
