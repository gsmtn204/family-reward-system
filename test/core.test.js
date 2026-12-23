const test = require('node:test');
const assert = require('node:assert/strict');
const C = require('../core.js');

function setup() {
  let s = C.addChild(C.emptyState(), ' An ');
  s = C.addTask(s, 'Homework', 10);
  s = C.addTask(s, 'Late', -4);
  s = C.addReward(s, 'Movie', 15);
  return { s, kid: s.children[0].id, good: s.tasks[0].id, bad: s.tasks[1].id, reward: s.rewards[0].id };
}
test('points add up and can be undone', () => {
  let { s, kid, good, bad } = setup();
  s = C.scoreTask(C.scoreTask(s, kid, good), kid, bad);
  assert.equal(C.balance(s, kid), 6);
  assert.equal(C.balance(C.undo(s, s.log[1].id), kid), 10);
});
test('a reward needs enough points', () => {
  let { s, kid, good, reward } = setup();
  s = C.scoreTask(s, kid, good);
  assert.throws(() => C.redeem(s, kid, reward), /balance/);
  s = C.redeem(C.scoreTask(s, kid, good), kid, reward);
  assert.equal(C.balance(s, kid), 5);
});
test('deleting a child deletes their history only', () => {
  let { s, kid, good } = setup();
  s = C.addChild(s, 'Binh');
  const other = s.children[1].id;
  s = C.remove(C.scoreTask(C.scoreTask(s, kid, good), other, good), 'children', kid);
  assert.deepEqual(s.log.map((e) => e.childId), [other]);
});
test('invalid input is rejected', () => {
  const s = C.emptyState();
  assert.throws(() => C.addChild(s, '  '), /name/);
  for (const p of [0, 1.5, 'x', '', 10001]) assert.throws(() => C.addTask(s, 'a', p), /points/);
  assert.throws(() => C.addReward(s, 'a', -5), /points/);
});
test('daily totals use local days and ignore rewards', () => {
  let { s, kid, good, reward } = setup();
  const now = new Date(2026, 0, 10, 12).getTime();
  s = C.scoreTask(s, kid, good, new Date(2026, 0, 9, 23, 59).getTime());
  s = C.scoreTask(s, kid, good, now);
  s = C.redeem(s, kid, reward, now);
  assert.deepEqual(C.daily(s, kid, 3, now).map((d) => d.points), [0, 10, 10]);
});
test('backups round-trip and bad ones are refused', () => {
  let { s, kid, good } = setup();
  s = C.scoreTask(s, kid, good);
  assert.deepEqual(C.parseBackup(JSON.stringify(s)), s);
  for (const bad of ['nope', '{}', 'null', JSON.stringify({ ...s, children: [] })]) assert.throws(() => C.parseBackup(bad), /backup/);
});
test('streak counts consecutive good days', () => {
  let { s, kid, good, bad } = setup();
  const at = (d) => new Date(2026, 0, d, 12).getTime();
  s = C.scoreTask(C.scoreTask(s, kid, good, at(8)), kid, good, at(9));
  assert.equal(C.streak(s, kid, at(10)), 2);
  assert.equal(C.streak(C.scoreTask(s, kid, good, at(10)), kid, at(10)), 3);
  assert.equal(C.streak(C.scoreTask(s, kid, bad, at(10)), kid, at(10)), 0);
  assert.equal(C.streak(s, kid, at(11)), 0);
});
test('CSV escapes quotes and spreadsheet formulas', () => {
  let s = C.addChild(C.emptyState(), '=A1');
  s = C.addTask(s, 'Say "hi", nicely', -2);
  s = C.scoreTask(s, s.children[0].id, s.tasks[0].id, 0);
  const line = C.toCSV(s, ['h'], { task: 'Task' }).split('\r\n')[1];
  assert.equal(line, `1970-01-01T00:00:00.000Z,'=A1,Task,"Say ""hi"", nicely",-2`);
});
test('pictures can be set, survive a backup and are checked', () => {
  let { s, kid } = setup();
  const photo = 'data:image/jpeg;base64,/9j/4AAQ';
  s = C.setBackground(C.setAvatar(s, kid, photo), 'sky');
  assert.deepEqual(C.parseBackup(JSON.stringify(s)), s);
  assert.equal(C.setAvatar(s, kid, 0).children[0].avatar, 0);
  assert.equal('background' in C.setBackground(s, null), false);
  const huge = 'data:image/jpeg;base64,' + 'A'.repeat(C.MAX_PHOTO);
  for (const bad of ['https://example.com/a.jpg', 'data:image/svg+xml;base64,AAAA', 'data:image/png;base64,A")', huge, '', -1, C.ANIMAL_COUNT]) {
    assert.throws(() => C.setAvatar(s, kid, bad), /photo/);
    assert.throws(() => C.setBackground(s, bad), /photo/);
  }
});
test('a backup with an unusable picture keeps its points', () => {
  let { s, kid, good } = setup();
  s = C.scoreTask(s, kid, good);
  const odd = { ...s, background: 'https://example.com/a.jpg', children: [{ ...s.children[0], avatar: 99 }] };
  assert.deepEqual(C.parseBackup(JSON.stringify(odd)), s);
});
