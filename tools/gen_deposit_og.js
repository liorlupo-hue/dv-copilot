// Share images (1200x630) for Deposit Back: the homepage, the state list, and one per state.
// Facebook, X, LinkedIn and Google show these when a page is shared. Run: node tools/gen_deposit_og.js
const path = require('path'), fs = require('fs');
const { chromium } = require('playwright');
const R = require('../sites/deposit-back/rules.js');
const OUT = path.join(__dirname, '..', 'sites', 'deposit-back', 'og');
fs.mkdirSync(OUT, { recursive: true });

const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const penalty = r => {
  const m = Number(r.mult) || 0, x = /^\$[\d,]+$/.test(r.extra || '') ? r.extra : '';
  if (m > 1) return `Up to ${m}× the amount kept${x ? ' + ' + x : ''}${r.badFaith ? ', if kept in bad faith' : ''}`;
  if (x) return `${x} penalty${r.badFaith ? ' if kept in bad faith' : ''}`;
  return 'Deadline, itemized list and penalty rules';
};

function card({ kicker, title, big, sub, foot }) {
  return `<!doctype html><html><head><meta charset="utf-8"><style>
  *{box-sizing:border-box;margin:0}body{width:1200px;height:630px;background:#ffffff;font-family:Inter,Arial,sans-serif;color:#0b0c0c;position:relative;overflow:hidden}
  .wrap{position:absolute;inset:56px 64px}.logo{display:flex;align-items:center;gap:14px;font:700 34px Arial,sans-serif}
  .logo i{width:52px;height:52px;border-radius:14px;background:#b8f5d0;border:3px solid #0b0c0c;display:grid;place-items:center;font:700 20px Arial,sans-serif;font-style:normal}
  .k{margin-top:46px;font-size:28px;color:#545a58;font-weight:600}.t{font:700 64px/1.08 Arial,sans-serif;margin-top:10px;max-width:880px;letter-spacing:-1px}
  .big{display:inline-block;margin-top:28px;background:#b8f5d0;border:3px solid #0b0c0c;border-radius:20px;padding:14px 26px;font:700 46px Arial,sans-serif}
  .sub{margin-top:20px;font-size:30px;color:#2a2f2d;max-width:900px}.foot{position:absolute;bottom:0;left:0;font-size:24px;color:#545a58}
  .env{position:absolute;right:-30px;top:120px;width:300px;opacity:.95}
  </style></head><body><div class="wrap">
  <div class="logo"><i>DB</i>Deposit Back</div>
  <div class="k">${esc(kicker)}</div><div class="t">${esc(title)}</div>
  ${big ? `<div class="big">${esc(big)}</div>` : ''}<div class="sub">${esc(sub)}</div>
  <div class="foot">${esc(foot)}</div></div>
  <svg class="env" viewBox="0 0 300 220" fill="none" stroke="#0b0c0c" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"><rect x="20" y="70" width="260" height="140" rx="16" fill="#b8f5d0"/><path d="m20 80 130 76 130-76"/><rect x="70" y="10" width="160" height="96" rx="10" fill="#fff"/><path d="M95 40h80M95 62h110M95 84h60"/></svg>
  </body></html>`;
}

(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
  const shoot = async (html, name) => { await p.setContent(html); await p.screenshot({ path: path.join(OUT, name + '.jpg'), type: 'jpeg', quality: 88 }); };
  await shoot(card({ kicker: 'Landlord kept your deposit?', title: 'Check what your state’s law says, free', big: '50 states + DC', sub: 'Your deadline and the penalty, in dollars.', foot: 'my-deposit-back.vercel.app' }), 'home');
  await shoot(card({ kicker: 'Security deposit laws', title: 'Every state’s deadline and penalty', big: '14 to 60 days', sub: 'With the source for every rule.', foot: 'my-deposit-back.vercel.app/states' }), 'states');
  for (const r of Object.values(R)) {
    await shoot(card({ kicker: 'Security deposit law in', title: r.name,
      big: r.days ? `${r.days} ${r.business ? 'business ' : ''}days to return it` : 'No fixed day count',
      sub: penalty(r), foot: 'Free check · my-deposit-back.vercel.app' }), r.slug);
  }
  await b.close();
  console.log('wrote', Object.keys(R).length + 2, 'images to', OUT);
})();
