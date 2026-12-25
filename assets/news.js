/* Pengumuman (seperti blog) dan status Online/Offline pengguna.
 * Titik sambung server: GET/POST/PUT/DELETE /api/news (tulis hanya role admin, diperiksa lagi di server), foto ke Google Drive;
 * GET /api/presence untuk status online yang sebenarnya. Di simulasi ini semuanya tersimpan di browser. */
window.MAZE_NEWS_VIEWS = function (h) {
  'use strict';
  const { $, $$, esc, icon, store, fmt, shell, toast } = h, MAX = 6, NEW_DAYS = 7;

  /* ---------- tulisan ---------- */
  /* Tulisan contoh dari versi sebelumnya dibuang: tanpa pengumuman asli, bagian Pengumuman tidak tampil. */
  const real = a => (a || []).filter(p => !p.demo);
  let posts = real(store.get('news', null)), draft = null;
  const save = () => { const ok = store.set('news', posts); h.refresh(); return ok; };
  const any = () => posts.length > 0;
  /* Pengumuman satu baris dari versi sebelumnya ikut dipindahkan ke halaman ini. */
  function adopt(text) { posts = [{ id: 'n' + Date.now().toString(36), title: 'Pengumuman', body: text, photos: [], at: new Date().toISOString() }, ...posts]; return save(); }

  const src = p => (/^nimg\./.test(p) ? store.get(p, '') : p);
  const drop = keys => keys.filter(k => /^nimg\./.test(k)).forEach(k => store.del(k));
  const canEdit = () => !!h.user && h.user.role === 'admin';
  const sorted = () => posts.slice().sort((a, b) => (b.pin ? 1 : 0) - (a.pin ? 1 : 0) || (a.at < b.at ? 1 : -1));
  const dayOf = p => window.MAZE_CORE.localDay(new Date(p.at));
  const when = p => fmt(dayOf(p));
  const isNew = p => Date.now() - Date.parse(p.at) < NEW_DAYS * 864e5;
  const brief = p => p.body.replace(/\s+/g, ' ').trim();
  const text = s => esc(s).split(/\n{2,}/).map(x => `<p>${x.replace(/\n/g, '<br>').replace(/https:\/\/[^\s<]+[^\s<.,;:!?)]/g, m => `<a href="${m}" target="_blank" rel="noopener noreferrer">${m}</a>`)}</p>`).join('');
  const tags = (p, pin = true) => (pin && p.pin ? `<span class="tag on">Disematkan</span>` : '') + (isNew(p) ? '<span class="tag on">Baru</span>' : '') + (p.demo ? '<span class="tag demo">Contoh</span>' : '');
  const cover = p => (src(p.photos[0]) ? `<img class="nw-i" src="${esc(src(p.photos[0]))}" alt="" loading="lazy">` : `<span class="nw-i none">${icon('megaphone')}</span>`);
  const card = (p, i, pin) => `<a class="nw${i ? '' : ' first'}" href="#/news/${esc(p.id)}">${cover(p)}<span class="nw-t"><span class="tags">${tags(p, pin)}</span><b>${esc(p.title)}</b><small>${esc(when(p))} · Admin Utama</small><span class="nw-p">${esc(brief(p))}</span></span></a>`;

  function view(id, id2) {
    if (id === 'tulis') return edit('');
    if (id === 'ubah') return edit(id2);
    if (id) return one(id);
    const a = sorted(), add = canEdit();
    shell({ title: 'Pengumuman', active: 'news', actions: add ? `<span class="act-w"><a class="btn p" href="#/news/tulis">${icon('plus')}Tulis pengumuman</a></span>` : '', body: `${a.length ? `<div class="nws">${a.map(card).join('')}</div>` : h.empty('Belum ada pengumuman', 'Kabar dari Admin Utama akan tampil di sini.', 'megaphone')}${add ? `<a class="btn p fab" href="#/news/tulis">${icon('plus')}Tulis</a>` : ''}` });
  }
  function one(id) {
    const p = posts.find(x => x.id === id); if (!p) return h.viewMissing();
    const ph = p.photos.map(src).filter(Boolean);
    shell({ title: 'Pengumuman', active: 'news', back: '/news', body: `<article class="nwd${ph.length ? '' : ' text'}">${ph.length ? `<div class="nwd-p ex">${ph.map((s, i) => h.zoom(s, `${p.title}, foto ${i + 1}`)).join('')}</div>` : ''}
      <div class="nwd-t card"><div class="tags">${tags(p)}</div><h2>${esc(p.title)}</h2><p class="muted small">${esc(fmt(dayOf(p), { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }))} · Admin Utama${p.edited ? ' · Diperbarui' : ''}</p><div class="nwd-b">${text(p.body)}</div>
      ${canEdit() ? `<div class="btns"><a class="btn" href="#/news/ubah/${esc(p.id)}">${icon('pencil')}Ubah</a><button type="button" class="btn" data-act="newsdel" data-id="${esc(p.id)}">${icon('x')}Hapus</button></div>` : ''}</div></article>` });
  }
  /* Di HP pengumuman hanya satu baris teks berjalan; kartu bergambar tampil mulai lebar tablet. */
  function ticker() {
    const a = sorted().slice(0, 3); if (!a.length) return '';
    const t = a.map(p => `<b>${esc(p.title)}</b> ${esc(brief(p).slice(0, 140))}`).join('<i></i>'), n = a.reduce((s, p) => s + p.title.length + Math.min(140, brief(p).length), 0);
    return `<a class="ntick" href="#/news${a.length === 1 ? '/' + esc(a[0].id) : ''}" aria-label="Pengumuman: ${esc(a.map(p => p.title).join(', '))}">${icon('megaphone')}<span class="tk-v" aria-hidden="true"><span class="tk-r" style="--t:${Math.max(12, Math.round(n / 7))}s"><span>${t}<i></i></span><span>${t}<i></i></span></span></span></a>`;
  }
  const home = () => { const p = sorted()[0]; return p ? `<section class="sec nwh"><div class="sec-h"><h2>Pengumuman</h2><a href="#/news">Lihat semua</a></div>${card(p, 0, false)}</section>` : ''; };
  const search = hit => posts.filter(p => hit(['pengumuman', p.title, p.body, when(p)].join(' ')));
  /* Notifikasi untuk pembaca; tulisan contoh dan tulisan sendiri tidak dihitung. */
  const todo = u => (u.role === 'admin' ? [] : sorted().filter(p => !p.demo && isNew(p)).slice(0, 3).map(p => ({ tone: '', icon: 'megaphone', title: 'Pengumuman baru', text: p.title, id: p.id, to: '/news/' + p.id, at: p.at })));

  /* ---------- menulis ---------- */
  function edit(id) {
    if (!canEdit()) return h.viewMissing();
    const p = id ? posts.find(x => x.id === id) : null; if (id && !p) return h.viewMissing();
    if (!draft || draft.id !== (id || '')) { clearDraft(); draft = { id: id || '', title: p ? p.title : '', body: p ? p.body : '', pin: !!(p && p.pin), photos: p ? p.photos.slice() : [], fresh: [], err: {}, dirty: false }; }
    const d = draft, e = k => `<p class="err" id="nw-${k}-e"${d.err[k] ? '' : ' hidden'}>${esc(d.err[k] || '')}</p>`;
    shell({ title: id ? 'Ubah pengumuman' : 'Tulis pengumuman', active: 'news', back: id ? '/news/' + id : '/news', plain: true, body: `<form class="form nwf" id="newsForm" novalidate>
      <div class="fld${d.err.title ? ' bad' : ''}"><label for="nw-title">Judul</label><input class="inp" id="nw-title" data-nw="title" maxlength="120" value="${esc(d.title)}">${e('title')}</div>
      <div class="fld"><span class="lb">Foto</span><p class="help">Boleh dikosongkan, maksimal ${MAX}. Foto pertama menjadi sampul.</p><div class="nwf-p">${d.photos.map((k, i) => `<figure><img src="${esc(src(k))}" alt="Foto ${i + 1}">${i ? `<button type="button" class="cv" data-act="newscover" data-i="${i}">Jadikan sampul</button>` : '<span class="cv">Sampul</span>'}<button type="button" class="ib" data-act="newsdrop" data-i="${i}" aria-label="Hapus foto ${i + 1}">${icon('x')}</button></figure>`).join('')}${d.photos.length < MAX ? `<label class="addp">${icon('image')}<span>Tambah foto</span><input class="sr" type="file" id="nw-photo" accept="image/*" multiple></label>` : ''}</div></div>
      <div class="fld${d.err.body ? ' bad' : ''}"><label for="nw-body">Isi pengumuman</label><p class="help">Beri satu baris kosong untuk paragraf baru.</p><textarea class="inp" id="nw-body" data-nw="body" rows="9">${esc(d.body)}</textarea>${e('body')}</div>
      <label class="line"><span><b>Sematkan paling atas</b><small class="muted">Selalu tampil pertama di halaman ini dan di Beranda.</small></span><input type="checkbox" class="sw" id="nw-pin"${d.pin ? ' checked' : ''}></label>
      <div class="foot"><button type="button" class="btn" data-act="newscancel">Batal</button><button class="btn p">${id ? 'Simpan' : 'Terbitkan'}</button></div></form>` });
  }
  /* Foto yang batal dipakai dihapus dari penyimpanan supaya tidak menumpuk. */
  function clearDraft() { if (draft) drop(draft.fresh); draft = null; }
  const leave = msg => { const to = draft && draft.id ? '/news/' + draft.id : '/news'; draft = null; h.back(to); setTimeout(() => toast(msg), 160); };
  function submit() {
    const d = draft; d.err = {}; if (!d.title.trim()) d.err.title = 'Judul wajib diisi.'; if (!d.body.trim()) d.err.body = 'Isi pengumuman wajib diisi.';
    if (Object.keys(d.err).length) { h.redraw(); const el = $('.nwf .bad .inp'); el.scrollIntoView({ block: 'center' }); el.focus({ preventScroll: true }); return; }
    const before = posts, old = posts.find(p => p.id === d.id), v = { title: d.title.trim(), body: d.body.trim(), pin: d.pin, photos: d.photos };
    if (d.pin) posts = posts.map(p => ({ ...p, pin: false }));
    posts = old ? posts.map(p => (p.id === d.id ? { ...p, ...v, demo: false, edited: new Date().toISOString() } : p)) : [{ id: 'n' + Date.now().toString(36), at: new Date().toISOString(), ...v }, ...posts];
    if (!save()) { posts = before; return toast('Penyimpanan browser penuh, pengumuman belum tersimpan'); }
    drop([...(old ? old.photos : []), ...d.fresh].filter(k => !d.photos.includes(k)));
    leave(old ? 'Pengumuman diperbarui (simulasi)' : 'Pengumuman terbit (simulasi)');
  }
  async function addPhotos(files) {
    const d = draft; let bad = 0, full = false;
    for (const f of [...files].slice(0, MAX - d.photos.length)) {
      const data = await h.shrink(f, 1280).catch(() => ''); if (!data) { bad++; continue; }
      const k = 'nimg.' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
      if (!store.set(k, data)) { full = true; break; }
      d.photos.push(k); d.fresh.push(k); d.dirty = true;
    }
    if (draft !== d) { drop(d.fresh); return; }
    h.redraw(); if (full) toast('Penyimpanan browser penuh, hapus foto lama dahulu'); else if (bad) toast('Ada file yang bukan foto'); else if (files.length > MAX) toast(`Maksimal ${MAX} foto`);
  }
  const ACT = {
    newscover(el) { const [x] = draft.photos.splice(Number(el.dataset.i), 1); draft.photos.unshift(x); draft.dirty = true; h.redraw(); },
    newsdrop(el) { draft.photos.splice(Number(el.dataset.i), 1); draft.dirty = true; h.redraw(); },
    newscancel() { if (!draft.dirty) return ACT.newscancel2(); h.openSheet('Batalkan tulisan ini?', '<p>Perubahan yang belum disimpan akan hilang.</p>', '<button type="button" class="btn" data-act="close">Kembali menulis</button><button type="button" class="btn p" data-act="newscancel2">Ya, batalkan</button>'); },
    newscancel2() { const done = () => { drop(draft.fresh); leave('Dibatalkan, tidak ada yang disimpan'); }; if ($('#sheet').open) h.closeDialog(done); else done(); },
    newsdel(el) { const p = posts.find(x => x.id === el.dataset.id); h.openSheet('Hapus pengumuman?', `<p>"${esc(p.title)}" beserta fotonya akan hilang untuk semua orang.</p>`, `<button type="button" class="btn" data-act="close">Batal</button><button type="button" class="btn p" data-act="newsdel2" data-id="${esc(p.id)}">Ya, hapus</button>`); },
    newsdel2(el) { if (!canEdit()) return; const id = el.dataset.id; h.closeDialog(() => { const p = posts.find(x => x.id === id); posts = posts.filter(x => x !== p); save(); drop(p.photos); h.stale(); h.leave(); setTimeout(() => toast('Pengumuman dihapus'), 160); }); }
  };
  document.addEventListener('submit', e => { if (e.target.id === 'newsForm') { e.preventDefault(); submit(); } });
  document.addEventListener('input', e => { const k = e.target.dataset && e.target.dataset.nw; if (!k || !draft) return; draft[k] = e.target.value; draft.dirty = true; if (draft.err[k]) { delete draft.err[k]; e.target.closest('.fld').classList.remove('bad'); $(`#nw-${k}-e`).hidden = true; } });
  document.addEventListener('change', e => { if (!draft) return; if (e.target.id === 'nw-pin') { draft.pin = e.target.checked; draft.dirty = true; } if (e.target.id === 'nw-photo' && e.target.files.length) addPhotos(e.target.files); });

  /* ---------- online / offline ---------- */
  const BEAT = 30e3, LIVE = 75e3;
  /* Akun yang login di browser ini mencatat waktu aktifnya sendiri. Akun lain diberi status contoh yang tetap per jam. */
  function beat() { const me = h.me; if (!me || document.visibilityState === 'hidden') return; const m = store.get('presence', {}); m[me.id] = Date.now(); store.set('presence', m); }
  function signOut(id) { const m = store.get('presence', {}); m[id] = -Date.now(); store.set('presence', m); }
  function ago(ms) { const m = Math.round(ms / 6e4); return m < 1 ? 'baru saja' : m < 60 ? `${m} menit lalu` : m < 1440 ? `${Math.floor(m / 60)} jam lalu` : `${Math.floor(m / 1440)} hari lalu`; }
  function presence(u, seen = store.get('presence', {})) {
    const t = seen[u.id]; if (t) { const on = t > 0 && Date.now() - t < LIVE; return { on, demo: false, text: on ? 'Aktif sekarang' : 'Terakhir aktif ' + ago(Date.now() - Math.abs(t)) }; }
    if (!u.active) return { on: false, demo: false, text: 'Tidak bisa login' };
    let n = Math.floor(Date.now() / 36e5); for (const c of String(u.id)) n = (n * 31 + c.charCodeAt(0)) % 9973; return { on: n % 4 === 0, demo: true, text: '' };
  }
  setInterval(() => { beat(); h.tick(); }, BEAT);
  document.addEventListener('visibilitychange', () => { beat(); h.tick(); });
  addEventListener('storage', e => { if (e.key === 'mazev3.presence') h.tick(); if (e.key === 'mazev3.news') { posts = real(store.get('news', posts)); h.refresh(); } });

  /* Dipakai app.js untuk memperingatkan sebelum tulisan yang belum disimpan ditinggalkan. */
  const pending = () => !!(draft && draft.dirty), discard = () => clearDraft();
  return { pending, discard, any, ticker, view, home, search, todo, adopt, cover, when, ACT, beat, signOut, presence };
};
