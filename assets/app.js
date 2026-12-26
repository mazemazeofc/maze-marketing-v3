/* MAZE MAZE Marketing V.3: tampilan. Aturan peran dan form ada di core.js. */
(function () {
  'use strict';
  const C = window.MAZE_CORE, SRC = window.MAZE_DATA;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const icon = n => `<svg class="i" aria-hidden="true"><use href="#i-${n}"/></svg>`;
  const { list, norm, num } = C;
  const PREVIEW_PASSWORD = 'maze-preview';

  /* Versi yang dibagikan (data/share.js): login hanya lewat pilihan akun, dan Admin Utama dikunci sandi 6 angka.
     Hanya kunci teracak yang ada di file. Ini penghalang untuk simulasi, bukan pengaman data; login asli diperiksa server. */
  const SHARE = window.MAZE_SHARE || null;
  let adminOpen = !SHARE;
  /* Khusus prototype: di menu profil Admin Utama, "Daftar PIC" diganti "Lihat Sebagai".
     Saat publish sungguhan ubah menjadi false, maka Admin Utama kembali mendapat "Daftar PIC". */
  const PROTOTYPE = true;

  /* ---------- penyimpanan di perangkat ---------- */
  const store = {
    get(k, d) { try { const v = localStorage.getItem('mazev3.' + k); return v == null ? d : JSON.parse(v); } catch { return d; } },
    set(k, v) { try { localStorage.setItem('mazev3.' + k, JSON.stringify(v)); return true; } catch { return false; } },
    del(k) { try { localStorage.removeItem('mazev3.' + k); } catch { /* penyimpanan diblokir */ } }
  };
  let settings = { users: {}, hidden: {}, ...store.get('settings', {}) };
  const saveSettings = () => store.set('settings', settings);
  /* Foto profil: SPG mengganti miliknya sendiri, Admin Utama mengganti foto siapa pun, staff tidak bisa.
     Titik sambung server: PUT /api/people/<id>/photo (periksa role lagi di server), lalu simpan link-nya di Notion. */
  let avatars = store.get('avatars', {});
  const photoKey = r => norm(r.email) || String(r.id);
  const canPhoto = r => !!user && !!r && (user.role === 'admin' || (user.role === 'spg' && !!r.email && norm(r.email) === norm(user.email)));
  const photoBtn = r => (canPhoto(r) ? `<label class="btn avb">${icon('camera')}Ganti foto<input class="sr" type="file" data-ava="${esc(photoKey(r))}" accept="image/*"></label>` : '');
  const withPhoto = a => a.map(r => (avatars[photoKey(r)] ? { ...r, photo: avatars[photoKey(r)] } : r));
  const allUsers = () => withPhoto(C.applyUserEdits(C.buildUsers(V.withStatus(SRC.rows)), settings.users));

  let me = null;       /* akun yang login */
  let user = null;     /* akun yang sedang dilihat; berbeda dari me saat admin memakai "Lihat sebagai" */
  let rows = [];       /* data yang sudah dibatasi sesuai peran */
  let pages = [];
  let staff = [];      /* Staff Directory: staff dan principal yang sudah digabung */
  let dir = [];        /* kartu nama untuk foto profil di samping nama */
  const ui = {};       /* pencarian dan filter per halaman */
  const drafts = {};   /* isi form yang sedang dikerjakan, hanya di memori */
  const scrolls = {};

  function signIn(u) { me = u; user = u; store.set('session', u.id); store.del('viewas'); N.beat(); refresh(); }
  function refresh() {
    const users = allUsers();
    if (me) me = users.find(u => u.id === me.id && u.active) || null;
    if (me && me.role === 'admin' && !adminOpen) { me = user = null; store.del('session'); }
    if (user) user = users.find(u => u.id === user.id) || me;
    if (!me) user = null;
    const all = withPhoto(V.withStatus([...V.extraRows(), ...SRC.rows]));
    rows = C.scopeRows(all, user); staff = C.mergeStaff(rows); dir = C.directory(all, user);
    pages = user ? C.pagesFor(user.role, settings.hidden).filter(p => p !== 'news' || user.role === 'admin' || N.any()) : [];
    V.rescope();
  }
  /* Halaman Memo Recon, PoSM, dan kerja SPG ada di work.js. */
  const V = window.MAZE_WORK_VIEWS({
    $, $$, esc, icon, rp: n => rp(n), fmt: (a, b) => fmt(a, b), kv: a => kv(a), face: (a, b) => face(a, b), badge: t => badge(t), rail: (...a) => rail(...a), redrawDir: f => redrawDir(f), canFill: id => canFill(id), who: (...a) => who(...a), person: (...a) => person(...a), empty: (...a) => empty(...a), zoom: (...a) => zoom(...a), wa: a => wa(a), copy: (a, b) => copy(a, b), areaText: a => areaText(a), today: () => today(),
    shell: o => shell(o), quickCam: (...a) => quickCam(...a), addBtn: (...a) => addBtn(...a), openSheet: (...a) => openSheet(...a), closeDialog: f => closeDialog(f), go: a => go(a), hop: a => hop(a), toast: a => toast(a), store, drafts, ui, refresh, redraw: f => redraw(f), render: k => render(k), current: () => current(), saveDraft: id => saveDraft(id), viewMissing: () => viewMissing(),
    fieldOf: (d, k) => C.stepsOf(C.FORMS[d.id], d.v).flatMap(x => x.fields).find(f => f.k === k), of: k => of(k), contactBox: (...a) => contactBox(...a), crew: a => crew(a), spgLabel: r => spgLabel(r), bento: (...a) => bento(...a), tile: (...a) => tile(...a), media: (...a) => media(...a), facts: a => facts(a), leave: () => closeFly(), newsTodo: x => (pages.includes('news') ? N.todo(x) : []), get inFly() { return fly.open; }, get user() { return user; }, get pages() { return pages; }
  });
  const N = window.MAZE_NEWS_VIEWS({
    $, $$, esc, icon, store, fmt: (a, b) => fmt(a, b), shell: o => shell(o), addBtn: (...a) => addBtn(...a), toast: t => toast(t), empty: (...a) => empty(...a), zoom: (...a) => zoom(...a), viewMissing: () => viewMissing(), redraw: () => redraw(), openSheet: (...a) => openSheet(...a), closeDialog: f => closeDialog(f),
    bento: (...a) => bento(...a), tile: (...a) => tile(...a), shrink: (f, m) => V.shrink(f, m), back: to => ACT.back({ dataset: { to } }), leave: () => closeFly(), refresh: () => refresh(), stale: () => { pageHash = ''; }, tick: () => tick(), get user() { return user; }, get me() { return me; }
  });
  if (settings.notice && N.adopt(settings.notice)) { settings.notice = ''; saveSettings(); }
  function clearWork() { [ui, drafts, scrolls].forEach(o => Object.keys(o).forEach(k => delete o[k])); }

  /* ---------- pembantu tampilan ---------- */
  const today = () => C.localDay();
  const toDate = s => new Date(String(s).slice(0, 10) + 'T12:00:00');
  const fmt = (s, o = { day: 'numeric', month: 'long', year: 'numeric' }) => (s ? toDate(s).toLocaleDateString('id-ID', o) : '');
  const rp = n => 'Rp\u00a0' + Number(n || 0).toLocaleString('id-ID');
  const wa = p => { const d = String(p || '').replace(/\D/g, '').replace(/^0/, '62').replace(/^8/, '628'); return d.length > 9 ? 'https://wa.me/' + d : ''; };
  const safeUrl = u => (/^https:\/\//.test(u || '') ? u : '');
  const areaText = a => list(a).map(C.titleCase).join(', ');
  const ext = (url, label, ic, cls = '') => (safeUrl(url) ? `<a class="btn ${cls}" href="${esc(url)}" target="_blank" rel="noopener noreferrer">${icon(ic)}${esc(label)}</a>` : '');
  const driveId = u => (String(u || '').match(/\/d\/([\w-]{20,})/) || String(u || '').match(/[?&]id=([\w-]{20,})/) || [])[1];
  const download = u => (driveId(u) ? `https://drive.usercontent.google.com/download?export=download&confirm=t&id=${driveId(u)}` : u);
  const initial = n => esc((String(n || '?').trim()[0] || '?').toUpperCase());
  const face = (r, cls) => (r.photo ? `<img class="${cls}" src="${esc(r.photo)}" alt="" loading="lazy" data-ini="${initial(r.name)}">` : `<span class="${cls} t" aria-hidden="true">${initial(r.name)}</span>`);
  const empty = (title, text, ic = 'search') => `<div class="empty">${icon(ic)}<b>${esc(title)}</b>${esc(text)}</div>`;
  const kv = pairs => { const h = pairs.filter(p => p[1] != null && p[1] !== '' && p[1].html !== '').map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${v.html != null ? v.html : esc(v)}</dd></div>`).join(''); return h ? `<dl class="kv">${h}</dl>` : ''; };
  const zoom = (src, alt, cls = '', alt2 = '') => (src ? `<button type="button" class="shot ${cls}" data-act="zoom" data-src="${esc(src)}" data-alt="${esc(alt)}" aria-label="Perbesar ${esc(alt)}"><img src="${esc(src)}" alt="${esc(alt)}"${alt2 ? ` data-alt2="${esc(alt2)}"` : ''}></button>` : '');
  const TONES = { Blue: '#b4c9eb', Gold: '#efce95', Lychee: '#f2b8d2', Orange: '#ffc291', Original: '#deddda', Cranberry: '#eda4a4', Blackcurrant: '#d9c3e4' };
  const go = h => { location.hash = h; };
  const of = kind => (kind === 'staff' ? staff.slice() : rows.filter(r => r.kind === kind));
  /* Foto profil di samping nama. Ditekan membuka kartu orangnya beserta data yang terkait halaman asal ("from"). */
  const person = (n, kind = 'staff', area) => (n && n.id ? dir.find(p => p.id === n.id || p.picId === n.id) : C.findPerson(dir, n, kind, area)) || null;
  const short = n => String(n || '').split(' - ')[0];
  const label = p => (p.kind === 'spg' ? C.titleCase(p.name) : short(p.name));
  const who = (n, { kind = 'staff', area, from = '', sub = '', only = false, cls = '' } = {}) => {
    const p = person(n, kind, area), name = p ? label(p) : kind === 'spg' ? C.titleCase(n) : short(n); if (!name) return '';
    const inner = `${face(p || { name }, 'av')}${only ? '' : `<span class="wn">${esc(name)}${sub ? `<small>${esc(sub)}</small>` : ''}</span>`}`;
    return p ? `<button type="button" class="who ${cls}" data-act="who" data-id="${p.id}" data-from="${from}" aria-label="Lihat profil ${esc(name)}">${inner}</button>` : `<span class="who ${cls}">${inner}</span>`;
  };
  const whos = (names, o) => ({ html: list(names).length ? `<span class="whos">${list(names).map(n => who(n, o)).join('')}</span>` : '' });
  const byId = id => rows.find(r => r.id === id);
  let toastT;
  function toast(t) { const el = $('#toast'); el.textContent = t; if (el.showPopover) { if (el.matches(':popover-open')) el.hidePopover(); el.showPopover(); } el.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove('on'), 2600); }
  async function copy(text, msg = 'Tersalin') {
    try { await navigator.clipboard.writeText(text); toast(msg); } catch {
      const a = document.createElement('textarea'); a.value = text; ($$('dialog[open]').pop() || document.body).append(a); a.select();
      const ok = document.execCommand && document.execCommand('copy'); a.remove(); toast(ok ? msg : 'Tidak bisa menyalin di browser ini');
    }
  }
  /* Gambar yang gagal dimuat diganti cadangan, bukan ikon rusak. */
  document.addEventListener('error', e => {
    const el = e.target; if (!(el instanceof HTMLImageElement)) return;
    if (el.dataset.alt2) { el.src = el.dataset.alt2; delete el.dataset.alt2; return; }
    if (el.dataset.ini) { const s = document.createElement('span'); s.className = el.className + ' t'; s.textContent = el.dataset.ini; el.replaceWith(s); return; }
    el.style.visibility = 'hidden';
  }, true);

  /* ---------- lembar bawah dan pratinjau gambar; tombol Kembali Android menutupnya ---------- */
  const sheet = $('#sheet'), lb = $('#lb'), cam = $('#cam');
  let afterClose = null;
  /* Hanya klik yang dimulai dan berakhir di luar kotak yang menutup modal. */
  function onOutside(d, close) {
    const out = e => { const b = d.getBoundingClientRect(); return e.target === d && (e.clientX < b.left || e.clientX > b.right || e.clientY < b.top || e.clientY > b.bottom); };
    let down = false; d.addEventListener('pointerdown', e => { down = out(e); }); d.addEventListener('click', e => { if (down && out(e)) close(); down = false; });
  }
  function openDialog(d) { if (!d.open) { d.showModal(); history.pushState({ dialog: 1, i: pos }, ''); } }
  function openSheet(title, body, foot = '', cls = '') {
    sheet.className = cls;
    sheet.innerHTML = `<div class="sh-h"><h2 id="sheetTitle">${esc(title)}</h2><button type="button" class="ib" data-act="close" aria-label="Tutup">${icon('x')}</button></div><div class="sh-b">${body}</div>${foot ? `<div class="sh-f">${foot}</div>` : ''}`;
    openDialog(sheet);
  }
  function closeDialog(then) { afterClose = then || null; if (history.state && history.state.dialog) history.back(); else { closeAll(); runAfter(); } }
  const closeAll = () => [sheet, lb, cam].forEach(d => d.open && d.close());
  const runAfter = () => { const f = afterClose; afterClose = null; if (f) f(); };
  window.addEventListener('popstate', () => { if (sheet.open || lb.open || cam.open) { closeAll(); runAfter(); } });
  [sheet, lb, cam].forEach(d => {
    d.addEventListener('cancel', e => { e.preventDefault(); closeDialog(); });
  });
  onOutside(sheet, () => closeDialog()); lb.addEventListener('click', e => { if (e.target === lb) closeDialog(); });
  sheet.addEventListener('close', () => $$('iframe', sheet).forEach(f => f.remove()));
  let gallery = [], gi = 0, scale = 1, panned = false;
  function openImages(items, i = 0) { gallery = items; gi = i; drawImage(); openDialog(lb); }
  function drawImage() {
    const it = gallery[gi], many = gallery.length > 1; scale = 1;
    const nav = d => `<button type="button" class="ib" data-act="img" data-d="${d}" aria-label="${d < 0 ? 'Sebelumnya' : 'Berikutnya'}">${icon(d < 0 ? 'chevron-left' : 'chevron-right')}</button>`;
    lb.innerHTML = `<div class="top"><span>${esc(it.alt)}</span><button type="button" class="ib" data-act="close" aria-label="Tutup">${icon('x')}</button></div>
      <div class="z"><img src="${esc(it.src)}" alt="${esc(it.alt)}" draggable="false" data-act="zoomin"></div>
      <div class="bot${gallery.deck ? ' dkf' : ''}">${many ? `${nav(-1)}<span>${gi + 1} / ${gallery.length}</span>${nav(1)}` : '<span class="small">Ketuk gambar untuk memperbesar</span>'}${gallery.deck ? `<i></i><button type="button" class="ib" data-act="lbzoom" data-d="-0.5" aria-label="Perkecil">${icon('minus')}</button><button type="button" class="pct" data-act="lbzoom" data-d="0" aria-label="Kembalikan ukuran">100%</button><button type="button" class="ib" data-act="lbzoom" data-d="0.5" aria-label="Perbesar">${icon('plus')}</button><i></i><button type="button" class="btn" data-act="close">Keluar</button>${it.to ? `<button type="button" class="btn p" data-act="lbto" data-to="${esc(it.to)}">${icon('wine')}${esc(it.label)}</button>` : ''}` : ''}</div>`;
    if (gallery.sync) gallery.sync(gi);
  }
  /* Perbesar dengan tombol, roda mouse, atau ketuk; geser dengan menggulir atau menarik gambar. */
  function zoomTo(n) {
    const z = $('.z', lb), im = z && $('img', z); if (!im) return;
    const w = im.offsetWidth / scale, cx = (z.scrollLeft + z.clientWidth / 2) / z.scrollWidth, cy = (z.scrollTop + z.clientHeight / 2) / z.scrollHeight;
    scale = Math.max(1, Math.min(4, n)); if (scale < 1.02) scale = 1;
    z.classList.toggle('in', scale > 1); im.style.width = scale > 1 ? w * scale + 'px' : '';
    z.scrollLeft = cx * z.scrollWidth - z.clientWidth / 2; z.scrollTop = cy * z.scrollHeight - z.clientHeight / 2;
    const p = $('.pct', lb); if (p) p.textContent = Math.round(scale * 100) + '%';
  }
  const turn = d => { if (gallery.length < 2) return; gi = (gi + d + gallery.length) % gallery.length; drawImage(); };
  lb.addEventListener('wheel', e => { if (!e.target.closest('.z')) return; e.preventDefault(); zoomTo(scale * (e.deltaY < 0 ? 1.18 : 1 / 1.18)); }, { passive: false });
  lb.addEventListener('keydown', e => { const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (d && scale === 1) { e.preventDefault(); turn(d); lb.focus(); } });
  let grab = null, touch = null;
  lb.addEventListener('pointerdown', e => { const z = e.target.closest('.z'); panned = false; if (z && e.pointerType === 'mouse' && scale > 1) grab = { z, x: e.clientX, y: e.clientY, l: z.scrollLeft, t: z.scrollTop }; });
  lb.addEventListener('pointermove', e => { if (!grab) return; const x = e.clientX - grab.x, y = e.clientY - grab.y; if (Math.abs(x) + Math.abs(y) > 5) panned = true; grab.z.scrollLeft = grab.l - x; grab.z.scrollTop = grab.t - y; });
  addEventListener('pointerup', () => { grab = null; });
  lb.addEventListener('touchstart', e => { touch = scale === 1 && e.touches.length === 1 && e.target.closest('.z') ? e.touches[0] : null; }, { passive: true });
  lb.addEventListener('touchend', e => { if (!touch) return; const t = e.changedTouches[0], x = t.clientX - touch.clientX; if (Math.abs(x) > 50 && Math.abs(x) > Math.abs(t.clientY - touch.clientY)) turn(x < 0 ? 1 : -1); touch = null; }, { passive: true });

  /* ---------- kamera di dalam aplikasi ---------- */
  /* Foto langsung dipakai begitu tombol ditekan, tanpa layar "Coba lagi / OK" milik kamera bawaan HP. Hasilnya selalu 4:5.
   * Kamera browser hanya menyala di https, localhost, atau file yang diizinkan pengguna; jika tidak bisa, kamera bawaan HP dipakai. */
  const SHOT = { w: 1080, h: 1350 };
  /* Lokasi foto diambil dari GPS perangkat saat tombol ditekan, tidak pernah ditebak dari alamat outlet.
   * GPS mulai mencari sejak kamera dibuka; setelah foto, ditunggu paling lama 12 detik sampai akurasinya 30 meter atau lebih baik. */
  const geo = { id: null, fixes: [], wait: 0, off: '' };
  function geoStart() {
    if (geo.id != null) return; geo.off = ''; if (!navigator.geolocation) { geo.off = 'x'; return; }
    geo.id = navigator.geolocation.watchPosition(p => { geo.off = ''; geo.fixes = [...geo.fixes.slice(-20), { lat: +p.coords.latitude.toFixed(6), lng: +p.coords.longitude.toFixed(6), acc: Math.round(p.coords.accuracy), at: new Date().toISOString() }]; geoText(); },
      e => { if (e.code === 1) geo.off = 'x'; geoText(); }, { enableHighAccuracy: true, maximumAge: 0, timeout: 20000 });
  }
  function geoStop() { if (cam.open || geo.wait) return; if (geo.id != null) navigator.geolocation.clearWatch(geo.id); geo.id = null; geo.fixes = []; }
  const bestFix = since => geo.fixes.filter(f => Date.parse(f.at) >= since).sort((a, b) => a.acc - b.acc)[0] || null;
  const geoText = () => { const el = $('.gst', cam), f = bestFix(Date.now() - 15e3); if (el) el.innerHTML = icon('map-pin') + (f ? `Lokasi ±${f.acc} m` : geo.off ? 'Lokasi tidak aktif' : 'Mencari lokasi'); };
  function takeFix(at) {
    geoStart(); geo.wait++; const since = +at - 15e3, end = Date.now() + 12e3;
    return new Promise(ok => { const look = () => { const f = bestFix(since); if ((f && f.acc <= 30) || geo.off || Date.now() > end) { geo.wait--; ok(f); geoStop(); } else setTimeout(look, 250); }; look(); });
  }
  let stream = null, shotFor = null, camTick = 0, camRun = 0;
  function stopCam() { camRun++; clearInterval(camTick); if (stream) stream.getTracks().forEach(t => t.stop()); stream = null; }
  cam.addEventListener('close', () => { stopCam(); cam.innerHTML = ''; geoStop(); });
  function openCam(title, info, done) {
    shotFor = { info, done };
    cam.innerHTML = `<div class="top"><b>${esc(title)}</b><button type="button" class="ib" data-act="close" aria-label="Tutup kamera">${icon('x')}</button></div>
      <div class="cv"><video playsinline muted autoplay></video><canvas width="${SHOT.w}" height="${SHOT.h}" aria-hidden="true"></canvas><div class="cmsg" role="status">Menyalakan kamera</div></div>
      <div class="cb"><span class="gst"></span><button type="button" class="shut" data-act="snap" aria-label="Ambil foto" disabled></button><button type="button" class="ib" data-act="flipcam" aria-label="Ganti kamera depan atau belakang">${icon('refresh-cw')}</button></div>`;
    openDialog(cam); geoStart(); geoText(); startCam(); previewStamp(); camTick = setInterval(previewStamp, 5000);
  }
  function previewStamp() { const c = $('canvas', cam); if (!c) return; const g = c.getContext('2d'); g.clearRect(0, 0, c.width, c.height); V.stampOn(g, c.width, c.height, { ...shotFor.info, at: new Date() }); }
  async function startCam() {
    const face = store.get('camface', 'environment'), v = $('video', cam), msg = $('.cmsg', cam), run = ++camRun; if (stream) stream.getTracks().forEach(t => t.stop()); stream = null; $('.shut', cam).disabled = true;
    try {
      const s = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: face, width: { ideal: 1920 }, height: { ideal: 1440 } } });
      if (run !== camRun || !cam.open) return s.getTracks().forEach(t => t.stop());
      stream = s; v.srcObject = s; const real = s.getVideoTracks()[0].getSettings().facingMode; v.classList.toggle('mir', (real || face) === 'user'); await v.play(); msg.hidden = true; $('.shut', cam).disabled = false;
    } catch {
      if (run !== camRun || !cam.open) return; msg.hidden = false;
      msg.innerHTML = `<p>Kamera tidak bisa dibuka di sini. Izinkan akses kamera di browser, atau pakai kamera HP.</p><label class="btn p">${icon('camera')}Buka kamera HP<input class="sr" type="file" id="camfile" accept="image/*" capture="environment"></label>`;
    }
  }
  function snap() {
    const v = $('video', cam); if (!stream || !v.videoWidth) return; const at = new Date(), k = Math.max(SHOT.w / v.videoWidth, SHOT.h / v.videoHeight), w = v.videoWidth * k, h = v.videoHeight * k, c = document.createElement('canvas');
    c.width = SHOT.w; c.height = SHOT.h; c.getContext('2d').drawImage(v, (SHOT.w - w) / 2, (SHOT.h - h) / 2, w, h); $('.shut', cam).disabled = true; if (navigator.vibrate) navigator.vibrate(40);
    c.toBlob(b => camDone(new File([b], 'foto.jpg', { type: 'image/jpeg' }), at), 'image/jpeg', 0.92);
  }
  function camDone(file, at) { const f = shotFor && shotFor.done; if (!f || !cam.open) return; shotFor = null; const gps = takeFix(at); closeDialog(() => f(file, at, gps)); }
  const stampField = (d, k) => C.stepsOf(C.FORMS[d.id], d.v).flatMap(s => s.fields).find(f => f.k === k);
  const putStamp = (d, k, file, at = new Date(), gps = takeFix(at)) => V.onFile(stampField(d, k), d, file, at).then(f => { f.gps = gps; gps.then(g => { f.fix = g; const el = $('#gps-' + k); if (el && d.v[k] && d.v[k].gps === gps) el.innerHTML = V.gpsForm(d.v[k]); }); d.v[k] = f; d.dirty = 1; delete d.errors[k]; }, () => { toast('File ini bukan foto yang bisa dibaca'); throw new Error('foto'); });
  const camField = (d, k) => openCam(stampField(d, k).label, V.stampInfo(stampField(d, k), d), (file, at, gps) => putStamp(d, k, file, at, gps).then(() => redraw(`[data-act="cam"][data-k="${k}"]`), () => {}));
  /* Tombol kamera di tengah menu: foto dahulu, lalu isian penjualan (SPG) atau bukti visit (PIC) terbuka dengan foto yang sudah terisi. */
  const CAMT = { jual: 'Foto penjualan', visit: 'Foto bukti visit' };
  function quickCam(id, start) {
    const d = start || draftOf(id); d.id = id;
    openCam(CAMT[id], V.stampInfo(stampField(d, 'foto'), d), (file, at, gps) => { const x = drafts[id] = start || drafts[id] || d; putStamp(x, 'foto', file, at, gps).then(() => { if (location.hash === '#/forms/' + id) return redraw(); go('/forms/' + id); }, () => {}); });
  }

  /* ---------- modal data ---------- */
  /* Data yang ditekan (SPG, staff, outlet, event, memo, dan lainnya) tampil layar penuh di kolom kanan, di atas halaman asal.
   * Alamatnya tetap punya hash sendiri, jadi tombol Kembali Android mundur satu tingkat; X dan Esc menutup semuanya.
   * Dibuka dengan show(), bukan showModal(), supaya menu kiri tetap bisa ditekan di desktop. */
  const fly = $('#fly'), DATA_PAGES = /^(spg|staff|event|design|prod|library|outlet|memo|journey|klaim|news|posm)$/;
  const isFly = h => { const [, a, b, c] = h.split('/'); return /^(search|rel|orang)$/.test(a) || (a === 'kerja' && /^(spg|laporan)$/.test(b) && !!c) || (a === 'absensi' && b === 'spg' && !!c) || (DATA_PAGES.test(a) && !!b && !/^(status|persetujuan|tulis|ubah|ajuan|riwayat)$/.test(b)); };
  const parentOf = h => { const a = h.split('/')[1]; return '#/' + (pages.includes(a) ? a : 'home'); };
  let drawing = false, keeping = false, flyBase = null, flyHash = '', flyDeep = false; /* flyBase: posisi riwayat halaman asal */
  function flyShell({ title, body }) {
    const old = $('.fl-b', fly), y = keeping && old ? old.scrollTop : 0, deep = flyBase == null ? (keeping ? flyDeep : isFly(lastHash) && pos > 0) : pos - flyBase > 1; flyDeep = deep;
    fly.dataset.k = location.hash.split('/')[1];
    fly.innerHTML = `<div class="fl-h">${deep ? `<button type="button" class="ib" data-act="flyback" aria-label="Kembali ke modal sebelumnya">${icon('arrow-left')}</button>` : ''}<h2 id="flyTitle">${esc(title)}</h2><button type="button" class="ib" data-act="flyclose" aria-label="Tutup">${icon('x')}<span>Tutup</span></button></div><div class="fl-b" tabindex="-1">${body}</div>`;
    if (!fly.open) fly.show();
    const b = $('.fl-b', fly); b.scrollTop = y; if (!keeping) b.focus({ preventScroll: true });
  }
  function closeFly() { if (!fly.open) return; if (flyBase != null && pos > flyBase) history.go(flyBase - pos); else swap(flyHash || parentOf(location.hash)); }
  /* Halaman di bawahnya tidak bisa difokus selama detail terbuka; menu navigasi tetap aktif. */
  const under = off => $$('#app>.bar,#app>main').forEach(el => { el.inert = off; });

  /* ---------- rangka aplikasi ---------- */
  const app = $('#app');
  const inGroup = g => Object.keys(C.PAGES).filter(p => pages.includes(p) && C.PAGES[p].group === g);
  /* Tombol tambah berikon, sejajar dengan tab halaman di sisi kanan. */
  const addBtn = (to, label) => `<a class="btn p add" href="#/${to}">${icon('plus')}<span>${label.replace(/^(\S+) (.*)$/, '$1<span class="x"> $2</span>')}</span></a>`;
  function shell({ title, body, back, actions = '', plain = false, logo = false, active = '', full = false }) {
    if (drawing) return flyShell({ title, body });
    const role = user.role, nav = C.ROLE_NAV[role].filter(p => pages.includes(p));
    const inNav = nav.includes(active);
    const link = (p, cls = '', g = '') => `<a class="${cls}${g ? ' gr-' + g.toLowerCase() : ''}" href="#/${p}"${p === active ? ' aria-current="page"' : ''}><span>${icon(C.PAGES[p].icon)}</span>${esc(cls === 'wide' ? C.pageOf(p, role).label : C.pageOf(p, role).short || C.pageOf(p, role).label)}</a>`;
    const groups = ['', ...C.GROUPS].map(g => { const ps = inGroup(g); return ps.length ? (g ? `<div class="cap wide gr-${g.toLowerCase()}">${g}</div>` : '') + ps.map(p => link(p, 'wide', g)).join('') : ''; }).join(''), navY = $('.nav') ? $('.nav').scrollTop : 0;
    document.body.classList.add('in');
    app.innerHTML = `<header class="bar">${back ? `<button type="button" class="ib" data-act="back" data-to="${esc(back)}" aria-label="Kembali">${icon('arrow-left')}</button>` : ''}
        ${logo ? '<img class="logo" src="media/' + (document.documentElement.dataset.theme === 'light' ? 'logo' : 'logo-white') + '.png" alt="MAZE MAZE">' : ''}<h1${back ? '' : ' class="top"'}>${esc(title)}</h1>${actions}
        ${back ? '' : `${V.bell()}<a class="ib" href="#/search" aria-label="Cari">${icon('search')}</a><button type="button" class="ib" data-act="pop" data-k="me" aria-haspopup="true" aria-expanded="false" aria-label="Menu akun">${face(user, 'ava')}</button>`}</header>
      <main id="main" tabindex="-1" class="${plain ? 'plain' : ''}${full ? ' full' : ''}">${me.id !== user.id ? `<div class="banner">${icon('eye')}<span>Melihat sebagai ${esc(user.name)} (${esc(groupOf(user))})</span><button type="button" data-act="stopview">Kembali</button></div>` : ''}${body}</main>
      <nav class="nav" aria-label="Menu utama">${nav.map((p, i) => (i === 2 && V.camMode() ? `<button type="button" class="slim camb ${V.camMode()}" data-act="quickcam" data-form="${V.camMode()}" aria-label="${V.camMode() === 'visit' ? 'Foto bukti visit' : 'Foto dan catat penjualan'}"><span>${icon('camera')}</span>${V.camMode() === 'visit' ? 'Visit' : 'Kamera'}</button>` : link(p, 'slim'))).join('')}<a class="slim" href="#/menu"${!inNav ? ' aria-current="page"' : ''}><span>${icon('menu')}</span>Menu</a>${groups}</nav>${plain ? '' : balloon()}`;
    $('.nav').scrollTop = navY; lift();
  }
  /* Balon mendesak: hanya untuk Benny, Andreas, dan Head Office, dan hanya selama ada yang belum mereka setujui. */
  function balloon() {
    const a = V.urgent(); if (!a.length || location.hash === '#/notif') return '';
    return `<a class="loon" href="#${a.length === 1 ? a[0] : '/notif'}" aria-label="${a.length} pengajuan perlu persetujuan Anda"><i></i><i></i><span><b>${a.length > 99 ? '99+' : a.length}</b><small>Perlu ACC</small></span></a>`;
  }
  /* Daftar yang turun dari ikon notifikasi dan foto profil di header. */
  function popMenu() {
    const item = (attr, ic, t, tag = 'button') => `<${tag} class="mi" ${tag === 'button' ? 'type="button" ' : ''}${attr}>${icon(ic)}${t}</${tag}>`;
    const swap = PROTOTYPE && me.role === 'admin', away = me.id !== user.id, pics = item('data-act="piclist"', 'users', 'Daftar PIC');
    const first = !swap ? pics : away ? item('data-act="stopview"', 'arrow-left', 'Kembali ke Admin Utama') + item('data-act="viewlist"', 'eye', 'Lihat Sebagai') + pics : item('data-act="viewlist"', 'eye', 'Lihat Sebagai');
    return `<div class="pop-me">${face(user, 'av')}<span class="g"><b>${esc(C.titleCase(user.name))}</b><small>${esc([C.ROLES[user.role].label, C.teamOf(user)].filter(Boolean).join(' · '))}</small></span></div>
      ${first}${item('href="#/setting"', 'settings', 'Setting', 'a')}${item('data-act="logout"', 'log-out', 'Log Out')}`;
  }
  function closePop(focus) { const m = $('.pop'); if (!m) return; m.remove(); const b = $('[data-act="pop"][aria-expanded="true"]'); if (b) { b.setAttribute('aria-expanded', 'false'); if (focus) b.focus(); } }
  function togglePop(el) {
    const open = el.getAttribute('aria-expanded') === 'true'; closePop(); if (open) return;
    const m = document.createElement('div'), k = el.dataset.k; m.className = 'pop ' + k; m.setAttribute('role', 'group'); m.setAttribute('aria-label', k === 'me' ? 'Menu akun' : 'Notifikasi'); m.innerHTML = k === 'me' ? popMenu() : V.notifList();
    el.after(m); el.setAttribute('aria-expanded', 'true');
  }
  /* Lihat Sebagai: Admin Utama memilih akun, lalu aplikasi tampil persis seperti untuk akun itu. */
  function viewRows(q = '') {
    const us = allUsers().filter(u => u.active && u.id !== me.id && norm(q).split(' ').every(w => norm([u.name, groupOf(u), ...u.area].join(' ')).includes(w)));
    const row = u => `<button type="button" class="row" data-act="viewas" data-id="${esc(u.id)}"${u.id === user.id ? ' aria-current="true"' : ''}>${face(u, 'ph')}<span class="g"><b>${esc(C.titleCase(u.name))}</b><small>${esc(areaText(u.area))}</small></span>${u.id === user.id ? '<span class="tag">Sedang dilihat</span>' : icon('chevron-right')}</button>`;
    return ['Manager', 'Finance', 'Logistik', 'Nasional', 'PIC Area', 'SPG', 'Admin Utama'].map(g => [g, us.filter(u => groupOf(u) === g)]).filter(([, a]) => a.length).map(([g, a]) => `<h3>${g}</h3>${a.map(row).join('')}`).join('') || '<p class="muted">Tidak ada akun yang cocok.</p>';
  }
  function sheetView() {
    openSheet('Lihat Sebagai', `<label class="search sticky">${icon('search')}<span class="sr">Cari akun</span><input type="search" id="vq" placeholder="Cari nama, area, atau role" autocomplete="off" enterkeyhint="search"></label><div id="vrows">${viewRows()}</div>`,
      me.id !== user.id ? `<button type="button" class="btn p" data-act="stopview">${icon('arrow-left')}Kembali ke Admin Utama</button>` : '');
  }
  /* Akun yang dilihat diingat supaya tidak hilang saat halaman dimuat ulang. */
  function lookAs(u, to) { user = u; if (u.id === me.id) store.del('viewas'); else store.set('viewas', u.id); clearWork(); refresh(); if (location.hash === '#' + to) render(); else go(to); }
  /* PIC aktif sesuai akses: Nasional dan Admin semua area, PIC areanya sendiri, SPG hanya PIC Leader-nya. */
  function sheetPics() {
    const own = user.role === 'spg' ? of('pic').map(r => r.id) : null;
    const ps = dir.filter(p => p.kind === 'staff' && p.picId && norm(p.status) === 'aktif' && (own ? own.includes(p.picId) : user.role !== 'pic' || C.sharesArea(p.area, user.area)));
    openSheet('Daftar PIC', uniq(ps.map(p => C.titleCase(p.area[0]))).map(a => `<h3>${esc(a)}</h3><div class="plist">${ps.filter(p => C.titleCase(p.area[0]) === a).map(p => who(p, { from: 'event', sub: p.sub.split(' · ')[0], cls: 'big' })).join('')}</div>`).join('') || '<p class="muted">Belum ada PIC di area ini.</p>', '', 'wide');
  }
  const lift = () => { const b = $('.bar'); if (b) b.classList.toggle('lift', scrollY > 6 && !$('.tools')); };
  addEventListener('scroll', lift, { passive: true });

  /* ---------- login ---------- */
  const hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
  const bytes = h => new Uint8Array((String(h).match(/../g) || []).map(x => parseInt(x, 16)));
  async function adminKey(pass) {
    const a = SHARE.admin, k = await crypto.subtle.importKey('raw', new TextEncoder().encode(pass), 'PBKDF2', false, ['deriveBits']);
    return hex(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: bytes(a.salt), iterations: a.iter }, k, 256));
  }
  const keyFits = async key => !!(key && SHARE.admin && hex(await crypto.subtle.digest('SHA-256', bytes(key))) === SHARE.admin.hash);
  let trying = false;
  async function openAdmin(f) {
    if (trying) return;
    const b = $('button[type=submit]', sheet), err = $('#adminErr'), u = allUsers().find(x => x.id === f.dataset.id && x.role === 'admin'); if (!u) return;
    if (!/^\d{6}$/.test(f.password.value)) { err.textContent = 'Sandi terdiri dari 6 angka.'; err.hidden = false; return; }
    trying = true; b.disabled = true; b.textContent = 'Memeriksa'; err.hidden = true;
    let key = '', ok = false, t = 'Sandi salah.';
    try { key = await adminKey(f.password.value); ok = await keyFits(key); } catch { t = 'Browser ini tidak bisa memeriksa sandi. Coba Chrome atau Edge terbaru.'; }
    trying = false; b.disabled = false; b.textContent = 'Masuk';
    if (!f.isConnected || !sheet.open) return;
    if (!ok) { err.textContent = t; err.hidden = false; f.password.select(); return; }
    adminOpen = true; store.set('adminkey', key); closeDialog(() => enter(u));
  }
  function sheetAdmin(u) {
    if (!SHARE.admin) return openSheet('Admin Utama', '<p>Akun ini dikunci di versi simulasi. Silakan pilih akun lain untuk mencoba.</p>', '<button type="button" class="btn p" data-act="google">Pilih akun lain</button>');
    openSheet('Admin Utama', `<p class="muted">Akun ini dikunci. Masukkan sandi 6 angka.</p><form id="adminForm" data-id="${esc(u.id)}" novalidate><div class="fld"><label for="pw">Sandi</label><div class="pw"><input class="inp" id="pw" name="password" type="password" inputmode="numeric" pattern="[0-9]*" maxlength="6" autocomplete="off"><button type="button" class="ib" data-act="eye" aria-label="Tampilkan sandi">${icon('eye')}</button></div><p class="err" id="adminErr" role="alert" hidden></p></div></form>`,
      '<button type="button" class="btn" data-act="google">Pilih akun lain</button><button type="submit" form="adminForm" class="btn p">Masuk</button>');
    $('#pw').focus();
  }
  function viewLogin(msg = '', email = '') {
    document.body.classList.remove('in');
    if (SHARE) {
      app.innerHTML = `<div class="login"><div class="brand"><img src="media/logo-white.png" alt="MAZE MAZE"></div>
      <main class="sheet-login" id="main" tabindex="-1" style="margin:0"><h1>Marketing tools</h1><p class="muted">Mode simulasi, pilih akun untuk mencoba.</p>
      <button type="button" class="btn p full" style="margin-top:22px" data-act="google">${icon('google')}Masuk dengan Google</button>
      <div class="banner">${icon('info')}<span>Ini bukan login Google sungguhan. Isian hanya tersimpan di browser ini.</span></div></main></div>`;
      return;
    }
    app.innerHTML = `<div class="login"><div class="brand"><img src="media/logo-white.png" alt="MAZE MAZE"></div>
      <main class="sheet-login" id="main" tabindex="-1" style="margin:0"><h1>Marketing tools</h1><p class="muted">Masuk dengan email yang sudah ditunjuk.</p>
      <form id="login" novalidate>
        <div class="fld${msg ? ' bad' : ''}"><label for="em">Email</label><input class="inp" id="em" name="email" type="email" inputmode="email" autocomplete="username" autocapitalize="none" value="${esc(email)}" placeholder="nama@gmail.com"></div>
        <div class="fld"><label for="pw">Kata sandi</label><div class="pw"><input class="inp" id="pw" name="password" type="password" autocomplete="off"><button type="button" class="ib" data-act="eye" aria-label="Tampilkan kata sandi">${icon('eye')}</button></div></div>
        <p class="err" id="loginErr" role="alert"${msg ? '' : ' hidden'}>${esc(msg)}</p>
        <button class="btn p full" style="margin-top:18px">Masuk</button></form>
      <div class="or">atau</div>
      <button type="button" class="btn o full" data-act="google">${icon('google')}Masuk dengan Google</button>
      <div class="lk"><button type="button" class="link" data-act="forgot">Lupa kata sandi?</button><a class="link" href="#/daftar-spg">Daftar SPG baru</a></div>
      <div class="banner">${icon('info')}<span>Mode preview. Jangan masukkan kata sandi asli. Pakai: <b>${PREVIEW_PASSWORD}</b></span></div></main></div>`;
  }
  function tryLogin(email, pass) {
    if (SHARE) return;
    const r = C.checkLogin(allUsers(), email);
    if (r.error) return viewLogin(r.error, email);
    if (pass !== PREVIEW_PASSWORD) return viewLogin(`Kata sandi salah. Untuk preview, pakai ${PREVIEW_PASSWORD}.`, email);
    enter(r.user);
  }
  function enter(u) { clearWork(); signIn(u); if (location.hash === '#/home') render(); else go('/home'); }
  function sheetGoogle() {
    const us = allUsers().filter(u => u.active);
    if (SHARE) {
      const row = u => `<button type="button" class="row" data-act="as" data-id="${esc(u.id)}">${face(u, 'ph')}<span class="g"><b>${esc(C.titleCase(u.name))}</b><small>${esc(areaText(u.area))}</small></span>${icon(u.role === 'admin' ? 'lock' : 'chevron-right')}</button>`;
      const groups = ['PIC Area', 'SPG', 'Finance', 'Logistik', 'Manager', 'Nasional', 'Admin Utama'].map(g => [g, us.filter(u => groupOf(u) === g)]).filter(([, a]) => a.length);
      return openSheet('Pilih akun', `<p class="muted small">Mode simulasi, pilih akun untuk mencoba.</p>${groups.map(([g, a]) => `<h3>${g}</h3>${a.map(row).join('')}`).join('')}`);
    }
    const userRow = u => `<button type="button" class="row" data-act="as" data-id="${esc(u.id)}">${face(u, 'ph')}<span class="g"><b>${esc(u.name)}</b><small>${esc(u.email)}</small></span><span class="tag">${esc(areaText(u.area))}</span></button>`, group = r => `<h3>${C.ROLES[r].label}</h3>` + us.filter(u => u.role === r).map(userRow).join('');
    const team = (t, on) => { const a = us.filter(u => u.role === 'nasional' && on(C.teamOf(u))); return a.length ? `<h3>${t}</h3>` + a.map(userRow).join('') : ''; };
    openSheet('Simulasi login Google', `<p class="muted small">Login Google asli baru aktif setelah server terpasang. Untuk preview, pilih akun yang ingin dicoba.</p>${group('admin')}${Object.keys(C.TEAMS).map(t => team(t, x => x === t)).join('')}${team('Nasional', x => !x)}${group('pic')}${group('spg')}`);
  }

  /* ---------- kartu ---------- */
  const people = r => `<a class="row" href="#/${r.kind}/${r.id}">${face(r, 'ph')}<span class="g"><b>${esc(r.kind === 'spg' ? C.titleCase(r.name) : r.alias || r.name)}</b><small>${esc([r.kind === 'spg' ? r.city && C.titleCase(r.city) : '', areaText(r.area)].filter(Boolean).join(' · '))}</small><small>${esc(r.sub || '')}</small></span>${norm(r.status) === 'aktif' ? '' : `<span class="tag off">${esc(r.status)}</span>`}${icon('chevron-right')}</a>`;
  const arrow = `<span class="arr">${icon('arrow-up-right')}</span>`;
  const TONE = { 'cut off': 'off', aktif: 'ok', baru: 'ok', nonaktif: 'off', resign: 'off', reguler: 'reg', probation: 'wait' };
  const badge = t => (t ? `<span class="bdg ${TONE[norm(t)] || 'off'}">${esc(t)}</span>` : '');
  const jenis = r => (/reguler/i.test(r.sub) ? 'Reguler' : /probation/i.test(r.sub) ? 'Probation' : r.sub || '');
  const picOf = r => list(r.master || r.leader)[0] || '';
  const card1 = (r, tag, name, sub) => `<a class="tile prof" href="#/${r.kind}/${r.id}"><div class="im">${r.photo ? `<img src="${esc(r.photo)}" alt="" loading="lazy">` : `<span class="ini">${initial(r.name)}</span>`}${arrow}</div><div class="tx">${tag}<b>${esc(name)}</b><small>${esc(sub.filter(Boolean).join(' · '))}</small></div></a>`;
  const CARDS = {
    event: r => `<div class="row lk1"><img class="ph fly" src="${esc(r.photo || 'media/pattern.webp')}" alt="" loading="lazy"><span class="g"><small class="when">${esc(fmt(r.date, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }))}</small><a class="cov" href="#/event/${r.id}"><b class="clamp">${esc(r.name)}</b></a><small>${esc([r.outlet, C.titleCase(r.city)].filter(Boolean).join(' · '))}</small>${who(picOf(r), { from: 'event', cls: 'sm' })}</span>${r.demo ? '<span class="tag demo">Contoh</span>' : ''}${icon('chevron-right')}</div>`,
    design: r => `<a class="tile" href="#/design/${r.id}"><div class="im"><img src="${esc(r.photo || 'media/pattern.webp')}" alt="" loading="lazy"${r.photoAlt ? ` data-alt2="${esc(r.photoAlt)}"` : ''}></div><div class="tx"><b class="clamp">${esc(designName(r))}</b><small>${esc([r.outlet, r.city].filter(Boolean).join(' · '))}</small><small class="when">${esc(r.status)}</small></div></a>`,
    designRow: r => `<div class="row lk1 dsr"><img class="ph fly" src="${esc(r.photo || 'media/pattern.webp')}" alt="" loading="lazy"${r.photoAlt ? ` data-alt2="${esc(r.photoAlt)}"` : ''}><span class="g"><small class="when">${esc(r.status)}</small><a class="cov" href="#/design/${r.id}"><b class="clamp">${esc(designName(r))}</b></a><small>${esc([r.outlet, r.city].filter(Boolean).join(' · '))}</small>${who(list(r.leader)[0], { from: 'design', cls: 'sm' })}</span>${icon('chevron-right')}</div>`,
    eventTile: r => `<div class="tile evt lk1"><div class="im"><img src="${esc(r.photo || 'media/pattern.webp')}" alt="" loading="lazy">${arrow}</div><div class="tx"><span class="cap1">${esc(fmt(r.date))}${r.demo ? '<span class="tag demo">Contoh</span>' : ''}</span><a class="cov" href="#/event/${r.id}"><b class="clamp">${esc(r.name)}</b></a><small>${esc([r.outlet, C.titleCase(r.city), C.titleCase(r.area)].filter(Boolean).join(' · '))}</small>${who(picOf(r), { from: 'event' })}</div></div>`,
    spg: r => card1(r, badge(r.fresh ? 'Baru' : jenis(r) || r.status), C.titleCase(r.name), [areaText(r.area).toUpperCase(), r.city && C.titleCase(r.city)]),
    staff: r => card1(r, badge(r.status), r.name.replace(' - ', ' – '), [r.sub, areaText(r.area)]),
    prod: r => `<a class="tile" href="#/prod/${r.id}"><div class="im fit" style="background:${TONES[r.variant] || '#ddd'}"><img src="${esc(r.photo)}" alt="" loading="lazy"></div><div class="tx"><b>${esc(r.category + ' ' + r.variant)}</b><small>${esc(r.sub)}</small>${r.price ? `<div class="price">${rp(r.price)}</div>` : ''}</div></a>`,
    designV2: r => `<a class="vc" href="#/design/${r.id}"><div class="im"><img src="${esc(r.photo || 'media/pattern.webp')}" alt="${esc(designName(r))}" loading="lazy"${r.photoAlt ? ` data-alt2="${esc(r.photoAlt)}"` : ''}>${r.folder ? `<span class="drv">${icon('folder-open')}Drive</span>` : ''}${arrow}</div><div class="bd">${stBadge(r)}${metaStack(designMeta(r))}</div></a>`,
    libraryV2: r => r.name.trim() === FILM ? filmCard() : `<a class="vc" href="#/${r.name.trim() === 'BRAND BOOK' ? 'deck' : 'library/' + r.id}"><div class="im${isLogo(r) ? ' lt' : ''}"><img src="${esc(r.photo || 'media/pattern.webp')}" alt="" loading="lazy">${arrow}</div><div class="bd"><small>${esc(r.category)}</small><b>${esc(shortName(r))}</b><p>${esc(r.sub || '')}</p></div></a>`,
    library: r => `<a class="tile" href="#/library/${r.id}"><div class="im${isLogo(r) ? ' fit lt' : ''}"><img src="${esc(r.photo || 'media/pattern.webp')}" alt="" loading="lazy"></div><div class="tx"><b class="clamp">${esc(r.name)}</b><small>${esc(r.sub || r.category)}</small></div></a>`,
  };
  /* Potongan kartu File Design dan Design Request, mengikuti V.2. */
  const FILM = 'VIDEO BRAND MOMENT', BRAND_ORDER = ['LOGO MAZEMAZE', 'LOGO MANDATORY', 'BOTTLE', 'COLORS', 'PATTERN', 'FONT', 'BRAND BOOK', FILM];
  const shortName = r => String(r.name).split(/\s+[-–—]\s+/)[0].trim();
  const stOf = r => (/proses|process|progress/i.test(r.status) ? 'Progress' : r.status), stBadge = r => (r.status ? `<span class="bdg ${/selesai/i.test(r.status) ? 'ok' : 'wait'}">${esc(stOf(r))}</span>` : '');
  const metaStack = o => `<div class="ms">${Object.entries(o).filter(([, v]) => String(v == null ? '' : v).trim() && !/^belum diisi$/i.test(String(v).trim())).map(([k, v]) => `<div><small>${esc(k)}</small><span>${esc(list(v).join(', '))}</span></div>`).join('')}</div>`;
  const longDate = d => (d ? fmt(d, { day: 'numeric', month: 'long', year: 'numeric' }) : '');
  const designMeta = (r, req = 'Tanggal') => ({ 'Jenis desain': r.sub, Outlet: r.outlet, Kota: r.city, [req]: longDate(r.created), Deadline: longDate(r.date) });
  const filmCard = () => `<div class="vc film"><iframe src="${filmSrc()}" title="Video Brand Moment" allow="encrypted-media; picture-in-picture; fullscreen" allowfullscreen loading="lazy" referrerpolicy="strict-origin-when-cross-origin"></iframe><div class="bd"><div><small>Official Film</small><b>${FILM}</b></div><div class="btns">${ext(FILM_FOLDER, 'Download', 'download')}${ext('https://youtu.be/A5SkcJx5lyc', 'YouTube', 'arrow-up-right')}</div></div></div>`;
  const isLogo = r => /logo\.png$/.test(r.photo || ''); /* logo hitam butuh latar terang */
  const designName = r => String(r.name).split('\n').map(s => s.replace(/^-\s*/, '').trim()).filter(Boolean).join(', ').replace(/\s{2,}/g, ' ');

  /* ---------- daftar dengan pencarian dan filter ---------- */
  const uniq = a => [...new Set(a.filter(Boolean))].sort((x, y) => String(x).localeCompare(y, 'id'));
  const AREA = ['area', 'Area', r => list(r.area).map(C.titleCase)], STATUS = ['status', 'Status', r => [r.status]];
  const LISTS = {
    event: { dir: 1, grid: 'g-dir', card: 'eventTile', find: 'Cari event, outlet, kota', filters: [AREA, ['leader', 'PIC', r => list(r.master || r.leader).map(n => (person(n) || { name: n }).name)], ['city', 'Kota', r => [C.titleCase(r.city)]], ['outlet', 'Outlet', r => [r.outlet]], ['month', 'Bulan', r => [String(r.date).slice(0, 7)]], ['spg', 'SPG', r => list(r.regular).map(n => (person(n, 'spg', r.area) || { name: n }).name)]], sort: (a, b) => (a.date < b.date ? 1 : -1) },
    design: { dir: 1, grid: 'vg vds', card: 'designV2', find: 'Cari design request', by: 'leader', sorts: [['leader', 'PIC'], ['status', 'Status'], ['city', 'Kota']], segs: [['status', ['', 'Progress', 'Selesai']]], filters: [['leader', 'PIC', r => list(r.leader).map(n => (person(n) || { name: n }).name)], ['status', 'Status', r => [stOf(r)]], ['city', 'Kota', r => [String(r.city || '').trim()]]], sort: (a, b) => (a.date < b.date ? 1 : -1) },
    spg: { dir: 1, grid: 'g-dir', find: 'Cari nama atau kota', start: { status: 'Aktif' }, sorts: [['status', 'Status'], ['leader', 'PIC Leader'], ['area', 'Area'], ['city', 'Kota']], segs: [['status', ['Aktif', 'Nonaktif']], ['sub', ['Reguler', 'Probation']]], filters: [STATUS, AREA, ['leader', 'PIC Leader', r => list(r.leader).map(n => (person(n) || { name: n }).name)], ['city', 'Kota', r => [C.titleCase(r.city)]], ['sub', 'Jenis', r => [jenis(r)]]] },
    staff: { dir: 1, grid: 'g-dir', find: 'Cari nama atau jabatan', start: { status: 'Aktif' }, segs: [['status', ['Aktif', 'Nonaktif']]], filters: [STATUS, AREA] },
    prod: { grid: 'g-card', find: 'Cari produk', tabs: 'category', filters: [['category', 'Kategori', r => [r.category]]], sort: (a, b) => b.category.localeCompare(a.category) || num(a.price) - num(b.price) || a.name.localeCompare(b.name) },
    library: { dir: 1, grid: 'vg', card: 'libraryV2', find: 'Cari file design', by: 'category', start: { category: 'Template' }, filters: [['category', 'Kategori', r => [r.category]]] }
  };
  const uiOf = k => (ui[k] = ui[k] || { q: '', f: { ...(LISTS[k].start || {}) } });
  const text = r => norm([r.name, r.alias, r.fullName, r.city, r.outlet, r.sub, r.guest, r.variant, r.category, r.status, ...list(r.area), ...list(r.leader)].join(' '));
  function pick(kind) {
    const L = LISTS[kind], s = uiOf(kind);
    let out = (L.rows ? L.rows() : of(kind)).filter(r => norm(s.q).split(' ').every(w => text(r).includes(w)));
    L.filters.forEach(([k, , get]) => { if (s.f[k]) out = out.filter(r => get(r).includes(s.f[k])); });
    return out.sort(L.sort || ((a, b) => String(a.alias || a.name).localeCompare(b.alias || b.name, 'id', { numeric: true })));
  }
  function results(kind) {
    const L = LISTS[kind], rs = pick(kind);
    if (!rs.length && !L.dir) return empty('Tidak ada yang cocok', Object.values(uiOf(kind).f).some(Boolean) || uiOf(kind).q ? 'Ubah pencarian atau kosongkan filter.' : 'Belum ada data untuk area ini di Notion.');
    if (L.dir) return dirResults(kind, rs);
    return `<p class="count">${rs.length} data</p><div class="grid ${L.grid}">${rs.map(CARDS[L.card || kind]).join('')}</div>`;
  }

  /* ---------- SPG Directory, Staff Directory, Jadwal Event: susunan sama dengan versi publish ---------- */
  const monthText = m => fmt(m + '-01', { month: 'long', year: 'numeric' });
  const getter = (kind, k) => LISTS[kind].filters.find(f => f[0] === k)[2];
  const heading = (t, n) => `<h2 class="gh">${t} <em>${n}</em></h2>`;
  const fbtn = (kind, k, v, inner, cls = '', on = (uiOf(kind).f[k] || '') === v) => `<button type="button" class="${cls}" data-act="dirf" data-kind="${kind}" data-k="${k}" data-v="${esc(v)}" aria-pressed="${on}">${inner}</button>`;
  function dirResults(kind, rs) {
    const L = LISTS[kind], s = uiOf(kind), brief = kind === 'event' && user.role === 'spg';
    const none = empty('Tidak ada yang cocok', 'Ubah pencarian atau kosongkan filter.') + `<button type="button" class="btn full" data-act="dirreset" data-kind="${kind}">Kosongkan filter</button>`;
    const by = kind === 'event' ? 'month' : s.group || L.by || 'status', get = getter(kind, by), groups = new Map();
    rs.forEach(r => (get(r).filter(Boolean).length ? get(r) : ['Belum diisi']).forEach(g => { if (s.f[by] && s.f[by] !== g) return; if (!groups.has(g)) groups.set(g, []); groups.get(g).push(r); }));
    const ordered = [...groups].sort(([a], [b]) => (kind === 'event' ? b.localeCompare(a) : a.localeCompare(b, 'id')));
    if (kind === 'library') return ordered.map(([g, a]) => libBlock(g, a, s.q)).join('') || none;
    const blocks = ordered.map(([g, a], i) => heading(kind === 'event' ? (i || s.f.month ? '' : 'Event Terbaru · ') + esc(monthText(g)) : by === 'leader' ? who(g, { from: kind, cls: 'big' }) : esc(g), a.length) + `<div class="grid ${brief ? 'g-list' : L.grid}">${a.map(CARDS[brief ? 'event' : L.card || kind]).join('')}</div>`).join('') || none;
    if (kind !== 'event') return blocks;
    const months = [...new Set(of('event').map(r => String(r.date).slice(0, 7)))].sort().reverse();
    return `<div class="agenda"><div class="months hsx" role="group" aria-label="Bulan">${['', ...months].map(m => fbtn(kind, 'month', m, m ? esc(monthText(m)) : 'Semua bulan')).join('')}</div><div>${blocks}</div></div>`;
  }
  /* Deretan foto PIC sebagai filter. "btn" membungkus isi dengan tombol sesuai halamannya. */
  const rail = (names, btn) => `<div class="stories hsx" role="group" aria-label="PIC">${['', ...names].map(n => { const p = n && person(n); return btn(n, `<span class="ring">${p && p.photo ? `<img src="${esc(p.photo)}" alt="" loading="lazy">` : icon(n ? 'contact' : 'users')}</span><span>${esc(n ? short(n) : 'Semua')}</span>`); }).join('')}</div>`;
  /* Kelompok Brand memakai bento V.2: kartu di kiri, film di kanan. Brand Book hanya muncul saat dicari karena punya menu sendiri. */
  function libBlock(g, a, q) {
    if (g !== 'Brand') return heading(esc(g), a.length) + `<div class="grid vg">${a.map(CARDS.libraryV2).join('')}</div>`;
    const at = r => (BRAND_ORDER.indexOf(r.name.trim()) + 99) % 99, rs = a.filter(r => norm(q) || r.name.trim() !== 'BRAND BOOK').sort((x, y) => at(x) - at(y)), film = rs.find(r => r.name.trim() === FILM), rest = rs.filter(r => r !== film);
    return heading('Brand', rs.length) + (film && rest.length ? `<div class="vbento"><div class="vg">${rest.map(CARDS.libraryV2).join('')}</div>${filmCard()}</div>` : `<div class="${film ? 'vbento' : 'vg'}">${rs.map(CARDS.libraryV2).join('')}</div>`);
  }
  function dirPanel(kind) {
    const L = LISTS[kind], s = uiOf(kind), all = of(kind), areaOf = kind === 'design' ? getter(kind, 'city') : kind === 'library' ? () => [] : getter(kind, 'area'), up = kind === 'spg' ? x => x.toUpperCase() : x => x;
    const search = `<label class="search">${icon('search')}<span class="sr">${esc(L.find)}</span><input type="search" id="q" data-kind="${kind}" value="${esc(s.q)}" placeholder="${esc(L.find)}" enterkeyhint="search" autocomplete="off"></label>`;
    const areas = uniq(all.flatMap(areaOf)), f = s.f;
    if (kind === 'library') return `<div class="fwrap"><div class="fpanel lib"><div class="pills hsx" role="group" aria-label="Kategori">${['Template', 'Brand', 'Promo'].map(v => fbtn(kind, 'category', v, v)).join('')}${pages.includes('apparel') ? '<button type="button" data-act="goto" data-to="/apparel">T-Shirt</button>' : ''}</div>${search}</div></div>`;
    const pills = `<div class="pills hsx" role="group" aria-label="Area">${kind === 'design' ? fbtn(kind, 'city', '', 'Semua Kota') : fbtn(kind, 'area', '', 'Semua Area')}${areas.map(a => (kind === 'design' ? fbtn(kind, 'city', a, esc(a)) : kind === 'staff' ? fbtn(kind, 'area', a, esc(a)) : `<button type="button" data-act="areamenu" data-kind="${kind}" data-v="${esc(a)}" aria-haspopup="true" aria-expanded="false" aria-pressed="${f.area === a}">${esc(up(a))}${f.area === a && f.city ? ' · ' + esc(f.outlet || f.city) : ''}${icon('chevron-down')}</button>`)).join('')}</div>`;
    const segs = list(L.segs).map(([k, vs]) => `<div class="sgt" role="group">${vs.map(v => fbtn(kind, k, v, v || 'Semua', v === 'Nonaktif' ? 'no' : '')).join('')}</div>`).join('');
    const sort = L.sorts ? `<label class="srt">${icon('arrow-down-wide-narrow')}<span>Sort ·</span><select data-sort="${kind}" aria-label="Urutkan">${L.sorts.map(([v, l]) => `<option value="${v}"${(s.group || L.by || 'status') === v ? ' selected' : ''}>${l}</option>`).join('')}</select></label>` : '';
    if (kind === 'staff') return `<div class="fwrap"><div class="fpanel one">${pills}<div class="fpr">${search}${segs}</div></div></div>`;
    const names = uniq(all.filter(r => !f.status || getter(kind, 'status')(r).includes(f.status)).flatMap(getter(kind, 'leader')));
    const stories = rail(names, (n, inner) => fbtn(kind, 'leader', n, inner));
    const chosen = f.spg ? `<button type="button" class="btn sel" data-act="dirf" data-kind="${kind}" data-k="spg" data-v="">SPG: ${esc(C.titleCase(f.spg))}${icon('x')}<span class="sr">Hapus filter</span></button>` : '';
    return `<div class="fwrap"><div class="fpanel"><div class="fp1">${stories}${search}</div><div class="fp2">${pills}${sort || segs ? `<div class="fpr">${sort}${segs}</div>` : ''}</div></div></div>${chosen}`;
  }
  /* Pilihan kota (dan outlet untuk event) di bawah tombol area. */
  function areaMenu(btn) {
    const { kind, v: a } = btn.dataset, open = btn.getAttribute('aria-expanded') === 'true'; closeAreaMenu(); if (open) return;
    const f = uiOf(kind).f, inArea = of(kind).filter(r => getter(kind, 'area')(r).includes(a)), city = getter(kind, 'city');
    const opt = (c, o, l) => `<button type="button" data-act="areaset" data-kind="${kind}" data-a="${esc(a)}" data-c="${esc(c)}" data-o="${esc(o)}" aria-pressed="${f.area === a && (f.city || '') === c && (f.outlet || '') === o}">${esc(l)}</button>`;
    const el = document.createElement('div'), wrap = btn.closest('.fpanel'), W = wrap.getBoundingClientRect(), B = btn.getBoundingClientRect(); el.className = 'amenu';
    el.innerHTML = opt('', '', 'Seluruh area') + uniq(inArea.flatMap(city)).map(c => (kind === 'spg' ? opt(c, '', c) : `<details${f.area === a && f.city === c ? ' open' : ''}><summary>${esc(c)}${icon('chevron-down')}</summary>${opt(c, '', 'Semua outlet')}${uniq(inArea.filter(r => city(r).includes(c)).map(r => r.outlet)).map(o => opt(c, o, o)).join('')}</details>`)).join('');
    wrap.append(el); el.style.top = B.bottom - W.top + 6 + 'px'; el.style.left = Math.max(8, Math.min(B.left - W.left, W.width - el.offsetWidth - 8)) + 'px';
    btn.setAttribute('aria-expanded', 'true');
  }
  function closeAreaMenu() { const m = $('.amenu'); if (!m) return false; m.remove(); $$('[aria-expanded="true"][data-act="areamenu"]').forEach(b => b.setAttribute('aria-expanded', 'false')); return true; }
  /* Tampilan digambar ulang tanpa menggeser baris foto dan area yang sedang digulir. */
  function redrawDir(focus) {
    const x = $$('.hsx').map(e => e.scrollLeft); redraw(); $$('.hsx').forEach((e, i) => { e.scrollLeft = x[i] || 0; });
    if (focus) { const b = $$('[data-act]').find(focus); if (b) b.focus({ preventScroll: true }); }
  }
  /* Seperti versi publish: mencari berarti mencari di semua data, filter kembali setelah pencarian dikosongkan. */
  function dirSearch(kind, el) {
    const s = uiOf(kind), was = !!norm(s.q), is = !!norm(el.value); s.q = el.value;
    if (was === is) { $('#results').innerHTML = results(kind); return; }
    if (is) { s.before = s.f; s.f = {}; } else { s.f = s.before || s.f; s.before = null; }
    const at = el.selectionStart; redrawDir(); const q = $('#q'); q.focus({ preventScroll: true }); try { q.setSelectionRange(at, at); } catch { /* tidak didukung */ }
  }
  function shareForm(k) {
    const design = k === 'design', t = design ? 'Form Request Design' : 'Form Data SPG', to = design ? '#/forms/design' : '#/daftar-spg';
    if (/^http/.test(location.protocol)) return window.open('https://wa.me/?text=' + encodeURIComponent(t + ' MAZE MAZE\n' + location.href.split('#')[0] + to), '_blank', 'noopener');
    openSheet('Bagikan ' + (design ? t : 'Form SPG'), '<p>Di preview ini aplikasi dibuka dari komputer Anda, jadi link form belum bisa dibuka orang lain. Setelah aplikasi online, tombol ini langsung mengirim link form lewat WhatsApp.</p>', !design && canFill('spg') ? '<button type="button" class="btn p" data-act="openform">Buka Form SPG</button>' : '');
  }
  function viewList(kind) {
    const L = LISTS[kind], s = uiOf(kind), P = C.pageOf(kind, user.role);
    const n = L.filters.filter(([k]) => k !== L.tabs && s.f[k]).length, vals = L.tabs ? (L.tabOrder || uniq(of(kind).map(r => r[L.tabs]))) : [];
    const canForm = pages.includes('forms') && (kind === 'library' ? canFill('design') : !C.FORMS[kind] || canFill(kind));
    if (L.dir) {
      const act = kind === 'spg' ? !/^(pic|admin)$/.test(user.role) ? '' : `<button type="button" class="btn wa" data-act="shareform">${icon('whatsapp')}Bagikan Form SPG</button>` : kind === 'event' && canForm ? `<a class="btn p" href="#/forms/event">${icon('calendar-plus')}Form Jadwal Event</a>` : /^(design|library)$/.test(kind) && canForm ? `<span class="${kind === 'design' ? 'two' : ''}"><a class="btn p" href="#/forms/design">${icon('plus')}Form Request Design</a>${kind === 'design' ? `<button type="button" class="btn wa" data-act="sharedesign" aria-label="Bagikan form lewat Whatsapp">${icon('whatsapp')}<span>Whatsapp</span></button>` : ''}</span>` : '';
      return shell({ title: P.label, active: kind, full: true, actions: (act && `<span class="act-w">${act}</span>`), body: `${kind === 'spg' ? V.statusTabs('') : ''}${act && `<div class="act-m">${act}</div>`}${dirPanel(kind)}<div id="results">${results(kind)}</div>` });
    }
    const extra = { prod: user.role === 'spg' ? '' : `<a class="ib" href="media/pricelist.pdf" target="_blank" aria-label="Unduh pricelist PDF">${icon('download')}</a>` }[kind] || '';
    shell({ title: P.label, active: kind, actions: extra, body: `<div class="tools"><label class="search">${icon('search')}<span class="sr">${esc(L.find)}</span><input type="search" id="q" data-kind="${kind}" value="${esc(s.q)}" placeholder="${esc(L.find)}" enterkeyhint="search" autocomplete="off"></label>
      ${L.filters.filter(f => f[0] !== L.tabs).length ? `<button type="button" class="ib" data-act="filter" data-kind="${kind}" aria-label="Filter${n ? `, ${n} aktif` : ''}">${icon('sliders-horizontal')}${n ? `<span class="dot">${n}</span>` : ''}</button>` : ''}</div>
      ${L.tabs ? `<div class="chips"><button type="button" class="chip" data-act="tab" data-kind="${kind}" data-v="" aria-pressed="${!s.f[L.tabs]}">Semua</button>${vals.map(v => `<button type="button" class="chip" data-act="tab" data-kind="${kind}" data-v="${esc(v)}" aria-pressed="${s.f[L.tabs] === v}">${esc(v)}</button>`).join('')}</div>` : ''}
      <div id="results">${results(kind)}</div>` });
  }
  function sheetFilter(kind) {
    const L = LISTS[kind], s = uiOf(kind), all = of(kind);
    const body = L.filters.filter(f => f[0] !== L.tabs).map(([k, label, get, show]) => { const vs = uniq(all.flatMap(get)); return vs.length > 1 || s.f[k] ? `<h3>${esc(label)}</h3><div class="chips wrap">${vs.map(v => `<button type="button" class="chip" data-act="setf" data-kind="${kind}" data-k="${k}" data-v="${esc(v)}" aria-pressed="${s.f[k] === v}">${k === 'leader' ? face(person(v) || { name: v }, 'av') : ''}${esc(show ? show(v) : v)}</button>`).join('')}</div>` : ''; }).join('');
    openSheet('Filter', body || '<p class="muted">Semua data di area ini sama, tidak perlu filter.</p>', `<button type="button" class="btn" data-act="clearf" data-kind="${kind}">Kosongkan</button><button type="button" class="btn p" data-act="applyf">Tampilkan ${pick(kind).length} data</button>`);
  }

  /* ---------- detail ---------- */
  const spgData = r => [['Nama lengkap', r.fullName], ['Area', areaText(r.area)], ['Kota', C.titleCase(r.city || '')], ['PIC Leader', whos(r.leader, { from: 'spg' })], ['Tanggal bergabung', fmt(r.joined)], ['Lama kerja', r.workDay]];
  /* WhatsApp dan email: dua kotak tombol terpisah, masing-masing dengan ikon salin. */
  const contactBox = (kind, v, name) => {
    const phone = kind === 'wa', to = phone ? wa(v) : /^\S+@\S+\.\S+$/.test(v || '') ? 'mailto:' + v : ''; if (!v) return '';
    const inner = `<span class="ico">${icon(phone ? 'whatsapp' : 'mail')}</span><span class="g"><small>${esc(name || (phone ? 'WhatsApp' : 'Email'))}</small><b>${phone ? esc(v) : esc(v).replace('@', '<wbr>@')}</b></span>`;
    return `<div class="cbox ${kind}">${to ? `<a href="${esc(to)}"${phone ? ' target="_blank" rel="noopener noreferrer"' : ''}>${inner}</a>` : `<span class="a">${inner}</span>`}<button type="button" class="ib" data-act="copy" data-text="${esc(v)}" data-msg="${phone ? 'Nomor WhatsApp' : 'Email'} tersalin" aria-label="Salin ${phone ? 'nomor WhatsApp' : 'email'}">${icon('copy')}</button></div>`;
  };
  const contactCard = r => { const h = contactBox('wa', r.phone) + contactBox('mail', r.email); return h ? `<div class="ctk">${h}</div>` : ''; };
  /* Titik sambung server: data pribadi hanya dikirim server ke Nasional dan Admin Utama, tidak pernah disimpan di file aplikasi. */
  const privateCard = () => (/^(admin|nasional)$/.test(user.role) ? `<section class="card priv"><h2>${icon('shield-check')}Data pribadi</h2>${kv(['Alamat', 'KTP', 'KK', 'Rekening'].map(k => [k, 'Tampil setelah server terpasang']))}</section>` : '');
  const share = (name, url) => `<button type="button" class="btn" data-act="copy" data-text="${esc(url)}">${icon('copy')}Salin link</button><a class="btn" href="https://wa.me/?text=${encodeURIComponent(name + '\n' + url)}" target="_blank" rel="noopener noreferrer">${icon('whatsapp')}Bagikan</a>`;
  /* Bento: kolom berisi kotak-kotak. Kolom kosong dilewati, kotak terakhir di tiap kolom mengisi sisa tinggi. */
  const bento = (cols, top = '', cls = '') => { const a = cols.filter(c => c[1]); return `<div class="bento n${a.length} ${cls}" style="--c:${a.map(c => `minmax(0,${c[0]}fr)`).join(' ')}">${top ? `<div class="btop">${top}</div>` : ''}${a.map(c => `<div class="bcol">${c[1]}</div>`).join('')}</div>`; };
  const tile = (html, cls = '') => (html ? `<section class="card ${cls}">${html}</section>` : '');
  const facts = pairs => { const h = kv(pairs); return h && `<div class="facts">${h}</div>`; };
  const foto = r => `<div class="bfoto">${r.photo ? zoom(r.photo, 'Foto ' + r.name) : `<span class="ini">${initial(r.name)}</span>`}</div>`;
  const media = (html, cls = '') => (html ? `<div class="bmedia ${cls}">${html}</div>` : '');
  const DETAIL = {
    event: r => bento([[4, media(zoom(r.photo, 'Flyer ' + r.name))], [7, tile(`<h2>${esc(r.name)}</h2><p class="blead">${esc(fmt(r.date, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }))}</p><div class="tags"><span class="tag">${esc(C.titleCase(r.area))}</span>${r.demo ? '<span class="tag demo">Contoh</span>' : ''}</div>`, 'bhero') + facts([['Outlet', V.outletTag(r.outlet)], ['Kota', C.titleCase(r.city)], ['PIC', whos(picOf(r), { from: 'event' })], ['Guest star', r.guest], ['SPG reguler', whos(r.regular, { kind: 'spg', area: r.area, from: 'event' })], ...Object.entries(r.notes || {})]) + V.eventExtra(r)]]),
    design: r => { const files = list(r.files).length ? r.files : [r.file], first = files.filter(Boolean)[0], id = driveId(first && first.url || first || ''), link = r.folder || r.file;
      return `<div class="vdet"><div class="vm">${zoom(r.photo, designName(r), '', r.photoAlt)}</div><div class="vi">${stBadge(r)}${whos(r.leader, { from: 'design' }).html}<h2>${esc(designName(r))}</h2>${metaStack({ ...designMeta(r, 'Tanggal request'), ...(r.notes || {}) })}<div class="btns">${id ? `<button type="button" class="btn p" data-act="drive" data-id="${esc(id)}" aria-pressed="false">${icon('maximize')}<span>Preview Drive</span></button>` : ''}${safeUrl(link) ? share(designName(r), link) : ''}${files.filter(Boolean).slice(0, 4).map((f, i, all) => ext(download(typeof f === 'string' ? f : f.url), all.length > 1 ? 'Download ' + (i + 1) : 'Download File', 'download')).join('')}${ext(r.folder, 'Buka Folder', 'folder-open')}</div></div></div>`; },
    spg: r => bento([[3.4, foto(r) + contactCard(r)], [4, tile(`<h2>${esc(C.titleCase(r.name))}</h2><div class="tags"><span class="tag ${norm(r.status) === 'aktif' ? 'on' : 'off'}">${esc(r.status)}</span>${r.sub ? `<span class="tag">${esc(r.sub)}</span>` : ''}</div>${V.statusCard(r, true)}${kv(spgData(r))}${photoBtn(r)}`, 'bhero') + V.statusCard(r) + privateCard()], [4.6, V.spgExtra(r) + V.tasks(r) + relList(person(r))]]),
    staff: r => {
      const id = tile(`<h2>${esc(short(r.name))}</h2><div class="tags">${badge(r.status)}</div>${kv([['Jabatan', r.sub], ['Area', areaText(r.area)]])}${photoBtn(r)}`, 'bhero'), rel = relList(person(r)), main = spgOf(r) + V.outletsOf(r) + V.klaimSection(r.name);
      return main ? bento([[3.2, foto(r) + contactCard(r)], [3.2, id + rel], [5.6, main]]) : bento([[4, foto(r)], [6, id + contactCard(r) + rel]], '', 'duo-b');
    },
    prod: r => bento([[5, media(zoom(r.photo, r.name, 'bot').replace('<button', `<button style="--tone:${TONES[r.variant] || '#ddd'}"`))], [6, tile(`<h2>${esc(r.name)}</h2>${r.price ? `<div class="price">${rp(r.price)}</div>` : ''}<p class="muted">${esc(r.detail)}</p><div class="btns">${ext(download(r.file), 'Unduh gambar', 'download', 'p')}${r.price ? `<a class="btn" href="media/pricelist.pdf" target="_blank">${icon('file-text')}Pricelist PDF</a>` : ''}</div>`, 'bhero') + facts([['Ukuran dan kadar', r.sub], ...Object.entries(r.notes || {})])]]),
    /* Seperti V.2: saat online halaman Notion publiknya tampil langsung di dalam detail. */
    library: r => { const pub = 'https://mazemaze.notion.site/' + r.id;
      /* Notion hanya mau tampil di dalam halaman http(s). Dari file:// dipakai gambar dan rinciannya, dengan tombol ke Notion. */
      if (!/^http/.test(location.protocol)) return `<div class="vdet"><div class="vm${isLogo(r) ? ' lt' : ''}">${zoom(r.photo, r.name, isLogo(r) ? 'lt' : '')}</div><div class="vi"><span class="bdg">${esc(r.category)}</span><h2>${esc(r.name)}</h2>${metaStack(r.specs || {})}<div class="btns">${ext(pub, 'Buka di Notion', 'arrow-up-right', 'p')}${share(r.name, pub)}${/\/folders\//.test(r.file || '') ? ext(r.file, 'Buka Folder', 'folder-open') : ''}</div></div></div>`;
      return `<div class="npage"><iframe src="https://mazemaze.notion.site/ebd/${esc(r.id)}" title="${esc(r.name)}" referrerpolicy="no-referrer" allowfullscreen></iframe><div class="btns">${share(r.name, pub)}${/\/folders\//.test(r.file || '') ? ext(r.file, 'Buka Folder', 'folder-open') : ''}${ext(pub, 'Buka di Notion', 'arrow-up-right')}</div></div>`; }
  };
  /* SPG yang ditangani lebih dulu, lalu SPG lain di areanya. */
  const areasOf = r => list(r.area).filter(a => norm(a) !== 'national');
  const inTeam = (s, r) => list(s.leader).some(n => norm(n) === norm(r.name));
  const spgsOf = r => (areasOf(r).length ? dir : []).filter(s => s.kind === 'spg').filter(s => norm(s.status) === 'aktif' && (inTeam(s, r) || C.sharesArea(s.area, areasOf(r)))).sort((a, b) => inTeam(b, r) - inTeam(a, r) || a.name.localeCompare(b.name));
  const spgRowOf = (s, r) => `<a class="row" href="#${whoPath(s.id)}">${face(s, 'ph')}<span class="g"><b>${esc(C.titleCase(s.name))}</b><small>${esc([C.titleCase(s.city || ''), areaText(s.area)].filter(Boolean).join(' · '))}</small>${inTeam(s, r) || !list(s.leader)[0] ? '' : `<small>PIC Leader: ${esc(short(list(s.leader)[0]))}</small>`}</span>${inTeam(s, r) ? '<span class="tag on">Tim</span>' : ''}</a>`;
  function spgOf(r) {
    const a = spgsOf(r); if (!areasOf(r).length) return ''; return !a.length ? `<section class="sec"><div class="sec-h"><h2>Daftar SPG</h2></div><p class="muted">Belum ada SPG aktif di ${esc(areaText(areasOf(r)))}.</p></section>` : `<section class="sec"><div class="sec-h"><h2>Daftar SPG <em class="n">${a.length}</em></h2>${a.length > 6 ? `<a href="#/rel/${r.id}/spg">Lihat semua</a>` : ''}</div><div class="grid g-two">${a.slice(0, 6).map(s => spgRowOf(s, r)).join('')}</div></section>`;
  }
  const teamOf = spgOf;
  /* PIC dan SPG yang bertugas di satu area. Akun SPG hanya melihat PIC Leader-nya sendiri. */
  function crew(area) {
    const own = user.role === 'spg' ? of('pic').map(r => r.id) : null;
    return { pics: dir.filter(p => p.kind === 'staff' && p.picId && norm(p.status) === 'aktif' && C.sharesArea(p.area, [area]) && (!own || own.includes(p.picId))), spgs: own ? [] : of('spg').filter(r => norm(r.status) === 'aktif' && C.sharesArea(r.area, [area])).sort((a, b) => a.name.localeCompare(b.name)) };
  }
  /* Data yang terkait dengan seseorang, dihitung hanya dari data yang boleh dilihat akun ini. */
  function related(p) {
    const out = [], add = (k, ic, text, n, act) => { if (pages.includes(k) && n) out.push({ k, ic, text, n, act }); };
    const f = (k, key) => of(k).filter(r => getter(k, key)(r).some(n => norm(n) === norm(p.name))).length;
    const open = k => `href="#/rel/${p.id}/${k}"`;
    if (p.kind === 'spg') {
      if (user.role !== 'spg' && rows.some(r => r.id === p.id)) add('kerja', 'chart-column', 'Penjualan dan absen', V.soldBy(p.id), `href="#/kerja/spg/${p.id}"`);
      add('event', 'calendar-days', 'Jadwal Event', f('event', 'spg'), open('event', 'spg'));
    } else {
      add('event', 'calendar-days', 'Jadwal Event', f('event', 'leader'), open('event', 'leader'));
      add('memo', 'file-spreadsheet', 'Memo Recon', V.memosBy(p.name), open('memo', 'pic'));
      add('design', 'palette', 'Design Request', of('design').filter(r => list(r.leader).some(n => norm(n) === norm(p.name))).length, open('design', 'leader'));
    }
    return out;
  }
  const relRows = p => related(p).map(x => `<a class="row" ${x.act}><span class="ico">${icon(x.ic)}</span><span class="g"><b>${esc(x.text)}</b><small>${esc(typeof x.n === 'number' ? x.n + ' data' : x.n)}</small></span>${icon('chevron-right')}</a>`).join('');
  const relList = p => { const h = p ? relRows(p) : ''; return h ? `<section class="sec"><div class="sec-h"><h2>Data terkait</h2></div><div class="stack">${h}</div></section>` : ''; };
  /* Profil lengkap bila akun boleh membukanya, atau kartu singkat tanpa kontak. */
  const mineOf = p => (p.kind === 'spg' ? rows.find(r => r.id === p.id) : rows.find(r => (r.kind === 'staff' || r.kind === 'pic') && (r.id === p.id || r.id === p.picId)));
  const whoPath = id => { const p = dir.find(x => x.id === id); return p ? (mineOf(p) && pages.includes(p.kind) ? `/${p.kind}/${p.id}` : '/orang/' + p.id) : ''; };
  function viewOrang(id) {
    const p = dir.find(x => x.id === id); if (!p) return viewMissing();
    const mine = mineOf(p), self = mine && C.isSelf(mine, user);
    shell({ title: 'Profil', body: bento([[4, foto(p)], [6, tile(`<h2>${esc(label(p))}</h2><div class="tags">${badge(p.kind === 'spg' ? jenis(p) || p.status : p.status)}</div>${kv([['Jabatan', p.kind === 'spg' ? 'SPG' : p.sub], ['Area', areaText(p.area)], ['Kota', p.city && C.titleCase(p.city)]])}${self ? '<a class="btn p full" href="#/setting">Buka profil saya</a>' : ''}`, 'bhero') + (mine && !self ? contactCard(mine) : '') + relList(p)]], '', 'duo-b') });
  }
  /* Daftar data milik seseorang, dibuka dari profilnya. */
  function viewRel(id, k) {
    const p = dir.find(x => x.id === id); if (!p || !(pages.includes(k) || k === 'outlet')) return viewMissing();
    const has = (kind, key) => of(kind).filter(r => getter(kind, key)(r).some(n => norm(n) === norm(p.name))), r = staff.find(x => x.id === id) || p;
    const L = { event: () => has('event', p.kind === 'spg' ? 'spg' : 'leader').sort(LISTS.event.sort).map(CARDS.event), design: () => has('design', 'leader').sort(LISTS.design.sort).map(CARDS.designRow), spg: () => spgsOf(r).map(s => spgRowOf(s, r)), memo: () => V.memoCards(p.name) }[k];
    if (k === 'outlet') return shell({ title: 'Outlet ' + label(p), body: V.outletPanel(areasOf(r)) });
    if (!L) return viewMissing(); const a = L();
    shell({ title: `${C.pageOf(k, user.role).label} ${label(p)}`, body: a.length ? `<p class="count">${a.length} data</p><div class="grid ${k === 'memo' ? 'g-memo' : 'g-two'}">${a.join('')}</div>` : empty('Belum ada data', 'Data akan tampil di sini.', C.PAGES[k].icon) });
  }
  function viewDetail(kind, id) {
    const r = kind === 'apparel' ? null : kind === 'staff' ? staff.find(x => x.id === id) : byId(id);
    if (!r || r.kind !== kind) return viewMissing();
    shell({ title: { spg: 'Profil SPG', staff: 'Profil staff' }[kind] || C.pageOf(kind, user.role).label, body: DETAIL[kind](r) });
  }
  /* Halaman T-Shirt memakai koleksi V.2 (apparel.js). Selama masih terbuka tidak digambar ulang, supaya pencarian dan warnanya tetap. */
  let shop = null;
  const stopShop = () => { if (shop && !shop.host.isConnected) { shop.api.stop(); shop = null; } };
  function viewApparel(id) {
    if (id && !SRC.apparel.some(x => String(x.id) === id)) return viewMissing();
    const same = shop && shop.host.isConnected && shop.user === user.id, theme = document.documentElement.dataset.theme;
    if (same) { shop.api.theme(theme); if (id) shop.api.open(id); return; }
    shell({ title: 'T-Shirt', active: 'apparel', full: true, body: `<div id="apparelBox"></div>${pages.includes('library') ? `<a class="shop-back" href="#/library">${icon('arrow-left')}File Design</a>` : ''}` });
    stopShop();
    const host = document.createElement('div'); host.id = 'apparel'; $('#apparelBox').append(host);
    shop = { host, user: user.id, api: MAZE_APPAREL.mount(host, { onClose: () => { if (/^#\/apparel\/./.test(location.hash)) { history.replaceState(history.state, '', '#/apparel'); lastHash = pageHash = '#/apparel'; } } }) };
    if (id) shop.api.open(id);
  }
  const viewMissing = () => shell({ title: 'Tidak tersedia', back: '/home', body: empty('Halaman ini tidak tersedia', 'Data tidak ada atau tidak termasuk akses akun Anda.', 'info') });

  /* ---------- beranda ---------- */
  function viewHome() {
    const h = new Date().getHours(), hi = h < 11 ? 'Selamat pagi' : h < 15 ? 'Selamat siang' : h < 18 ? 'Selamat sore' : 'Selamat malam';
    const ev = pick2(of('event')), up = ev.filter(r => r.date >= today()).reverse(), shown = (up.length ? up : ev).slice(0, 3);
    const quick = [['forms/memo', 'file-spreadsheet', 'Ajukan memo', user.role === 'pic' && 'memo'], ['absensi', 'user-check', 'Absensi', user.role === 'spg' && 'absensi'], ['forms/event', 'calendar-plus', 'Ajukan event', canFill('event') && 'forms'], ['journey', 'route', 'Journey Plan', user.role === 'pic' && 'journey'], ['forms/design', 'palette', 'Request design', 'forms'], ['posm', 'package', 'PoSM', 'posm'], ['spg', 'users', 'SPG', 'spg'], ['kerja', 'chart-column', 'Penjualan', 'kerja'], ['event', 'calendar-days', 'Event', user.role === 'spg' && 'event'], ['deck', 'presentation', 'Brandbook', 'deck'], ['guide', 'book-open', 'Guideline', user.role === 'spg' && 'guide'], ['library', 'folder-open', 'File Design', 'library'], ['prod', 'wine', 'Produk', user.role === 'spg' && 'prod'], ['setting', 'settings', 'Setting', 'setting']].filter(q => pages.includes(q[3])).slice(0, 8), H = V.home();
    const office = user.role === 'nasional' || user.role === 'admin', ds = of('design').sort(LISTS.design.sort).slice(0, 6);
    const lead = user.role === 'spg' ? of('pic')[0] : null;
    shell({ title: 'MAZE MAZE Marketing', logo: true, active: 'home', body: `
      ${pages.includes('news') ? N.ticker() : ''}
      <section class="hero${user.role === 'spg' ? '' : ' low'}">${user.photo ? `<img class="hbg" src="${esc(user.photo)}" alt="">` : ''}<div class="hgl">${face(user, 'hph')}<div class="htx"><p class="hi">${hi}</p><h2>${esc(C.titleCase(user.name))}</h2><p>${esc(C.teamOf(user) || C.ROLES[user.role].label)} · ${esc(areaText(user.area) || 'National')} · ${esc(fmt(today(), { weekday: 'long', day: 'numeric', month: 'long' }))}</p></div></div></section>
      ${pages.includes('news') ? N.home() : ''}
      ${H.top}
      <nav class="quick" aria-label="Pintasan">${quick.map(([to, ic, l]) => `<a href="#/${to}"><span>${icon(ic)}</span>${esc(l)}</a>`).join('')}</nav>
      ${H.late}
      ${lead ? `<section class="sec"><div class="sec-h"><h2>PIC leader Anda</h2></div><div class="row">${who(lead, { from: 'event', sub: areaText(lead.area), cls: 'big g' })}${wa(lead.phone) ? `<a class="btn p" href="${wa(lead.phone)}" target="_blank" rel="noopener noreferrer">${icon('whatsapp')}Chat</a>` : ''}</div></section>` : ''}
      ${pages.includes('event') ? `<section class="sec"><div class="sec-h"><h2>${up.length ? 'Event mendatang' : 'Event terakhir'}</h2><a href="#/event">Lihat semua</a></div>${shown.length ? `<div class="grid g-list">${shown.map(CARDS.event).join('')}</div>` : empty('Belum ada event', 'Event di area Anda akan muncul di sini.', 'calendar-days')}</section>` : ''}
      ${pages.includes('design') && ds.length ? `<section class="sec"><div class="sec-h"><h2>Design terbaru</h2><a href="#/design">Lihat semua</a></div>${office ? `<div class="grid g-list">${ds.map(CARDS.designRow).join('')}</div>` : `<div class="hs">${ds.map(CARDS.design).join('')}</div>`}</section>` : ''}` });
    glide();
  }
  /* Kartu Perlu Persetujuan berjalan sendiri bila lebih lebar dari layar. Berhenti saat disentuh, di-hover, difokus,
   * digeser, atau bila perangkat meminta gerakan dikurangi. Mouse bisa menarik kartu atau memakai roda. */
  let glideT = 0, glideX = 0;
  function glide() {
    cancelAnimationFrame(glideT); const el = $('#ask'); if (!el) return;
    let dir_ = 1, last = 0, rest = 0, over = false, drag = null, moved = false; const max = () => el.scrollWidth - el.clientWidth;
    const hold = (ms = 2500) => { rest = performance.now() + ms; }; el.scrollLeft = glideX; hold(1500);
    const step = t => {
      if (!el.isConnected) return; const dt = Math.min(50, t - last); last = t;
      if (!over && !drag && t > rest && !fly.open && !sheet.open && !calm() && max() > 4 && !el.contains(document.activeElement)) {
        glideX = Math.max(0, Math.min(max(), glideX + dir_ * dt * 0.035)); el.scrollLeft = glideX;
        if (glideX >= max() || glideX <= 0) { dir_ = glideX <= 0 ? 1 : -1; hold(); }
      } else glideX = el.scrollLeft;
      glideT = requestAnimationFrame(step);
    };
    el.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') over = true; }); el.addEventListener('pointerleave', () => { over = false; hold(800); });
    el.addEventListener('touchstart', () => hold(6000), { passive: true }); el.addEventListener('touchend', () => hold(3000), { passive: true });
    el.addEventListener('wheel', e => { if (!e.deltaY || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return; const to = el.scrollLeft + e.deltaY; if ((e.deltaY > 0 && el.scrollLeft < max() - 1) || (e.deltaY < 0 && el.scrollLeft > 1)) { e.preventDefault(); el.scrollLeft = to; } }, { passive: false });
    el.addEventListener('dragstart', e => e.preventDefault());
    el.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse' && !e.button) { drag = { x: e.clientX, s: el.scrollLeft }; moved = false; } });
    const move = e => { if (!el.isConnected) return removeEventListener('pointermove', move); if (!drag) return; const d = e.clientX - drag.x; if (Math.abs(d) > 5) { moved = true; el.classList.add('drag'); } if (moved) el.scrollLeft = drag.s - d; };
    const up = () => { if (!el.isConnected) return removeEventListener('pointerup', up); if (drag) { drag = null; hold(); setTimeout(() => el.classList.remove('drag'), 0); } };
    addEventListener('pointermove', move); addEventListener('pointerup', up);
    el.addEventListener('click', e => { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } }, true);
    glideT = requestAnimationFrame(t => { last = t; step(t); });
  }
  const pick2 = a => a.slice().sort(LISTS.event.sort);

  /* ---------- cari semua ---------- */
  /* Setiap kelompok hanya membaca data yang sudah dibatasi untuk akun ini. Kelompok halaman yang sedang dibuka tampil paling atas. */
  const ALIAS = { kerja: 'absen target jadwal kerja laporan start end report stok', prod: 'produk harga pricelist botol whisky vodka', guide: 'panduan foto video dokumentasi timemark', deck: 'slide video brand book', setting: 'profil saya akun foto keluar mode terang gelap tema bantuan', memo: 'persetujuan realisasi finance surat jalan bukti transfer', posm: 'barang stok gudang merchandise', journey: 'rencana kunjungan mingguan', absensi: 'izin sakit cuti hadir tidak masuk kerja absen', klaim: 'reimburse biaya uang bukti transfer rekap', spg: 'status probation reguler cut off', staff: 'pic principal nasional', library: 'template logo file', admin: 'pengguna role menu online offline aktif', news: 'kabar blog berita info', meeting: 'rapat google meet' };
  const hitRow = (attr, im, t, subs, end = '', tag = 'a') => `<${tag} class="row" ${tag === 'button' ? 'type="button" ' : ''}${attr}>${im}<span class="g"><b>${esc(t)}</b>${subs.filter(Boolean).map(x => `<small>${esc(x)}</small>`).join('')}</span>${end || icon('chevron-right')}</${tag}>`;
  const thumbOf = (r, ic) => (r.photo ? `<img class="ph sq" src="${esc(r.photo)}" alt="" loading="lazy"${r.photoAlt ? ` data-alt2="${esc(r.photoAlt)}"` : ''}>` : `<span class="ico">${icon(ic)}</span>`);
  function searchGroups(q) {
    const ws = norm(q).split(' ').filter(Boolean), hit = t => { const n = norm(t); return ws.every(w => n.includes(w)); }, more = r => [text(r), r.phone, r.email, r.name && r.kind === 'design' ? designName(r) : '', r.master, r.detail, r.date && fmt(r.date), r.joined && fmt(r.joined), ...list(r.regular), ...Object.values(r.notes || {}).flat()].join(' ');
    const data = (k, row) => (pages.includes(k) ? [k, C.pageOf(k, user.role).label, (k === 'apparel' ? SRC.apparel : of(k)).filter(r => hit(k === 'apparel' ? r.name + ' kaos t-shirt' : more(r))).sort((LISTS[k] || {}).sort || ((a, b) => String(a.name).localeCompare(b.name))), row] : null);
    const G = [
      data('spg', r => hitRow(`href="#/spg/${r.id}"`, face(r, 'ph'), spgLabel(r), [[areaText(r.area), jenis(r)].filter(Boolean).join(' · '), r.status === 'Aktif' ? V.dutyText(r.id) : r.status])),
      data('staff', r => hitRow(`href="#/staff/${r.id}"`, face(r, 'ph'), r.name, [r.sub, r.status === 'Aktif' ? '' : r.status])),
      pages.includes('news') && ['news', 'Pengumuman', N.search(hit), p => hitRow(`href="#/news/${esc(p.id)}"`, `<span class="ico">${icon('megaphone')}</span>`, p.title, [N.when(p)])],
      ...V.search(hit, hitRow),
      data('event', r => hitRow(`href="#/event/${r.id}"`, thumbOf(r, 'calendar-days'), r.name, [fmt(r.date), [r.outlet, C.titleCase(r.city)].filter(Boolean).join(' · ')])),
      data('design', r => hitRow(`href="#/design/${r.id}"`, thumbOf(r, 'palette'), designName(r), [[r.outlet, r.city].filter(Boolean).join(' · '), r.status])),
      data('prod', r => hitRow(`href="#/prod/${r.id}"`, thumbOf(r, 'wine'), r.category + ' ' + r.variant, [r.sub, r.price ? rp(r.price) : ''])),
      data('library', r => hitRow(`href="#/library/${r.id}"`, thumbOf(r, 'folder-open'), r.name, [r.sub || r.category])),
      data('apparel', r => hitRow(`href="#/apparel/${r.id}"`, `<img class="ph sq" src="${esc(r.v.BLACK.Mockup)}" alt="" loading="lazy">`, r.name, ['T-Shirt'])),
      ['menu', 'Halaman dan form', [...pages.filter(p => hit(C.pageOf(p, user.role).label + ' ' + C.PAGES[p].group + ' ' + (ALIAS[p] || ''))).map(p => ['#/' + p, C.PAGES[p].icon, C.pageOf(p, user.role).label, 'Halaman']), ...Object.entries(C.FORMS).filter(([, f]) => !f.hidden && pages.includes('forms') && allowed(f, user) && hit('form ' + f.title + ' ' + f.intro)).map(([id, f]) => ['#/forms/' + id, f.icon, f.title, 'Form'])], ([to, ic, l, sub]) => hitRow(`href="${to}"`, `<span class="ico">${icon(ic)}</span>`, l, [sub])]
    ].filter(g => g && g[2].length);
    const here = (pageHash || '').split('/')[1]; return G.sort((a, b) => (b[0] === here) - (a[0] === here));
  }
  function searchHits(q) {
    const s = ui.search; if (norm(q).length < 2) return `<p class="muted">Cari SPG, staff, outlet, event, memo, jadwal, produk, halaman, dan lainnya.</p><div class="grid g-two" style="margin-top:14px">${pages.filter(p => p !== 'home' && p !== 'admin').map(p => hitRow(`href="#/${p}"`, `<span class="ico">${icon(C.PAGES[p].icon)}</span>`, C.pageOf(p, user.role).label, [])).join('')}</div>`;
    const G = searchGroups(q), one = G.find(g => g[0] === s.k), show_ = one ? [one] : G; if (!G.length) return empty('Tidak ditemukan', 'Coba kata yang lebih pendek, atau nama outlet, kota, dan tanggal.');
    const chip = (k, l, n) => `<button type="button" class="chip" data-act="sgroup" data-v="${k}" aria-pressed="${(one ? s.k : '') === k}">${esc(l)} <b class="n">${n}</b></button>`;
    return `<div class="chips">${chip('', 'Semua', G.reduce((t, g) => t + g[2].length, 0))}${G.map(g => chip(g[0], g[1], g[2].length)).join('')}</div>${show_.map(([k, l, a, row]) => { const max = one ? 60 : 4; return `<section class="sec sg"><div class="sec-h"><h2>${esc(l)}</h2>${!one && a.length > max ? `<button type="button" class="link" data-act="sgroup" data-v="${k}">Lihat ${a.length}</button>` : ''}</div><div class="grid g-two">${a.slice(0, max).map(row).join('')}</div>${one && a.length > max ? `<p class="muted small" style="margin-top:10px">Menampilkan ${max} dari ${a.length}. Tambah kata untuk mempersempit.</p>` : ''}</section>`; }).join('')}`;
  }
  function viewSearch() {
    const s = (ui.search = ui.search || { q: '', k: '' });
    shell({ title: 'Cari', body: `<label class="search sticky">${icon('search')}<span class="sr">Cari semua data</span><input type="search" id="sq" value="${esc(s.q)}" placeholder="Nama, outlet, kota, tanggal, apa saja" autocomplete="off" enterkeyhint="search"></label><div id="sres">${searchHits(s.q)}</div>` });
    if (!keeping && !returning) { const i = $('#sq'); i.focus(); i.select(); }
  }

  /* ---------- brand, panduan, meeting ---------- */
  const SLIDES = { P: { 4: 'Gold', 5: 'Blue', 7: 'Original', 8: 'Blackcurrant', 9: 'Cranberry', 10: 'Lychee', 11: 'Orange' }, L: { 6: 'Gold', 7: 'Blue', 9: 'Original', 10: 'Blackcurrant', 11: 'Cranberry', 12: 'Lychee', 13: 'Orange' } };
  function viewDeck() {
    const land = innerWidth >= 700;
    const items = land ? Array.from({ length: 16 }, (_, i) => [`media/slide${i}.webp`, SLIDES.L[i]]) : Array.from({ length: 12 }, (_, i) => [`media/vertical-${String(i + 1).padStart(2, '0')}.jpg`, SLIDES.P[i + 1]]);
    const prod = v => pages.includes('prod') && of('prod').find(r => r.variant === v), pl = user.role === 'spg' ? 'Produk' : 'Pricelist';
    const menu = (ic, label, url) => `<details class="dmenu"><summary class="btn">${icon(ic)}${label}${icon('chevron-down')}</summary><div>${['Vertical', 'Horizontal'].map(x => `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${x}${icon('arrow-up-right')}</a>`).join('')}</div></details>`;
    const bar = `<div class="deck-c"><button type="button" class="ib" data-act="slide" data-d="-1" aria-label="Slide sebelumnya">${icon('chevron-left')}</button><span class="deckN">1 / ${items.length}</span><button type="button" class="ib" data-act="slide" data-d="1" aria-label="Slide berikutnya">${icon('chevron-right')}</button><button type="button" class="btn" data-act="deckfull">${icon('maximize')}<span>Layar penuh</span></button></div>${menu('whatsapp', 'Whatsapp', 'https://wa.me/?text=' + encodeURIComponent(BOOK_FOLDER))}${menu('download', 'Download', BOOK_FOLDER)}<button type="button" class="btn p" data-act="film">${icon('play')}Video</button>`;
    shell({ title: 'Brandbook', active: 'deck', full: true, actions: `<div class="dkbar top">${bar}</div>`, body: `<div class="dkbar low">${bar}</div><div class="dk${land ? ' land' : ''}"><div class="deck${land ? ' land' : ''}" id="deck" tabindex="0" role="region" aria-label="Slide Brandbook">${items.map(([src, v], i) => `<div><img src="${src}" alt="Slide ${i + 1}"${i > 1 ? ' loading="lazy"' : ''} data-act="deckfull">${prod(v) ? `<a class="btn p" href="#/prod/${prod(v).id}">${icon('wine')}${pl}</a>` : ''}</div>`).join('')}</div>
      <div class="strip" id="strip" aria-label="Daftar slide">${items.map(([src], i) => `<button type="button" data-act="slideto" data-i="${i}" aria-label="Slide ${i + 1}"${i ? '' : ' aria-current="true"'}><img src="${src}" alt=""><span>${i + 1}</span></button>`).join('')}</div></div>` });
    const d = $('#deck'), st = $('#strip'), btns = $$('button', st), max = items.length - 1; let now = 0, mute = 0;
    /* Posisi gulir kolom kanan menentukan slide: paling atas = slide pertama, paling bawah = slide terakhir. */
    const axis = () => (getComputedStyle(st).flexDirection === 'column' ? { pos: 'scrollTop', to: 'top', len: st.scrollHeight, view: st.clientHeight, mid: b => b.offsetTop + b.offsetHeight / 2 } : { pos: 'scrollLeft', to: 'left', len: st.scrollWidth, view: st.clientWidth, mid: b => b.offsetLeft + b.offsetWidth / 2 });
    const show = (i, from) => {
      now = Math.max(0, Math.min(i, max)); $$('.deckN').forEach(x => { x.textContent = `${now + 1} / ${items.length}`; });
      $$('[data-act="slide"]').forEach(b => { b.disabled = Number(b.dataset.d) < 0 ? now === 0 : now === max; });
      btns.forEach((b, k) => (k === now ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current')));
      if (from !== 'deck') d.scrollTo({ left: d.clientWidth * now, behavior: 'instant' });
      if (from !== 'strip') { const x = axis(); mute = performance.now() + 700; st.scrollTo({ [x.to]: x.mid(btns[now]) * (x.len - x.view) / x.len, behavior: calm() ? 'instant' : 'smooth' }); }
    };
    deckShow = (i, step) => show(step ? now + i : i); deckAt = () => now;
    d.addEventListener('scroll', () => { const i = Math.round(d.scrollLeft / d.clientWidth); if (i !== now) show(i, 'deck'); }, { passive: true });
    st.addEventListener('scroll', () => {
      if (performance.now() < mute) return; const x = axis(), room = x.len - x.view; if (room < 4) return;
      const line = st[x.pos] * x.len / room; let best = 0; btns.forEach((b, k) => { if (Math.abs(x.mid(b) - line) < Math.abs(x.mid(btns[best]) - line)) best = k; }); if (best !== now) show(best, 'strip');
    }, { passive: true });
    ['wheel', 'touchstart', 'pointerdown', 'keydown'].forEach(t => st.addEventListener(t, () => { mute = 0; }, { passive: true }));
    let last = 0; st.addEventListener('wheel', e => { const x = axis(), side = x.to === 'left'; if (e.ctrlKey || (!side && x.len - x.view > 4)) return; e.preventDefault(); const v = e.deltaY || e.deltaX; if (!v || performance.now() - last < 110) return; last = performance.now(); show(now + (v > 0 ? 1 : -1)); }, { passive: false });
    d.addEventListener('keydown', e => { const k = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (k) { e.preventDefault(); show(now + k); } });
    new ResizeObserver(() => { if (d.isConnected && Math.round(d.scrollLeft / d.clientWidth) !== now) d.scrollTo({ left: d.clientWidth * now, behavior: 'instant' }); }).observe(d);
    show(0);
  }
  const BOOK_FOLDER = 'https://drive.google.com/drive/folders/1GLJBCa6MZsWxoQTiVhxOJgfRocBgCnhu', FILM_FOLDER = 'https://drive.google.com/drive/folders/1east5Lsx8QsN-LgBObT2-3hPP11EbErt';
  let deckShow = () => {}, deckAt = () => 0;
  /* YouTube menolak diputar dari file di komputer (Error 153). Selama preview dibuka dari folder, dipakai salinannya di Google Drive. */
  const filmSrc = () => (/^http/.test(location.protocol) ? 'https://www.youtube-nocookie.com/embed/A5SkcJx5lyc?rel=0' : 'https://drive.google.com/file/d/1K6jiTZ40mkMEmP137ZZ5ID0q4mtd5aqH/preview');
  document.addEventListener('click', e => $$('.dmenu[open]').forEach(m => { if (!m.contains(e.target) || e.target.closest('.dmenu a')) m.open = false; }));
  const calm = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
  const EX = {
    photo: [['guide0', 'Penyajian produk'], ['guide7', 'Konsumen dan produk'], ['guide21', 'Gate MAZEMAZE'], ['guide25', 'Display botol']],
    masuk: [['dress1', 'Absen masuk'], ['dress2', 'Absen pulang']], jual: [['dress3', 'Bukti penjualan 1'], ['dress4', 'Bukti penjualan 2']]
  };
  const examples = (k, cls = '') => `<div class="ex ${cls}">${EX[k].map(([f, l]) => `<figure><button type="button" data-act="zoom" data-src="media/examples/${f}.webp" data-alt="${l}" aria-label="Perbesar ${l}"><img src="media/examples/${f}.webp" alt="${l}" loading="lazy"></button><figcaption>${l}</figcaption></figure>`).join('')}</div>`;
  function viewGuide(tab) {
    tab = user.role === 'spg' ? 'spg' : tab || 'photo';
    const photo = `<div class="stack"><div class="card"><h2>Dokumentasi foto dan video event</h2><p>Ambil momen penyajian oleh SPG, bartender atau pramusaji, konsumen bersama produk, talent dan tamu spesial. Tunjukkan suasana ramai dan dokumentasikan PoSM, termasuk gate, layar, display botol, bar portabel, neon sign, poster dan tencard.</p></div>${examples('photo', 'four')}
      <div class="cols stack"><div class="card"><h3>Sebelum talent tampil</h3><p>Minta rundown dari PIC atau outlet. Pastikan jam tayang Brand Moment dan rekam pemutarannya sebelum talent naik panggung.</p></div><div class="card"><h3>Malam acara</h3><p>Rekam video HP 30–60 detik dan kirim lewat WhatsApp malam itu juga untuk Story media sosial resmi.</p></div>
      <div class="card"><h3>Maksimal 3 hari setelah event</h3><p>Bagikan tautan Google Drive hasil dokumentasi lengkap ke <a href="mailto:mazemaze.ofc@gmail.com">mazemaze.ofc@gmail.com</a>.</p></div><div class="card"><h3>Hasil akhir</h3><ul class="bul"><li>50–100 foto pilihan yang telah diedit beserta semua foto RAW.</li><li>Video vertikal yang telah diedit, maksimal 60 detik.</li><li>Video horizontal opsional, sekitar 2–3 menit.</li></ul></div></div>
      <div class="btns">${ext('https://mazemaze.notion.site/photo-video-guideline-mazemaze-event', 'Panduan lengkap', 'arrow-up-right')}</div></div>`;
    const spg = `<div class="cols stack"><div class="card"><h2>Timemark, bukti penjualan</h2><p>Foto setiap produk yang terjual menggunakan aplikasi <b>Timemark: Photo Proof</b>. Pilih template <b>SPG MAZEMAZE</b>.</p><div class="btns" style="margin-top:14px">${ext('https://h5.dayscamera.com/shareResult?c=share_cover_1749742872597.webp&s=GGS447&f=link', 'Template SPG MAZEMAZE', 'arrow-up-right', 'p w')}${ext('https://play.google.com/store/apps/details?id=com.oceangalaxy.camera.new', 'Android', 'smartphone')}${ext('https://apps.apple.com/id/app/timemark-photo-proof-for-work/id6446071834', 'iPhone', 'smartphone')}</div></div>
      <div class="card"><h2>End report</h2><p class="muted">Salin template ini, isi, lalu kirim ke PIC.</p><pre class="report" tabindex="0">${esc(SRC.endReport)}</pre><button type="button" class="btn p full" data-act="report">${icon('copy')}Salin template</button></div>
      <div class="card"><h2>Contoh absen</h2>${examples('masuk')}</div><div class="card"><h2>Bukti penjualan</h2>${examples('jual')}</div></div>
      <div class="btns" style="margin-top:16px">${ext('https://mazemaze.notion.site/SPG-GUIDELINE-31796c0530ab80698f91f3b5db7e5919', 'Panduan lengkap', 'arrow-up-right')}</div>`;
    shell({ title: 'Guideline', active: 'guide', body: `${user.role === 'spg' ? '' : `<div class="chips"><a class="chip" href="#/guide/photo"${tab === 'photo' ? ' aria-current="true"' : ''}>Foto dan video</a><a class="chip" href="#/guide/spg"${tab === 'spg' ? ' aria-current="true"' : ''}>SPG</a></div>`}${tab === 'spg' ? spg : photo}` });
  }
  /* ---------- Online Meeting, susunan dan aturannya sama dengan V.2 ---------- */
  const MEET = window.MAZE_MEETINGS || { snapshot: '', rows: [] }, HOUR = 36e5;
  const MEET_CAL = 'https://calendar.google.com/calendar/u/0?cid=Yjk1MGQzNzk2ZWFiODlkMTk4OTJhZjI5ZDVkYTE5ODYwZGJhNzlhODVhZjJhNDA5Yzg1NGE0ODRjZmI3YTljM0Bncm91cC5jYWxlbmRhci5nb29nbGUuY29t';
  const MT_LOGO = '<svg class="mt-meet" viewBox="0 0 36 30" aria-label="Google Meet" role="img"><path fill="#00832d" d="M25 10l9-7q2-1 2 1v22q0 2-2 1l-9-7z"/><path fill="#00ac47" d="M26 15l10 12V3z"/><path fill="#ffba00" d="M0 8l8-8v8z"/><path fill="#2684fc" d="M8 0h17q3 0 3 3v7l-7 5V8H8z"/><path fill="#ea4335" d="M0 8h8v14H0z"/><path fill="#00ac47" d="M8 22h13v-7l7 5v7q0 3-3 3H8z"/><path fill="#0066da" d="M0 22h8v8H3q-3 0-3-3z"/></svg>';
  const wib = o => { const f = new Intl.DateTimeFormat('id-ID', { timeZone: 'Asia/Jakarta', ...o }); return t => f.format(t); };
  const mtDay = wib({ day: '2-digit' }), mtMon = wib({ month: 'long' }), mtYr = wib({ year: 'numeric' }), mtWd = wib({ weekday: 'long' }), mtMY = wib({ month: 'long', year: 'numeric' }), mtHr = wib({ hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }), mtTime = t => mtHr(t).replace('.', ':');
  let mtTab = 'next', mtOpen = false;
  function mtCard(x, mode, now) {
    const live = mode === 'active' && x.start <= now && x.end > now, rec = mode === 'past' && x.recordings.length > 0;
    const cls = { active: 'mt-hero mt-interactive', soon: 'mt-locked mt-hero-locked', month: 'mt-locked', past: rec ? 'mt-interactive' : 'mt-static' }[mode];
    const label = live ? 'Sedang berlangsung' : { active: 'Meeting terdekat', soon: 'Akan hadir', month: 'Jadwal bulan ini', past: rec ? 'Rekaman tersedia' : 'Selesai' }[mode];
    const lock = t => `<span class="mt-pill-locked">${t}</span>`;
    const foot = mode === 'active' && x.meet ? `<a class="mt-join" href="${esc(x.meet)}" target="_blank" rel="noopener noreferrer">Gabung Meet ↗</a>` : mode === 'soon' ? lock('Belum dibuka · Aktif 10 jam sebelum mulai') : mode === 'month' ? lock('Belum dibuka') : rec ? `<button type="button" class="mt-watch" data-act="mtplay" data-i="${MEET.rows.indexOf(x)}">▶ &nbsp;Putar rekaman</button>` : lock('Tanpa rekaman');
    return `<article class="mt-card ${cls}"><div class="mt-card-top"><span class="mt-status${live ? ' mt-live' : ''}">${label}</span>${MT_LOGO}</div><div class="mt-card-body"><div class="mt-when"><span class="mt-number" aria-hidden="true">${mtDay(x.start)}</span><div class="mt-date-meta"><div class="mt-month-big"><span>${mtMon(x.start)}</span><span class="mt-yr">${mtYr(x.start)}</span></div><span class="mt-day-time">${mtWd(x.start)} · ${mtTime(x.start)} – ${mtTime(x.end)} WIB</span></div></div><p class="mt-title">${esc(x.title)}</p></div><div class="mt-foot"><div class="mt-viewer">${user.photo ? face(user, 'mt-avatar') : `<span class="mt-avatar-init" aria-hidden="true">${initial(user.name)}</span>`}<span class="mt-viewer-name">${esc(C.titleCase(user.name))}</span></div>${foot}</div></article>`;
  }
  function mtList() {
    const now = Date.now(), none = t => `<div class="mt-empty">${t}</div>`;
    if (mtTab === 'next') {
      const up = MEET.rows.filter(x => x.end > now && mtMY(x.start) === mtMY(now)), near = up.filter(x => x.start - now <= 72 * HOUR), later = up.filter(x => x.start - now > 72 * HOUR);
      return (near.length ? `<div class="mt-upcoming-stack">${near.map(x => mtCard(x, x.start - now <= 10 * HOUR ? 'active' : 'soon', now)).join('')}</div>` : '') + (later.length ? `<section class="mt-month-group"><button type="button" class="mt-month-toggle" data-act="mtmonth" aria-expanded="${mtOpen}" aria-controls="mtMonth"><span class="mt-month-toggle-left"><span>Bulan ini</span><span class="mt-month-count">${later.length} jadwal</span></span><svg class="i mt-chevron" aria-hidden="true"><use href="#i-chevron-down"/></svg></button><div class="mt-month-wrap" id="mtMonth"${mtOpen ? '' : ' hidden'}><div class="mt-grid">${later.map(x => mtCard(x, 'month', now)).join('')}</div></div></section>` : '') || none('Belum ada meeting terjadwal untuk bulan ini.');
    }
    const by = new Map(); MEET.rows.filter(x => x.end <= now && (mtTab !== 'video' || x.recordings.length)).reverse().forEach(x => { const k = mtMY(x.start); by.set(k, [...(by.get(k) || []), x]); });
    return [...by].map(([m, xs]) => `<h2 class="mt-month-h">${m}</h2><div class="mt-grid">${xs.map(x => mtCard(x, 'past', now)).join('')}</div>`).join('') || none(mtTab === 'past' ? 'Belum ada riwayat meeting.' : 'Belum ada rekaman yang terhubung.');
  }
  function mtPlay(x) {
    const url = (id, k) => `https://drive.google.com/file/d/${encodeURIComponent(id)}/${k}`, many = x.recordings.length > 1;
    openSheet(`${x.title} · ${mtWd(x.start)}, ${longDate(C.localDay(new Date(x.start)))}`, `${many ? `<select class="inp mt-rec" aria-label="Pilih rekaman">${x.recordings.map((id, i) => `<option value="${esc(id)}">Rekaman ${i + 1}</option>`).join('')}</select>` : ''}<iframe src="${url(x.recordings[0], 'preview')}" title="Rekaman Google Drive" allow="autoplay; fullscreen" allowfullscreen></iframe>`, `<a class="btn" href="${url(x.recordings[0], 'view')}" target="_blank" rel="noopener noreferrer">${icon('arrow-up-right')}Buka di Google Drive</a>`, 'wide film');
    const sel = $('.mt-rec', sheet); if (sel) sel.onchange = () => { $('iframe', sheet).src = url(sel.value, 'preview'); $('.sh-f a', sheet).href = url(sel.value, 'view'); };
  }
  function viewMeeting() {
    const tab = (v, t) => `<button type="button" data-act="mttab" data-v="${v}" aria-pressed="${mtTab === v}">${t}</button>`;
    shell({ title: 'Online Meeting', active: 'meeting', full: true, actions: `<a class="btn hact" aria-label="Kalender" href="${MEET_CAL}" target="_blank" rel="noopener noreferrer">${icon('calendar-days')}<span>Kalender</span></a>`, body: `<section class="mt-app"><p class="mt-bar">WEEKLY MEETING MAZEMAZE · WIB</p><div class="mt-header"><nav class="mt-nav" aria-label="Jadwal meeting">${tab('next', 'Agenda')}${tab('past', 'Riwayat')}${tab('video', 'Rekaman')}</nav><button type="button" class="mt-refresh" data-act="mtload" aria-label="Perbarui jadwal">${icon('refresh-cw')}<span>Perbarui jadwal</span></button></div><div id="mtList" aria-live="polite">${mtList()}</div></section>` });
  }

  /* ---------- menu, profil ---------- */
  const menuRow = (to, ic, l, sub = '') => `<a class="row" href="#/${to}"><span class="ico">${icon(ic)}</span><span class="g"><b>${esc(l)}</b>${sub ? `<small>${esc(sub)}</small>` : ''}</span>${icon('chevron-right')}</a>`;
  function viewMenu() {
    shell({ title: 'Menu', active: 'menu', body: C.GROUPS.map(g => { const ps = inGroup(g); return ps.length ? `<section class="menu-g gr-${g.toLowerCase()}"><h2>${g}</h2><div class="grid g-list">${ps.map(p => menuRow(p, C.PAGES[p].icon, C.pageOf(p, user.role).label)).join('')}</div></section>` : ''; }).join('') });
  }
  /* Profil dan pengaturan dalam satu halaman. */
  function viewSetting() {
    const r = rows.find(x => x.kind === user.rowKind && C.isSelf(x, user)) || null;
    const spg = user.role === 'spg', data = [['Penyetuju Memo Recon', V.approverName()], ...(r ? (spg ? spgData(r) : [['Area', areaText(user.area)], ['Nama lengkap', r.fullName], ['Jabatan', r.sub], ['Kota', C.titleCase(r.city || '')]]) : [['Area', areaText(user.area)]])];
    const card = `<div class="card">${esc(user.email)}<br><span class="tag" style="margin-top:6px">${esc(C.ROLES[user.role].label)}</span></div>`;
    shell({ title: 'Setting', active: 'setting', body: `<article class="detail setp"><div class="setc"><div class="duo"><div class="full">${user.photo ? zoom(user.photo, 'Foto ' + user.name) : `<span class="ini">${initial(user.name)}</span>`}</div><div class="info"><h2>${esc(C.titleCase(user.name))}</h2>${photoBtn(me)}${kv(data)}</div></div>${r ? contactCard(r) : ''}
      <section class="sec"><div class="sec-h"><h2>Pengaturan</h2></div><div class="stack">${settingCards()}</div></section></div>
      <div class="setc">${V.klaimSection(user.rowName, true)}
      <div class="stack">${card}
      ${spg ? menuRow('forms/spg', 'clipboard-list', 'Form Data SPG', V.formSpgAt() ? 'Terkirim ' + fmt(V.formSpgAt()) : 'Wajib diisi SPG baru') : ''}${r && !spg ? teamOf(r) : ''}<button type="button" class="btn full" data-act="logout">${icon('log-out')}Keluar</button><p class="muted small">Data profil berasal dari Notion per ${esc(fmt(SRC.snapshot))}. ${spg ? 'Alamat, KTP, dan rekening baru tampil setelah server terpasang. ' : ''}Jika ada yang salah, hubungi Admin Utama.</p></div></div></article>` });
  }

  /* Potong foto jadi kotak: geser dengan jari atau mouse, perbesar dengan cubit, roda mouse, atau penggeser. */
  let crop = null, avaFor = ''; const CROP = 640;
  function drawCrop() {
    const c = $('#cropc'); if (!c || !crop) return; const { im, z } = crop, w = im.naturalWidth, h = im.naturalHeight, k = CROP / Math.min(w, h) * z;
    crop.x = Math.min(0, Math.max(CROP - w * k, crop.x)); crop.y = Math.min(0, Math.max(CROP - h * k, crop.y));
    const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, CROP, CROP); g.drawImage(im, crop.x, crop.y, w * k, h * k); $('#cropz').value = z;
  }
  function zoomCrop(z, cx = CROP / 2, cy = CROP / 2) { z = Math.min(4, Math.max(1, z)); const q = z / crop.z; crop.x = cx - (cx - crop.x) * q; crop.y = cy - (cy - crop.y) * q; crop.z = z; drawCrop(); }
  function openCrop(im) {
    const w = im.naturalWidth, h = im.naturalHeight, k = CROP / Math.min(w, h); crop = { im, z: 1, x: (CROP - w * k) / 2, y: Math.min(0, (CROP - h * k) * (h > w ? 0.25 : 0.5)) };
    openSheet('Atur foto profil', `<p class="muted small">Geser foto ke posisi yang diinginkan, lalu perbesar bila perlu.</p><div class="crop" tabindex="0" role="application" aria-label="Geser foto dengan jari, mouse, atau tombol panah"><canvas id="cropc" width="${CROP}" height="${CROP}"></canvas><span class="ring1" aria-hidden="true"></span></div>
      <div class="cropz"><button type="button" class="ib" data-act="cropstep" data-d="-0.25" aria-label="Perkecil">${icon('minus')}</button><input type="range" id="cropz" min="1" max="4" step="0.01" value="1" aria-label="Perbesar foto"><button type="button" class="ib" data-act="cropstep" data-d="0.25" aria-label="Perbesar">${icon('plus')}</button></div>`,
      '<button type="button" class="btn" data-act="close">Batal</button><button type="button" class="btn p" data-act="cropsave">Simpan foto</button>');
    drawCrop();
    const box = $('.crop'), at = new Map(), rel = e => { const b = box.getBoundingClientRect(); return [(e.clientX - b.left) * CROP / b.width, (e.clientY - b.top) * CROP / b.width]; };
    box.addEventListener('pointerdown', e => { box.setPointerCapture(e.pointerId); at.set(e.pointerId, rel(e)); });
    box.addEventListener('pointermove', e => {
      const old = at.get(e.pointerId); if (!old) return; const now = rel(e), other = [...at].find(([id]) => id !== e.pointerId);
      if (other) { const o = other[1], d = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]); zoomCrop(crop.z * d(now, o) / Math.max(1, d(old, o)), (now[0] + o[0]) / 2, (now[1] + o[1]) / 2); } else { crop.x += now[0] - old[0]; crop.y += now[1] - old[1]; drawCrop(); }
      at.set(e.pointerId, now);
    });
    ['pointerup', 'pointercancel'].forEach(t => box.addEventListener(t, e => at.delete(e.pointerId)));
    box.addEventListener('wheel', e => { e.preventDefault(); zoomCrop(crop.z * (e.deltaY < 0 ? 1.08 : 1 / 1.08), ...rel(e)); }, { passive: false });
    box.addEventListener('keydown', e => { const d = { ArrowLeft: [-16, 0], ArrowRight: [16, 0], ArrowUp: [0, -16], ArrowDown: [0, 16] }[e.key]; if (!d) return; e.preventDefault(); crop.x += d[0]; crop.y += d[1]; drawCrop(); });
  }
  function saveAvatar(im, x, y, side) {
    const c = document.createElement('canvas'); c.width = c.height = 480; const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, 480, 480); g.drawImage(im, x, y, side, side, 0, 0, 480, 480);
    const next = { ...avatars, [avaFor]: c.toDataURL('image/jpeg', 0.86) }; if (!store.set('avatars', next)) return toast('Penyimpanan browser penuh, foto belum tersimpan');
    avatars = next; refresh(); redraw(); toast('Foto profil diperbarui');
  }
  function pickAvatar(file) {
    const url = URL.createObjectURL(file), im = new Image(), done = () => URL.revokeObjectURL(url);
    im.onerror = () => { done(); toast('File ini bukan foto yang bisa dibaca'); };
    im.onload = () => { done(); const w = im.naturalWidth, h = im.naturalHeight; if (!w || !h) return toast('File ini bukan foto yang bisa dibaca'); if (Math.abs(w - h) <= Math.max(w, h) * 0.01) saveAvatar(im, 0, 0, Math.min(w, h)); else openCrop(im); };
    im.src = url;
  }

  function settingCards() {
    const light = document.documentElement.dataset.theme === 'light';
    return `<div class="card"><label class="line"><span><b>Mode terang</b></span><input type="checkbox" class="sw" data-act="theme"${light ? ' checked' : ''}></label></div>
      ${pages.includes('admin') ? menuRow('admin', C.PAGES.admin.icon, 'Atur Aplikasi', 'Pengguna, status online, menu per role') : ''}
      <div class="card"><div class="line"><span><b>Bantuan</b><br>${who('Amink - National', { sub: 'Creative & Marcomm' })}</span><a class="link" href="https://wa.me/6281280280147" target="_blank" rel="noopener noreferrer">WhatsApp</a></div><div class="line"><span><b>Data contoh</b><br><small class="muted">Memo, PoSM, absen, dan penjualan simulasi</small></span><button type="button" class="link" data-act="resetsim">Kembalikan</button></div></div>`;
  }

  /* ---------- atur aplikasi (Admin Utama) ---------- */
  function viewAdmin(tab = 'users') {
    if (me.role !== 'admin' || user.role !== 'admin') return viewMissing();
    const tabs = `<div class="banner">${icon('info')}<span>Preview: perubahan di sini hanya tersimpan di perangkat ini, Notion tidak berubah. Status online sebenarnya baru bisa terbaca setelah server tersambung.</span></div><div class="chips">${[['users', 'Pengguna'], ['menu', 'Menu per role']].map(([k, l]) => `<a class="chip" href="#/admin/${k}"${tab === k ? ' aria-current="true"' : ''}>${l}</a>`).join('')}<a class="chip" href="#/news">Pengumuman</a></div>`;
    let body = '';
    if (tab === 'users') body = `<div class="tools"><label class="search">${icon('search')}<span class="sr">Cari pengguna</span><input type="search" id="q" data-kind="users" value="${esc((ui.users = ui.users || { q: '', on: '' }).q)}" placeholder="Cari nama, email, role" autocomplete="off"></label><button type="button" class="ib" data-act="adduser" aria-label="Tambah pengguna">${icon('user-plus')}</button></div><div id="results">${userRows()}</div>`;
    if (tab === 'menu') body = `<div class="cols stack">${['nasional', 'pic', 'spg'].map(r => `<div class="card"><h2>${C.ROLES[r].label}</h2><p class="muted small">${C.ROLES[r].desc}</p>${C.ROLE_PAGES[r].filter(p => !C.FIXED_PAGES.includes(p)).map(p => `<label class="line"><span>${esc(C.pageOf(p, r).label)}</span><input type="checkbox" class="sw" data-act="menu" data-role="${r}" data-p="${p}"${list(settings.hidden[r]).includes(p) ? '' : ' checked'}></label>`).join('')}</div>`).join('')}</div>`;
    shell({ title: 'Atur Aplikasi', active: 'admin', body: tabs + body });
  }
  /* Staff dan SPG nonaktif tidak tampil di sini. Akun yang loginnya dimatikan Admin lewat aplikasi tetap ada di kelompok terakhir, supaya bisa dinyalakan lagi. */
  const LOCKED = 'Login dimatikan', GROUPS = ['Admin Utama', 'Manager', 'Finance', 'Logistik', 'Nasional', 'PIC Area', 'SPG', LOCKED];
  const groupOf = u => (!u.active ? LOCKED : (u.role === 'nasional' && C.teamOf(u)) || C.ROLES[u.role].label);
  function userRows() {
    const s = ui.users, seen = store.get('presence', {}), off = id => ((settings.users.changed || {})[id] || {}).active === false || list(settings.users.added).some(a => a.id === id && !a.active);
    const us = allUsers().filter(u => (u.active || off(u.id)) && norm(s.q).split(' ').every(w => norm([u.name, u.email, C.ROLES[u.role].label, groupOf(u), ...u.area].join(' ')).includes(w))).map(u => ({ u, p: N.presence(u, seen), g: groupOf(u) }));
    const on = us.filter(x => x.p.on).length, shown = us.filter(x => !s.on || (s.on === 'on') === x.p.on).sort((a, b) => b.p.on - a.p.on || a.u.name.localeCompare(b.u.name)), chip = (v, l, n) => `<button type="button" class="chip" data-act="online" data-v="${v}" aria-pressed="${s.on === v}">${v ? `<i class="od ${v}"></i>` : ''}${l} <b class="n">${n}</b></button>`;
    const row = ({ u, p }) => `<button type="button" class="row" data-act="user" data-id="${esc(u.id)}"><span class="fo">${face(u, 'ph')}<i class="od ${p.on ? 'on' : 'off'}"></i></span><span class="g"><b>${esc(C.titleCase(u.name))}</b><small>${esc(u.email)}</small><small>${esc(areaText(u.area))}</small>${p.text ? `<small>${esc(p.text)}</small>` : ''}</span><span class="os"><span class="ost ${p.on ? 'on' : ''}">${p.on ? 'Online' : 'Offline'}</span>${p.demo ? '<span class="tag demo">Contoh</span>' : ''}</span></button>`;
    return `<div class="chips">${chip('', 'Semua', us.length)}${chip('on', 'Online', on)}${chip('off', 'Offline', us.length - on)}</div>${shown.length ? `<p class="count">Tanda "Contoh" berarti status online-nya simulasi.</p>${GROUPS.map(g => { const a = shown.filter(x => x.g === g); return a.length ? `<section class="sec ugrp"><div class="sec-h"><h2>${g} <em class="n">${a.length}</em></h2></div><div class="grid g-list">${a.map(row).join('')}</div></section>` : ''; }).join('')}` : empty('Pengguna tidak ditemukan', 'Coba nama, email, atau status lain.')}`;
  }
  /* Status diperbarui sendiri selama daftar pengguna terbuka, kecuali saat ada tombol di daftar yang sedang dipilih. */
  function tick() { const r = $('#results'); if (r && pageHash.startsWith('#/admin') && user && user.role === 'admin' && !fly.open && !sheet.open && !r.contains(document.activeElement)) r.innerHTML = userRows(); }
  function sheetUser(u) {
    const isNew = !u, x = u || { id: '', name: '', email: '', role: 'spg', area: [], active: true }, locked = C.ADMIN_EMAILS.includes(norm(x.email));
    const chip = (n, v, on) => `<label class="chip" aria-pressed="${on}"><input class="sr" type="${n === 'role' ? 'radio' : 'checkbox'}" name="${n}" value="${esc(v)}"${on ? ' checked' : ''}${locked ? ' disabled' : ''}>${esc(n === 'role' ? C.ROLES[v].label : v)}</label>`;
    openSheet(isNew ? 'Tambah pengguna' : C.titleCase(x.name), `<form id="userForm" data-id="${esc(x.id)}" novalidate>${isNew ? '<div class="fld"><label for="un">Nama</label><input class="inp" id="un" name="name"></div><div class="fld"><label for="ue">Email</label><input class="inp" id="ue" name="email" type="email" autocapitalize="none"></div>' : `<p class="muted">${esc(x.email)}</p>`}
      <h3>Role</h3><div class="chips wrap">${Object.keys(C.ROLES).map(r => chip('role', r, x.role === r)).join('')}</div><h3>Area</h3><div class="chips wrap">${['National', ...C.AREAS].map(a => chip('area', a, x.area.includes(a))).join('')}</div>
      <label class="line" style="margin-top:14px"><span><b>Boleh login</b></span><input type="checkbox" class="sw" name="active"${x.active ? ' checked' : ''}${locked ? ' disabled' : ''}></label><p class="err" id="userErr" role="alert" hidden></p></form>${locked ? '<p class="muted small">Akun Admin Utama tidak bisa diturunkan, supaya aplikasi tidak terkunci.</p>' : ''}`,
    (isNew || locked || !x.active ? '' : `<button type="button" class="btn" data-act="viewas" data-id="${esc(x.id)}">${icon('eye')}Lihat sebagai</button>`) + (locked ? '' : '<button type="submit" form="userForm" class="btn p">Simpan</button>'));
  }

  /* ---------- form ---------- */
  const guest = { id: 'guest', role: 'guest', area: [], name: '', rowName: '' };
  const ctx = () => V.ctx({ user: user || guest, pics: SRC.rows.filter(r => r.kind === 'pic' && norm(r.status) === 'aktif').filter((r, i, a) => a.findIndex(x => x.name === r.name) === i), spgs: rows.filter(r => r.kind === 'spg' && norm(r.status) === 'aktif') });
  const history_ = () => store.get('sent.' + (user ? user.id : 'guest'), []);
  function draftOf(id) {
    if (!drafts[id]) {
      const v = {}, u = user || guest, saved = noDraft(id) ? null : store.get(`draft.${u.id}.${id}`, null);
      if (saved) Object.assign(v, saved);
      if (u.role === 'pic') { if (id === 'design') v.requester = u.rowName; if (id === 'event') { v.pic = u.rowName; if (u.area.length === 1) v.provinsi = u.area[0]; } }
      if (u.role === 'spg' && id === 'spg') { const r = rows.find(x => x.kind === 'spg') || {}; Object.assign(v, { nama: r.fullName || '', panggilan: C.titleCase(r.name || ''), area: C.titleCase(list(r.area)[0] || ''), leader: list(r.leader)[0] || '', kota: C.titleCase(r.city || ''), email: r.email || '', wa: r.phone || '', masuk: r.joined || '' }); }
      if (user) V.preset(id, v);
      drafts[id] = { v, errors: {}, sent: null, id, dirty: noDraft(id) || !Object.keys(store.get(`draft.${(user || guest).id}.${id}`, null) || {}).length ? 0 : 1 };
    }
    return drafts[id];
  }
  const isFile = x => x instanceof File || (Array.isArray(x) && x[0] instanceof File);
  /* Hanya form tanpa data pribadi yang disimpan sebagai draf, dan file tidak ikut. */
  const noDraft = id => { const F = C.FORMS[id]; return !!(F.private || F.quick || (drafts[id] && drafts[id].ref)); };
  const canFill = id => !!user && allowed(C.FORMS[id], user);
  const allowed = (F, u) => F.roles.includes(u.role) && (!F.allow || F.allow(u));
  function saveDraft(id) { drafts[id].dirty = 1; const t = $('#ftot'); if (t) t.innerHTML = totalsHtml(drafts[id]); if (noDraft(id)) return; store.set(`draft.${(user || guest).id}.${id}`, Object.fromEntries(Object.entries(drafts[id].v).filter(([, x]) => !isFile(x)))); }
  function viewForms() {
    const mine = history_();
    shell({ title: 'Form', active: 'forms', body: `<div class="grid g-list">${Object.entries(C.FORMS).filter(([, f]) => !f.hidden && allowed(f, user)).sort(([, a], [, b]) => (b.first || 0) - (a.first || 0)).map(([id, f]) => `<a class="row" href="#/forms/${id}"><span class="ico">${icon(f.icon)}</span><span class="g"><b>${esc(f.title)}</b><small>${esc(f.intro)}</small>${!f.private && store.get(`draft.${user.id}.${id}`, null) ? '<small class="when">Ada draf tersimpan</small>' : ''}</span>${icon('chevron-right')}</a>`).join('')}</div>
      <section class="sec"><div class="sec-h"><h2>Terkirim (simulasi)</h2></div>${mine.length ? `<div class="stack">${mine.map(h => `<div class="row"><span class="ico">${icon(C.FORMS[h.form].icon)}</span><span class="g"><b>${esc(C.FORMS[h.form].title)}</b><small>${esc(h.text)}</small><small>${esc(fmt(h.at))}</small></span></div>`).join('')}</div>` : '<p class="muted">Form yang Anda coba kirim akan tercatat di sini. Di preview ini, kiriman hanya tersimpan di browser dan belum masuk ke Notion.</p>'}</section>` });
  }
  const show = (f, x, v) => (C.isEmpty(x) ? '' : f.who === 'spg' ? list(x).map(n => spgLabel(spgBy(n))).join(', ') : V.shown(f, x, v || {}) != null ? V.shown(f, x, v || {}) : isFile(x) ? [].concat(x).map(y => y.name).join(', ') : f.type === 'counts' ? Object.entries(x).filter(([, n]) => num(n)).map(([k, n]) => `${k}: ${num(n)}`).join('\n') : f.type === 'date' ? fmt(x) : f.type === 'money' ? rp(num(x)) : list(x).join(', '));
  function field(f, d) {
    const x = d.v[f.k], id = 'f-' + f.k, e = d.errors[f.k], req = f.req || C.FORMS[d.id].noOpt ? '' : ' <span class="opt">(opsional)</span>', c = ctx();
    const desc = `${f.help ? ` aria-describedby="${id}-h"` : ''}${e ? ' aria-invalid="true"' : ''}`;
    const help = f.help ? `<p class="help" id="${id}-h">${esc(f.help)}</p>` : '', err = `<p class="err" role="alert"${e ? '' : ' hidden'}>${esc(e || '')}</p>`;
    const input = (type, more = '') => `<input class="inp" id="${id}" data-f="${f.k}" type="${type}" value="${esc(x || '')}"${desc} ${more}>`;
    const wrap = (html, multi) => (multi ? `<fieldset class="fld${e ? ' bad' : ''}${f.compact ? ' cmp' : ''}" data-w="${f.k}"><legend${f.quiet ? ' class="sr"' : ''}>${esc(f.label)}${req}</legend>${help}${html}${err}</fieldset>` : `<div class="fld${e ? ' bad' : ''}" data-w="${f.k}"><label for="${id}">${esc(f.label)}${req}</label>${help}${html}${err}</div>`);
    const opts = f.opts ? C.optsOf(f, c, d.v) : [], special = f.who === 'spg' ? spgField(f, d, opts, id, desc) : V.fieldHtml(f, d, c, id, desc);
    if (special) return wrap(special, f.who ? f.type === 'multi' : f.type !== 'outlet');
    switch (f.type) {
      case 'textarea': return wrap(`<textarea class="inp" id="${id}" data-f="${f.k}"${desc}>${esc(x || '')}</textarea>`);
      case 'date': { const lim = (f.min === 'today' ? ` min="${today()}"` : '') + (f.max === 'today' ? ` max="${today()}"` : ''); return wrap(input('date', lim) + (f.lead ? leadNote(x, f.lead) : '')); }
      case 'select': return opts.length ? (opts.length === 1 && c.user.role === 'pic' ? wrap(`<input class="inp" id="${id}" value="${esc(opts[0])}" readonly>`) : wrap(`<select class="inp" id="${id}" data-f="${f.k}"${desc}><option value="">Pilih</option>${opts.map(o => `<option${o === x ? ' selected' : ''}>${esc(o)}</option>`).join('')}</select>`)) : wrap(`<select class="inp" id="${id}" disabled><option>${esc(f.empty || 'Belum ada pilihan')}</option></select>`);
      case 'one': case 'multi': return wrap(opts.length ? `<div class="chips wrap" style="margin-top:8px">${opts.map(o => `<button type="button" class="chip" data-act="opt" data-k="${f.k}" data-v="${esc(o)}" data-m="${f.type === 'multi' ? 1 : f.toggle ? 't' : ''}" aria-pressed="${list(x).includes(o)}">${esc(o)}</button>`).join('')}</div>` : `<p class="muted small">${esc(typeof f.empty === 'function' ? f.empty(d.v) : f.empty || '')}</p>`, true);
      case 'counts': return wrap(`<div class="card" style="padding:4px 10px 4px 16px;margin-top:8px">${opts.map(o => `<div class="cnt"><b>${esc(o)}</b><button type="button" class="ib" data-act="cnt" data-k="${f.k}" data-o="${esc(o)}" data-d="-1" aria-label="Kurangi ${esc(o)}">${icon('minus')}</button><input inputmode="numeric" maxlength="4" data-c="${f.k}" data-o="${esc(o)}" value="${num((x || {})[o])}" aria-label="Jumlah ${esc(o)}"><button type="button" class="ib" data-act="cnt" data-k="${f.k}" data-o="${esc(o)}" data-d="1" aria-label="Tambah ${esc(o)}">${icon('plus')}</button></div>`).join('')}</div>`, true);
      case 'money': return wrap(`<div class="money"><span>Rp</span><input class="inp" id="${id}" data-f="${f.k}" data-money inputmode="numeric" autocomplete="off" value="${C.isEmpty(x) ? '' : num(x).toLocaleString('id-ID')}"${desc}></div>`);
      case 'number': case 'digits': return wrap(input('text', 'inputmode="numeric" autocomplete="off"'));
      case 'file': { const fs = [].concat(x || []);
        /* Foto bercap: tombolnya membuka kamera di dalam aplikasi. Input file tetap ada sebagai cadangan. */
        if (f.stamp) return wrap(`${fs[0] ? `<div class="stamped"><img src="${fs[0].old ? esc(fs[0].src) : thumb(fs[0])}" alt="Foto dengan nama, jam, tanggal, dan outlet"></div>${fs[0].gps ? `<p class="gpsf" id="gps-${f.k}" role="status">${V.gpsForm(fs[0])}</p>` : ''}` : ''}<button type="button" class="${fs[0] ? 'btn' : 'btn o cams'} full" data-act="cam" data-k="${f.k}"${desc} style="margin-top:8px">${icon('camera')}${fs[0] ? 'Foto ulang' : 'Ambil foto'}</button><input class="sr" id="${id}" type="file" data-file="${f.k}" accept="image/*" capture="environment" tabindex="-1" aria-hidden="true">`, true);
        const im = fs[0] && /^image\//.test(fs[0].type); return wrap(`<label class="pick">${im ? `<img src="${thumb(fs[0])}" alt="">` : icon(fs.length ? 'file-text' : f.stamp ? 'camera' : 'image')}<span class="g">${fs.length ? esc(fs.map(y => y.name).join(', ')) : f.stamp ? 'Ambil foto' : f.hint ? 'Unggah file' : 'Pilih foto atau ambil dari kamera'}<small>${fs.length ? 'Ketuk untuk mengganti' : f.hint ? f.hint : f.accept ? 'JPEG atau PNG' : f.accept === '' ? 'Boleh lebih dari satu file' : f.stamp ? 'Watermark ditambahkan otomatis' : 'Satu gambar'}</small></span><input class="sr" id="${id}" type="file" data-file="${f.k}"${f.accept === '' ? '' : ` accept="${f.accept || 'image/*'}"`}${f.multiple ? ' multiple' : ''}${f.stamp ? ' capture="environment"' : ''}${desc}></label>`); }
      default: return wrap(input(f.type === 'text' ? 'text' : f.type, `${f.max ? `maxlength="${f.max}" ` : ''}${f.auto && !user ? `autocomplete="${f.auto}"` : 'autocomplete="off"'}${f.type === 'email' ? ' autocapitalize="none"' : ''}`) + (f.suggest ? `<div class="chips wrap" style="margin-top:10px">${f.suggest.map(o => `<button type="button" class="chip" data-act="sug" data-k="${f.k}" data-v="${esc(o)}" aria-pressed="${String(x || '').split(/,\s*/).includes(o)}">${esc(o)}</button>`).join('')}</div>` : ''));
    }
  }
  /* Pilihan SPG: foto, nama, dan kotanya, dengan pencarian. */
  const spgLabel = r => [C.titleCase(r.name), C.titleCase(r.city || list(r.area)[0] || '')].filter(Boolean).join(' - ');
  const spgBy = n => of('spg').find(r => r.name === n && norm(r.status) === 'aktif') || { name: n };
  function spgField(f, d, opts, id, desc) {
    const x = d.v[f.k];
    if (!opts.length) return `<p class="muted small">${esc(typeof f.empty === 'function' ? f.empty(d.v) : f.empty || 'Belum ada SPG aktif.')}</p>`;
    if (f.type === 'multi') return `${list(x).length ? `<div class="chips wrap" style="margin-top:8px">${list(x).map(n => `<button type="button" class="chip" data-act="opt" data-k="${f.k}" data-v="${esc(n)}" data-m="1" aria-pressed="true">${face(spgBy(n), 'av')}${esc(spgLabel(spgBy(n)))}${icon('x')}<span class="sr">Hapus</span></button>`).join('')}</div>` : ''}<button type="button" class="btn o full" id="${id}" data-act="pickspg" data-k="${f.k}" style="margin-top:8px">${icon('users')}${list(x).length ? 'Tambah SPG lain' : 'Pilih SPG'}</button>`;
    const n = x || (opts.length === 1 && user.role === 'pic' ? opts[0] : ''), r = n && spgBy(n);
    return `<button type="button" class="inp picko" id="${id}" data-act="pickspg" data-k="${f.k}"${desc}>${r ? face(r, 'av') : icon('user-round')}<span class="g">${r ? `<b>${esc(spgLabel(r))}</b><small>${esc([areaText(r.area), jenis(r)].filter(Boolean).join(' · '))}</small>` : 'Pilih SPG'}</span>${icon('chevron-right')}</button>`;
  }
  let pickS = null;
  function spgPickRows() {
    const { d, f } = pickS, q = norm(($('#spq') || {}).value), on = list(d.v[f.k]), all = C.optsOf(f, ctx(), d.v).map(spgBy).filter(r => q.split(' ').every(w => norm([r.name, r.fullName, r.city, areaText(r.area)].join(' ')).includes(w)));
    return all.map(r => `<button type="button" class="row" data-act="choosespg" data-v="${esc(r.name)}" aria-pressed="${on.includes(r.name)}">${face(r, 'ph')}<span class="g"><b>${esc(spgLabel(r))}</b><small>${esc([areaText(r.area), jenis(r)].filter(Boolean).join(' · '))}</small></span>${on.includes(r.name) ? icon('circle-check') : ''}</button>`).join('') || '<p class="muted">SPG tidak ditemukan.</p>';
  }
  const leadNote = (x, n) => { if (!x) return ''; const days = Math.round((toDate(x) - toDate(today())) / 864e5); return days < n ? `<p class="note">${days < 0 ? 'Tanggal ini sudah lewat. Pastikan benar sebelum dikirim.' : `Kurang dari ${n} hari dari sekarang. Kabari tim Nasional agar bisa diproses.`}</p>` : ''; };
  const thumbs = new WeakMap(); const thumb = f => { if (!thumbs.has(f)) thumbs.set(f, URL.createObjectURL(f)); return thumbs.get(f); };

  /* Isian bertanda "pair" tampil sejajar dengan isian sesudahnya. */
  const fieldsHtml = (fs, d) => fs.map((f, i) => (f.pair ? '<div class="pair">' : '') + field(f, d) + (i && fs[i - 1].pair ? '</div>' : '')).join('');

  /* Semua bagian form tampil menerus dalam satu halaman. */
  function viewForm(id, isGuest) {
    const F = C.FORMS[id], role = isGuest ? 'guest' : user.role;
    if (!F || (isGuest ? !F.roles.includes(role) : !allowed(F, user))) return isGuest ? go('/login') : viewMissing();
    const stop = isGuest ? '' : V.guard(id, drafts[id]); if (stop) return swap(stop);
    const home = isGuest ? '/login' : id === 'spg' && role === 'spg' ? '/setting' : id === 'izin' && role === 'spg' ? '/absensi' : role === 'spg' ? (drafts[id] && drafts[id].backTo ? drafts[id].backTo.hash : '/kerja') : F.ref ? '/memo/' + drafts[id].ref : drafts[id] && drafts[id].backTo ? drafts[id].backTo.hash : '/forms';
    if (drafts[id] && drafts[id].sent && !drafts[id].fresh) delete drafts[id];
    const d = draftOf(id); d.id = id; const base = isGuest ? '/daftar-spg' : '/forms/' + id;
    if (d.sent) return frame(F, isGuest, `<div class="form"><div class="done">${icon('circle-check')}<h2>${esc(F.done)} selesai diisi</h2><p class="muted" style="margin-top:8px">${F.after ? esc(F.after) + '<br>' : ''}Ini simulasi. Data belum terkirim ke ${esc(F.target)}.${F.private ? (role === 'spg' ? ' Hanya tanggal pengisian yang disimpan di browser ini.' : ' Hanya nama, area, dan foto yang disimpan di browser ini; KTP, rekening, dan kontak tidak disimpan.') : ''}</p></div><div class="btns" style="margin-top:20px"><button type="button" class="btn" data-act="again" data-id="${id}" data-to="${base}">Isi lagi</button><a class="btn p" href="#${id === 'memo' ? '/memo/persetujuan' : home}">Selesai</a></div></div>`, home);
    d.base = base; const steps = C.stepsOf(F, d.v), many = steps.length > 1;
    const body = steps.map(S => `<section class="fsec">${many || S.title !== F.title ? `<h2>${esc(S.title)}</h2>` : ''}${S.note ? `<div class="banner">${icon('calendar-days')}<span>${esc(S.note)}</span></div>` : ''}${fieldsHtml(C.fieldsOf(S, d.v), d)}</section>`).join('');
    frame(F, isGuest, `<form class="form" id="step" novalidate>${F.intro ? `<p class="muted">${esc(F.intro)}</p>` : ''}${body}${F.totals ? `<section class="card ftot"><h2>Ringkasan</h2><div id="ftot">${totalsHtml(d)}</div></section>` : ''}
      <div class="foot"><button type="button" class="btn" data-act="cancelform" data-to="${home === '/forms' && F.cancel ? F.cancel : home}">Batal</button><button class="btn p">${F.quick && !F.send ? 'Simpan' : 'Kirim (simulasi)'}</button></div></form>`, home);
  }
  const totalsHtml = d => kv(C.FORMS[d.id].totals(d.v).map(([l, v, u]) => [l, u === 'rp' ? rp(v) : v + ' ' + u]));
  function frame(F, isGuest, body, back) {
    if (!isGuest) return shell({ title: F.title, active: user.role === 'spg' ? (F === C.FORMS.spg ? 'setting' : F === C.FORMS.izin ? 'absensi' : 'kerja') : F === C.FORMS.memo || F.ref ? 'memo' : F === C.FORMS.klaim || F === C.FORMS.transfer ? 'klaim' : 'forms', back, plain: true, body });
    document.body.classList.remove('in');
    app.innerHTML = `<header class="bar"><button type="button" class="ib" data-act="back" data-to="${back}" aria-label="Kembali">${icon('arrow-left')}</button><h1>${esc(F.title)}</h1></header><main id="main" class="plain" tabindex="-1">${body}</main>`;
  }
  const current = () => { const [, a, b] = location.hash.split('/'); return drafts[a === 'daftar-spg' ? 'spg' : b]; };
  function redraw(focus) {
    const y = scrollY; render(true); scrollTo(0, y);
    if (focus) { const el = $(focus); if (el) el.focus({ preventScroll: true }); }
  }
  let saving = false;
  async function submitStep() {
    if (saving) return;
    const d = current(), F = C.FORMS[d.id], steps = C.stepsOf(F, d.v);
    /* PIC yang terkunci pada satu pilihan tetap mengirim nilainya. */
    const c = ctx(); if (c.user.role === 'pic') steps.flatMap(s => C.fieldsOf(s, d.v)).forEach(f => { if (f.type === 'select') { const o = C.optsOf(f, c, d.v); if (o.length === 1) d.v[f.k] = o[0]; } });
    d.errors = Object.assign({}, ...steps.map(s => C.validateStep(s, d.v, c)));
    const bad = Object.keys(d.errors);
    if (bad.length) { redraw(); const el = $(`[data-w="${bad[0]}"]`); el.scrollIntoView({ block: 'center' }); const t = $('input,select,textarea,button', el); if (t) t.focus({ preventScroll: true }); toast(`${bad.length} isian perlu diperbaiki`); return; }
    /* Titik sambung server: V.SAVE diganti dengan POST /api/forms/<id> berisi C.clean(F, d.v). */
    let out = null; const btn = $('.foot .btn.p'); saving = true; if (btn) { btn.disabled = true; btn.textContent = 'Menyimpan'; }
    try { if (V.SAVE[d.id]) out = await V.SAVE[d.id](d.v, d); } finally { saving = false; }
    if (!F.private && user) { store.set('sent.' + user.id, [...(F.summary ? [{ form: d.id, text: F.summary(d.v), at: today() }] : []), ...history_()].slice(0, 20)); store.del(`draft.${user.id}.${d.id}`); }
    if (out && out.to) { delete drafts[d.id]; if (d.backTo && out.to === d.backTo.hash && pos > 0) history.back(); else swap(out.to); return setTimeout(() => toast(out.msg), 60); }
    drafts[d.id] = { v: {}, errors: {}, sent: true, fresh: 1 }; render(); if (drafts[d.id]) drafts[d.id].fresh = 0;
  }

  /* ---------- rute ---------- */
  let lastHash = '', pageHash = '', lastPage = '';
  function route(hash) {
    const [, a = '', b, c] = hash.split('/').map(decodeURIComponent);
    if (a === 'daftar-spg' && !me) viewForm('spg', true);
    else if (!me) { viewLogin(); }
    else if (!a || a === 'login') return go('/home');
    else if (a === 'menu') viewMenu();
    else if (a === 'search') viewSearch();
    else if (a === 'rel') viewRel(b, c);
    else if (a === 'orang') viewOrang(b);
    else if (a === 'notif') V.viewNotif();
    else if (a === 'forms' && b && user.role === 'spg') viewForm(b);
    else if (a === 'pic' && pages.includes('staff')) { const r = b && staff.find(x => x.picId === b); return swap('#/staff' + (r ? '/' + r.id : '')); } /* link lama Principal Area */
    else if (a === 'profile') return swap('/setting'); /* link lama Profil Saya */
    else if (!pages.includes(a)) viewMissing();
    else if (a === 'memo') { if (b) V.viewMemo(b); else V.viewMemos(); }
    else if (a === 'posm') V.viewPosm(b);
    else if (a === 'outlet') V.viewOutlet(b);
    else if (a === 'journey') V.viewJourney(b);
    else if (a === 'klaim') V.viewKlaim(b);
    else if (a === 'kerja') V.viewKerja(b, c);
    else if (a === 'home') viewHome();
    else if (a === 'news') N.view(b, c);
    else if (a === 'deck') viewDeck();
    else if (a === 'guide') viewGuide(b);
    else if (a === 'meeting') viewMeeting();
    else if (a === 'setting') viewSetting();
    else if (a === 'absensi') V.viewAbsensi(b, c);
    else if (a === 'admin') viewAdmin(b);
    else if (a === 'forms') { if (b) viewForm(b); else viewForms(); }
    else if (a === 'spg' && b === 'status') V.viewStatus();
    else if (a === 'apparel') viewApparel(b);
    else if (b) viewDetail(a, b);
    else viewList(a);
  }
  function page(hash, keep) {
    route(hash); stopShop(); pageHash = hash; if (!/^#\/(forms|login)?(\/|$)/.test(hash)) lastPage = hash;
    if (keep !== true) { scrollTo(0, returning ? scrolls[hash] || 0 : 0); const m = $('#main'); if (m && lastHash && document.activeElement === document.body) m.focus({ preventScroll: true }); }
  }
  function render(keep) {
    const hash = location.hash; keeping = keep === true;
    if (me && isFly(hash)) {
      const base = flyHash || parentOf(hash), was = location.hash;
      if (keeping || pageHash !== base || !$('#main')) { const y = scrollY; page(base, pageHash === base ? true : undefined); if (pageHash === base && keeping) scrollTo(0, y); }
      if (location.hash === was) { drawing = true; try { route(hash); } finally { drawing = false; } }
    } else {
      /* Menutup modal tidak menggambar ulang halaman asalnya, jadi posisi dan isiannya tetap. */
      const same = fly.open && returning && pageHash === hash && !keeping; if (fly.open) { under(false); fly.close(); fly.innerHTML = ''; }
      if (!same) page(hash, keep);
    }
    under(fly.open); returning = keeping = false; lastHash = location.hash;
  }
  /* Mengganti alamat tanpa menambah riwayat. */
  let swapping = false;
  function swap(h) { const to = h[0] === '#' ? h : '#' + h; if (location.hash === to) return render(); swapping = true; location.replace(to); }
  /* Posisi gulir dipulihkan saat pengguna kembali, bukan saat membuka halaman dari menu. */
  let returning = false, pos = 0; history.scrollRestoration = 'manual';
  function arrive() {
    const st = history.state, m = isFly(location.hash);
    if (st && st.i != null) { returning = true; pos = st.i; if (m) { flyBase = st.b == null ? null : st.b; flyHash = st.h || ''; } } else {
      returning = false; if (!swapping) pos += 1;
      if (m && !isFly(lastHash)) { const ok = !swapping && lastHash && !/^#\/(login)?$/.test(lastHash); flyBase = ok ? pos - 1 : null; flyHash = ok ? lastHash : lastPage; }
      history.replaceState({ i: pos, ...(m ? { b: flyBase, h: flyHash } : {}) }, '');
    }
    swapping = false;
  }
  if (history.state && history.state.i != null) { pos = history.state.i; if (isFly(location.hash)) { flyBase = history.state.b == null ? null : history.state.b; flyHash = history.state.h || ''; } } else history.replaceState({ i: 0 }, '');
  addEventListener('scroll', () => { if (!fly.open) scrolls[pageHash] = scrollY; }, { passive: true });
  /* Peringatan sebelum meninggalkan form yang belum dikirim. Alamat dikembalikan dulu, form tetap di layar,
   * lalu pengguna memilih. Detail yang terbuka di atas form tidak dihitung meninggalkan. */
  let permit = '', reverting = null;
  const hop = h => { permit = '#' + h; go(h); };
  function pendingForm() {
    const [, a, b] = pageHash.split('/');
    if (a === 'news' && /^(tulis|ubah)$/.test(b)) return N.pending() ? { name: 'Pengumuman', drop: () => N.discard() } : null;
    const id = a === 'daftar-spg' ? 'spg' : a === 'forms' ? b : '', d = id && drafts[id]; if (!d || !d.dirty || d.sent) return null;
    return { d, name: C.FORMS[id].title, drop: () => { store.del(`draft.${(user || guest).id}.${id}`); delete drafts[id]; } };
  }
  function askLeave(p, next) {
    leaving = () => { p.drop(); next(); };
    openSheet('Isian belum dikirim', `<p>Isian di form ${esc(p.name)} belum selesai. Jika Anda meninggalkan halaman ini, isian itu akan dihapus.</p>`, '<button type="button" class="btn" data-act="leave">Tinggalkan</button><button type="button" class="btn p" data-act="close">Tetap di halaman</button>');
  }
  let leaving = null;
  /* true bila perpindahan ditahan. */
  function hold() {
    if (reverting) { const f = reverting; reverting = null; f(); return true; }
    const to = location.hash, ok = permit === to, p = pendingForm(); permit = ''; if (ok || !p || to === pageHash || isFly(to)) return false;
    /* Form lain yang dibuka dari sini (misalnya outlet baru) akan kembali ke form ini. */
    const t = drafts[to.split('/')[2]]; if (p.d && /^#\/forms\//.test(to) && t && t.backTo && '#' + t.backTo.hash.replace(/^#/, '') === pageHash) return false;
    if (p.d && to.split('/')[1] === 'forms' && to.split('/')[2] === p.d.id) return false;
    const st = history.state, step = st && st.i != null ? st.i - pos : 0, replaced = swapping; swapping = false;
    if (replaced || (st && st.i != null && !step)) return false;
    reverting = () => askLeave(p, () => { permit = to; if (step) history.go(step); else location.hash = to; });
    history.go(step ? -step : -1); return true;
  }
  addEventListener('beforeunload', e => { if (pendingForm()) e.preventDefault(); });
  addEventListener('hashchange', () => { if (hold()) return; closeAll(); $('#toast').classList.remove('on'); arrive(); render(); });
  let wide = innerWidth >= 700; addEventListener('resize', () => { const w = innerWidth >= 700; if (w !== wide) { wide = w; if (!sheet.open && !lb.open) redraw(); } });

  /* ---------- aksi ---------- */
  const ACT = {
    cam(el) { camField(current(), el.dataset.k); }, snap, flipcam() { store.set('camface', store.get('camface', 'environment') === 'user' ? 'environment' : 'user'); startCam(); }, quickcam(el) { const id = el.dataset.form, p = location.hash === '#/forms/' + id ? null : pendingForm(); if (p) return askLeave(p, () => quickCam(id)); quickCam(id); },
    back(el) { if (pos > 0) history.back(); else swap(el.dataset.to); },
    close: () => closeDialog(),
    leave() { const f = leaving; leaving = null; closeDialog(f); },
    google: sheetGoogle,
    as(el) { const u = allUsers().find(x => x.id === el.dataset.id); if (!u) return; if (u.role === 'admin' && !adminOpen) return sheetAdmin(u); closeDialog(() => enter(u)); },
    cancelform(el) {
      const d = current(); if (!d || !d.dirty) return ACT.cancelform2(el);
      openSheet('Batalkan isian ini?', '<p>Isian yang sudah ditulis akan dihapus dan tidak dikirim.</p>', `<button type="button" class="btn" data-act="close">Kembali mengisi</button><button type="button" class="btn p" data-act="cancelform2" data-to="${esc(el.dataset.to)}">Ya, batalkan</button>`);
    },
    cancelform2(el) {
      const done = () => { const d = current(); if (d) { store.del(`draft.${(user || guest).id}.${d.id}`); delete drafts[d.id]; } ACT.back(el); setTimeout(() => toast('Dibatalkan, tidak ada yang disimpan'), 160); };
      if (sheet.open) closeDialog(done); else done();
    },
    eye(el) { const p = $('#pw'), on = p.type === 'password'; p.type = on ? 'text' : 'password'; el.innerHTML = icon(on ? 'eye-off' : 'eye'); el.setAttribute('aria-label', on ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'); },
    forgot: () => openSheet('Lupa kata sandi', '<p>Hubungi Admin Utama untuk membuat kata sandi baru. Anda juga bisa masuk dengan Google memakai email yang sama.</p>', ext('https://wa.me/6281280280147', 'Hubungi via WhatsApp', 'whatsapp', 'p')),
    logout: () => openSheet('Keluar dari aplikasi?', '<p>Isian form yang belum dikirim akan hilang.</p>', '<button type="button" class="btn" data-act="close">Batal</button><button type="button" class="btn p" data-act="logout2">Keluar</button>'),
    logout2: () => closeDialog(() => { N.signOut(me.id); me = user = null; store.del('session'); store.del('viewas'); if (SHARE) { adminOpen = false; store.del('adminkey'); } clearWork(); refresh(); if (location.hash === '#/login') render(); else hop('/login'); }),
    zoom(el) { const all = $$('[data-act="zoom"]', el.closest('.ex') || el.parentElement).map(x => ({ src: $('img', x).currentSrc || x.dataset.src, alt: x.dataset.alt, el: x })); openImages(all, Math.max(0, all.findIndex(x => x.el === el))); },
    zoomin() { if (!panned) zoomTo(scale > 1 ? 1 : 2.1); panned = false; },
    img(el) { gi = (gi + Number(el.dataset.d) + gallery.length) % gallery.length; drawImage(); $(`[data-act="img"][data-d="${el.dataset.d}"]`, lb).focus(); },
    asknav(el) { const x = $('#ask'); x.scrollBy({ left: Number(el.dataset.d) * x.clientWidth * 0.8, behavior: calm() ? 'auto' : 'smooth' }); },
    pop: togglePop,
    piclist: sheetPics,
    who(el) { const to = whoPath(el.dataset.id); if (!to) return; if (sheet.open) closeDialog(() => go(to)); else go(to); },
    goto(el) { const to = el.dataset.to; if (sheet.open) closeDialog(() => go(to)); else go(to); },
    flyclose: closeFly,
    cropstep: el => zoomCrop(crop.z + Number(el.dataset.d)),
    cropsave() { const { im, x, y, z } = crop, k = CROP / Math.min(im.naturalWidth, im.naturalHeight) * z; closeDialog(() => { crop = null; saveAvatar(im, -x / k, -y / k, CROP / k); }); },
    flyback: () => history.back(),
    sgroup(el) { const v = el.dataset.v; ui.search.k = ui.search.k === v ? '' : v; $('#sres').innerHTML = searchHits(ui.search.q); $('.fl-b', fly).scrollTop = 0; },
    pickspg(el) { const d = current(), f = C.stepsOf(C.FORMS[d.id], d.v).flatMap(x => x.fields).find(q => q.k === el.dataset.k); pickS = { d, f }; openSheet('Pilih SPG', `<label class="search">${icon('search')}<span class="sr">Cari SPG</span><input type="search" id="spq" placeholder="Cari nama atau area" autocomplete="off"></label><div id="sprows">${spgPickRows()}</div>`, f.type === 'multi' ? '<button type="button" class="btn p" data-act="spgdone">Selesai</button>' : '', 'wide'); },
    choosespg(el) {
      const { d, f } = pickS, v = el.dataset.v; delete d.errors[f.k];
      if (f.type === 'multi') { d.v[f.k] = list(d.v[f.k]).includes(v) ? d.v[f.k].filter(x => x !== v) : [...list(d.v[f.k]), v]; saveDraft(d.id); $('#sprows').innerHTML = spgPickRows(); const b = $$('[data-act="choosespg"]').find(x => x.dataset.v === v); if (b) b.focus({ preventScroll: true }); return; }
      d.v[f.k] = v; (f.resets || []).forEach(k => { delete d.v[k]; }); saveDraft(d.id); closeDialog(() => redraw('#f-' + f.k));
    },
    spgdone: () => closeDialog(() => redraw('#f-' + pickS.f.k)),
    dirf(el) { const { kind, k, v } = el.dataset, f = uiOf(kind).f; f[k] = f[k] === v ? '' : v; if (kind === 'library' && !f[k]) f[k] = v; if (k === 'area') f.city = f.outlet = ''; if (k === 'status' && f.leader && !of(kind).some(r => (!f.status || getter(kind, 'status')(r).includes(f.status)) && getter(kind, 'leader')(r).includes(f.leader))) f.leader = ''; redrawDir(b => b.dataset.act === 'dirf' && b.dataset.k === k && b.dataset.v === v); },
    dirreset(el) { const s = uiOf(el.dataset.kind); s.f = {}; s.q = ''; s.before = null; redrawDir(); },
    areamenu: el => areaMenu(el),
    areaset(el) { const { kind, a, c, o } = el.dataset; Object.assign(uiOf(kind).f, { area: a, city: c, outlet: o }); redrawDir(b => b.dataset.act === 'areamenu' && b.dataset.v === a); },
    shareform: shareForm,
    sharedesign: () => shareForm('design'),
    goto: el => { location.hash = el.dataset.to; },
    mttab(el) { mtTab = el.dataset.v; $$('[data-act="mttab"]').forEach(b => b.setAttribute('aria-pressed', b === el)); $('#mtList').innerHTML = mtList(); },
    mtmonth(el) { mtOpen = !mtOpen; el.setAttribute('aria-expanded', mtOpen); $('#mtMonth').hidden = !mtOpen; },
    mtload() { $('#mtList').innerHTML = mtList(); toast('Jadwal dari salinan kalender ' + fmt(MEET.snapshot) + '. Setelah online diambil langsung dari Google Calendar.'); },
    mtplay: el => mtPlay(MEET.rows[+el.dataset.i]),
    drive(el) { const box = $('.vdet .vm'), on = el.getAttribute('aria-pressed') !== 'true'; if (on) { box.dataset.was = box.innerHTML; box.innerHTML = `<iframe src="https://drive.google.com/file/d/${esc(el.dataset.id)}/preview" title="Preview Drive" allow="autoplay; fullscreen" allowfullscreen></iframe>`; } else box.innerHTML = box.dataset.was; el.setAttribute('aria-pressed', on); $('span', el).textContent = on ? 'Tutup Preview' : 'Preview Drive'; },
    openform: () => closeDialog(() => go('/forms/spg')),
    filter: el => sheetFilter(el.dataset.kind),
    setf(el) { const { kind, k, v } = el.dataset, f = uiOf(kind).f; f[k] = f[k] === v ? '' : v; const y = $('.sh-b').scrollTop; sheetFilter(kind); $('.sh-b').scrollTop = y; const b = $$('[data-act="setf"]', sheet).find(x => x.dataset.k === k && x.dataset.v === v); if (b) b.focus({ preventScroll: true }); },
    clearf(el) { const s = uiOf(el.dataset.kind), t = LISTS[el.dataset.kind].tabs; s.f = t ? { [t]: s.f[t] } : {}; sheetFilter(el.dataset.kind); },
    applyf: () => closeDialog(() => { render(); }),
    tab(el) { const { kind, v } = el.dataset; uiOf(kind).f[LISTS[kind].tabs] = v; render(); const b = $$('[data-act="tab"]').find(x => x.dataset.v === v); if (b) b.focus({ preventScroll: true }); },
    copy: el => copy(el.dataset.text, el.dataset.msg || 'Link tersalin'),
    report: () => copy(SRC.endReport, 'Template tersalin'),
    slideto(el) { deckShow(Number(el.dataset.i)); },
    slide(el) { deckShow(Number(el.dataset.d), 1); },
    deckfull() { const a = $$('#deck>div').map(x => { const i = $('img', x), b = $('.btn', x); return { src: i.getAttribute('src'), alt: i.alt, to: b ? b.hash.slice(1) : '', label: b ? b.textContent : '' }; }); a.deck = 1; a.sync = i => deckShow(i); openImages(a, deckAt()); },
    film: () => openSheet('Video Brand Moment', `<div class="film"><iframe title="Video Brand Moment" src="${filmSrc()}" referrerpolicy="strict-origin-when-cross-origin" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe></div>`, ext(FILM_FOLDER, 'Download', 'download') + ext('https://youtu.be/A5SkcJx5lyc', 'YouTube', 'arrow-up-right'), 'wide'),
    lbzoom(el) { const d = Number(el.dataset.d); zoomTo(d ? scale + d : 1); },
    lbto(el) { const to = el.dataset.to; closeDialog(() => go(to)); },
    viewlist() { if (me && me.role === 'admin') sheetView(); },
    stopview() { const p = pendingForm(); if (p) return askLeave(p, () => ACT.stopview()); const f = () => { lookAs(me, '/home'); toast('Kembali sebagai Admin Utama'); }; if (sheet.open) closeDialog(f); else f(); },
    viewas(el) { if (!me || me.role !== 'admin') return; const u = allUsers().find(x => x.id === el.dataset.id && x.active); if (u) closeDialog(() => lookAs(u, '/home')); },
    user: el => sheetUser(allUsers().find(u => u.id === el.dataset.id)),
    online(el) { const v = el.dataset.v; ui.users.on = v; $('#results').innerHTML = userRows(); $(`[data-act="online"][data-v="${v}"]`).focus({ preventScroll: true }); },
    adduser: () => sheetUser(null),
    again(el) { delete drafts[el.dataset.id]; if (location.hash === '#' + el.dataset.to) render(); else go(el.dataset.to); },
    opt(el) {
      const d = current(), { k, v, m } = el.dataset;
      if (m === 't') d.v[k] = d.v[k] === v ? '' : v;
      else if (m) d.v[k] = list(d.v[k]).includes(v) ? d.v[k].filter(x => x !== v) : [...list(d.v[k]), v]; else d.v[k] = v;
      V.onPick(d, k, v); delete d.errors[k]; saveDraft(d.id); redraw(); const b = $$('[data-act="opt"]').find(x => x.dataset.k === k && x.dataset.v === v); if (b) b.focus({ preventScroll: true });
    },
    sug(el) { const d = current(), { k, v } = el.dataset, cur = String(d.v[k] || '').split(/,\s*/).filter(Boolean); d.v[k] = (cur.includes(v) ? cur.filter(x => x !== v) : [...cur, v]).join(', '); delete d.errors[k]; saveDraft(d.id); redraw(); },
    cnt(el) { const d = current(), { k, o } = el.dataset, x = { ...(d.v[k] || {}) }; x[o] = Math.max(0, num(x[o]) + Number(el.dataset.d)); d.v[k] = x; saveDraft(d.id); $$(`[data-c="${k}"]`).find(i => i.dataset.o === o).value = x[o]; }
  };
  Object.assign(ACT, V.ACT, N.ACT);
  /* Enter di satu isian tidak langsung mengirim seluruh form. */
  document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.matches('#step input')) e.preventDefault(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') { if (fly.open && !sheet.open && !lb.open) return closeFly(); closeAreaMenu(); closePop(true); } });
  document.addEventListener('click', e => { if (!e.target.closest('.amenu,[data-act="areamenu"]')) closeAreaMenu(); const el = e.target.closest('[data-act]'); if ($('.pop') && !(el && el.dataset.act === 'pop') && (!e.target.closest('.pop') || e.target.closest('a,button'))) setTimeout(closePop, 0); if (el && ACT[el.dataset.act]) ACT[el.dataset.act](el, e); });
  document.addEventListener('submit', e => {
    e.preventDefault(); const f = e.target;
    if (f.id === 'askForm') return;
    if (f.id === 'login') return tryLogin(f.email.value, f.password.value);
    if (f.id === 'adminForm') return openAdmin(f);
    if (f.id === 'step') return submitStep();
    if (f.id === 'userForm') {
      const data = new FormData(f), next = { role: data.get('role'), area: data.getAll('area'), active: data.has('active') }, id = f.dataset.id, fail = t => { const el = $('#userErr'); el.textContent = t; el.hidden = false; };
      if (/pic|spg/.test(next.role) && !next.area.length) return fail('Pilih minimal satu area untuk role ini.');
      if (id) settings.users.changed = { ...settings.users.changed, [id]: next };
      else {
        const name = data.get('name').trim(), email = norm(data.get('email'));
        if (!name || !/^\S+@\S+\.\S+$/.test(email)) return fail('Isi nama dan alamat email yang lengkap.');
        if (allUsers().some(u => norm(u.email) === email)) return fail('Email ini sudah terdaftar.');
        settings.users.added = [...list(settings.users.added), { id: 'x' + Date.now(), name, email, rowName: '', rowKind: '', photo: '', ...next }];
      }
      const ok = saveSettings(); closeDialog(() => { refresh(); render(true); toast(ok ? 'Pengguna disimpan di perangkat ini' : 'Browser memblokir penyimpanan'); });
    }
  });
  document.addEventListener('input', e => {
    const el = e.target;
    if (el.id === 'cropz') return zoomCrop(Number(el.value));
    if (el.id === 'sq') { ui.search.q = el.value; $('#sres').innerHTML = searchHits(el.value); return; }
    if (el.id === 'vq') { $('#vrows').innerHTML = viewRows(el.value); return; }
    if (el.id === 'spq') { $('#sprows').innerHTML = spgPickRows(); return; }
    if (el.id === 'q') {
      const k = el.dataset.kind;
      if (LISTS[k] && LISTS[k].dir) return dirSearch(k, el);
      if (k === 'users') ui[k].q = el.value; else if (LISTS[k]) uiOf(k).q = el.value;
      $('#results').innerHTML = k === 'users' ? userRows() : /^(memo|posm|outlet)$/.test(k) ? V.results(k, el.value) : results(k); return;
    }
    const d = el.dataset.f || el.dataset.c ? current() : null; if (!d) return;
    if (el.dataset.c) { const raw = el.value.replace(/\D/g, ''); el.value = 'money' in el.dataset && raw ? Number(raw).toLocaleString('id-ID') : raw; d.v[el.dataset.c] = { ...(d.v[el.dataset.c] || {}), [el.dataset.o]: num(el.value) }; return saveDraft(d.id); }
    const k = el.dataset.f;
    if ('money' in el.dataset) { const raw = el.value.replace(/\D/g, ''); el.value = raw ? Number(raw).toLocaleString('id-ID') : ''; d.v[k] = raw; } else d.v[k] = el.value;
    if (d.errors[k]) { delete d.errors[k]; const w = el.closest('.fld'); w.classList.remove('bad'); $('.err', w).hidden = true; }
    saveDraft(d.id);
  });
  document.addEventListener('change', e => {
    const el = e.target;
    if (el.id === 'f-tempat' && location.hash === '#/forms/visit') V.restamp(current());
    if (el.id === 'camfile') { if (el.files[0]) camDone(el.files[0], new Date()); return; }
    if (el.dataset.ava) { avaFor = el.dataset.ava; if (el.files[0] && (user.role === 'admin' || (user.role === 'spg' && avaFor === norm(user.email)))) pickAvatar(el.files[0]); el.value = ''; return; }
    if (el.dataset.sort) { uiOf(el.dataset.sort).group = el.value; $('#results').innerHTML = results(el.dataset.sort); return; }
    if (el.dataset.act === 'theme') { store.set('theme', el.checked ? 'light' : 'dark'); return applyTheme(); }
    if (el.dataset.act === 'menu') { const s = new Set(list(settings.hidden[el.dataset.role])); if (el.checked) s.delete(el.dataset.p); else s.add(el.dataset.p); settings.hidden[el.dataset.role] = [...s]; saveSettings(); return toast('Menu disimpan di perangkat ini'); }
    if (el.closest('#userForm,#askForm') && el.matches('.chip input')) { $$(`input[name="${el.name}"]`, el.form).forEach(i => i.parentElement.setAttribute('aria-pressed', i.checked)); return; }
    if (el.dataset.file) {
      const d = current(), k = el.dataset.file; if (!el.files.length) return; 
      if (stampField(d, k).stamp) { putStamp(d, k, el.files[0]).then(() => redraw(`[data-act="cam"][data-k="${k}"]`), () => {}); return; } d.dirty = 1; d.v[k] = el.multiple ? [...el.files] : el.files[0]; delete d.errors[k]; return redraw('#' + el.id);
    }
    if (el.matches('select[data-f]') || el.matches('input[type=date][data-f]')) {
      const d = current(), k = el.dataset.f, f = C.stepsOf(C.FORMS[d.id], d.v).flatMap(s => s.fields).find(x => x.k === k);
      (f.resets || []).forEach(r => { delete d.v[r]; }); saveDraft(d.id); if (el.tagName === 'SELECT' || f.lead) redraw('#' + el.id);
    }
  });

  function applyTheme() { const t = store.get('theme', 'dark'); document.documentElement.dataset.theme = t; $('meta[name=theme-color]').content = t === 'light' ? '#f3f0ea' : '#0b0a0f'; }
  applyTheme();
  refresh();
  const begin = () => { const saved = store.get('session', null); if (saved) { me = user = allUsers().find(u => u.id === saved && u.active) || null; const v = me && me.role === 'admin' && store.get('viewas', null); if (v) user = allUsers().find(u => u.id === v && u.active) || me; refresh(); } N.beat(); render(); };
  if (SHARE) keyFits(store.get('adminkey', null)).catch(() => false).then(ok => { adminOpen = ok; begin(); }); else begin();
  if ('serviceWorker' in navigator && /^http/.test(location.protocol)) {
    const m = document.createElement('link'); m.rel = 'manifest'; m.href = 'manifest.webmanifest'; document.head.append(m);
    navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).catch(() => {});
  }
})();
