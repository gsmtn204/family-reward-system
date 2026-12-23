/* Pure logic: no DOM, no storage. Shared by the browser and the tests. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.Core = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const VERSION = 1;
  let counter = 0;
  const uid = () => Date.now().toString(36) + (counter++).toString(36) + Math.random().toString(36).slice(2, 7);

  const emptyState = () => ({ version: VERSION, lang: 'vi', children: [], tasks: [], rewards: [], log: [] });

  function cleanName(name) {
    const s = String(name == null ? '' : name).trim().slice(0, 60);
    if (!s) throw new Error('name');
    return s;
  }
  function wholeNumber(value) {
    const n = Number(value);
    if (!Number.isInteger(n) || n === 0 || Math.abs(n) > 10000) throw new Error('points');
    return n;
  }
  function find(list, id) {
    const item = list.find((x) => x.id === id);
    if (!item) throw new Error('missing');
    return item;
  }

  const addChild = (s, name) => ({ ...s, children: [...s.children, { id: uid(), name: cleanName(name) }] });
  const addTask = (s, name, points) =>
    ({ ...s, tasks: [...s.tasks, { id: uid(), name: cleanName(name), points: wholeNumber(points) }] });
  function addReward(s, name, cost) {
    const n = wholeNumber(cost);
    if (n < 0) throw new Error('points');
    return { ...s, rewards: [...s.rewards, { id: uid(), name: cleanName(name), cost: n }] };
  }
  function remove(s, kind, id) {
    const next = { ...s, [kind]: s[kind].filter((x) => x.id !== id) };
    if (kind === 'children') next.log = s.log.filter((e) => e.childId !== id);
    return next;
  }

  const balance = (s, childId) =>
    s.log.reduce((sum, e) => (e.childId === childId ? sum + e.points : sum), 0);

  function record(s, childId, type, label, points, at) {
    find(s.children, childId);
    return { ...s, log: [...s.log, { id: uid(), childId, type, label, points, at: at || Date.now() }] };
  }
  function scoreTask(s, childId, taskId, at) {
    const t = find(s.tasks, taskId);
    return record(s, childId, 'task', t.name, t.points, at);
  }
  function redeem(s, childId, rewardId, at) {
    const r = find(s.rewards, rewardId);
    if (balance(s, childId) < r.cost) throw new Error('balance');
    return record(s, childId, 'reward', r.name, -r.cost, at);
  }
  const undo = (s, entryId) => ({ ...s, log: s.log.filter((e) => e.id !== entryId) });

  /* Net task points for each of the last `days` local days, oldest first. */
  function daily(s, childId, days, now) {
    const today = new Date(now || Date.now());
    const out = [];
    for (let i = days - 1; i >= 0; i--) {
      const from = new Date(today.getFullYear(), today.getMonth(), today.getDate() - i).getTime();
      const to = new Date(today.getFullYear(), today.getMonth(), today.getDate() - i + 1).getTime();
      const points = s.log.reduce((sum, e) =>
        (e.childId === childId && e.type === 'task' && e.at >= from && e.at < to ? sum + e.points : sum), 0);
      out.push({ day: from, points });
    }
    return out;
  }

  /* Validate a backup and keep only known fields. Throws on bad input. */
  function parseBackup(text) {
    let d;
    try { d = JSON.parse(text); } catch (e) { throw new Error('backup'); }
    try {
      if (!d || d.version !== VERSION) throw new Error();
      const id = (v) => { if (typeof v !== 'string' || !v) throw new Error(); return v; };
      const children = d.children.map((c) => ({ id: id(c.id), name: cleanName(c.name) }));
      const known = new Set(children.map((c) => c.id));
      return {
        version: VERSION,
        lang: d.lang === 'en' ? 'en' : 'vi',
        children,
        tasks: d.tasks.map((t) => ({ id: id(t.id), name: cleanName(t.name), points: wholeNumber(t.points) })),
        rewards: d.rewards.map((r) => {
          const cost = wholeNumber(r.cost);
          if (cost < 0) throw new Error();
          return { id: id(r.id), name: cleanName(r.name), cost };
        }),
        log: d.log.map((e) => {
          if (!known.has(e.childId) || !['task', 'reward'].includes(e.type) || !Number.isFinite(e.at)) throw new Error();
          return { id: id(e.id), childId: e.childId, type: e.type, label: cleanName(e.label), points: wholeNumber(e.points), at: e.at };
        }),
      };
    } catch (e) { throw new Error('backup'); }
  }

  return { emptyState, addChild, addTask, addReward, remove, balance, scoreTask, redeem, undo, daily, parseBackup };
});
