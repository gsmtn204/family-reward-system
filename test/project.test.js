const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const Locales = require('../locales.js');
const Core = require('../core.js');
const root = path.join(__dirname, '..');

const keys = (o, prefix = '') => Object.entries(o).flatMap(([k, v]) =>
  (v && typeof v === 'object' && !Array.isArray(v) ? keys(v, prefix + k + '.') : [prefix + k])).sort();

for (const [code, text] of Object.entries(Locales)) {
  test(`locale ${code} is complete`, () => {
    assert.match(code, /^[a-z]{2}$/);
    assert.deepEqual(keys(text), keys(Locales.en));
    assert.equal(text.csvHead.length, Locales.en.csvHead.length);
  });
}
test('every animal and background has a name in each language', () => {
  for (const text of Object.values(Locales)) {
    assert.equal(text.animals.length, Core.ANIMAL_COUNT);
    assert.deepEqual(Object.keys(text.backgrounds), ['plain', ...Core.BACKGROUNDS]);
  }
});
test('every file cached for offline use exists', () => {
  const list = fs.readFileSync(path.join(root, 'sw.js'), 'utf8').match(/const FILES = \[(.*?)\]/s)[1];
  const files = [...list.matchAll(/'([^']+)'/g)].map((m) => m[1]).filter((f) => f !== './');
  assert.ok(files.length > 5);
  files.forEach((f) => assert.ok(fs.existsSync(path.join(root, f)), f));
});
