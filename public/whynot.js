// "What stopped you?" — one tap, asked once when someone leaves an order form without paying.
// Pages call: dvWhyNot.arm(product) when the form is opened or started, dvWhyNot.paid(product) on the pay click,
// and (for the home page dialog) dvWhyNot.maybe(product) when the dialog closes.
// Product: dv (diminished value), tl (total loss), sk (sell kit). Answers are counted as /_f/why-<product>-<reason>.
(function () {
  const es = /^es/.test(document.documentElement.lang || '');
  const store = { get: k => { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} } };
  const track = (k, once) => { try { window.dvTrack && window.dvTrack(k, once); } catch (e) {} };
  const T = es ? {
    q: 'Una pregunta rápida: ¿qué le detuvo?', sub: 'Un toque. Nos ayuda a mejorar.', close: 'Cerrar',
    r: [['price', 'El precio'], ['unsure', 'No sé si me sirve'], ['notready', 'Todavía no: espero a la aseguradora'], ['trust', 'No confío en pagar aquí'], ['notus', 'No vivo en EE. UU.'], ['broken', 'Algo no funcionó'], ['other', 'Otra cosa']],
    thanks: '¡Gracias!', more: '¿Quiere contarnos más? (opcional)', send: 'Enviar', sent: 'Recibido. Gracias.',
    tip: { price: 'La revisión gratis sigue siendo gratis.', unsure: 'Vea un informe de ejemplo antes de decidir:', notready: 'Guarde esta página: la revisión gratis sigue aquí cuando la necesite.', trust: 'El pago es con PayPal; nunca vemos su tarjeta.', notus: 'Estos informes son para reclamos en EE. UU.', broken: 'Díganos qué pasó y lo arreglamos:' },
  } : {
    q: 'Quick question: what stopped you?', sub: 'One tap. It helps us improve.', close: 'Close',
    r: [['price', 'The price'], ['unsure', 'Not sure it works for me'], ['notready', 'Not yet: waiting on the insurer'], ['trust', 'Not sure about paying here'], ['notus', 'I’m not in the US'], ['broken', 'Something didn’t work'], ['other', 'Something else']],
    thanks: 'Thank you!', more: 'Want to tell us more? (optional)', send: 'Send', sent: 'Got it. Thank you.',
    tip: { price: 'The free check stays free.', unsure: 'See a sample report before you decide:', notready: 'Save this page: the free check is here whenever you need it.', trust: 'You pay through PayPal; we never see your card.', notus: 'These reports are for US claims.', broken: 'Tell us what happened and we’ll fix it:' },
  };
  const SAMPLE = { dv: '/report?demo=1', tl: '/report?demo=tl', sk: '/report?demo=sk' };
  const GUARANTEE = { dv: true };
  const armed = {}, paidNow = {};
  let shown = false;
  const recently = p => Date.now() - (+store.get('dvc:why:' + p) || 0) < 30 * 864e5;

  function css() {
    if (document.getElementById('why-css')) return;
    const s = document.createElement('style'); s.id = 'why-css';
    s.textContent = `.wn-card{position:fixed;left:16px;bottom:16px;z-index:9998;width:380px;max-width:calc(100vw - 104px);background:var(--bg,#fff);color:var(--ink,#111);border:1.5px solid var(--ink,#111);border-radius:16px;box-shadow:0 10px 30px rgba(0,0,0,.22);padding:14px 16px 12px;font:15px/1.4 system-ui,-apple-system,Segoe UI,Roboto,sans-serif;animation:whyIn .25s ease-out}
@keyframes whyIn{from{transform:translateY(20px);opacity:0}to{transform:none;opacity:1}}
.wn-card b.t{display:block;font-size:16px;padding-right:28px}.wn-card .s{color:var(--mut,#555);font-size:14px;margin:2px 0 10px}
.wn-card .x{position:absolute;top:8px;right:8px;border:0;background:none;color:var(--mut,#555);font-size:22px;line-height:1;cursor:pointer;padding:4px 8px}
.wn-card .opts{display:flex;flex-wrap:wrap;gap:6px}.wn-card .opts button{font:inherit;font-size:14px;border:1.5px solid var(--line,#ccc);background:var(--bg,#fff);color:inherit;border-radius:999px;padding:7px 12px;cursor:pointer}
.wn-card .opts button:hover{border-color:var(--ink,#111)}
.wn-card textarea{width:100%;font:inherit;font-size:16px;border:1.5px solid var(--line,#ccc);border-radius:10px;padding:8px 10px;background:var(--bg,#fff);color:inherit;margin:6px 0 8px;min-height:64px}
.wn-card .go{font:inherit;font-weight:700;border:0;border-radius:999px;padding:8px 16px;background:var(--ink,#111);color:var(--bg,#fff);cursor:pointer}
.wn-card .tip{font-size:14px;margin:6px 0 2px}.wn-card .tip a{color:inherit;font-weight:700}
@media(max-width:520px){.wn-card{left:10px;right:10px;width:auto;max-width:none;bottom:84px}}@media print{.wn-card{display:none}}`;
    document.head.appendChild(s);
  }

  function show(p) {
    if (shown || paidNow[p] || recently(p)) return;
    shown = true; store.set('dvc:why:' + p, String(Date.now())); css();
    const old = document.querySelector('.pwa-card'); if (old) old.remove(); // never two cards at once
    const card = document.createElement('div'); card.className = 'wn-card'; card.setAttribute('role', 'dialog'); card.setAttribute('aria-label', T.q);
    const x = document.createElement('button'); x.className = 'x'; x.type = 'button'; x.setAttribute('aria-label', T.close); x.textContent = '×';
    x.addEventListener('click', () => { track('why-' + p + '-dismissed', true); card.remove(); });
    const t = document.createElement('b'); t.className = 't'; t.textContent = T.q;
    const s = document.createElement('div'); s.className = 's'; s.textContent = T.sub;
    const opts = document.createElement('div'); opts.className = 'opts';
    for (const [k, label] of T.r) {
      const b = document.createElement('button'); b.type = 'button'; b.textContent = label;
      b.addEventListener('click', () => answer(card, p, k, label));
      opts.append(b);
    }
    card.append(x, t, s, opts); document.body.append(card);
    track('why-' + p + '-shown', true);
  }

  function answer(card, p, k, label) {
    track('why-' + p + '-' + k, true);
    const x = card.querySelector('.x'); card.textContent = ''; card.append(x);
    const t = document.createElement('b'); t.className = 't'; t.textContent = T.thanks; card.append(t);
    const tipText = T.tip[k];
    if (tipText) {
      const tip = document.createElement('p'); tip.className = 'tip'; tip.append(document.createTextNode(tipText + ' '));
      if (k === 'unsure') { const a = document.createElement('a'); a.href = SAMPLE[p]; a.textContent = es ? 'ver ejemplo →' : 'see the sample →'; a.addEventListener('click', () => track('why-' + p + '-sample-click')); tip.append(a); }
      if (k === 'price' && GUARANTEE[p] && !es) tip.append(document.createTextNode('And if the insurer doesn’t pay at least $49 more after you use the report, you get a full refund.'));
      card.append(tip);
    }
    if (k === 'notus') { setTimeout(() => card.remove(), 5000); return; }
    const ta = document.createElement('textarea'); ta.maxLength = 1500; ta.placeholder = T.more; ta.setAttribute('aria-label', T.more);
    const go = document.createElement('button'); go.className = 'go'; go.type = 'button'; go.textContent = T.send;
    go.addEventListener('click', async () => {
      const msg = ta.value.trim(); if (msg.length < 3) { card.remove(); return; }
      go.disabled = true;
      try {
        await fetch('/api/feedback', { method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ kind: 'whynot', site: 'dv', page: location.pathname, message: '[' + ({ dv: 'Diminished value', tl: 'Total loss', sk: 'Sell kit' }[p]) + ' order form] ' + label + '\n\n' + msg }) });
        track('why-text-sent');
      } catch (e) {}
      card.textContent = ''; const d = document.createElement('b'); d.className = 't'; d.textContent = T.sent; card.append(d); setTimeout(() => card.remove(), 2500);
    });
    card.append(ta, go);
  }

  // Order forms that sit on the page (total loss, sell kit): ask when the visitor started the form
  // and then scrolls well away from it, or (desktop) moves the mouse to leave the page.
  function watch(p, form) {
    if (!form || !('IntersectionObserver' in window)) return;
    let seen = 0;
    new IntersectionObserver(es2 => {
      for (const e of es2) {
        if (e.isIntersecting) { seen = seen || Date.now(); continue; }
        if (armed[p] && seen && Date.now() - seen > 8000 && !paidNow[p]) setTimeout(() => { if (!paidNow[p]) show(p); }, 600);
      }
    }, { threshold: 0 }).observe(form);
  }
  document.addEventListener('mouseout', e => { if (!e.relatedTarget && e.clientY <= 0) for (const p of Object.keys(armed)) if (armed[p] && !paidNow[p]) { show(p); break; } });

  window.dvWhyNot = {
    arm(p, form) { if (!armed[p]) { armed[p] = Date.now(); if (form) watch(p, form); } },
    paid(p) { paidNow[p] = true; },
    maybe(p) { if (armed[p] && !paidNow[p]) setTimeout(() => show(p), 400); },
    show,
  };
})();
