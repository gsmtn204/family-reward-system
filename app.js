(function () {
  'use strict';
  const KEY = 'family-reward-system';
  const $ = (id) => document.getElementById(id);
  let state = Core.emptyState();
  let selected = null;
  let editing = false;
  let toastTimer = 0;
  let fresh = true;
  try { const raw = localStorage.getItem(KEY); if (raw) { state = Core.parseBackup(raw); fresh = false; } } catch (e) {
    // Keep unreadable data under another key rather than overwriting it.
    try { localStorage.setItem(KEY + '-unreadable', localStorage.getItem(KEY)); } catch (_) { /* storage is off */ }
  }
  if (fresh) state.lang = (navigator.languages || []).map((l) => l.slice(0, 2)).find((l) => Locales[l]) || 'en';
  if (!Locales[state.lang]) state.lang = 'en';
  const t = () => Locales[state.lang];

  function message(code) {
    // The page behind an open dialog cannot be read, so the dialog has its own message line.
    $('message').textContent = $('look-message').textContent = '';
    if (code) $($('look').open ? 'look-message' : 'message').textContent = t().err[code] || code;
  }
  /* With `mustSave`, a change that does not fit in storage is dropped, so that a big photo
     can never stop later points from being saved. */
  function update(change, mustSave) {
    const before = state;
    try { state = change(state); } catch (e) { message(e.message); return false; }
    message('');
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {
      if (mustSave) { state = before; message('full'); return false; }
      message('storage');
    }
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
  const text = (s, values) => s.replace(/\{(\w)\}/g, (_, k) => values[k]);
  function svg(markup, className) {
    const d = new DOMParser().parseFromString(`<svg xmlns="http://www.w3.org/2000/svg" ${markup}</svg>`, 'image/svg+xml');
    const n = document.importNode(d.documentElement, true);
    n.setAttribute('class', className);
    n.setAttribute('aria-hidden', 'true');
    return n;
  }
  const star = (className) => svg('viewBox="0 0 24 24"><path d="M12 1.8l3.1 6.5 7.1.9-5.2 4.9 1.3 7.1L12 17.7l-6.3 3.5L7 14.1 1.8 9.2l7.1-.9z"/>', className);
  const FACE = '<g fill="#2a2050"><circle cx="23" cy="34" r="3"/><circle cx="41" cy="34" r="3"/></g>';
  const SMILE = '<path d="M27 43q5 5 10 0" fill="none" stroke="#2a2050" stroke-width="2.5" stroke-linecap="round"/>';
  // Until a picture is chosen, a child gets an animal by position in the list.
  const ANIMALS = [
    '<path d="M12 28L13 7l15 9zM52 28L51 7 36 16z" fill="#f59a3c"/><circle cx="32" cy="35" r="22" fill="#ffb55e"/>' + FACE + '<path d="M29 39h6l-3 3z" fill="#2a2050"/><path d="M5 37l9 1M5 44l9-2M59 37l-9 1M59 44l-9-2" stroke="#2a2050" stroke-width="2"/>' + SMILE,
    '<ellipse cx="22" cy="14" rx="6" ry="14" fill="#f3b6cf"/><ellipse cx="42" cy="14" rx="6" ry="14" fill="#f3b6cf"/><circle cx="32" cy="37" r="21" fill="#ffdbe8"/>' + FACE + '<circle cx="32" cy="40" r="2.5" fill="#d2487d"/>' + SMILE,
    '<circle cx="19" cy="18" r="10" fill="#5fbf74"/><circle cx="45" cy="18" r="10" fill="#5fbf74"/><ellipse cx="32" cy="37" rx="25" ry="20" fill="#7fd68f"/><circle cx="19" cy="18" r="6" fill="#fff"/><circle cx="45" cy="18" r="6" fill="#fff"/><circle cx="20" cy="19" r="3" fill="#2a2050"/><circle cx="44" cy="19" r="3" fill="#2a2050"/><path d="M20 39q12 11 24 0" fill="none" stroke="#2a2050" stroke-width="2.5" stroke-linecap="round"/>',
    '<circle cx="14" cy="18" r="9" fill="#8a5a3b"/><circle cx="50" cy="18" r="9" fill="#8a5a3b"/><circle cx="32" cy="35" r="23" fill="#a9734d"/><ellipse cx="32" cy="43" rx="11" ry="9" fill="#f0d3b8"/>' + FACE + '<ellipse cx="32" cy="39" rx="3.5" ry="2.5" fill="#2a2050"/>' + SMILE,
    '<path d="M32 4q-5 6 0 10 5-4 0-10z" fill="#e0312f"/><circle cx="32" cy="35" r="23" fill="#ffd84d"/>' + FACE + '<path d="M26 40h12l-6 7z" fill="#ef7d1a"/>',
    '<ellipse cx="9" cy="32" rx="9" ry="14" fill="#8fb1e8"/><ellipse cx="55" cy="32" rx="9" ry="14" fill="#8fb1e8"/><circle cx="32" cy="32" r="21" fill="#a9c6f5"/>' + FACE + '<path d="M32 38v12q0 7 8 5" fill="none" stroke="#7a9fdc" stroke-width="7" stroke-linecap="round"/>',
  ];
  const animal = (i, className) => svg(`viewBox="0 0 64 64">${ANIMALS[i % ANIMALS.length]}`, className);
  const photo = (src, className) => el('img', { src, className, alt: '' });
  const face = (child, i) => (typeof child.avatar === 'string' ? photo(child.avatar, 'face') : animal(child.avatar == null ? i : child.avatar, 'face'));

  function showToast(entry) {
    const box = $('toast');
    clearTimeout(toastTimer);
    box.replaceChildren(el('strong', {}, signed(entry.points)), el('span', {}, entry.label),
      button(t().undo, 'plain', () => { box.hidden = true; update((s) => Core.undo(s, entry.id)); }));
    box.hidden = false;
    toastTimer = setTimeout(() => { box.hidden = true; }, 6000);
  }
  function give(change) {
    if (!update(change)) return;
    showToast(state.log[state.log.length - 1]);
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      $('balance').animate([{ transform: 'scale(1)' }, { transform: 'scale(1.25) rotate(-4deg)' }, { transform: 'scale(1)' }], { duration: 420, easing: 'ease-out' });
    }
  }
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
    const empty = !(state.children.length + state.tasks.length + state.rewards.length);
    $('welcome').hidden = !empty;
    // Rendering replaces the buttons, so remember which one had keyboard focus.
    const focused = document.activeElement && document.activeElement.dataset.key;
    if (!state.children.some((c) => c.id === selected)) selected = state.children.length ? state.children[0].id : null;
    const index = state.children.findIndex((c) => c.id === selected);
    const have = selected ? Core.balance(state, selected) : 0;

    document.body.classList.toggle('editing', editing || empty);
    $('edit').hidden = empty;
    $('edit').textContent = editing ? x.done : x.edit;
    $('edit').setAttribute('aria-pressed', String(editing));
    $('child-form').hidden = !editing && state.children.length > 0;
    $('task-form').hidden = !editing && state.tasks.length > 0;
    $('reward-form').hidden = !editing && state.rewards.length > 0;

    $('children').replaceChildren(...state.children.map((c, i) => {
      const b = button('', 'tab', () => { selected = c.id; render(); });
      b.append(face(c, i), el('span', {}, c.name), el('strong', {}, String(Core.balance(state, c.id))));
      b.dataset.key = c.id;
      b.setAttribute('aria-pressed', String(c.id === selected));
      return el('div', { className: 'tabwrap' }, b, del('children', c));
    }));

    $('hero').hidden = $('week').hidden = $('past').hidden = !selected;
    if (selected) {
      $('avatar').replaceChildren(face(state.children[index], index), svg('viewBox="0 0 24 24"><path d="M4 20l1-5L16 4l4 4L9 19z"/>', 'pen'));
      $('avatar').setAttribute('aria-label', text(x.avatarOf, { c: state.children[index].name }));
      $('child-name').textContent = state.children[index].name;
      $('balance').textContent = String(have).replace('-', '−');
      const n = Core.streak(state, selected);
      $('streak').textContent = `${x.streak}: ${n} ${x.days}`.trim();
      // Aim for the cheapest reward still out of reach, or the dearest one when all are affordable.
      const byCost = [...state.rewards].sort((p, q) => p.cost - q.cost);
      const goal = byCost.find((r) => r.cost > have) || byCost[byCost.length - 1];
      $('goal').hidden = !goal;
      if (goal) {
        const filled = Math.max(0, Math.min(10, Math.floor((have / goal.cost) * 10)));
        $('stars').replaceChildren(...Array.from({ length: 10 }, (_, i) => star(i < filled ? 'star on' : 'star')));
        $('goal-text').textContent = have >= goal.cost ? text(x.ready, { r: goal.name }) : text(x.next, { n: goal.cost - have, r: goal.name });
      }
      const days = Core.daily(state, selected, 7);
      const max = Math.max(1, ...days.map((d) => Math.abs(d.points)));
      $('chart').replaceChildren(...days.map((d, i) => {
        const bar = el('i', { className: d.points < 0 ? 'bar neg' : d.points ? 'bar' : 'bar none' });
        bar.style.height = Math.round((Math.abs(d.points) / max) * 96) + 'px';
        return el('div', { className: i === 6 ? 'day today' : 'day' }, el('b', {}, d.points ? signed(d.points) : '0'), bar,
          el('small', {}, new Date(d.day).toLocaleDateString(state.lang, { weekday: 'short' })));
      }));
    }

    fill('tasks', state.tasks.map((k) => {
      const b = button('', k.points > 0 ? 'task' : 'task bad', () => give((s) => Core.scoreTask(s, selected, k.id)));
      b.append(el('strong', {}, signed(k.points)), el('span', {}, k.name));
      b.dataset.key = k.id;
      b.disabled = !selected;
      return el('div', { className: 'item' }, b, del('tasks', k));
    }), x.noTask);

    fill('rewards', state.rewards.map((r) => {
      const b = button('', 'ticket', () => give((s) => Core.redeem(s, selected, r.id)));
      const meter = el('i', { className: 'meter' }, el('i', {}));
      meter.firstChild.style.width = Math.max(0, Math.min(100, (have / r.cost) * 100)) + '%';
      b.append(el('span', {}, r.name, meter), el('strong', {}, String(r.cost), el('small', {}, x.unit)));
      b.dataset.key = r.id;
      b.disabled = !selected || have < r.cost;
      return el('div', { className: 'item' }, b, del('rewards', r));
    }), x.noReward);

    const mine = state.log.filter((e) => e.childId === selected).slice(-50).reverse();
    fill('log', mine.map((e) => el('div', { className: 'entry' },
      el('span', {}, e.label, el('small', {}, new Date(e.at).toLocaleString(state.lang, { dateStyle: 'short', timeStyle: 'short' }))),
      el('strong', { className: e.points > 0 ? 'plus' : 'minus' }, signed(e.points)),
      button(x.undo, 'plain', () => update((s) => Core.undo(s, e.id)), `${x.undo}: ${e.label}`))), x.noLog);
    renderLook(index);
    if (focused) { const again = document.querySelector(`[data-key="${CSS.escape(focused)}"]`); if (again) again.focus({ preventScroll: true }); }
  }

  const isPhoto = (v) => typeof v === 'string' && v.startsWith('data:');
  let shownBackground = null;
  function renderLook(index) {
    const x = t();
    const bg = state.background || 'plain';
    if (bg !== shownBackground) {
      shownBackground = bg;
      document.documentElement.dataset.bg = isPhoto(bg) ? 'photo' : bg;
      $('backdrop').style.backgroundImage = isPhoto(bg) ? `url("${bg}")` : '';
    }
    if (!$('look').open) return;
    const choice = (key, label, picture, on, pick) => {
      const b = button('', 'choice', pick);
      b.append(picture, el('span', {}, label));
      b.dataset.key = key;
      b.setAttribute('aria-pressed', String(on));
      return b;
    };
    const own = (key, current, target) => {
      const pick = () => { photoFor = target; $('photo').click(); };
      const plus = () => svg('viewBox="0 0 64 64"><path d="M32 18v28M18 32h28" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round"/>', 'face add');
      const add = button('', 'choice', pick);
      add.append(plus(), el('span', {}, x.pickPhoto));
      add.dataset.key = key + '-add';
      return isPhoto(current) ? [choice(key + '-photo', x.myPhoto, photo(current, 'face'), true, pick), add] : [add];
    };
    const child = state.children[index];
    $('avatar-part').hidden = !child;
    if (child) {
      const now = child.avatar == null ? index % ANIMALS.length : child.avatar;
      $('avatar-title').textContent = text(x.avatarOf, { c: child.name });
      $('avatars').replaceChildren(...ANIMALS.map((_, i) => choice('animal-' + i, x.animals[i], animal(i, 'face'), now === i,
        () => update((s) => Core.setAvatar(s, child.id, i)))), ...own('avatar', now, 'avatar'));
    }
    $('backgrounds').replaceChildren(...['plain', ...Core.BACKGROUNDS].map((name) => {
      const swatch = el('i', { className: 'face swatch' });
      swatch.dataset.bg = name;
      return choice('bg-' + name, x.backgrounds[name], swatch, bg === name, () => update((s) => Core.setBackground(s, name === 'plain' ? null : name)));
    }), ...own('bg', bg, 'background'));
    $('zoom').setAttribute('aria-label', x.zoom);
    $('crop-view').setAttribute('aria-label', x.cropHint);
  }

  /* Photos are redrawn on a canvas: that shrinks them and drops hidden data such as the location. */
  let photoFor = 'avatar';
  let crop = null;
  function canvasFor(width, height) {
    const canvas = el('canvas', { width, height });
    const c = canvas.getContext('2d');
    c.fillStyle = '#fff';
    c.fillRect(0, 0, width, height);
    return [canvas, c];
  }
  function backgroundFrom(bmp) {
    for (const [side, quality] of [[1600, 0.8], [1280, 0.7], [1000, 0.6], [700, 0.5]]) {
      const k = Math.min(1, side / Math.max(bmp.width, bmp.height));
      const [canvas, c] = canvasFor(Math.max(1, Math.round(bmp.width * k)), Math.max(1, Math.round(bmp.height * k)));
      c.drawImage(bmp, 0, 0, canvas.width, canvas.height);
      const url = canvas.toDataURL('image/jpeg', quality);
      if (url.length <= Core.MAX_PHOTO) return url;
    }
    throw new Error('photo');
  }
  function drawCrop() {
    const view = $('crop-view');
    const k = (view.width / Math.min(crop.bmp.width, crop.bmp.height)) * crop.zoom;
    const half = view.width / 2 / k;
    // x and y are the photo point in the middle of the circle; keep the circle filled.
    crop.x = Math.max(half, Math.min(crop.bmp.width - half, crop.x));
    crop.y = Math.max(half, Math.min(crop.bmp.height - half, crop.y));
    crop.k = k;
    const c = view.getContext('2d');
    c.fillStyle = '#fff';
    c.fillRect(0, 0, view.width, view.height);
    c.drawImage(crop.bmp, view.width / 2 - crop.x * k, view.height / 2 - crop.y * k, crop.bmp.width * k, crop.bmp.height * k);
  }
  function startCrop(bmp) {
    crop = { bmp, zoom: 1, x: bmp.width / 2, y: bmp.height > bmp.width ? bmp.height * 0.4 : bmp.height / 2 };
    $('zoom').value = 1;
    $('picker').hidden = true;
    $('crop').hidden = false;
    drawCrop();
    $('crop-view').focus();
  }
  function endCrop() {
    if (crop) crop.bmp.close();
    crop = null;
    $('crop').hidden = true;
    $('picker').hidden = false;
  }
  function moveCrop(dx, dy) {
    if (!crop) return;
    crop.x -= dx / crop.k;
    crop.y -= dy / crop.k;
    drawCrop();
  }
  $('photo').onchange = async (ev) => {
    const file = ev.target.files[0];
    ev.target.value = '';
    if (!file) return;
    message('');
    let bmp;
    try { bmp = await createImageBitmap(file); } catch (e) { message('photo'); return; }
    if (!$('look').open) { bmp.close(); return; }
    if (photoFor === 'avatar') { startCrop(bmp); return; }
    update((s) => Core.setBackground(s, backgroundFrom(bmp)), true);
    bmp.close();
  };
  $('zoom').oninput = (ev) => { if (crop) { crop.zoom = Number(ev.target.value); drawCrop(); } };
  $('crop-view').onpointerdown = (ev) => { ev.target.setPointerCapture(ev.pointerId); if (crop) crop.at = [ev.clientX, ev.clientY]; };
  $('crop-view').onpointermove = (ev) => {
    if (!crop || !ev.target.hasPointerCapture(ev.pointerId)) return;
    const k = ev.target.width / ev.target.clientWidth;
    const [x, y] = crop.at;
    crop.at = [ev.clientX, ev.clientY];
    moveCrop((ev.clientX - x) * k, (ev.clientY - y) * k);
  };
  $('crop-view').onkeydown = (ev) => {
    const step = { ArrowLeft: [-12, 0], ArrowRight: [12, 0], ArrowUp: [0, -12], ArrowDown: [0, 12] }[ev.key];
    if (step) { ev.preventDefault(); moveCrop(...step); }
  };
  $('crop-cancel').onclick = endCrop;
  $('crop-save').onclick = () => {
    const url = $('crop-view').toDataURL('image/jpeg', 0.85);
    endCrop();
    update((s) => Core.setAvatar(s, selected, url), true);
  };
  const openLook = () => { message(''); $('look').showModal(); render(); };
  $('decorate').onclick = $('avatar').onclick = openLook;
  $('look-close').onclick = () => $('look').close();
  $('look').onclick = (ev) => { if (ev.target === $('look') && !crop) $('look').close(); };
  $('look').onclose = () => { endCrop(); $('look-message').textContent = ''; };

  const onForm = (id, change) => $(id).addEventListener('submit', (ev) => {
    ev.preventDefault();
    const f = ev.target;
    if (update((s) => change(s, f.elements))) { f.reset(); f.elements.name.focus(); }
  });
  onForm('child-form', (s, f) => Core.addChild(s, f.name.value));
  onForm('task-form', (s, f) => Core.addTask(s, f.name.value, f.points.value));
  onForm('reward-form', (s, f) => Core.addReward(s, f.name.value, f.points.value));

  $('edit').onclick = () => { editing = !editing; render(); };
  document.addEventListener('click', (ev) => { if (!$('data').contains(ev.target) || ev.target.closest('#data .menu')) $('data').open = false; });
  document.addEventListener('keydown', (ev) => { if (ev.key === 'Escape' && $('data').open) { $('data').open = false; $('data').firstElementChild.focus(); } });
  $('lang').append(...Object.entries(Locales).map(([code, l]) => el('option', { value: code }, l.name)));
  $('lang').onchange = (ev) => { const lang = ev.target.value; update((s) => ({ ...s, lang })); };
  $('sample').onclick = () => update((s) => {
    const d = t().demo;
    d.children.forEach((n) => { s = Core.addChild(s, n); });
    d.tasks.forEach((k) => { s = Core.addTask(s, ...k); });
    d.rewards.forEach((r) => { s = Core.addReward(s, ...r); });
    return s;
  });
  // The Android app in `android/` provides AndroidApp, because its web view cannot save files or print.
  function download(name, type, text) {
    if (window.AndroidApp) { AndroidApp.save(name, type, text); return; }
    const url = URL.createObjectURL(new Blob([text], { type }));
    el('a', { href: url, download: name }).click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  $('export').onclick = () => download('family-rewards-backup.json', 'application/json', JSON.stringify(state, null, 2));
  $('csv').onclick = () => download('family-rewards.csv', 'text/csv', '\ufeff' + Core.toCSV(state, t().csvHead, { task: t().task, reward: t().reward }));
  $('print').onclick = () => (window.AndroidApp || window).print();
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
