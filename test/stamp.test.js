const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path'), crypto = require('crypto');
test('every page loads the current version of each shared script and style (run tools/stamp.py)', () => {
  const pub = path.join(__dirname, '..', 'public'), bad = [];
  const walk = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(path.join(d, e.name)) : e.name.endsWith('.html') ? [path.join(d, e.name)] : []);
  const hash = {}; for (const f of fs.readdirSync(pub)) if (/\.(css|js)$/.test(f) && f !== 'sw.js') hash[f] = crypto.createHash('sha256').update(fs.readFileSync(path.join(pub, f))).digest('hex').slice(0, 8);
  for (const f of walk(pub)) for (const m of fs.readFileSync(f, 'utf8').matchAll(/(?:src|href)="\/([\w-]+\.(?:css|js))(?:\?v=(\w+))?"/g)) if (hash[m[1]] && hash[m[1]] !== m[2]) bad.push(path.relative(pub, f) + ' ' + m[1]);
  assert.deepEqual(bad, []);
});
