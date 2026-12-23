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
