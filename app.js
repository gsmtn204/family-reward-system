(function () {
  'use strict';
  const KEY = 'family-reward-system';
  const TEXT = {
    vi: { title: 'Điểm thưởng gia đình', child: 'Tên bé', task: 'Việc làm', reward: 'Phần thưởng', points: 'Điểm (+/−)', cost: 'Số điểm đổi',
      add: 'Thêm', children: 'Các bé', tasks: 'Chấm điểm', rewards: 'Đổi thưởng', week: '7 ngày qua', history: 'Lịch sử', undo: 'Hoàn tác',
      del: 'Xóa', export: 'Sao lưu', import: 'Khôi phục', sample: 'Thử với dữ liệu mẫu', noChild: 'Thêm một bé để bắt đầu.',
      noTask: 'Chưa có việc nào.', noReward: 'Chưa có phần thưởng nào.', noLog: 'Chưa có lượt chấm nào.', unit: 'điểm',
      askDel: 'Xóa mục này? Nếu là một bé, lịch sử của bé cũng bị xóa.', askImport: 'Thay toàn bộ dữ liệu hiện tại bằng bản sao lưu?',
      err: { name: 'Hãy nhập tên.', points: 'Điểm phải là số nguyên khác 0, tối đa 10000.', balance: 'Chưa đủ điểm để đổi.', backup: 'File sao lưu không hợp lệ.', storage: 'Trình duyệt không lưu được dữ liệu. Hãy bấm Sao lưu.' } },
    en: { title: 'Family Rewards', child: "Child's name", task: 'Task', reward: 'Reward', points: 'Points (+/−)', cost: 'Cost in points',
      add: 'Add', children: 'Children', tasks: 'Give points', rewards: 'Redeem', week: 'Last 7 days', history: 'History', undo: 'Undo',
      del: 'Delete', export: 'Back up', import: 'Restore', sample: 'Try sample data', noChild: 'Add a child to get started.',
      noTask: 'No tasks yet.', noReward: 'No rewards yet.', noLog: 'Nothing recorded yet.', unit: 'points',
      askDel: 'Delete this item? Deleting a child also deletes their history.', askImport: 'Replace all current data with this backup?',
      err: { name: 'Enter a name.', points: 'Points must be a non-zero whole number, up to 10000.', balance: 'Not enough points.', backup: 'This is not a valid backup file.', storage: 'The browser could not save your data. Use Back up.' } },
  };
  const $ = (id) => document.getElementById(id);
  let state = Core.emptyState();
  let selected = null;
  try { const raw = localStorage.getItem(KEY); if (raw) state = Core.parseBackup(raw); } catch (e) {
    // Keep unreadable data under another key rather than overwriting it.
    try { localStorage.setItem(KEY + '-unreadable', localStorage.getItem(KEY)); } catch (_) { /* storage is off */ }
  }
  const t = () => TEXT[state.lang];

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
    $('lang').textContent = state.lang === 'vi' ? 'English' : 'Tiếng Việt';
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

  $('lang').onclick = () => update((s) => ({ ...s, lang: s.lang === 'vi' ? 'en' : 'vi' }));
  $('sample').onclick = () => update((s) => {
    const vi = s.lang === 'vi';
    [vi ? 'Bé An' : 'Alex', vi ? 'Bé Bình' : 'Sam'].forEach((n) => { s = Core.addChild(s, n); });
    (vi ? [['Làm bài tập', 10], ['Dọn phòng', 5], ['Rửa bát', 5], ['Thức khuya', -5]]
      : [['Homework', 10], ['Tidy room', 5], ['Wash dishes', 5], ['Late bedtime', -5]]).forEach((k) => { s = Core.addTask(s, ...k); });
    (vi ? [['Chọn phim tối', 20], ['Đi công viên', 50]] : [['Pick the movie', 20], ['Trip to the park', 50]])
      .forEach((r) => { s = Core.addReward(s, ...r); });
    return s;
  });
  $('export').onclick = () => {
    const url = URL.createObjectURL(new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' }));
    el('a', { href: url, download: 'family-rewards-backup.json' }).click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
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
})();
