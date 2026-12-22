// Divi Copilot AI support bubble. Talks to /api/chat. Renders text safely (no innerHTML from replies).
(function () {
  if (window.__dvChat) return; window.__dvChat = 1;
  var es = /^\/es(\/|$)/.test(location.pathname);
  var T = es ? {
    title: 'Ayuda Divi Copilot AI', hi: '¡Hola! Pregúntame sobre precios, cómo funciona un reclamo de valor disminuido, tu reporte o reembolsos.',
    ph: 'Escribe tu pregunta…', send: 'Enviar', human: 'Hablar con una persona', open: 'Abrir chat de ayuda', close: 'Cerrar',
    note: 'Respuestas automáticas, no asesoría legal.', err: 'No pude responder ahora. Escríbenos en /support.',
    sugg: ['¿Cuánto cuesta?', '¿Qué es el valor disminuido?', 'Perdí el enlace de mi reporte'],
    fb: { link: 'Enviar comentarios', title: 'Comentarios sobre el sitio', intro: '¿Qué te gustó, qué falla o qué podemos mejorar? Lo lee el dueño del sitio.',
      kinds: [['idea', 'Idea o sugerencia'], ['bug', 'Algo no funciona'], ['like', 'Algo que me gustó'], ['other', 'Otro']],
      msg: 'Tu comentario', email: 'Tu email (opcional, si quieres respuesta)', send: 'Enviar comentario', back: '← Volver al chat',
      thanks: '¡Gracias! Recibimos tu comentario.', err: 'No se pudo enviar. Inténtalo de nuevo.', need: 'Escribe tu comentario.', bademail: 'Revisa el email.' }
  } : {
    title: 'Divi Copilot AI help', hi: 'Hi! Ask me about pricing, how diminished value or total loss claims work, your report, or refunds.',
    ph: 'Type your question…', send: 'Send', human: 'Talk to a human', open: 'Open help chat', close: 'Close',
    note: 'Automated answers, not legal advice.', err: 'I couldn’t answer right now. Please write to us at /support.',
    sugg: ['How much does it cost?', 'My insurer’s offer is too low', 'I lost my report link', 'Does my state allow a claim?'],
    fb: { link: 'Send feedback', title: 'Feedback about the website', intro: 'What did you like, what’s broken, or what could be better? The site owner reads every message.',
      kinds: [['idea', 'Idea or suggestion'], ['bug', 'Something is broken'], ['like', 'Something I liked'], ['other', 'Other']],
      msg: 'Your feedback', email: 'Your email (optional, if you’d like a reply)', send: 'Send feedback', back: '← Back to chat',
      thanks: 'Thank you! We got your feedback.', err: 'Couldn’t send it. Please try again.', need: 'Please write your feedback.', bademail: 'Please check the email address.' }
  };
  var C = window.CHAT_CFG || {};
  if (C.text) T = C.text;
  var FB = T.fb;
  var HOSTS = C.hosts || ['divicopilot.com'];
  var KEY = C.key || 'dvchat1', hist = [];
  try { hist = JSON.parse(sessionStorage.getItem(KEY) || '[]') || []; } catch (e) { hist = []; }
  var save = function () { try { sessionStorage.setItem(KEY, JSON.stringify(hist.slice(-20))); } catch (e) {} };
  var track = function (s, once) { try { window.dvTrack && window.dvTrack(s, once); } catch (e) {} };

  var css = document.createElement('style');
  css.textContent = [
    '.dvc-b{position:fixed;right:18px;bottom:18px;z-index:9998;width:58px;height:58px;border-radius:50%;border:0;cursor:pointer;background:var(--ink,#111);color:var(--bg,#fff);box-shadow:0 6px 22px rgba(0,0,0,.28);display:flex;align-items:center;justify-content:center}',
    '.dvc-b svg{width:28px;height:28px}',
    '.dvc-p{position:fixed;right:18px;bottom:88px;z-index:9999;width:370px;max-width:calc(100vw - 24px);height:540px;max-height:calc(100vh - 110px);display:flex;flex-direction:column;background:var(--bg,#fff);color:var(--ink,#111);border:1px solid var(--line,#ddd);border-radius:16px;box-shadow:0 12px 40px rgba(0,0,0,.25);overflow:hidden;font:15px/1.45 system-ui,-apple-system,Segoe UI,Roboto,sans-serif}',
    '.dvc-p[hidden]{display:none!important}',
    '.dvc-h{display:flex;align-items:center;justify-content:space-between;padding:12px 14px;border-bottom:1px solid var(--line,#ddd);font-weight:700}',
    '.dvc-h button{background:none;border:0;color:inherit;font-size:22px;line-height:1;cursor:pointer;padding:4px 8px}',
    '.dvc-m{flex:1;overflow-y:auto;padding:12px;display:flex;flex-direction:column;gap:8px}',
    '.dvc-x{max-width:86%;padding:9px 12px;border-radius:14px;white-space:pre-wrap;word-wrap:break-word}',
    '.dvc-x.a{align-self:flex-start;background:var(--soft,#f2f4f3);color:var(--ink,#111)}',
    '.dvc-x.u{align-self:flex-end;background:var(--ink,#111);color:var(--bg,#fff)}',
    '.dvc-x a{color:inherit;text-decoration:underline;font-weight:600}',
    '.dvc-x.w{opacity:.65;font-style:italic}',
    '.dvc-s{display:flex;flex-wrap:wrap;gap:6px;padding:0 12px 8px}',
    '.dvc-s button{border:1px solid var(--line,#ccc);background:transparent;color:var(--ink,#111);border-radius:999px;padding:6px 10px;font:inherit;font-size:13px;cursor:pointer}',
    '.dvc-f{display:flex;gap:8px;padding:10px;border-top:1px solid var(--line,#ddd)}',
    '.dvc-f input{flex:1;min-width:0;padding:10px 12px;border:1px solid var(--line,#ccc);border-radius:10px;background:var(--bg,#fff);color:var(--ink,#111);font:inherit;font-size:16px}',
    '.dvc-f button{padding:0 14px;border:0;border-radius:10px;background:var(--ink,#111);color:var(--bg,#fff);font:inherit;font-weight:700;cursor:pointer}',
    '.dvc-n{display:flex;justify-content:space-between;gap:8px;padding:0 12px 10px;font-size:12px;color:var(--mut,#666)}',
    '.dvc-n a{color:inherit;font-weight:600}',
    '.dvc-n button{background:none;border:0;padding:0;color:inherit;font:inherit;font-weight:600;text-decoration:underline;cursor:pointer}',
    '.dvc-fb{flex:1;overflow-y:auto;padding:12px 14px;display:flex;flex-direction:column;gap:8px}',
    '.dvc-fb[hidden]{display:none!important}',
    '.dvc-fb label{font-weight:600;font-size:14px;margin-top:4px}',
    '.dvc-fb select,.dvc-fb textarea,.dvc-fb input{width:100%;box-sizing:border-box;padding:10px 12px;border:1px solid var(--line,#ccc);border-radius:10px;background:var(--bg,#fff);color:var(--ink,#111);font:inherit;font-size:16px}',
    '.dvc-fb textarea{min-height:110px;resize:vertical}',
    '.dvc-fb .bad{border-color:#d33}',
    '.dvc-fb .go{margin-top:4px;padding:11px 14px;border:0;border-radius:10px;background:var(--ink,#111);color:var(--bg,#fff);font:inherit;font-weight:700;cursor:pointer}',
    '.dvc-fb .bk{align-self:flex-start;background:none;border:0;padding:0;color:inherit;font:inherit;font-size:14px;text-decoration:underline;cursor:pointer}',
    '.dvc-fb .hp{position:absolute;left:-9999px;width:1px;height:1px;opacity:0}',
    '@media(max-width:520px){.dvc-p{right:0;left:0;bottom:0;width:100%;max-width:100%;height:85vh;max-height:85vh;border-radius:16px 16px 0 0}.dvc-b{right:14px;bottom:14px}}',
    '@media print{.dvc-b,.dvc-p{display:none!important}}'
  ].join('');
  document.head.appendChild(css);

  var btn = document.createElement('button');
  btn.className = 'dvc-b'; btn.type = 'button'; btn.setAttribute('aria-label', T.open); btn.setAttribute('aria-expanded', 'false');
  btn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/></svg>';

  var p = document.createElement('div');
  p.className = 'dvc-p'; p.hidden = true; p.setAttribute('role', 'dialog'); p.setAttribute('aria-label', T.title);
  p.innerHTML = '<div class="dvc-h"><span></span><button type="button" class="dvc-c"></button></div><div class="dvc-m" aria-live="polite"></div><div class="dvc-s"></div><form class="dvc-f"><input maxlength="600" autocomplete="off"><button type="submit"></button></form><div class="dvc-fb" hidden></div><div class="dvc-n"><span></span><span style="display:flex;gap:12px"><button type="button" class="dvc-fl"></button><a></a></span></div>';
  p.querySelector('.dvc-h span').textContent = T.title;
  var cl = p.querySelector('.dvc-c'); cl.textContent = '×'; cl.setAttribute('aria-label', T.close);
  var box = p.querySelector('.dvc-m'), sg = p.querySelector('.dvc-s'), form = p.querySelector('form'), inp = form.querySelector('input');
  inp.placeholder = T.ph; inp.setAttribute('aria-label', T.ph); form.querySelector('button').textContent = T.send;
  p.querySelector('.dvc-n > span').textContent = T.note;
  var hl = p.querySelector('.dvc-n a'); hl.href = C.human || '/support'; hl.textContent = T.human; hl.addEventListener('click', function () { track('chat-human'); });

  // Website feedback form (emails the owner through /api/feedback).
  var fbBox = p.querySelector('.dvc-fb'), fbl = p.querySelector('.dvc-fl'), chatParts = [box, sg, form];
  fbl.textContent = FB.link;
  fbBox.innerHTML = '<button type="button" class="bk"></button><strong></strong><p style="margin:0;font-size:14px"></p><form novalidate style="display:flex;flex-direction:column;gap:8px"><label for="dvcK"></label><select id="dvcK"></select><label for="dvcT"></label><textarea id="dvcT" maxlength="3000"></textarea><label for="dvcE"></label><input id="dvcE" type="email" maxlength="120" autocomplete="email"><input class="hp" name="website" tabindex="-1" autocomplete="off" aria-hidden="true"><button type="submit" class="go"></button><p class="dvc-fm" role="status" style="margin:0;font-size:14px"></p></form>';
  var fbf = fbBox.querySelector('form'), fk = fbBox.querySelector('#dvcK'), ft = fbBox.querySelector('#dvcT'), fe = fbBox.querySelector('#dvcE'), fm = fbBox.querySelector('.dvc-fm'), fgo = fbBox.querySelector('.go');
  fbBox.querySelector('.bk').textContent = FB.back; fbBox.querySelector('strong').textContent = FB.title; fbBox.querySelector('p').textContent = FB.intro;
  fbBox.querySelector('label[for=dvcK]').textContent = FB.kinds.length ? '' : ''; fbBox.querySelector('label[for=dvcK]').hidden = true; fk.setAttribute('aria-label', FB.title);
  FB.kinds.forEach(function (k) { var o = document.createElement('option'); o.value = k[0]; o.textContent = k[1]; fk.appendChild(o); });
  fbBox.querySelector('label[for=dvcT]').textContent = FB.msg + ' *'; fbBox.querySelector('label[for=dvcE]').textContent = FB.email; fgo.textContent = FB.send;
  function fbShow(on) {
    fbBox.hidden = !on; chatParts.forEach(function (el) { el.hidden = on; el.style.display = on ? 'none' : ''; }); fbl.hidden = on;
    if (on) { fm.textContent = ''; fbf.hidden = false; var ty = fbBox.querySelector('.dvc-ty'); if (ty) ty.remove(); track('chat-feedback-open'); setTimeout(function () { ft.focus(); }, 30); } else inp.focus();
  }
  fbl.addEventListener('click', function () { if (p.hidden) toggle(true); fbShow(true); });
  fbBox.querySelector('.bk').addEventListener('click', function () { fbShow(false); });
  fbf.addEventListener('submit', function (e) {
    e.preventDefault(); ft.classList.remove('bad'); fe.classList.remove('bad');
    var msg = ft.value.trim(), em = fe.value.trim();
    if (msg.length < 3) { ft.classList.add('bad'); fm.textContent = FB.need; ft.focus(); return; }
    if (em && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(em)) { fe.classList.add('bad'); fm.textContent = FB.bademail; fe.focus(); return; }
    fgo.disabled = true; fm.textContent = '…';
    fetch(C.feedback || '/api/feedback', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ kind: fk.value, message: msg, email: em, page: location.pathname, site: C.site || 'dv', website: fbf.querySelector('.hp').value }) })
      .then(function (r) { if (!r.ok) throw 0; ft.value = ''; fbf.hidden = true; fm.textContent = ''; var t = document.createElement('p'); t.textContent = FB.thanks; t.style.fontWeight = '600'; t.className = 'dvc-ty'; fbBox.appendChild(t); track('chat-feedback-sent'); })
      .catch(function () { fm.textContent = FB.err; })
      .then(function () { fgo.disabled = false; });
  });

  // Turn site paths and dv-copilot URLs into links; everything else stays plain text.
  function fill(el, text) {
    var re = /(https?:\/\/[^\s<>()]+[^\s<>().,;:!?'"]|(?<![\w\/.:])\/[a-z0-9][a-z0-9\-\/]*(?:[?#][a-z0-9=&#\-_.]*)?|(?<![\w\/.:])\/#[a-z]+)/gi, i = 0, m;
    while ((m = re.exec(text))) {
      if (m.index > i) el.appendChild(document.createTextNode(text.slice(i, m.index)));
      var u = m[0], a = document.createElement('a'), ext = /^https?:/.test(u);
      if (ext && !HOSTS.some(function (h) { return u.indexOf('https://' + h + '/') === 0 || u === 'https://' + h; })) { el.appendChild(document.createTextNode(u)); i = re.lastIndex; continue; }
      a.href = u; a.textContent = u; el.appendChild(a); i = re.lastIndex;
    }
    if (i < text.length) el.appendChild(document.createTextNode(text.slice(i)));
  }
  function add(role, text, cls) {
    var d = document.createElement('div'); d.className = 'dvc-x ' + (role === 'user' ? 'u' : 'a') + (cls ? ' ' + cls : '');
    if (role === 'user') d.textContent = text; else fill(d, String(text).replace(/\*\*(.+?)\*\*/g, '$1'));
    box.appendChild(d); box.scrollTop = box.scrollHeight; return d;
  }
  function render() {
    box.textContent = ''; add('assistant', T.hi);
    hist.forEach(function (m) { add(m.role, m.content); });
    sg.textContent = '';
    var cx = window.dvCtx && window.dvCtx(), sug = cx && !cx.example ? (es ? ['Explíqueme mi resultado', '¿Qué hago ahora?'] : ['Explain my result', 'What should I do next?']).concat(T.sugg.slice(0, 2)) : T.sugg;
    if (!hist.length) sug.forEach(function (s) {
      var b = document.createElement('button'); b.type = 'button'; b.textContent = s;
      b.addEventListener('click', function () { ask(s); }); sg.appendChild(b);
    });
  }
  var busy = false;
  function ask(q) {
    q = String(q || '').trim(); if (!q || busy) return;
    busy = true; sg.textContent = ''; inp.value = '';
    hist.push({ role: 'user', content: q.slice(0, 600) }); save(); add('user', q);
    var w = add('assistant', '…', 'w');
    track('chat-message'); track('chat-first-message', true);
    fetch('/api/chat', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ messages: hist.slice(-10), page: location.pathname, ctx: window.dvCtx ? window.dvCtx() : undefined }) })
      .then(function (r) { return r.json().catch(function () { return {}; }); })
      .then(function (j) { var t = (j && j.reply) || T.err; w.remove(); hist.push({ role: 'assistant', content: t }); save(); add('assistant', t); })
      .catch(function () { w.remove(); add('assistant', T.err); })
      .then(function () { busy = false; inp.focus(); });
  }
  function toggle(open) {
    p.hidden = !open; btn.setAttribute('aria-expanded', String(open));
    if (!open && !fbBox.hidden) fbShow(false);
    if (open) { render(); track('chat-open'); setTimeout(function () { if (window.innerWidth > 520) inp.focus(); }, 30); }
  }
  window.dvAsk = function (q) { if (p.hidden) toggle(true); if (!fbBox.hidden) fbShow(false); ask(q); };
  btn.addEventListener('click', function () { toggle(p.hidden); });
  cl.addEventListener('click', function () { toggle(false); btn.focus(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !p.hidden) toggle(false); });
  form.addEventListener('submit', function (e) { e.preventDefault(); ask(inp.value); });
  function mount() { document.body.appendChild(p); document.body.appendChild(btn); }
  if (document.body) mount(); else document.addEventListener('DOMContentLoaded', mount);
})();
