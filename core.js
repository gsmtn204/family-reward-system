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
    return { ...s, log: [...s.log, { id: uid(), childId, type, label, points, at: at == null ? Date.now() : at }] };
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

  /* Total points ever earned from tasks (positive entries only), for badge thresholds. */
  function earned(s, childId) {
    return s.log.reduce((sum, e) =>
      (e.childId === childId && e.type === 'task' && e.points > 0 ? sum + e.points : sum), 0);
  }

  /* How many rewards the child has redeemed. */
  function redeemed(s, childId) {
    return s.log.reduce((n, e) => (e.childId === childId && e.type === 'reward' ? n + 1 : n), 0);
  }

  /* Badge definitions: id, and a test over the child's figures. Ordered from easy to hard so the
     interface can show them in sequence. Pure: badges are computed, never stored, so old backups
     keep working and a restored history earns the same badges. */
  const BADGES = [
    { id: 'first-point', test: (f) => f.earned >= 1 },
    { id: 'points-50', test: (f) => f.earned >= 50 },
    { id: 'points-100', test: (f) => f.earned >= 100 },
    { id: 'points-500', test: (f) => f.earned >= 500 },
    { id: 'streak-3', test: (f) => f.streak >= 3 },
    { id: 'streak-7', test: (f) => f.streak >= 7 },
    { id: 'streak-30', test: (f) => f.streak >= 30 },
    { id: 'first-reward', test: (f) => f.redeemed >= 1 },
    { id: 'rewards-10', test: (f) => f.redeemed >= 10 },
  ];

  /* The badges a child has earned so far, as a list of ids in BADGES order. */
  function badges(s, childId, now) {
    const figures = {
      earned: earned(s, childId),
      streak: streak(s, childId, now),
      redeemed: redeemed(s, childId),
    };
    return BADGES.filter((b) => b.test(figures)).map((b) => b.id);
  }

  /* Consecutive local days with a positive task total. Today only counts once it is positive,
     so an unfinished day does not break the streak; a negative day does. */
  function streak(s, childId, now) {
    const key = (d) => d.getFullYear() * 10000 + d.getMonth() * 100 + d.getDate();
    const totals = new Map();
    s.log.forEach((e) => {
      if (e.childId !== childId || e.type !== 'task') return;
      const k = key(new Date(e.at));
      totals.set(k, (totals.get(k) || 0) + e.points);
    });
    const d = new Date(now || Date.now());
    d.setHours(12, 0, 0, 0);
    if (!totals.has(key(d))) d.setDate(d.getDate() - 1);
    let n = 0;
    while (totals.get(key(d)) > 0) { n++; d.setDate(d.getDate() - 1); }
    return n;
  }

  /* CSV of the whole history. Text that a spreadsheet would run as a formula gets a leading quote. */
  function toCSV(s, header, types) {
    const names = new Map(s.children.map((c) => [c.id, c.name]));
    const cell = (v) => {
      const str = typeof v === 'string' && /^[=+\-@\t\r]/.test(v) ? "'" + v : String(v);
      return /[",\n\r]/.test(str) ? '"' + str.replace(/"/g, '""') + '"' : str;
    };
    const rows = s.log.map((e) => [new Date(e.at).toISOString(), names.get(e.childId), types[e.type], e.label, e.points]);
    return [header, ...rows].map((row) => row.map(cell).join(',')).join('\r\n') + '\r\n';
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
        lang: /^[a-z]{2}$/.test(d.lang) ? d.lang : 'en',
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

  const badgeIds = () => BADGES.map((b) => b.id);

  return { emptyState, addChild, addTask, addReward, remove, balance, scoreTask, redeem, undo, daily, streak, toCSV, parseBackup, earned, redeemed, badges, badgeIds };
});
