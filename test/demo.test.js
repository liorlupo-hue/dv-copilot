// The appraiser demo (/demo) copies the calculator from /embed. Keep the state rules identical.
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path');
const rd = f => fs.readFileSync(path.join(__dirname, '../public', f), 'utf8');
test('demo uses the same state rules and rates as the embed calculator, and stays out of search', () => {
  const pick = s => [s.match(/function verdict\(state, fault\)\{[\s\S]*?\n\}/)[0], s.match(/const LOSS = .*/)[0], s.match(/const mileMult = .*/)[0], s.match(/const STATES = .*/)[0]];
  const d = rd('demo.html');
  assert.deepStrictEqual(pick(d), pick(rd('embed.html')));
  assert.match(d, /name="robots" content="noindex/);
  assert.ok(!rd('sitemap.xml').includes('/demo<'));
});
