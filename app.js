(function () {
  'use strict';
  const KEY = 'family-reward-system';
  const $ = (id) => document.getElementById(id);
  let state = Core.emptyState();
  let selected = null;
  let fresh = true;
  try { const raw = localStorage.getItem(KEY); if (raw) { state = Core.parseBackup(raw); fresh = false; } } catch (e) {
    // Keep unreadable data under another key rather than overwriting it.
    try { localStorage.setItem(KEY + '-unreadable', localStorage.getItem(KEY)); } catch (_) { /* storage is off */ }
  }
  if (fresh) state.lang = (navigator.languages || []).map((l) => l.slice(0, 2)).find((l) => Locales[l]) || 'en';
  if (!Locales[state.lang]) state.lang = 'en';
  const t = () => Locales[state.lang];

  function message(code) { $('message').textContent = code ? t().err[code] || code : ''; }
  function update(change) {
    try { state = change(state); } catch (e) { message(e.message); return false; }
    message('');
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { message('storage'); }
    render();
    return true;
  }
  function el(tag, props, ...kids) {
    const n = Object.assign(document.createElement(tag), props);
    n.append(...kids);
    return n;
  }
  const signed = (n) => (n > 0 ? '+' + n : String(n).replace('-', '−'));
  const button = (label, className, onclick, aria) => {
    const b = el('button', { type: 'button', className, onclick }, label);
    if (aria) b.setAttribute('aria-label', aria);
    return b;
  };
  const del = (kind, item) => button('×', 'del', () => {
    if (confirm(t().askDel)) update((s) => Core.remove(s, kind, item.id));
  }, `${t().del}: ${item.name}`);
  const fill = (id, nodes, empty) => $(id).replaceChildren(...(nodes.length ? nodes : [el('p', { className: 'empty' }, empty)]));

  function render() {
    const x = t();
    document.documentElement.lang = state.lang;
    document.title = x.title;
    document.querySelectorAll('[data-t]').forEach((n) => { n.textContent = x[n.dataset.t]; });
    document.querySelectorAll('[data-label]').forEach((n) => { n.placeholder = x[n.dataset.label]; n.setAttribute('aria-label', x[n.dataset.label]); });
    $('lang').value = state.lang;
    $('lang').setAttribute('aria-label', x.language);
    $('sample').hidden = state.children.length + state.tasks.length + state.rewards.length > 0;
    if (!state.children.some((c) => c.id === selected)) selected = state.children.length ? state.children[0].id : null;

    fill('children', state.children.map((c) => {
      const b = button('', 'child', () => { selected = c.id; render(); });
      b.append(el('span', {}, c.name), el('strong', {}, String(Core.balance(state, c.id))), el('small', {}, x.unit));
      b.setAttribute('aria-pressed', String(c.id === selected));
      return el('div', { className: 'item' }, b, del('children', c));
    }), x.noChild);

    fill('tasks', state.tasks.map((k) => {
      const b = button('', 'action', () => update((s) => Core.scoreTask(s, selected, k.id)));
      b.append(el('span', {}, k.name), el('strong', { className: k.points > 0 ? 'plus' : 'minus' }, signed(k.points)));
      b.disabled = !selected;
      return el('div', { className: 'item' }, b, del('tasks', k));
    }), x.noTask);

    const have = selected ? Core.balance(state, selected) : 0;
    fill('rewards', state.rewards.map((r) => {
      const b = button('', 'action', () => update((s) => Core.redeem(s, selected, r.id)));
      b.append(el('span', {}, r.name), el('strong', {}, String(r.cost)));
      b.disabled = !selected || have < r.cost;
      return el('div', { className: 'item' }, b, del('rewards', r));
    }), x.noReward);

    $('week').hidden = !selected;
    if (selected) {
      const child = state.children.find((c) => c.id === selected);
      $('report-name').textContent = `${child.name}: ${Core.balance(state, selected)} ${x.unit}`;
      $('streak').textContent = `${x.streak}: ${Core.streak(state, selected)} ${x.days}`;
      const days = Core.daily(state, selected, 7);
      const max = Math.max(1, ...days.map((d) => Math.abs(d.points)));
      $('chart').replaceChildren(...days.map((d) => {
        const bar = el('i', { className: d.points < 0 ? 'bar neg' : 'bar' });
        bar.style.height = Math.round((Math.abs(d.points) / max) * 80) + 'px';
        return el('div', { className: 'day' }, el('b', {}, d.points ? signed(d.points) : '0'), bar,
          el('small', {}, new Date(d.day).toLocaleDateString(state.lang, { weekday: 'short' })));
      }));
    }
    const mine = state.log.filter((e) => e.childId === selected).slice(-50).reverse();
    fill('log', mine.map((e) => el('div', { className: 'entry' },
      el('span', {}, e.label, el('small', {}, new Date(e.at).toLocaleString(state.lang, { dateStyle: 'short', timeStyle: 'short' }))),
      el('strong', { className: e.points > 0 ? 'plus' : 'minus' }, signed(e.points)),
      button(x.undo, 'link', () => update((s) => Core.undo(s, e.id)), `${x.undo}: ${e.label}`))), x.noLog);
  }

  const onForm = (id, change) => $(id).addEventListener('submit', (ev) => {
    ev.preventDefault();
    const f = ev.target;
    if (update((s) => change(s, f.elements))) { f.reset(); f.elements.name.focus(); }
  });
  onForm('child-form', (s, f) => Core.addChild(s, f.name.value));
  onForm('task-form', (s, f) => Core.addTask(s, f.name.value, f.points.value));
  onForm('reward-form', (s, f) => Core.addReward(s, f.name.value, f.points.value));

  $('lang').append(...Object.entries(Locales).map(([code, l]) => el('option', { value: code }, l.name)));
  $('lang').onchange = (ev) => { const lang = ev.target.value; update((s) => ({ ...s, lang })); };
  $('sample').onclick = () => update((s) => {
    const d = t().demo;
    d.children.forEach((n) => { s = Core.addChild(s, n); });
    d.tasks.forEach((k) => { s = Core.addTask(s, ...k); });
    d.rewards.forEach((r) => { s = Core.addReward(s, ...r); });
    return s;
  });
  function download(name, type, text) {
    const url = URL.createObjectURL(new Blob([text], { type }));
    el('a', { href: url, download: name }).click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  $('export').onclick = () => download('family-rewards-backup.json', 'application/json', JSON.stringify(state, null, 2));
  $('csv').onclick = () => download('family-rewards.csv', 'text/csv', '\ufeff' + Core.toCSV(state, t().csvHead, { task: t().task, reward: t().reward }));
  $('print').onclick = () => window.print();
  $('import').onclick = () => $('file').click();
  $('file').onchange = async (ev) => {
    const file = ev.target.files[0];
    if (!file) return;
    const text = await file.text();
    ev.target.value = '';
    let next;
    try { next = Core.parseBackup(text); } catch (e) { message('backup'); return; }
    if (confirm(t().askImport)) update(() => next);
  };
  render();

  // Installing and offline caching need a web server; opened as a file, the app is offline already.
  if (location.protocol.startsWith('http')) {
    document.head.append(el('link', { rel: 'manifest', href: 'manifest.webmanifest' }));
    if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
  }
})();
