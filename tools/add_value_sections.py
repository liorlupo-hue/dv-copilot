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
   ('An answer for every excuse', 'Paste the adjuster’s reply and get a letter that answers each reason they gave: 17c, “you didn’t sell it”, “final offer” and more. If they still won’t pay, a small claims kit with a court script.')],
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
    ('Answers to the insurer’s excuses (17c, “you didn’t sell it”, “final offer”)', False, True),
    ('Results guarantee', '—', 'Full refund if the insurer doesn’t pay at least $49 more than its first offer'),
  ]),
  '<div class="valmath"><h3>What’s at stake, on an example</h3><p style="margin:0 0 10px;color:var(--mut)">A $30,000 car, major structural damage, 30,000 miles:</p><dl>'
  '<dt>What the 17c formula would offer</dt><dd>about $1,800</dd>'
  '<dt>Typical market loss at this damage level</dt><dd>$4,500–$6,000</dd>'
  '<dt>Left on the table if you accept 17c</dt><dd class="big">up to $4,200</dd></dl>'
  '<p style="margin:0"><b>The report costs $49 once.</b> No percentage of what you recover.</p>'
  + ALT([('Certified diminished value appraiser', 'usually a few hundred $'), ('Attorney or public adjuster', 'often a share of your payout'), ('Doing it yourself', 'hours of searching and writing'), ('Divi Copilot AI value report', '$49 flat')]) +
  '<p class="fine">Example uses the same formulas as the free check. Your numbers will differ, and no one can promise what an insurer will pay. Divi Copilot AI is self-help software, not a law firm or appraiser.</p></div>',
  '<button class="cta" data-open>Get my value report: $49</button><a href="/report?demo=1">See a full sample report first</a><span class="g"><a href="/guarantee">Results guarantee</a>: your money back if the insurer doesn’t pay at least $49 more</span>')

def tl_inside(L):
    rows = ''.join('<div class="inrow"><div><h3><span class="n">%d</span>%s</h3>%s</div>%s</div>' % (i + 1, h, t, pv) for i, (h, t, pv) in enumerate(L['rows']))
    return ('<section class="band val" id="%s" aria-labelledby="%sh"><div class="wrap">\n<h2 id="%sh">%s</h2>\n<p class="lead">%s</p>\n'
            '<div class="inside">%s</div>\n<ul class="also">%s</ul>\n<div class="valgrid">%s%s</div>\n<div class="valcta">%s</div>\n</div></section>\n') % (
            L['id'], L['id'], L['id'], L['h2'], L['lead'], rows, ''.join('<li>%s</li>' % a for a in L['also']), L['table'], L['math'], L['cta'])

COMPS = [('Dallas, TX', '26,110', '$24,990'), ('Plano, TX', '31,840', '$25,450'), ('Irving, TX', '35,200', '$23,988'), ('Frisco, TX', '19,950', '$26,200')]

def pv_value(tag, offer, market, gap):
    return ('<div class="pv"><span class="tag">%s</span><div class="row"><span>%s</span><b>$21,500</b></div><div class="row"><span>%s</span><b>$24,990</b></div>'
            '<div class="hl">%s</div></div>') % (tag, offer, market, gap)
def pv_comps(tag, head, more, link):
    return ('<div class="pv"><span class="tag">%s</span><table><tr><td colspan="3"><b>%s</b></td></tr>' % (tag, head) +
            ''.join('<tr><td>%s</td><td>%s mi</td><td><a href="/report?demo=tl#value">%s ↗</a></td></tr>' % c for c in COMPS) +
            '<tr><td colspan="3" style="color:var(--mut)">%s</td></tr></table></div>' % more)

TL = tl_inside({
  'id': 'tlvalue', 'h2': 'What you get for $49',
  'lead': 'The free calculator only checks numbers you type in yourself. The report does the work for you: it finds the cars, works out what yours was really worth, and writes the letters. Here’s what’s inside, taken from our sample report for a 2022 Toyota Camry SE in Dallas.',
  'rows': [
    ('What your car was really worth',
     '<p>We search cars like yours for sale within 100 miles of your ZIP code and use the median asking price. <b>That’s the number to ask for, not the insurer’s.</b></p><p>You see at once how far below market the offer is.</p>',
     pv_value('Sample report', 'Insurer’s offer', 'Market value of 37 cars like yours', 'The offer is about $3,490 below market, before sales tax and fees')),
    ('The proof, car by car',
     '<p>Every comparable car with its price, mileage and location, <b>linked to the real ad.</b></p><p>It goes with your letter as Exhibit A, so the adjuster can check each one. That’s hard to wave away.</p>',
     pv_comps('Sample report', '2022 Toyota Camry SE, for sale near 75201', '+ 33 more cars, each linked', '')),
    ('A counter-offer letter, written for you',
     '<p>Filled in with your car, the offer, the market value and the gap. It turns down the offer, <b>asks for the insurer’s full valuation report</b> and any condition deductions, and asks for <b>sales tax, title and registration fees</b>.</p><p>Edit it, sign it and send it.</p>',
     '<div class="pv"><span class="tag">Sample letter</span><div class="paper"><p>Thank you for your total loss offer of $21,500 for my 2022 Toyota Camry SE (28,000 miles). I do not accept it, because it is below the vehicle’s actual cash value.</p><p>I found 37 comparable vehicles listed for sale within 100 miles of ZIP 75201, with a median asking price of $24,990. <mark>Your offer is $3,490 below that figure</mark>, before sales tax and fees.</p><p>Please send me:</p><ol><li>The complete valuation report used for your offer…</li><li>An explanation of any condition adjustment…</li><li>Confirmation that the settlement includes sales tax, title and registration fees…</li></ol></div></div>'),
    ('Your next move if they won’t budge',
     '<p>A second letter that <b>invokes the appraisal clause</b> in your policy, so an independent appraiser can settle the value.</p><p>Plus a tracker with a 30-day reminder, and a PDF of everything to download or email.</p>',
     '<div class="pv"><span class="tag">Sample letter</span><div class="paper"><p>We have not been able to agree on the actual cash value of my vehicle. Your offer is $21,500; the market evidence I sent supports at least $24,990 plus applicable sales tax and fees.</p><p><mark>I am invoking the appraisal provision of my policy.</mark> My appraiser is [name]. Please name your appraiser within the time the policy allows…</p></div></div>'),
  ],
  'also': ['A PDF of the whole report', 'A reply letter for whatever excuse the insurer gives', 'Results guarantee: money back if the insurer doesn’t pay at least $49 more', 'Optional sell-ready kit for +$19'],
  'table': table('Free calculator', 'Report $49', [
    ('Check the offer math', True, True),
    ('Find comparable cars for sale near you', 'You search and type them in', 'Done for you, each linked'),
    ('Market value of your car', 'Only from what you enter', 'Median of real local listings'),
    ('Sales tax, title and fees', True, True),
    ('Counter-offer letter', False, True),
    ('Appraisal clause letter', False, True),
    ('PDF to send the insurer', False, True),
    ('Reply letter for the insurer’s excuses', False, True),
    ('Results guarantee', '—', 'Money back if they don’t pay at least $49 more'),
  ]),
  'math': '<div class="valmath"><h3>Is it worth $49?</h3><p style="margin:0 0 10px">In the sample, the offer is <b>$3,490 below market</b>. That’s more than 70 times the price of the report, before sales tax and fees.</p>'
    + ALT([('Independent appraiser (appraisal clause)', 'often a few hundred $'), ('Public adjuster or attorney', 'often a share of your payout'), ('Divi Copilot AI total loss report', '$49 flat')]) +
    '<p class="fine">The sample is an example, not a prediction. Your gap depends on your car and your area, and no one can promise what an insurer will pay. Divi Copilot AI is self-help software, not a law firm or public adjuster.</p></div>',
  'cta': '<a class="cta" href="#tlr">Get the total loss report: $49</a><a href="/report?demo=tl">Open the full sample report</a><span class="g"><a href="/guarantee">Results guarantee</a>: your money back if the insurer doesn’t pay at least $49 more</span>',
})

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
   ('Una respuesta para cada excusa', 'Pegue la respuesta del ajustador y reciba una carta que responde cada razón que dio: la fórmula 17c, “no ha vendido el carro”, “oferta final” y más. Si aun así no pagan, un kit para la corte de reclamos menores.')],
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
    ('Respuestas a las excusas de la aseguradora', False, True),
    ('Garantía de resultados', '—', 'Reembolso total si la aseguradora no paga al menos $49 más que su primera oferta'),
  ], 'Qué recibe'),
  '<div class="valmath"><h3>Lo que está en juego, con un ejemplo</h3><p style="margin:0 0 10px;color:var(--mut)">Un carro de $30,000, daño estructural mayor, 30,000 millas:</p><dl>'
  '<dt>Lo que ofrecería la fórmula 17c</dt><dd>unos $1,800</dd>'
  '<dt>Pérdida típica en el mercado con ese daño</dt><dd>$4,500–$6,000</dd>'
  '<dt>Lo que deja sobre la mesa si acepta la 17c</dt><dd class="big">hasta $4,200</dd></dl>'
  '<p style="margin:0"><b>El informe cuesta $49 una sola vez.</b> Sin porcentaje de lo que reciba.</p>'
  + ALT([('Tasador certificado de valor disminuido', 'normalmente unos cientos de $'), ('Abogado o ajustador público', 'a menudo un porcentaje de su pago'), ('Hacerlo usted mismo', 'horas buscando y escribiendo'), ('Informe de Divi Copilot AI', '$49 fijo')]) +
  '<p class="fine">El ejemplo usa las mismas fórmulas que la revisión gratis. Sus números serán distintos y nadie puede prometer lo que pagará una aseguradora. El informe y las cartas están en inglés, porque se envían a aseguradoras de EE. UU. Divi Copilot AI es un programa de autoayuda, no un bufete de abogados ni un tasador.</p></div>',
  '<a class="cta" href="/?buy=1" onclick="window.dvTrack && dvTrack(\'es-cta-click\'); try { sessionStorage.setItem(\'dv-buy-intent\', \'1\') } catch (e) {}">Obtener mi informe: $49</a><a href="/report?demo=1">Ver un informe de ejemplo</a><span class="g"><a href="/guarantee">Garantía de resultados</a>: le devolvemos su dinero si la aseguradora no paga al menos $49 más</span>')

ES_TL = tl_inside({
  'id': 'valorpt', 'h2': 'Qué recibe por $49',
  'lead': 'La calculadora gratis solo revisa los números que usted escribe. El informe hace el trabajo por usted: busca los carros, calcula cuánto valía de verdad el suyo y escribe las cartas. Esto es lo que trae, tomado de nuestro informe de ejemplo para un Toyota Camry SE 2022 en Dallas. El informe y las cartas están en inglés.',
  'rows': [
    ('Cuánto valía de verdad su carro',
     '<p>Buscamos carros como el suyo en venta a menos de 100 millas de su código postal y usamos el precio medio. <b>Ese es el número que debe pedir, no el de la aseguradora.</b></p><p>Verá de inmediato cuánto está la oferta por debajo del mercado.</p>',
     pv_value('Ejemplo', 'Oferta de la aseguradora', 'Valor de mercado de 37 carros como el suyo', 'La oferta está unos $3,490 por debajo del mercado, antes del impuesto y los cargos')),
    ('La prueba, carro por carro',
     '<p>Cada carro comparable con su precio, millaje y ubicación, <b>con enlace al anuncio real.</b></p><p>Va junto a su carta como Prueba A, para que el ajustador pueda revisar cada uno. Es difícil de ignorar.</p>',
     pv_comps('Ejemplo', 'Toyota Camry SE 2022, en venta cerca de 75201', '+ 33 carros más, cada uno con enlace', '')),
    ('Una carta de contraoferta, escrita para usted',
     '<p>Con los datos de su carro, la oferta, el valor de mercado y la diferencia. Rechaza la oferta, <b>pide el informe de valuación completo</b> de la aseguradora y cualquier descuento por condición, y pide el <b>impuesto de venta, el título y los cargos de registro</b>.</p><p>Edítela, fírmela y envíela.</p>',
     '<div class="pv"><span class="tag">Carta de ejemplo (en inglés)</span><div class="paper" lang="en"><p>Thank you for your total loss offer of $21,500 for my 2022 Toyota Camry SE (28,000 miles). I do not accept it, because it is below the vehicle’s actual cash value.</p><p>I found 37 comparable vehicles listed for sale within 100 miles of ZIP 75201, with a median asking price of $24,990. <mark>Your offer is $3,490 below that figure</mark>, before sales tax and fees.</p><p>Please send me:</p><ol><li>The complete valuation report used for your offer…</li><li>An explanation of any condition adjustment…</li><li>Confirmation that the settlement includes sales tax, title and registration fees…</li></ol></div></div>'),
    ('Su siguiente paso si no ceden',
     '<p>Una segunda carta que <b>activa la cláusula de tasación</b> (“appraisal clause”) de su póliza, para que un tasador independiente decida el valor.</p><p>Además, un registro de su reclamo con un recordatorio a los 30 días, y un PDF con todo para descargar o enviar.</p>',
     '<div class="pv"><span class="tag">Carta de ejemplo (en inglés)</span><div class="paper" lang="en"><p>We have not been able to agree on the actual cash value of my vehicle. Your offer is $21,500; the market evidence I sent supports at least $24,990 plus applicable sales tax and fees.</p><p><mark>I am invoking the appraisal provision of my policy.</mark> My appraiser is [name]. Please name your appraiser within the time the policy allows…</p></div></div>'),
  ],
  'also': ['Un PDF con todo el informe', 'Una carta de respuesta para la excusa que dé la aseguradora', 'Garantía de resultados: le devolvemos su dinero si no pagan al menos $49 más', 'Kit para vender opcional por +$19'],
  'table': table('Calculadora gratis', 'Informe $49', [
    ('Revisar la cuenta de la oferta', True, True),
    ('Buscar carros comparables en venta cerca', 'Usted los busca y los escribe', 'Lo hacemos por usted, con enlace'),
    ('Valor de mercado de su carro', 'Solo según lo que usted escriba', 'Precio medio de anuncios reales'),
    ('Impuesto de venta, título y cargos', True, True),
    ('Carta de contraoferta', False, True),
    ('Carta de la cláusula de tasación', False, True),
    ('PDF para enviar a la aseguradora', False, True),
    ('Carta de respuesta a las excusas de la aseguradora', False, True),
    ('Garantía de resultados', '—', 'Reembolso si no pagan al menos $49 más'),
  ], 'Qué recibe'),
  'math': '<div class="valmath"><h3>¿Vale la pena pagar $49?</h3><p style="margin:0 0 10px">En el ejemplo, la oferta está <b>$3,490 por debajo del mercado</b>. Es más de 70 veces el precio del informe, antes del impuesto y los cargos.</p>'
    + ALT([('Tasador independiente (cláusula de tasación)', 'a menudo unos cientos de $'), ('Ajustador público o abogado', 'a menudo un porcentaje de su pago'), ('Informe de pérdida total de Divi Copilot AI', '$49 fijo')]) +
    '<p class="fine">El ejemplo es ilustrativo, no una predicción. Su diferencia depende de su carro y su zona, y nadie puede prometer lo que pagará una aseguradora. Divi Copilot AI es un programa de autoayuda, no un bufete de abogados ni un ajustador público.</p></div>',
  'cta': '<a class="cta" href="/total-loss-calculator#tlr">Pedir el informe de pérdida total: $49</a><a href="/report?demo=tl">Ver el informe de ejemplo completo</a><span class="g"><a href="/guarantee">Garantía de resultados</a>: le devolvemos su dinero si la aseguradora no paga al menos $49 más</span>',
})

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
