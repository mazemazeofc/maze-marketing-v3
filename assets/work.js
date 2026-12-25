/* MAZE MAZE Marketing V.3: tampilan Memo Recon, PoSM Inventory, outlet, dan kerja SPG.
 * Dipanggil oleh app.js, yang meminjamkan fungsi tampilan lewat "h". Aturan ada di work-core.js. */
window.MAZE_WORK_VIEWS = function (h) {
  'use strict';
  const C = window.MAZE_CORE, K = window.MAZE_WORK, D = window.MAZE_WORK_DATA, SRC = window.MAZE_DATA;
  const { $, $$, esc, icon, rp, fmt, kv, face, who, empty, zoom, shell, openSheet, closeDialog, go, toast, store, drafts, ui, today, wa, copy } = h;
  const { num, list, norm } = C;
  const spgAll = SRC.rows.filter(r => r.kind === 'spg');

  /* ---------- keadaan simulasi, tersimpan di browser ini ---------- */
  let W = null, S = null, base = [];
  function load() { base = K.baseOutlets(D); const saved = store.get('work', null); if (!saved || saved.v !== 2) { W = K.seed(D, spgAll, new Date(), base); store.set('work', K.packWork(W, base)); } else { W = K.openWork(saved, base, D); K.upgrade(W, spgAll); } }
  const save = () => { const ok = store.set('work', K.packWork(W, base)); h.refresh(); return ok; };
  const stamp = () => new Date().toISOString();
  const uid = p => p + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
  /* Titik sambung server: foto nantinya diunggah ke Google Drive, di sini disimpan kecil di browser. */
  const imgs = () => store.get('imgs', []);
  function putImg(data) {
    const id = uid('p'); let all = imgs();
    while (!store.set('img.' + id, data)) { if (!all.length) return ''; store.del('img.' + all[0]); all = all.slice(1); store.set('imgs', all); }
    store.set('imgs', [...all, id]); return 'img:' + id;
  }
  const img = s => (String(s || '').startsWith('img:') ? store.get('img.' + s.slice(4), '') : s || '');
  function reset() { imgs().forEach(id => store.del('img.' + id)); store.del('imgs'); store.del('work'); load(); h.refresh(); }

  const shotAt = f => new Date((f && f.at) || Date.now());
  const decode = file => new Promise((ok, no) => { const u = URL.createObjectURL(file), i = new Image(); i.onload = () => { URL.revokeObjectURL(u); ok(i); }; i.onerror = () => { URL.revokeObjectURL(u); no(new Error('gambar')); }; i.src = u; });
  function draw(i, max) { const k = Math.min(1, max / Math.max(i.naturalWidth, i.naturalHeight)), c = document.createElement('canvas'); c.width = Math.max(1, Math.round(i.naturalWidth * k)); c.height = Math.max(1, Math.round(i.naturalHeight * k)); c.getContext('2d').drawImage(i, 0, 0, c.width, c.height); return c; }
  async function keep(file, max = 720) { if (!file) return ''; try { return putImg(draw(await decode(file), max).toDataURL('image/jpeg', 0.68)); } catch { return ''; } }
  /* Cap foto: nama SPG, kotak label dan jam, hari dan tanggal di kiri bawah, nama outlet di kanan atas.
   * Absen Pulang ditambah blok Bertugas dan Kerja. Jam diambil saat foto dibuat; lokasi GPS menyusul. */
  const CAP = { 'ABSEN MASUK': ['Absen Masuk', '#12934f'], 'ABSEN KELUAR': ['Absen Pulang', '#1c5fd4'], 'BUKTI PENJUALAN': ['Penjualan', '#b42142'], 'VISIT PIC': ['Visit', '#6b3fc0'] };
  const jam = d => new Date(d).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }).replace('.', ':');
  function stampOn(g, W0, H0, { stamp: key, name, outlet, from, at }) {
    const [label, color] = CAP[key] || [key, '#b42142'], F = (w, n) => `${w} ${n}px Jakarta, sans-serif`, X = 44, block = from ? 172 : 0, k = W0 / 1080, W = 1080, H = H0 / k;
    const text = (t, x, y, font, fill, max) => { g.font = font; g.fillStyle = fill; g.fillText(t, x, y, max); };
    const shade = (y0, y1, a) => { const s = g.createLinearGradient(0, y0, 0, y1); s.addColorStop(0, 'rgba(0,0,0,0)'); s.addColorStop(1, `rgba(0,0,0,${a})`); g.fillStyle = s; g.fillRect(0, Math.min(y0, y1), W, Math.abs(y1 - y0)); };
    g.save(); g.scale(k, k); shade(230, 0, 0.6); shade(H - block - 460, H - block, 0.72);
    /* Nama outlet, paling banyak dua baris, rata kanan. */
    g.textAlign = 'right'; g.font = F(800, 46); const lines = ['']; String(outlet || '').split(/\s+/).forEach(t => { const n = lines.length - 1, x = (lines[n] + ' ' + t).trim(); if (lines[n] && n < 1 && g.measureText(x).width > 700) lines.push(t); else lines[n] = x; });
    lines.forEach((t, i) => text(t, W - X, 84 + i * 56, F(800, 46), '#fff', 960)); g.textAlign = 'left';
    const y = H - block - 48;
    g.fillStyle = color; g.fillRect(X, y - 44, 10, 56); text(new Date(at).toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }), X + 28, y, F(700, 42), '#fff', W - X * 2 - 28);
    const top = y - 212, h = 138, t = jam(at); g.font = F(700, 46); const pw = g.measureText(label).width + 56; g.font = F(800, 92); const tw = g.measureText(t).width;
    g.fillStyle = '#fff'; g.beginPath(); g.roundRect(X, top, 16 + pw + 30 + tw + 34, h, 28); g.fill();
    g.fillStyle = color; g.beginPath(); g.roundRect(X + 16, top + 16, pw, h - 32, 20); g.fill();
    text(label, X + 16 + 28, top + 86, F(700, 46), '#fff'); text(t, X + 16 + pw + 30, top + 102, F(800, 92), color);
    text(name, X, top - 30, F(800, 56), '#fff', W - X * 2);
    if (from) {
      const m = Math.max(0, Math.floor(new Date(at) / 6e4) - Math.floor(new Date(from) / 6e4)); g.fillStyle = color; g.fillRect(0, H - block, W, block);
      text('Bertugas', X, H - 112, F(600, 32), '#dbe7ff'); text(`${jam(from)} – ${jam(at)}`, X, H - 42, F(800, 62), '#fff', 520);
      text('Kerja', 620, H - 112, F(600, 32), '#dbe7ff'); text(`${Math.floor(m / 60)}j ${m % 60}mnt`, 620, H - 42, F(800, 62), '#fff', 416);
    }
    g.restore();
  }
  async function watermark(file, info, at = new Date()) {
    const i = await decode(file), c = document.createElement('canvas'), g = c.getContext('2d'); c.width = 1080; c.height = 1350;
    const s = Math.max(c.width / i.naturalWidth, c.height / i.naturalHeight), w = i.naturalWidth * s, h = i.naturalHeight * s; g.drawImage(i, (c.width - w) / 2, (c.height - h) / 2, w, h);
    try { await document.fonts.load('800 80px Jakarta'); } catch { /* memakai font cadangan */ }
    stampOn(g, c.width, c.height, { ...info, at });
    const blob = await new Promise(ok => c.toBlob(ok, 'image/jpeg', 0.88)), f = new File([blob], `${CAP[info.stamp][0].toLowerCase().replace(/\s+/g, '-')}-${jam(at).replace(':', '')}.jpg`, { type: 'image/jpeg' });
    return Object.assign(f, { raw: file, at });
  }
  /* Lokasi foto { lat, lng, acc, at }; null berarti GPS mati atau tidak diizinkan saat foto diambil. */
  const gpsOf = async f => (f && f.gps ? await f.gps : null);
  const meter = n => (n < 1000 ? `${n} m` : `${(n / 1000).toLocaleString('id-ID', { maximumFractionDigits: 1 })} km`);
  const gpsLink = (g, label = 'Google Maps') => (g === undefined ? '' : g ? `<span class="gps"><a href="${esc(K.mapsUrl(g))}" target="_blank" rel="noopener noreferrer">${icon('map-pin')}${esc(label)}</a><small${g.acc > 100 ? ' class="far"' : ''}>akurasi ±${meter(g.acc)}</small></span>` : `<span class="gps no">${icon('map-pin')}${label === 'Google Maps' ? '' : esc(label) + ': '}Lokasi tidak tersedia</span>`);
  const gpsForm = f => (f.fix ? gpsLink(f.fix, 'Lokasi foto') : f.fix === null ? `<span class="gps no">${icon('map-pin')}Lokasi tidak tersedia. Nyalakan GPS dan izinkan lokasi, lalu foto ulang.</span>` : `<span class="gps">${icon('map-pin')}Mengambil lokasi</span>`);

  /* Dipanggil app.js setiap kali akun atau data berubah. */
  function extraRows() {
    if (!W) load();
    return [...W.events, ...W.memos.map(K.memoEvent).filter(Boolean), ...W.spgs].map(r => ({ ...r, photo: img(r.photo) }));
  }
  const withStatus = rows => { if (!W) load(); return K.applyStatus(rows, W.statusReq); };
  const formSpgAt = () => (W.formSpg || {})[u().id] || '';
  function rescope() { S = K.scope(W, h.user, h.user ? h.of('spg') : []); }

  /* ---------- pembantu ---------- */
  const u = () => h.user;
  const picShort = n => String(n || '').split(' - ')[0];
  const demo = x => (x && x.demo ? '<span class="tag demo">Contoh</span>' : '');
  const day = s => fmt(s, { day: 'numeric', month: 'short', year: 'numeric' });
  const clock = s => new Date(s).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }).replace('.', ':');
  const month = () => K.monthOf(today());
  const spgRow = id => h.of('spg').find(r => r.id === id) || (u().role === 'spg' && u().id === id ? { ...u() } : null);
  const spgByName = n => h.of('spg').find(r => r.name === n && norm(r.status) === 'aktif');
  const chips = (key, items, cur) => `<div class="chips">${items.map(([v, l, n]) => `<button type="button" class="chip" data-act="wtab" data-key="${key}" data-v="${esc(v)}" aria-pressed="${cur === v}">${esc(l)}${n != null ? ` <b class="n">${n}</b>` : ''}</button>`).join('')}</div>`;
  const bar = (a, b) => `<span class="meter" role="img" aria-label="${b ? Math.round(a / b * 100) : 0} persen"><i style="width:${b ? Math.min(100, a / b * 100) : 0}%"></i></span>`;
  const SIGN = { ok: ['circle-check', 'ACC'], no: ['circle-x', 'Ditolak'], wait: ['hourglass', 'Menunggu'] };
  const signs = (m, full) => Object.entries(K.APPROVER_NAMES).map(([k, n]) => { const a = (m.acc || {})[k], s = a ? (a.ok ? 'ok' : 'no') : 'wait'; return `<span class="sign ${s}"><span class="sg">${k === 'ho' ? `<span class="av off">${icon('building')}</span>` : who(`${n} - National`, { from: 'memo', only: true })}${icon(SIGN[s][0])}</span><span>${n}<small>${SIGN[s][1]}${a && a.via ? ' oleh ' + esc(a.via) : ''}</small>${a && a.at ? `<small>${esc(full ? fmt(a.at, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) + ', pukul ' + clock(a.at) : K.stampText(a.at))}</small>` : ''}</span></span>`; }).join('');
  const STATE_ICON = { tunggu: 'hourglass', setuju: 'circle-check', tolak: 'triangle-alert' };
  const pill = m => { const s = K.memoState(m); return `<span class="pill st ${s}">${icon(STATE_ICON[s])}${K.STATE[s]}</span>`; };

  /* ---------- memo recon ---------- */
  const memoCard = m => `<div class="memo lk1 ${K.memoState(m)}"><span class="mh"><span class="dt2">${esc(day(m.tgl))}${demo(m)}</span>${pill(m)}</span><a class="cov" href="#/memo/${m.id}"><b class="t">${esc(m.event)}</b></a><span class="o">${icon('store')}${esc(m.outlet)}${m.kota ? ' · ' + esc(C.titleCase(m.kota)) : ''}</span>
      <span class="nums"><span><b>${rp(K.actualValue(m))}</b><small>Nilai support</small></span><span><b>${C.sumObj(m.botol)}</b><small>Botol</small></span></span>
      <span class="signs">${signs(m)}</span><span class="by">${who(m.pic, { from: 'memo', sub: m.area })}</span></div>`;
  /* Halaman Memo Recon hanya berisi memo yang sudah disetujui ketiganya. Yang menunggu atau ditolak ada di Persetujuan. */
  const memoUi = () => (ui.memo = ui.memo || { page: '', q: '', tab: '', outlet: '', pic: '', from: '', to: '', view: 'kartu', sel: [] });
  const onPage = m => (K.memoState(m) === 'setuju') === !memoUi().page;
  const needMe = m => K.openKeys(u(), m).length > 0;
  const TAB = { finance: m => !K.finDone(m), perlu: needMe, tunggu: m => K.memoState(m) === 'tunggu', tolak: m => K.memoState(m) === 'tolak' };
  function memoPick() {
    const s = memoUi();
    return S.memos.filter(m => onPage(m) && (!s.tab || TAB[s.tab](m)) && (!s.outlet || m.outlet === s.outlet) && (!s.pic || m.pic === s.pic) && (!s.from || m.tgl >= s.from) && (!s.to || m.tgl <= s.to)
      && norm(s.q).split(' ').every(w => norm([m.event, m.outlet, m.kota, m.pic, m.no, m.jenis].join(' ')).includes(w))).sort((a, b) => (a.tgl === b.tgl ? (a.at < b.at ? 1 : -1) : a.tgl < b.tgl ? 1 : -1));
  }
  const selected = ms => ms.filter(m => memoUi().sel.includes(m.id));
  const groupKey = m => m.outletId || m.outlet;
  function byOutlet(ms) {
    const groups = new Map(); ms.forEach(m => { const k = groupKey(m); if (!groups.has(k)) groups.set(k, []); groups.get(k).push(m); });
    return [...groups].sort(([, a], [, b]) => a[0].outlet.localeCompare(b[0].outlet));
  }
  /* Daftar per outlet. Tanggal yang dicentang menentukan isi file Excel. */
  function memoList(ms, pick) {
    const sel = memoUi().sel, tick = (attr, on, label) => `<input type="checkbox" ${attr}${on ? ' checked' : ''} aria-label="${esc(label)}">`;
    return byOutlet(ms).map(([k, g]) => `<section class="olist"><header>${pick ? `<label class="tick">${tick(`data-mall="${esc(k)}"`, g.every(m => sel.includes(m.id)), 'Pilih semua tanggal ' + g[0].outlet)}</label>` : ''}<span class="g"><b>${esc(g[0].outlet)}</b><small>${esc([C.titleCase(g[0].kota || ''), g.length + ' memo'].filter(Boolean).join(' · '))}</small></span></header>
      ${g.map(m => `<div class="lrow">${pick ? `<label class="tick">${tick(`data-msel="${m.id}"`, sel.includes(m.id), `Pilih ${day(m.tgl)}, ${m.event}`)}</label>` : ''}${who(m.pic, { from: 'memo', only: true })}<a class="g" href="#/memo/${m.id}"><span class="g"><b>${esc(day(m.tgl))}</b><span>${esc(m.event)}</span><small>${esc(picShort(m.pic))} · ${rp(K.actualValue(m))}</small></span>${pick ? icon('chevron-right') : `<span class="pill ${K.memoState(m)}">${icon(STATE_ICON[K.memoState(m)])}${C.titleCase(K.STATE[K.memoState(m)])}</span>`}</a></div>`).join('')}</section>`).join('');
  }
  function memoResults() {
    const s = memoUi(), ms = memoPick(), list_ = s.view === 'daftar', chosen = list_ ? selected(ms) : [], outs = byOutlet(chosen.length ? chosen : ms), filtered = s.outlet || s.pic || s.from || s.to || s.q;
    const top = `<div class="mcount" role="status"><span>${s.page ? '' : byOutlet(ms).length + ' outlet, '}${ms.length} memo${chosen.length ? `, ${chosen.length} dipilih` : ''}</span>${filtered ? '<button type="button" class="link" data-act="mreset">Hapus filter</button>' : ''}</div>`;
    if (!ms.length) return top + empty('Tidak ada memo di sini', filtered || s.tab ? 'Ubah outlet, PIC, atau periode yang dipilih.' : s.page ? 'Semua pengajuan sudah diputuskan.' : 'Memo tampil di sini setelah disetujui Benny, Andreas, dan Head Office.', 'file-spreadsheet');
    return `${top}${s.page ? '' : `<button type="button" class="btn xl full" data-act="xlslist">${icon('file-spreadsheet')}${outs.length > 1 ? `Unduh ${outs.length} outlet, ${outs.length} file` : `Unduh ${esc(outs[0][1][0].outlet)}, ${new Set(outs[0][1].map(m => m.tgl)).size} tanggal`}</button>${list_ && !chosen.length ? '<p class="muted small hint">Centang tanggal yang ingin diunduh. Tanpa centang, semua tanggal yang tampil ikut diunduh.</p>' : ''}`}${list_ ? `<div class="olists">${memoList(ms, !s.page)}</div>` : `<div class="grid g-memo">${ms.map(memoCard).join('')}</div>`}`;
  }
  function viewMemos(page = '') {
    const s = memoUi(); if (s.page !== page) Object.assign(s, { page, tab: '', outlet: '', pic: '', sel: [] });
    const all = S.memos.filter(onPage), n = k => all.filter(TAB[k]).length, pic = u().role === 'pic', add = h.canFill('memo'), key = K.approver(u()) || K.isAdmin(u()), wait = S.memos.filter(m => (key ? needMe(m) : TAB.tunggu(m))).length;
    const tabs = [['', 'Semua', all.length], ...(page ? [...(key ? [['perlu', 'Perlu keputusan Anda', n('perlu')]] : []), ['tunggu', 'Menunggu', n('tunggu')], ['tolak', 'Ditolak', n('tolak')]] : [...(K.isFinance(u()) ? [['finance', 'Realisasi belum lengkap', n('finance')]] : [])])];
    const uniq = k => [...new Set(all.map(m => m[k]))].sort((a, b) => a.localeCompare(b));
    const sel = (k, label, opts, text = x => x) => `<label class="ff"><span>${label}</span><select data-wsel="${k}"><option value="">Semua</option>${opts.map(v => `<option value="${esc(v)}"${s[k] === v ? ' selected' : ''}>${esc(text(v))}</option>`).join('')}</select></label>`;
    const date = (k, label) => `<label class="ff"><span>${label}</span><input type="date" data-wsel="${k}" value="${esc(s[k])}"></label>`;
    shell({ title: 'Memo Recon', active: 'memo', body: `<div class="thead"><div class="chips"><a class="chip" href="#/memo"${page ? '' : ' aria-current="true"'}>Memo Recon</a><a class="chip" href="#/memo/persetujuan"${page ? ' aria-current="true"' : ''}>Persetujuan${wait ? ` <b class="n">${wait}</b>` : ''}</a></div>${add ? h.addBtn('forms/memo', 'Ajukan memo') : ''}</div>
      <div class="fpanel mpanel"><div class="fp1${pic ? ' solo' : ''}">${pic ? '' : h.rail(uniq('pic'), (n, inner) => `<button type="button" data-act="mpic" data-v="${esc(n)}" aria-pressed="${s.pic === n}">${inner}</button>`)}<label class="search">${icon('search')}<span class="sr">Cari memo</span><input type="search" id="q" data-kind="memo" value="${esc(s.q)}" placeholder="Cari event, outlet, PIC" enterkeyhint="search" autocomplete="off"></label></div>
      <div class="ffs">${sel('outlet', 'Nama outlet', uniq('outlet'))}${date('from', 'Dari tanggal')}${date('to', 'Sampai tanggal')}</div></div>
      <div class="trow">${tabs.length > 1 ? chips('memo', tabs, s.tab) : ''}<div class="seg" role="group" aria-label="Tampilan">${[['kartu', 'layout-grid', 'Tampilan kartu'], ['daftar', 'list', 'Tampilan daftar per outlet']].map(([v, ic, l]) => `<button type="button" data-act="wtab" data-key="mview" data-v="${v}" aria-pressed="${s.view === v}" aria-label="${l}" title="${l}">${icon(ic)}</button>`).join('')}</div></div>
      <div id="results">${memoResults()}</div>` });
  }
  function viewMemo(id) {
    if (id === 'persetujuan') return viewMemos(id);
    const m = S.memos.find(x => x.id === id); if (!m) return h.viewMissing();
    const st = K.memoState(m), me = u(), own = K.ownMemo(m, me) || K.isAdmin(me), mine = needMe(m), fin = m.fin || {}, no = Object.entries(m.acc || {}).find(([, a]) => a && a.ok === false), act = K.actualValue(m), b = C.sumObj(m.botol);
    const posm = Object.entries(m.posm || {}).filter(([, n]) => num(n)).map(([k, n]) => `${(W.posm.find(p => p.id === k) || { nama: k }).nama}: ${num(n)}`);
    const pct = num(m.targetJual) ? Math.round(num(m.act) / num(m.targetJual) * 100) : 0;
    const finCard = K.seesFinance(me) ? `<section class="card fin"><header><h2>${icon('wallet')}Isian Admin Finance</h2><span class="tag">${K.finDone(m) ? 'Lengkap' : fin.at ? 'Belum lengkap' : 'Belum diisi'}</span></header>${fin.at ? kv([['SPG', rp(num(fin.spg))], ['Klaim PIC', rp(num(fin.klaim))], ['Tanggal realisasi', fmt(fin.tgl) || 'Belum ada'], ['Tanggal terkirim', fmt(fin.terkirim) || 'Belum ada'], ['Tanggal terbayar', fmt(fin.terbayar) || 'Belum ada']]) + `<div class="docs">${docSlot('Surat jalan', fin.surat)}${docSlot('Bukti transfer', fin.bukti)}</div>` : `<p class="muted">${st === 'setuju' ? 'Menunggu diisi Admin Finance.' : 'Bisa diisi setelah memo disetujui.'}</p>`}${K.isFinance(me) && st === 'setuju' ? `<button type="button" class="btn full gold" data-act="finance" data-id="${m.id}">${icon('pencil')}${K.finDone(m) ? 'Ubah isian' : fin.at ? 'Lengkapi realisasi' : 'Isi kolom Finance'}</button>` : ''}</section>` : '';
    const seesEvent = own || K.isOffice(me);
    shell({ title: 'Detail Memo Recon', back: st === 'setuju' ? '/memo' : '/memo/persetujuan', active: 'memo', plain: true, body: `<article class="mdetail"><div class="mtop ${st}"><span class="mh"><span class="dt2">${esc(day(m.tgl))}${demo(m)}</span><span class="mside">${pill(m)}${st === 'setuju' ? `<button type="button" class="btn xl" data-act="xls" data-id="${m.id}">${icon('file-spreadsheet')}Unduh Excel</button>` : ''}</span></span><h2>${esc(m.event)}</h2><p>${esc(m.outlet)}${m.kota ? ' · ' + esc(C.titleCase(m.kota)) : ''}</p><small>${esc(m.no)}</small></div>
      ${no ? `<div class="alert">${icon('triangle-alert')}<div><b>Ditolak ${esc(K.APPROVER_NAMES[no[0]])}${no[1].via ? ' oleh ' + esc(no[1].via) : ''}</b><p>${esc(no[1].why)}</p>${own ? `<button type="button" class="btn p" data-act="fixmemo" data-id="${m.id}">${icon('pencil')}Perbaiki dan ajukan lagi</button>` : ''}</div></div>` : ''}
      ${h.bento([[1, `<section class="card big"><h2>Nilai support</h2><div class="huge">${rp(act)}</div><p class="muted">dari agree value ${rp(num(m.agree))}</p>${bar(act, num(m.agree))}${act > num(m.agree) ? `<p class="note">Lebih ${rp(act - num(m.agree))} dari agree value.</p>` : ''}
        <div class="trio m"><span><small>Fresh money</small><b>${rp(num(m.fresh))}</b></span><span><small>${b} botol</small><b>${rp(K.bottleValue(m))}</b></span><span><small>Merchandise</small><b>${rp(num(m.merch))}</b></span></div></section>
      <section class="card"><h2>Botol program</h2>${b ? `<div class="bots">${C.BOTTLES.filter(x => num((m.botol || {})[x])).map(x => `<span><img src="media/${x.split(' ')[1]}.webp" alt=""><b>${num(m.botol[x])}</b><small>${esc(x)}</small></span>`).join('')}</div>` : '<p class="muted">Tidak ada botol di pengajuan ini.</p>'}</section>
      `], [1, `<section class="card"><h2>Persetujuan</h2><div class="signs col">${signs(m, true)}</div></section>
      <section class="card"><h2>Target dan hasil</h2><div class="trio"><span><small>Target</small><b>${num(m.targetJual)} btl</b></span><span><small>Saat event</small><b>${num(m.actEvent)} btl</b></span><span><small>Aktual</small><b>${num(m.act)} btl</b></span></div>${bar(num(m.act), num(m.targetJual))}<p class="muted">${pct}% dari target${m.hasil ? ' · ' + esc(m.hasil) : ''}</p>${own && st === 'setuju' ? `<button type="button" class="btn full" data-act="hasil" data-id="${m.id}">${icon('pencil')}Isi hasil program</button>` : ''}</section>
      ${finCard}`], [1, `<section class="card"><h2>Data memo</h2>${kv([['Nama PIC', { html: who(m.pic, { from: 'memo' }) }], ['Outlet', outletTag(m.outlet, m.outletId, C.titleCase(m.kota || ''))], ['Area', m.area], ['Tanggal pengajuan', fmt(m.tgl)], ['Jenis pengajuan', list(m.jenis).join(', ')], ['Subject', m.subject], ['Status', `${m.kontrak} · ${m.trade}`], ['Periode kontrak', K.periodeText(m)], ['Target pengambilan per bulan', num(m.target) + ' botol'], ['PoSM', posm.join('\n')]])}</section>
      ${m.ev && seesEvent ? `<section class="card"><h2>Jadwal Event</h2>${zoom(img(m.ev.flyer), 'Flyer ' + m.event)}${kv([['Tanggal acara', fmt(m.ev.tglEvent, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })], ['Guest star atau DJ', m.ev.guest], ['SPG reguler', { html: list(m.ev.spgReguler).length ? `<span class="whos">${list(m.ev.spgReguler).map(n => who(n, { kind: 'spg', area: m.area, from: 'event' })).join('')}</span>` : '' }], ['SPG event', m.ev.namaSpg], ['Bartender', m.ev.namaBar], ['Dokumentasi', list(m.ev.dok).join(', ')], ['Keterangan', m.ev.ketEvent]])}${st === 'setuju' ? `<a class="btn full" href="#/event/ev-${m.id}">${icon('calendar-days')}Buka di Jadwal Event</a>` : '<p class="muted small">Masuk ke Jadwal Event setelah disetujui.</p>'}</section>` : ''}`]])}
      ${mine ? `<div class="foot"><button type="button" class="btn" data-act="deny" data-id="${m.id}">${icon('x')}Tolak</button><button type="button" class="btn p" data-act="approve" data-id="${m.id}">${icon('check')}Setujui</button></div>` : ''}</article>` });
  }
  function saveFile(bytes, name, type = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet') { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([bytes], { type })); a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); }
  /* Dokumen realisasi: gambar diperbesar di tempat, PDF dibuka di tab baru. */
  function docSlot(label, d) {
    const src = d ? img(d.src) : '', pdf = /^data:application\/pdf/.test(src);
    const pic = !d ? `<span class="shotm none">${icon('file-text')}</span>` : src && !pdf ? `<button type="button" class="shotm" data-act="zoom" data-alt="${esc(label)}" aria-label="Perbesar ${esc(label)}"><img src="${esc(src)}" alt=""></button>` : `<span class="shotm none on">${icon('file-text')}</span>`;
    return `<div class="doc">${pic}<span class="g"><b>${esc(label)}</b><small>${d ? esc(d.name) : 'Belum diunggah'}</small>${pdf ? `<button type="button" class="link" data-act="opendoc" data-src="${esc(d.src)}">Buka PDF</button>` : d && !src ? `<small>${d.besar ? 'PDF di atas 1,5 MB tidak disimpan di simulasi' : 'Contoh, tanpa file'}</small>` : ''}</span></div>`;
  }
  const dataUrl = file => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = no; r.readAsDataURL(file); });
  /* Titik sambung server: unggah ke Google Drive lalu simpan link-nya di "url". */
  async function keepDoc(file, label, m, tgl, old) {
    if (!file) return null; if (file.old) return old;
    const pdf = file.type === 'application/pdf';
    return { name: K.docName(label, m, tgl, pdf ? 'pdf' : 'jpg'), src: pdf ? (file.size < 1.5e6 ? putImg(await dataUrl(file)) : '') : await keep(file, 1100), ...(pdf && file.size >= 1.5e6 ? { besar: 1 } : {}) };
  }
  /* Satu file untuk satu outlet: sheet per bulan, satu baris per tanggal yang dipilih. */
  async function excel(memos) {
    const files = byOutlet(memos).map(([, g]) => ({ g, sheets: K.memoSheets(g, u()) })).filter(f => f.sheets.length); if (!files.length) return toast('Belum ada memo yang disetujui');
    for (const [i, f] of files.entries()) {
      if (i) await new Promise(ok => setTimeout(ok, 500)); /* jeda agar browser menerima unduhan berurutan */
      excelFile(f.g, f.sheets);
    }
    toast(files.length > 1 ? `${files.length} file Excel dibuat, satu per outlet` : 'File Excel dibuat');
  }
  function excelFile(memos, sheets) {
    const days = memos.map(m => m.tgl).sort(), last = days[days.length - 1], span = days[0] === last ? last : `${days[0]}_sd_${last}`;
    saveFile(window.MAZE_XLSX.build(sheets), `MEMO_RECON_${memos[0].outlet.replace(/[^\w]+/g, '_').replace(/^_|_$/g, '')}_${span}.xlsx`);
  }

  /* ---------- PoSM ---------- */
  const REQ = { tunggu: ['Menunggu persetujuan', 'tunggu'], setuju: ['Disetujui, masuk inventory', 'setuju'], siap: ['Menunggu dikeluarkan', 'tunggu'], keluar: ['Sudah dikeluarkan', 'setuju'], tolak: ['Ditolak', 'tolak'] };
  const reqCard = r => { const key = K.posmApprover(u()), log = K.isLogistik(u()); return `<div class="card req"><span class="mh"><span class="pill ${REQ[r.state][1]}">${REQ[r.state][0]}</span>${demo(r)}</span><b class="t">${esc(r.baru ? r.baru.nama : r.items.map(i => `${i.nama} (${num(i.qty)})`).join(', '))}</b><p class="muted">${r.baru ? `Barang baru · ${num(r.baru.qty)} ${esc(r.baru.satuan)}${num(r.baru.harga) ? ' · ' + rp(num(r.baru.harga)) : ''}<br>` : ''}${esc(r.outlet)}${r.butuh ? ' · dibutuhkan ' + esc(day(r.butuh)) : ''}</p>${who(r.by, { from: 'posm', sub: r.area || '' })}${r.alasan ? `<p>${esc(r.alasan)}</p>` : ''}${r.foto ? zoom(img(r.foto), 'Foto referensi') : ''}${r.why ? `<p class="note">${esc(r.why)}</p>` : ''}
      ${r.state === 'tunggu' && key ? `<div class="btns"><button type="button" class="btn" data-act="reqno" data-id="${r.id}">Tolak</button><button type="button" class="btn p" data-act="reqok" data-id="${r.id}">Setujui</button></div>` : ''}${r.state === 'siap' && log ? `<div class="btns"><button type="button" class="btn" data-act="reqno" data-id="${r.id}">Tolak</button><button type="button" class="btn p" data-act="reqout" data-id="${r.id}">${icon('truck')}Keluarkan</button></div>` : ''}</div>`; };
  const posmTile = p => `<button type="button" class="tile posm" data-act="posm" data-id="${esc(p.id)}"><div class="im">${icon(p.icon || 'package')}</div><div class="tx"><b class="clamp">${esc(C.titleCase(p.nama))}</b><small>${esc(p.kategori)}</small>${K.isOffice(u()) ? `<div class="stokn${p.stok ? '' : ' nol'}">${p.stok ? `${p.stok.toLocaleString('id-ID')} ${esc(p.satuan)}` : 'Habis'}</div>` : '<div class="stokn">Tersedia</div>'}</div></button>`;
  function posmResults() {
    const s = ui.posm, ps = S.posm.filter(p => (!s.kat || p.kategori === s.kat) && norm(s.q).split(' ').every(w => norm(p.nama + ' ' + p.kode + ' ' + p.kategori).includes(w)));
    return ps.length ? `<div class="grid g-card">${ps.map(posmTile).join('')}</div>` : empty('PoSM tidak ditemukan', 'Barang yang dicari tidak tersedia. Anda bisa mengajukan barang baru.', 'package') + `<button type="button" class="btn p full" data-act="posmbaru">${icon('plus')}Ajukan barang baru</button>`;
  }
  function viewPosm(tab = '') {
    if (S.posm.some(x => x.id === tab)) return viewPosmOne(tab);
    const s = (ui.posm = ui.posm || { q: '', kat: '' }), off = K.isOffice(u()), log = K.isLogistik(u()), wait = S.posmReq.filter(r => /tunggu|siap/.test(r.state)).length;
    const nav = `<div class="chips"><a class="chip" href="#/posm"${tab ? '' : ' aria-current="true"'}>Barang</a><a class="chip" href="#/posm/ajuan"${tab === 'ajuan' ? ' aria-current="true"' : ''}>Pengajuan${wait ? ` <b class="n">${wait}</b>` : ''}</a>${off ? `<a class="chip" href="#/posm/riwayat"${tab === 'riwayat' ? ' aria-current="true"' : ''}>Masuk dan keluar</a>` : ''}</div>`;
    let body;
    if (tab === 'ajuan') body = S.posmReq.length ? `<div class="cols stack">${S.posmReq.slice().sort((a, b) => (a.at < b.at ? 1 : -1)).map(reqCard).join('')}</div>` : empty('Belum ada pengajuan', 'Pengajuan PoSM akan tampil di sini.', 'package');
    else if (tab === 'riwayat' && off) body = `<div class="stack">${S.posmLog.slice().sort((a, b) => (a.tgl < b.tgl ? 1 : -1)).map(l => { const p = S.posm.find(x => x.id === l.posm) || { nama: l.posm, satuan: '' }, out = /Keluar/.test(l.jenis); return `<div class="row"><span class="ico">${icon(out ? 'truck' : 'warehouse')}</span><span class="g"><b>${esc(C.titleCase(p.nama))}</b><small>${esc(l.jenis)}${l.ke ? ' · ' + esc(l.ke) : ''}</small><small>${esc(day(l.tgl))} · ${esc(l.gudang)}</small>${who(/ - /.test(l.by) ? l.by : l.by + ' - National', { from: 'posm', cls: 'sm' })}</span><b class="qty ${out ? 'out' : ''}">${out ? '−' : '+'}${l.qty}</b></div>`; }).join('')}</div>`;
    else body = `${log ? `<div class="btns" style="margin-bottom:14px"><a class="btn p" href="#/forms/posmmasuk">${icon('warehouse')}Barang masuk</a><a class="btn" href="#/forms/posmkeluar">${icon('truck')}Barang keluar</a></div>` : ''}<div class="tools"><label class="search">${icon('search')}<span class="sr">Cari PoSM</span><input type="search" id="q" data-kind="posm" value="${esc(s.q)}" placeholder="Cari PoSM" autocomplete="off"></label></div>${chips('posmkat', [['', 'Semua'], ['Inventaris', 'Inventaris'], ['Merchandise', 'Merchandise']], s.kat)}${off ? `<div class="banner">${icon('info')}<span>Angka stok masih contoh. Notion baru mencatat barang keluar dan retur.</span></div>` : ''}<div id="results">${posmResults()}</div>`;
    shell({ title: 'PoSM Inventory', active: 'posm', body: `<div class="thead">${nav}${h.canFill('ajuposm') ? h.addBtn('forms/ajuposm', 'Ajukan PoSM') : ''}</div>${body}` });
  }
  function viewPosmOne(id) {
    const p = S.posm.find(x => x.id === id), off = K.isOffice(u()), log = S.posmLog.filter(l => l.posm === id).sort((a, b) => (a.tgl < b.tgl ? 1 : -1)), req = S.posmReq.filter(r => list(r.items).some(i => i.id === id)).sort((a, b) => (a.at < b.at ? 1 : -1));
    const lines = (a, f) => a.slice(0, 5).map(f).join(''), line = (t, sub, end) => `<div class="jline"><span class="g"><b>${esc(t)}</b><small>${esc(sub)}</small></span>${end}</div>`;
    shell({ title: 'Detail PoSM', body: h.bento([[4, `<section class="card bhero ptop"><div class="im">${icon(p.icon || 'package')}</div><h2>${esc(C.titleCase(p.nama))}</h2><p class="muted">${esc(p.kategori)}</p>${off ? `<div class="huge">${p.stok.toLocaleString('id-ID')} <small>${esc(p.satuan)} tersedia (contoh)</small></div>` : '<div class="stokn">Tersedia</div>'}${!off || p.stok ? `<button type="button" class="btn p full" data-act="askposm" data-id="${esc(id)}">${icon('plus')}Ajukan barang ini</button>` : ''}</section>`], [3, `${h.facts([['Kode barang', p.kode], ['Kategori', p.kategori], ['Satuan', p.satuan], ...(off ? [['Beredar menurut Notion', p.beredar ? `${p.beredar} ${p.satuan}` : ''], ['Harga satuan', p.harga ? rp(p.harga) : 'Belum diisi']] : [])])}`], [5, `${off ? `<section class="card"><h2>Masuk dan keluar</h2>${log.length ? lines(log, l => line(l.jenis, [l.ke, day(l.tgl), l.gudang].filter(Boolean).join(' · '), `<b class="qty ${/Keluar/.test(l.jenis) ? 'out' : ''}">${/Keluar/.test(l.jenis) ? '−' : '+'}${l.qty}</b>`)) : '<p class="muted">Belum ada transaksi.</p>'}</section>` : ''}<section class="card"><h2>Pengajuan barang ini</h2>${req.length ? lines(req, q => line(q.outlet, picShort(q.by) + ' · ' + day(q.at), `<span class="pill ${REQ[q.state][1]}">${REQ[q.state][0]}</span>`)) : '<p class="muted">Belum ada pengajuan.</p>'}</section>`]], '', 'posmd') });
  }

  /* ---------- Outlet Directory. S.outlets sudah dibatasi per area oleh K.scope. ---------- */
  const STEP = 60, order = new Intl.Collator('id', { ignorePunctuation: true, numeric: true }).compare;
  const outletRow = o => `<a class="row orow" href="#/outlet/${encodeURIComponent(o.id)}"><span class="ico">${icon('store')}</span><span class="g"><b>${esc(o.nama)}</b><small>${esc([o.type, C.titleCase(o.kota) || o.area].filter(Boolean).join(' · '))}</small>${o.alamat ? `<small class="ad">${esc(o.alamat)}</small>` : ''}</span>${o.perlu ? '<span class="tag">Belum lengkap</span>' : o.baru ? '<span class="tag on">Baru</span>' : o.channel ? `<span class="tag">${esc(o.channel.replace(' Trade', ''))}</span>` : ''}</a>`;
  const outletHit = (o, q) => { const t = norm([o.nama, o.kota, o.area, o.type, o.alamat].join(' ')); return norm(q).split(' ').every(w => t.includes(w)); };
  const outletBy = (name, id) => { const a = id ? S.outlets.filter(o => o.id === id) : S.outlets.filter(o => norm(o.nama) === norm(name)); return a.length === 1 ? a[0] : null; };
  const outletIcon = o => { const src = o && (img(o.logo) || img(o.foto)); return src ? `<img class="av" src="${esc(src)}" alt="">` : `<span class="av off st">${icon('store')}</span>`; };
  /* Nama outlet dengan ikon profilnya. Bila ada di Outlet Directory akun ini, bisa ditekan. */
  function outletTag(name, id, sub = '') {
    if (!name) return ''; const o = outletBy(name, id), inner = `${outletIcon(o)}<span class="wn">${esc(name)}${sub ? `<small>${esc(sub)}</small>` : ''}</span>`;
    return { html: o ? `<a class="who" href="#/outlet/${encodeURIComponent(o.id)}" aria-label="Lihat outlet ${esc(name)}">${inner}</a>` : `<span class="who">${inner}</span>` };
  }
  const outletLink = (name, id) => { const o = outletBy(name, id); return o ? `<a class="ol" href="#/outlet/${encodeURIComponent(o.id)}">${esc(name)}</a>` : esc(name); };
  const inAreas = areas => S.outlets.filter(o => C.sharesArea(o.area, areas)).sort((a, b) => (b.k ? 1 : 0) - (a.k ? 1 : 0) || order(a.nama, b.nama));
  /* Outlet sesuai area seorang staff atau principal. */
  function outletsOf(r) {
    const areas = list(r.area).filter(a => norm(a) !== 'national'), os = areas.length ? inAreas(areas) : []; if (!os.length) return '';
    return `<section class="sec"><div class="sec-h"><h2>Daftar outlet <em class="n">${os.length.toLocaleString('id-ID')}</em></h2>${os.length > 6 ? `<a href="#/rel/${r.id}/outlet">Lihat semua</a>` : ''}</div><div class="grid g-two">${os.slice(0, 6).map(outletRow).join('')}</div></section>`;
  }
  let panel = [];
  const panelRows = q => { const os = inAreas(panel).filter(o => outletHit(o, q)); return `<p class="count" role="status">${os.length.toLocaleString('id-ID')} outlet</p>${os.length ? `<div class="grid g-two">${os.slice(0, STEP).map(outletRow).join('')}</div>${os.length > STEP ? `<p class="muted small" style="margin-top:12px">Menampilkan ${STEP} outlet pertama. Ketik nama atau kota untuk mencari yang lain.</p>` : ''}` : empty('Outlet tidak ditemukan', 'Ubah kata pencarian.', 'store')}`; };
  function outletPanel(areas) { panel = areas; return `<label class="search sticky">${icon('search')}<span class="sr">Cari outlet</span><input type="search" id="oq" placeholder="Cari nama, kota, alamat" autocomplete="off"></label><div id="orows">${panelRows('')}</div>`; }
  /* PIC dan SPG di area outlet; yang pernah dijadwalkan di outlet ini ditandai. */
  function crewCard(o) {
    const { pics, spgs } = h.crew(o.area), here = new Set([...S.jadwal, ...S.absen].filter(x => x.outletId === o.id).map(x => x.spg)), all = spgs.slice().sort((a, b) => here.has(b.id) - here.has(a.id));
    const one = r => who(r, { kind: 'spg', cls: 'big', sub: [C.titleCase(r.city || ''), here.has(r.id) ? 'Bertugas di outlet ini' : ''].filter(Boolean).join(' · ') });
    if (!pics.length && !all.length) return '';
    return `<section class="card crew"><h2>PIC dan SPG di area ini</h2>${pics.length ? `<h3>PIC</h3><div class="plist">${pics.map(p => who(p, { cls: 'big', sub: p.sub.split(' · ')[0] })).join('')}</div>` : ''}${all.length ? `<h3>SPG</h3><div class="plist">${all.slice(0, 6).map(one).join('')}</div>${all.length > 6 ? `<details class="jmore"><summary>${all.length - 6} SPG lainnya</summary><div class="plist">${all.slice(6).map(one).join('')}</div></details>` : ''}` : ''}</section>`;
  }
  const crewStrip = area => { const { pics, spgs } = h.crew(area); return pics.length || spgs.length ? `<section class="card crewst"><h2>Tim ${esc(area)}</h2>${[['PIC', pics, 'staff'], ['SPG', spgs, 'spg']].filter(x => x[1].length).map(([l, a, kind]) => `<div class="cs"><small>${l}</small><div class="hsx">${a.map(p => who(p, { kind, cls: 'sm' })).join('')}</div></div>`).join('')}</section>` : ''; };

  /* Tugas SPG di outlet: yang sedang berjalan, yang akan datang, dan yang sudah lewat. */
  const dutyText = id => { const a = S.absen.length ? K.openShift(S, id) : null; return a ? 'Sedang bertugas di ' + a.outlet : ''; };
  function tasks(r) {
    if (u().role === 'spg') return '';
    const live = K.openShift(S, r.id), js = S.jadwal.filter(j => j.spg === r.id), as = S.absen.filter(a => a.spg === r.id), late = (a, b) => (a.tgl + a.mulai < b.tgl + b.mulai ? 1 : -1);
    const next = js.filter(j => j.tgl >= today() && !(live && live.outletId === j.outletId && live.tgl === j.tgl)).sort((a, b) => -late(a, b));
    const past = [...js.filter(j => j.tgl < today() && !as.some(a => a.tgl === j.tgl && a.outletId === j.outletId)), ...as.filter(a => a !== live).map(a => ({ ...a, mulai: clock(a.masuk), selesai: a.keluar ? clock(a.keluar) : '', lap: a.id, by: (js.find(j => j.tgl === a.tgl && j.outletId === a.outletId) || {}).by }))].sort(late);
    const row = (x, pl, cls) => `<div class="tk"><div class="tkh"><b>${esc(x.tgl === today() ? 'Hari ini' : fmt(x.tgl, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }))}${x.mulai ? ` · ${esc(x.mulai)}${x.selesai ? '–' + esc(x.selesai) : ''}` : ''}</b><span class="pill ${cls}">${pl}</span></div>${outletTag(x.outlet, x.outletId, C.titleCase(x.kota || '')).html}${x.by ? who(x.by, { sub: 'Pemberi tugas' }) : ''}${x.catatan && !x.lap ? `<p class="muted small">${esc(x.catatan)}</p>` : ''}${x.lap ? `<a class="link" href="#/kerja/laporan/${x.lap}">Lihat laporan</a>` : ''}${demo(x)}</div>`;
    const part = (t, a, f, n) => (a.length ? `<h3>${t} <em class="n">${a.length}</em></h3>${a.slice(0, n).map(f).join('')}${a.length > n ? `<details class="jmore"><summary>${a.length - n} tugas lainnya</summary>${a.slice(n).map(f).join('')}</details>` : ''}` : '');
    return `<section class="card tasks"><h2>Daftar tugas</h2>${live ? part('Sedang bertugas', [live], a => row({ ...a, mulai: clock(a.masuk), selesai: '', lap: a.id, by: (js.find(j => j.tgl === a.tgl && j.outletId === a.outletId) || {}).by }, 'Sedang bertugas', 'setuju'), 1) : ''}${part('Akan datang', next, j => row(j, 'Terjadwal', 'tunggu'), 2)}${part('Sudah lewat', past, x => row(x, x.lap ? 'Selesai' : K.izinAt(S, r.id, x.tgl) ? 'Izin' : 'Tanpa absen', x.lap ? 'rencana' : K.izinAt(S, r.id, x.tgl) ? 'tunggu' : 'tolak'), 1)}${live || next.length || past.length ? '' : '<p class="muted">Belum ada tugas di outlet.</p>'}</section>`;
  }

  /* Pencarian di header untuk data yang dikelola berkas ini. S sudah dibatasi sesuai akun. */
  function search(hit, row) {
    const pg = h.pages, ic = n => `<span class="ico">${icon(n)}</span>`, days = t => fmt(t, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) + ' ' + t, nm = id => { const r = spgRow(id); return r ? h.spgLabel(r) : ''; }, late = (a, b) => (a.tgl < b.tgl ? 1 : -1);
    const spgFace = id => { const r = spgRow(id); return r ? face(r, 'ph') : ic('user-round'); };
    return [
      pg.includes('outlet') && ['outlet', 'Outlet Directory', S.outlets.filter(o => hit([o.nama, o.kota, o.provinsi, o.area, o.type, o.channel, o.alamat, o.status || 'Prospek', o.picOutlet, o.hpPic, o.leader].join(' '))).sort((a, b) => order(a.nama, b.nama)), outletRow],
      pg.includes('memo') && ['memo', 'Memo Recon', S.memos.filter(m => hit([m.event, m.no, m.outlet, m.kota, m.area, m.pic, ...list(m.jenis), m.subject, K.STATE[K.memoState(m)], days(m.tgl)].join(' '))).sort(late), m => row(`href="#/memo/${m.id}"`, ic('file-spreadsheet'), m.event, [m.outlet + ' · ' + picShort(m.pic), day(m.tgl)], pill(m))],
      pg.includes('journey') && ['journey', 'Journey Plan', S.journey.filter(j => hit([j.jenis, j.outlet, j.lokasi, j.ket, j.hasil, j.alasan, j.pic, K.JSTATE[K.journeyState(j)][0], ...list(j.temuan).map(t => t.nama), days(j.tgl)].join(' '))).sort(late), j => row(`href="#/journey/${esc(j.id)}"`, ic('route'), j.outlet || j.lokasi, [j.jenis + ' · ' + picShort(j.pic), day(j.tgl)], jpill(j))],
      pg.includes('absensi') && ['izin', 'Izin SPG', S.izin.filter(q => hit(['izin', nm(q.spg), q.jenis, days(q.dari), days(q.sampai)].join(' '))).sort(izinSort), q => row(`href="#/absensi${u().role === 'spg' ? '' : '/spg/' + q.spg}"`, spgFace(q.spg), u().role === 'spg' ? q.jenis : nm(q.spg), [q.jenis, K.rangeText([q.dari, q.sampai])], `<span class="pill ${K.izinState(q)}">${IZP[K.izinState(q)][1]}</span>`)],
      pg.includes('klaim') && ['klaim', 'Klaim Operasional', S.klaim.filter(k => hit(['klaim', k.by, K.KSTATE[K.klaimState(k)][0], ...k.items.flatMap(x => [x.perlu, days(x.tgl), num(x.nilai), num(x.nilai).toLocaleString('id-ID')])].join(' '))).sort((a, b) => (a.at < b.at ? 1 : -1)), k => row(`href="#/klaim/${esc(k.id)}"`, ic('receipt'), rp(K.klaimSum(k.items)), [k.items.map(x => x.perlu).join(', '), picShort(k.by) + ' · ' + day(k.at)], kpill(k))],
      pg.includes('kerja') && ['jadwal', 'Jadwal kerja SPG', S.jadwal.filter(j => hit(['jadwal', nm(j.spg), j.outlet, j.kota, j.catatan, days(j.tgl)].join(' '))).sort((a, b) => -late(a, b)), j => row(`href="#/${u().role === 'spg' ? 'kerja' : 'spg/' + j.spg}"`, spgFace(j.spg), nm(j.spg), [j.outlet, `${day(j.tgl)}, ${j.mulai}–${j.selesai}`])],
      pg.includes('kerja') && ['kerja', 'Laporan dan penjualan', S.absen.filter(a => hit(['laporan absen', nm(a.spg), a.outlet, a.kota, a.activity, a.catatan, days(a.tgl), ...S.sales.filter(x => x.shift === a.id).map(x => x.produk)].join(' '))).sort(late), a => row(`href="#/kerja/laporan/${a.id}"`, spgFace(a.spg), nm(a.spg), [a.outlet, `${day(a.tgl)} · ${S.sales.filter(x => x.shift === a.id).reduce((t, x) => t + x.qty, 0)} botol terjual`])],
      pg.includes('posm') && ['posm', 'PoSM Inventory', S.posm.filter(p => hit([p.nama, p.kode, p.kategori].join(' '))), p => row(`data-act="posm" data-id="${esc(p.id)}"`, ic(p.icon || 'package'), C.titleCase(p.nama), [p.kategori], '', 'button')]
    ].filter(Boolean);
  }
  const memoCards = name => S.memos.filter(m => m.pic === name).sort((a, b) => (a.tgl < b.tgl ? 1 : -1)).map(memoCard);
  const outletUi = () => (ui.outlet = ui.outlet || { q: '', area: '', kota: '', type: '', ch: '', n: STEP });
  const outletPick = ch => { const s = outletUi(); return S.outlets.filter(o => (!s.area || C.sharesArea(o.area, [s.area])) && (!s.kota || (C.titleCase(o.kota) || '-') === s.kota) && (!s.type || (o.type || '-') === s.type) && (!ch || o.channel === ch) && outletHit(o, s.q)); };
  function outletResults() {
    const s = outletUi(), os = outletPick(s.ch).sort((a, b) => (b.perlu ? 1 : 0) - (a.perlu ? 1 : 0) || order(a.nama, b.nama)), rest = os.length - s.n;
    return `<p class="count" role="status">${os.length.toLocaleString('id-ID')} outlet</p>${os.length ? `<div class="grid g-list">${os.slice(0, s.n).map(outletRow).join('')}</div>${rest > 0 ? `<button type="button" class="btn full" style="margin-top:14px" data-act="omore">Tampilkan ${Math.min(rest, STEP)} outlet berikutnya</button>` : ''}` : empty('Outlet tidak ditemukan', 'Ubah kata pencarian atau pilihan di atas.', 'store')}`;
  }
  function viewOutlet(id) {
    if (id) return viewOutletOne(id);
    const s = outletUi(), add = h.canFill('outlet'), uniq = (f, os = S.outlets) => [...new Set(os.map(f).filter(Boolean))].sort(order), areas = uniq(o => o.area), inArea = S.outlets.filter(o => !s.area || C.sharesArea(o.area, [s.area]));
    const sel = (k, label, opts, none) => `<label class="ff"><span>${label}</span><select data-osel="${k}"><option value="">Semua</option>${opts.map(v => `<option value="${esc(v)}"${s[k] === v ? ' selected' : ''}>${esc(v)}</option>`).join('')}${none ? `<option value="-"${s[k] === '-' ? ' selected' : ''}>Belum diisi</option>` : ''}</select></label>`;
    shell({ title: 'Outlet Directory', active: 'outlet', body: `<div class="fpanel mpanel opanel"><label class="search">${icon('search')}<span class="sr">Cari outlet</span><input type="search" id="q" data-kind="outlet" value="${esc(s.q)}" placeholder="Cari nama, kota, alamat" enterkeyhint="search" autocomplete="off"></label>
      <div class="ffs">${areas.length > 1 ? sel('area', 'Area', areas) : ''}${sel('kota', 'Kota', uniq(o => C.titleCase(o.kota), inArea), inArea.some(o => !o.kota))}${sel('type', 'Jenis outlet', uniq(o => o.type, inArea), inArea.some(o => !o.type))}${add ? `<a class="btn p oadd" href="#/forms/outlet">${icon('plus')}Tambah Outlet</a>` : ''}</div></div>
      ${chips('och', [['', 'Semua'], ['ON Trade', 'ON Trade'], ['OFF Trade', 'OFF Trade']], s.ch)}${s.area || areas.length === 1 ? crewStrip(s.area || areas[0]) : ''}<div id="results">${outletResults()}</div>` });
  }
  function viewOutletOne(id) {
    const o = S.outlets.find(x => x.id === id); if (!o) return h.viewMissing();
    const js = upcoming().filter(j => j.outletId === id), team = [...new Set(js.map(j => j.spg))].filter(spgRow), link = (href, ic, l) => `<a class="btn" href="${esc(href)}" target="_blank" rel="noopener noreferrer">${icon(ic)}${l}</a>`;
    const maps = o.maps || (o.alamat ? 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent([o.nama, o.alamat, C.titleCase(o.kota)].filter(Boolean).join(', ')) : ''), url = x => (/^https?:\/\//.test(x || '') ? x : '');
    const fix = h.canFill('outlet'), k = K.contractOf(o, S.memos), deal = u().role !== 'spg' && K.contractReady(k) && !(o.k && o.k.demo), trips = S.journey.filter(j => j.outletId === id || list(j.temuan).some(t => t.id === id)).sort((a, b) => (a.tgl < b.tgl ? 1 : -1));
    const top = `<section class="card bhero otop">${img(o.logo) ? `<img class="ologo" src="${esc(img(o.logo))}" alt="Logo ${esc(o.nama)}">` : `<span class="ico">${icon('store')}</span>`}<div class="g"><h2>${esc(o.nama)}</h2><p class="muted">${esc([o.type, C.titleCase(o.kota) || o.area].filter(Boolean).join(' · '))}</p>${o.perlu ? '<span class="tag">Data belum lengkap</span>' : ''}</div>${maps || url(o.ig) || url(o.web) ? `<div class="btns">${url(maps) ? link(maps, 'map-pin', 'Buka Maps') : ''}${url(o.ig) ? link(o.ig, 'image', 'Instagram') : ''}${url(o.web) ? link(o.web, 'globe', 'Website') : ''}</div>` : ''}</section>`;
    shell({ title: 'Outlet', back: '/outlet', active: 'outlet', plain: true, body: h.bento([[1.15, `<section class="card">${kv([['Alamat', o.alamat || 'Belum diisi'], ['Kota', C.titleCase(o.kota) || 'Belum diisi'], ['Provinsi', o.provinsi], ['Area', o.area], ['Channel', o.channel], ['Type outlet', o.type || 'Belum diisi'], ['Jam operasional', o.jam], ['Status outlet', o.status || 'Prospek'], ...(u().role === 'spg' ? [] : [['Nama PIC outlet', o.picOutlet || 'Belum diisi'], ['Jabatan PIC outlet', o.jabatan]]), ['PIC Leader', o.leader ? { html: who(o.leader, { from: 'event' }) || esc(o.leader) } : '']])}${u().role === 'spg' ? '' : h.contactBox('wa', o.hpPic, 'WhatsApp PIC outlet')}</section>${fix ? `<button type="button" class="btn p full" data-act="lengkapi" data-id="${esc(o.id)}">${icon('pencil')}${o.perlu ? 'Lengkapi' : 'Perbarui'} data outlet</button>` : ''}${img(o.foto) ? h.media(zoom(img(o.foto), 'Foto ' + o.nama)) : ''}`], [1, `${crewCard(o)}${deal ? `<section class="card"><h2>Kontrak kerja sama</h2><p>${esc(kontrakText(k)).replace(/\n/g, '<br>')}</p></section>` : ''}`], [1, `${trips.length ? `<section class="card"><h2>Kunjungan PIC</h2>${trips.slice(0, 12).map(tripLine).join('')}</section>` : ''}<section class="card"><h2>Jadwal SPG di outlet ini</h2>${team.length ? team.map(x => `<div class="oteam">${u().role === 'spg' ? '' : who(spgRow(x), { kind: 'spg', from: 'kerja', cls: 'big' })}${jadwalList(js.filter(j => j.spg === x))}</div>`).join('') : '<p class="muted">Belum ada jadwal mendatang.</p>'}${h.canFill('jadwal') ? `<button type="button" class="btn full" style="margin-top:12px" data-act="plan" data-outlet="${esc(o.id)}">${icon('calendar-clock')}Beri jadwal SPG</button>` : ''}</section>`]], top) });
  }

  /* ---------- Journey Plan ---------- */
  const picUsers = C.buildUsers(SRC.rows).filter(x => x.active && x.role === 'pic').map(x => x.rowName).sort((a, b) => a.localeCompare(b));
  const klaimNames = C.buildUsers(SRC.rows).filter(x => x.active && /^(pic|nasional)$/.test(x.role)).map(x => x.rowName).sort((a, b) => a.localeCompare(b));
  const journeyPics = () => (u().role === 'pic' ? [u().rowName] : [...new Set([...picUsers, ...S.journey.map(j => j.pic)])]);
  const journeyUi = () => { if (!ui.journey) { const [from, to] = K.weekOf(today()); ui.journey = { from, to, pic: '', st: '' }; } return ui.journey; };
  const showWeek = tgl => { const [from, to] = K.weekOf(tgl); Object.assign(journeyUi(), { from, to, st: '' }); };
  const journeyPick = st => { const s = journeyUi(); return S.journey.filter(j => j.tgl >= s.from && j.tgl <= s.to && (!s.pic || j.pic === s.pic) && (!st || K.journeyState(j) === st)).sort((a, b) => (a.tgl < b.tgl ? -1 : a.tgl > b.tgl ? 1 : a.at < b.at ? -1 : 1)); };
  /* Kota dari outlet di areanya, ditambah area baru yang pernah ditulis PIC ini. */
  const lokasiList = () => [...new Set([...S.journey.filter(j => j.baru).map(j => j.lokasi), ...S.outlets.map(o => C.titleCase(o.kota || '')).filter(Boolean)])].sort((a, b) => a.localeCompare(b));
  const JICON = { luar: 'map-pin', lanjut: 'refresh-cw', rencana: 'calendar-clock', ya: 'circle-check', tidak: 'circle-x', lewat: 'triangle-alert' };
  const thumbs = new WeakMap(), thumb = f => { if (!thumbs.has(f)) thumbs.set(f, URL.createObjectURL(f)); return thumbs.get(f); };
  const jpill = j => { const s = K.journeyState(j); return `<span class="pill ${K.JSTATE[s][1]}">${icon(JICON[s])}${K.JSTATE[s][0]}</span>`; };
  const luarText = n => [n.luar && `${n.luar} kunjungan baru`, n.lanjut && `${n.lanjut} lanjutan`].filter(Boolean).join(', ');
  const weekEnd = () => K.weekOf(today())[1];
  /* Pilihan rencana di Bukti Visit: hari ini, yang terlewat, lalu sisa minggu ini. */
  const visitPlans = () => { const a = S.journey.filter(j => !j.luar && !j.jadi && j.tgl <= weekEnd()), by = (x, y) => (x.tgl < y.tgl ? -1 : 1), t = today(); return [['Rencana hari ini', a.filter(j => j.tgl === t)], ['Belum dilaporkan', a.filter(j => j.tgl < t).sort(by).reverse()], ['Rencana berikutnya minggu ini', a.filter(j => j.tgl > t).sort(by)]].filter(g => g[1].length); };
  const lalu = s => { const n = Math.round((new Date(today()) - new Date(s)) / 864e5); return n <= 0 ? 'Hari ini' : n === 1 ? 'Kemarin' : n < 31 ? `${n} hari lalu` : day(s); };
  const isiVisit = j => [list(j.kegiatan).join(', '), list(j.kegiatan).length ? j.catatan : j.hasil].filter(Boolean).join('. ');
  /* Setelah foto: tiga tombol. Isi tombol yang dipilih muncul di bawahnya; setelah tempatnya dipilih, daftarnya menciut. */
  function visitField(d, id) {
    const v = d.v, x = v.rencana, m = v.mode, row = (act, k, ic, t, s, on, tag = '') => `<button type="button" class="vpl" data-act="${act}" data-v="${esc(k)}" aria-pressed="${on}"><span class="ico">${icon(ic)}</span><span class="g"><b>${esc(t)}</b>${tag}<small>${esc(s)}</small></span>${on ? (d.ref ? icon('circle-check') : '<span class="vgt">Ganti</span>') : icon('chevron-right')}</button>`;
    const plan = (j, on) => row('pickplan', j.id, j.outletId ? 'store' : 'map-pin', j.outlet || j.lokasi, [j.tgl === today() ? '' : day(j.tgl), j.jenis, j.ket].filter(Boolean).join(' · '), on);
    const gps = v.foto && v.foto.fix, near = p => !!gps && !!p.j.gps && p.j.outletId === (p.key[0] === '=' ? '' : p.key) && K.jarak(gps, p.j.gps) <= 300;
    const last = (p, on) => row('picklast', p.key, p.key[0] === '=' ? 'map-pin' : 'store', p.nama, [lalu(p.j.tglReal || p.j.tgl), isiVisit(p.j)].filter(Boolean).join(' · '), on, near(p) ? '<span class="tag on">Dekat lokasi foto</span>' : '');
    if (d.ref) { const j = S.journey.find(q => q.id === d.ref); return !j || m === 'baru' ? '' : m === 'lanjut' ? row('picklast', '', 'store', v.outlet_n, 'Lanjutan kunjungan ' + (j.lanjutTgl ? day(j.lanjutTgl) : 'sebelumnya'), true) : plan(j, true); }
    const gs = visitPlans(), n = gs.reduce((t, g) => t + g[1].length, 0), ps = K.lastVisits(S.journey), tile = (k, ic, t, s, i) => `<button type="button" class="vtl"${i ? '' : ` id="${id}"`} data-act="vmode" data-v="${k}" aria-pressed="${m === k}">${icon(ic)}<b>${t}</b><small>${s}</small></button>`;
    const tiles = `<div class="vts">${tile('rencana', 'route', 'Rencana Journey Plan', n ? n + ' rencana' : 'Belum ada', 0)}${tile('lanjut', 'refresh-cw', 'Lanjutkan kunjungan', ps.length ? ps.length + ' tempat' : 'Belum ada', 1)}${tile('baru', 'plus', 'Kunjungan baru', 'Tempat lain', 2)}</div>`;
    let body = '';
    if (m === 'rencana') { const j = x && S.journey.find(q => q.id === x); body = j ? plan(j, true) : gs.map(([t, js]) => `<h3 class="vph">${t}</h3>${js.map(q => plan(q, false)).join('')}`).join('') || '<p class="muted vno">Tidak ada rencana yang menunggu di minggu ini.</p>'; }
    if (m === 'lanjut') { const on = x && ps.find(p => p.key === v.outlet), all = [...ps.filter(near), ...ps.filter(p => !near(p))], cut = v.semua ? all.length : 6; body = on ? last(on, true) : all.slice(0, cut).map(p => last(p, false)).join('') + (all.length > cut ? `<button type="button" class="btn full vmore" data-act="vmore">Tampilkan ${all.length - cut} lainnya</button>` : '') || '<p class="muted vno">Belum ada tempat yang pernah dikunjungi.</p>'; }
    return tiles + body;
  }
  const visitReset = v => ['rencana', 'pjenis', 'outlet', 'outlet_n', 'lanjut', 'ditemui', 'kegiatan', 'temuan', 'status'].forEach(k => delete v[k]);
  function pickPlan(d, id) {
    const v = d.v, j = S.journey.find(q => q.id === id), o = j && j.outletId && W.outlets.find(q => q.id === j.outletId); if (!j) return;
    visitReset(v); Object.assign(v, { mode: 'rencana', rencana: id, pjenis: j.jenis, ditemui: (o && o.picOutlet) || '', ...(j.jenis === K.JENIS[0] ? { kegiatan: [K.JENIS[0]] } : {}) }); d.errors = {}; restamp(d);
  }
  function pickLast(d, key) {
    const p = K.lastVisits(S.journey).find(q => q.key === key), o = W.outlets.find(q => q.id === key); if (!p) return;
    visitReset(d.v); Object.assign(d.v, { mode: 'lanjut', rencana: 'lanjut', outlet: key, outlet_n: p.nama, lanjut: p.j.id, ditemui: (K.placeKey(p.j) === key && p.j.ditemui) || (o && o.picOutlet) || '' }); d.errors = {}; restamp(d);
  }
  /* Menekan pilihan yang sudah aktif membuka daftarnya lagi. */
  function pickVisit(el, pick) { const d = h.current(), m = d.v.mode; if (d.ref) return; if (el.getAttribute('aria-pressed') === 'true') { visitReset(d.v); d.v.mode = m; restamp(d); } else pick(d, el.dataset.v); h.saveDraft(d.id); h.redraw('.vpl'); }
  const visitPlace = v => { const j = !/^(lanjut|baru)?$/.test(v.rencana || '') && S.journey.find(q => q.id === v.rencana); return j ? j.outlet || j.lokasi : v.rencana ? v.outlet_n || '' : ''; };
  /* Nama tempat di foto mengikuti pilihan terakhir; jam dan lokasi fotonya tetap. */
  async function restamp(d) {
    const p = d.v.foto; if (!p || !p.raw || p.place === visitPlace(d.v)) return;
    const place = visitPlace(d.v), f = await onFile({ stamp: 'VISIT PIC' }, d, p.raw, p.at); if (d.v.foto !== p || place !== visitPlace(d.v)) return d.v.foto === p ? restamp(d) : undefined;
    Object.assign(f, { gps: p.gps, fix: p.fix, place }); d.v.foto = f; const im = $('[data-w="foto"] .stamped img'); if (im && h.current() === d) im.src = thumb(f);
  }
  function journeyCard(j) {
    const s = K.journeyState(j), mine = u().role === 'pic', b = (act, cls, ic, l) => `<button type="button" class="btn ${cls}" data-act="${act}" data-id="${esc(j.id)}">${icon(ic)}${l}</button>`;
    return `<article class="card jcard ${s}"><div class="jhead">${jpill(j)}${demo(j)}</div><small class="muted">${esc(j.jenis)}</small><h3>${j.outletId ? `<a href="#/outlet/${encodeURIComponent(j.outletId)}">${esc(j.outlet)}</a>` : esc(j.lokasi)}</h3>${j.outletId && j.lokasi ? `<p class="muted small">${esc(j.lokasi)}</p>` : j.baru ? '<p><span class="tag on">Area baru</span></p>' : ''}${mine ? '' : who(j.pic, { from: 'event', cls: 'sm' })}
      <dl class="jd">${j.lanjutTgl ? `<div><dt>Lanjutan dari</dt><dd>${esc(day(j.lanjutTgl))}</dd></div>` : ''}${j.luar ? '' : `<div><dt>Rencana</dt><dd>${esc(j.ket)}</dd></div>`}${j.jadi === 'ya' ? `<div><dt>${j.luar ? 'Visit' : 'Realisasi'}${j.jam ? `, ${esc(day(j.tglReal))} pukul ${esc(clock(j.jam))}` : j.tglReal !== j.tgl ? ', ' + esc(day(j.tglReal)) : ''}</dt><dd>${esc(list(j.kegiatan).join(', ') || j.hasil)}</dd></div>${j.ditemui ? `<div><dt>PIC yang ditemui</dt><dd>${esc(j.ditemui)}</dd></div>` : ''}${list(j.kegiatan).length && j.catatan ? `<div><dt>Catatan</dt><dd>${esc(j.catatan)}</dd></div>` : ''}${j.status ? `<div><dt>Status outlet</dt><dd>${esc(j.status)}</dd></div>` : ''}${list(j.temuan).length ? `<div><dt>Outlet baru ditemukan</dt><dd>${j.temuan.map(t => `<a href="#/outlet/${encodeURIComponent(t.id)}">${esc(t.nama)}</a>`).join(', ')}</dd></div>` : ''}` : s === 'tidak' ? `<div><dt>Alasan tidak terealisasi</dt><dd>${esc(j.alasan)}</dd></div>` : ''}</dl>${j.foto && img(j.foto) ? zoom(img(j.foto), 'Foto kunjungan') : ''}${j.jadi === 'ya' ? gpsLink(j.gps, 'Lokasi foto') : ''}
      ${!mine ? '' : `<div class="btns">${j.jadi === 'ya' ? b('jwa', 'p', 'whatsapp', 'Bagikan ke WhatsApp') + b('jvisit', '', 'pencil', 'Ubah') : (s === 'rencana' && j.tgl > weekEnd() ? '' : b('jvisit', 'p', 'camera', 'Foto visit')) + (s === 'rencana' && j.tgl > today() ? '' : b('jreal', '', 'circle-x', s === 'tidak' ? 'Ubah alasan' : 'Tidak terealisasi'))}${s === 'rencana' ? b('jedit', '', 'pencil', 'Ubah') + b('jdel', '', 'x', 'Hapus') : ''}</div>`}</article>`;
  }
  /* Satu baris riwayat kunjungan, terbaru di atas; ditekan untuk membuka foto dan catatannya. */
  const tripLine = j => `<a class="jline" href="#/journey/${esc(j.id)}">${j.foto && img(j.foto) ? `<img src="${esc(img(j.foto))}" alt="">` : ''}<span class="g"><b>${esc(day(j.tglReal || j.tgl))}</b><small>${esc(isiVisit(j) || j.alasan || j.ket)}</small></span>${jpill(j)}</a>`;
  function viewJourney(id) {
    if (id) {
      const j = S.journey.find(x => x.id === id); if (!j) return h.viewMissing(); const past = K.visitsAt(S.journey, K.placeKey(j)).filter(x => x.id !== j.id);
      return shell({ title: (j.jadi === 'ya' ? 'Visit ' : 'Rencana ') + fmt(j.jadi === 'ya' ? j.tglReal : j.tgl, { day: 'numeric', month: 'long' }), body: `<div class="bento n1 jone">${journeyCard(j)}${past.length ? `<section class="card"><h2>Riwayat di ${esc(j.outlet || j.lokasi)}</h2>${past.map(tripLine).join('')}</section>` : ''}</div>` });
    }
    const s = journeyUi(), mine = u().role === 'pic', all = journeyPick(''), js = journeyPick(s.st), n = K.journeyStat(all), pics = journeyPics(), now = K.weekOf(today()), week = K.weekOf(s.from), isWeek = s.from === week[0] && s.to === week[1], name = !isWeek ? 'Periode dipilih' : s.from === now[0] ? 'Minggu ini' : s.from === K.addDays(now[0], 7) ? 'Minggu depan' : s.from === K.addDays(now[0], -7) ? 'Minggu lalu' : 'Minggu';
    const due = mine ? K.weeksDue(S.journey) : [], days = [...new Set(js.map(j => j.tgl))], sel = (k, l) => `<label class="ff"><span>${l}</span><input type="date" data-jsel="${k}" value="${esc(s[k])}"></label>`;
    const per = p => { const t = K.journeyStat(S.journey.filter(j => j.pic === p && j.tgl >= s.from && j.tgl <= s.to)); return `<button type="button" class="row jpic" data-act="jpic" data-v="${esc(p)}" aria-pressed="${s.pic === p}">${face(h.person(p) || { name: p }, 'ph')}<span class="g"><b>${esc(C.titleCase(picShort(p)))}</b><small>${esc(p.split(' - ').slice(1).join(' - '))}</small>${t.total ? `<small>${t.ya} dari ${t.total} terealisasi${t.lewat ? `, ${t.lewat} belum dilaporkan` : ''}</small>` : ''}${t.luar + t.lanjut ? `<small>${luarText(t)}</small>` : ''}</span>${t.total ? `<b class="jpct">${Math.round(t.ya / t.total * 100)}%</b>` : '<span class="pill tolak">Belum isi rencana</span>'}</button>`; };
    const kosong = pics.filter(p => !S.journey.some(j => !j.luar && j.pic === p && j.tgl >= s.from && j.tgl <= s.to)).length;
    shell({ title: 'Journey Plan', active: 'journey', actions: mine ? `<span class="act-w"><button type="button" class="btn p" data-act="jplan">${icon('plus')}Tambah rencana</button></span>` : '', body: `${due.map(([a, b]) => `<section class="card jdue"><b>${icon('triangle-alert')}Rencana ${a === now[0] ? 'minggu ini' : 'minggu depan'} belum diisi</b><p>${esc(K.rangeText([a, b]))}. PIC wajib menulis rencana setiap minggu.</p><button type="button" class="btn p" data-act="jplan" data-tgl="${a > today() ? a : today()}">${icon('plus')}Isi rencana</button></section>`).join('')}
      <div class="fpanel mpanel jpanel"><div class="jweek"><button type="button" class="ib" data-act="jweek" data-d="-1" aria-label="Minggu sebelumnya">${icon('chevron-left')}</button><button type="button" class="jnow" data-act="jweek" data-d="0" aria-label="Kembali ke minggu ini"><b>${name}</b><small>${esc(K.rangeText([s.from, s.to]))}</small></button><button type="button" class="ib" data-act="jweek" data-d="1" aria-label="Minggu berikutnya">${icon('chevron-right')}</button></div>
      <div class="ffs">${sel('from', 'Dari tanggal')}${sel('to', 'Sampai tanggal')}</div><button type="button" class="btn xl full" data-act="jxls">${icon('file-spreadsheet')}Unduh Excel tanggal ini</button></div>
      <section class="card jsum"><div class="jbig"><div class="huge">${n.ya}<small> / ${n.total} terealisasi</small></div>${bar(n.ya, n.total)}</div><div class="jn"><span class="ya"><b>${n.ya}</b>Terealisasi</span><span class="tidak"><b>${n.tidak}</b>Tidak terealisasi</span><span class="lewat"><b>${n.lewat}</b>Belum dilaporkan</span><span class="rencana"><b>${n.rencana}</b>Direncanakan</span></div>${n.luar + n.lanjut ? `<p class="jluar">${icon('map-pin')}${luarText(n)}</p>` : ''}</section>
      ${mine ? '' : `<section class="sec"><div class="sec-h"><h2>Per PIC</h2>${kosong ? `<span class="muted small">${kosong} belum isi rencana</span>` : ''}</div><div class="grid g-list">${pics.map(p => [p, S.journey.filter(j => !j.luar && j.pic === p && j.tgl >= s.from && j.tgl <= s.to).length]).sort((a, b) => (b[1] > 0) - (a[1] > 0)).map(([p]) => per(p)).join('')}</div></section>`}
      <section class="sec"><div class="sec-h"><h2>${s.pic ? 'Rencana ' + esc(C.titleCase(picShort(s.pic))) : 'Rencana dan realisasi'}</h2>${s.pic ? `<button type="button" class="link" data-act="jpic" data-v="${esc(s.pic)}">Semua PIC</button>` : ''}</div>${chips('jst', [['', 'Semua', all.length], ...['rencana', 'lewat', 'ya', 'tidak', 'luar', 'lanjut'].filter(k => n[k]).map(k => [k, K.JSTATE[k][0], n[k]])], s.st)}
      ${days.length ? days.map(t => `<h3 class="jday">${esc(t === today() ? 'Hari ini, ' : '')}${esc(fmt(t, { weekday: 'long', day: 'numeric', month: 'long' }))}</h3><div class="grid g-list jcards">${js.filter(j => j.tgl === t).map(journeyCard).join('')}</div>`).join('') : empty('Belum ada rencana', mine ? 'Tambahkan rencana mencari outlet baru atau kunjungan outlet.' : 'Rencana PIC di tanggal ini akan tampil di sini.', 'route')}</section>${mine ? `<button type="button" class="btn p fab" data-act="jplan">${icon('plus')}Tambah rencana</button>` : ''}` });
  }

  /* ---------- Klaim Operasional ---------- */
  const klaimUi = () => (ui.klaim = ui.klaim || { from: '', to: '', by: '', st: '' });
  const klaimAll = () => { const s = klaimUi(); return S.klaim.filter(k => K.klaimItems(k, s.from, s.to).length).sort((a, b) => (a.at < b.at ? 1 : -1)); };
  const klaimPick = st => klaimAll().filter(k => (!klaimUi().by || k.by === klaimUi().by) && (!st || (st === 'perlu' ? klaimDuty(k) : K.klaimState(k) === st)));
  /* Klaim yang menunggu tindakan akun ini: persetujuan, atau bukti transfer untuk Head Office. */
  const klaimDuty = k => needMe(k) || (K.canTransfer(u()) && K.klaimState(k) === 'setuju');
  const KICON = { tunggu: 'hourglass', setuju: 'wallet', bayar: 'circle-check', tolak: 'triangle-alert' };
  const kpill = k => { const s = K.klaimState(k); return `<span class="pill k-${s}">${icon(KICON[s])}${K.KSTATE[s][0]}</span>`; };
  const klaimRows = (it, full) => `<ul class="kitems">${it.map(x => `<li><span class="g"><b>${esc(x.perlu)}</b><small>${esc(day(x.tgl))}${x.bukti ? ' · ada bukti' : ''}</small>${full && x.bukti ? docSlot('Bukti', x.bukti) : ''}</span><b class="kn">${rp(num(x.nilai))}</b></li>`).join('')}</ul>`;
  const klaimRow = k => `<div class="row lk1 krow"><span class="ico">${icon('receipt')}</span><span class="g"><a class="cov" href="#/klaim/${esc(k.id)}"><b>${rp(K.klaimSum(k.items))}</b></a><small>${esc(k.items[0].perlu)}${k.items.length > 1 ? `, dan ${k.items.length - 1} lainnya` : ''}</small><small>Dikirim ${esc(day(k.at))}</small></span>${kpill(k)}</div>`;
  function klaimCard(k) {
    const s = klaimUi(), it = K.klaimItems(k, s.from, s.to), all = k.items.length;
    return `<article class="card kcard lk1"><span class="mh">${kpill(k)}${demo(k)}</span><a class="cov" href="#/klaim/${esc(k.id)}"><span class="huge">${rp(K.klaimSum(it))}</span></a><small class="muted">Dikirim ${esc(day(k.at))}${it.length < all ? ` · ${it.length} dari ${all} keperluan ada di tanggal ini` : ''}</small>${klaimRows(it.slice(0, 3))}${it.length > 3 ? `<small class="muted">dan ${it.length - 3} keperluan lainnya</small>` : ''}${K.ownKlaim(k, u()) ? '' : `<span class="by">${who(k.by, { from: 'staff' }) || esc(k.by)}</span>`}</article>`;
  }
  function viewKlaim(id) {
    if (id) return viewKlaimOne(id);
    const s = klaimUi(), office = K.isOffice(u()), now = today(), in1 = klaimAll(), all = klaimPick(''), ks = klaimPick(s.st), n = K.klaimStat(all, s.from, s.to), names = [...new Set(S.klaim.map(k => k.by))].sort((a, b) => a.localeCompare(b)), duty = all.filter(klaimDuty).length;
    const m0 = now.slice(0, 8) + '01', p1 = K.addDays(m0, -1), P = [['', '', 'Semua tanggal'], [m0, now, 'Bulan ini'], [p1.slice(0, 8) + '01', p1, 'Bulan lalu']];
    const date = (k, l) => `<label class="ff"><span>${l}</span><input type="date" data-ksel="${k}" value="${esc(s[k])}"></label>`, add = h.canFill('klaim');
    const box = (k, l) => `<span class="k-${k}"><b>${rp(n[k].nilai)}</b>${l}<small>${n[k].n} klaim</small></span>`;
    const per = p => { const t = K.klaimStat(in1.filter(k => k.by === p), s.from, s.to); return `<button type="button" class="row jpic" data-act="kby" data-v="${esc(p)}" aria-pressed="${s.by === p}">${face(h.person(p) || { name: p }, 'ph')}<span class="g"><b>${esc(C.titleCase(picShort(p)))}</b><small>${esc(p.split(' - ').slice(1).join(' - '))}</small><small>${t.total} klaim${t.tunggu.n ? `, ${t.tunggu.n} menunggu` : ''}${t.setuju.n ? `, ${t.setuju.n} belum ditransfer` : ''}${t.tolak.n ? `, ${t.tolak.n} ditolak` : ''}</small></span><b class="kn">${rp(t.nilai)}</b></button>`; };
    shell({ title: 'Klaim Operasional', active: 'klaim', actions: add ? `<span class="act-w"><a class="btn p" href="#/forms/klaim">${icon('plus')}Ajukan klaim</a></span>` : '', body: `<div class="fpanel mpanel kpanel"><div class="chips">${P.map(([a, b, l]) => `<button type="button" class="chip" data-act="kper" data-from="${a}" data-to="${b}" aria-pressed="${s.from === a && s.to === b}">${l}</button>`).join('')}</div>
      <div class="ffs">${date('from', 'Dari tanggal')}${date('to', 'Sampai tanggal')}</div><button type="button" class="btn xl full" data-act="kxls">${icon('file-spreadsheet')}Unduh rekap Excel</button></div>
      <section class="card jsum"><div class="jbig"><small class="muted">Total klaim${s.by ? ' ' + esc(C.titleCase(picShort(s.by))) : ''}, tanpa yang ditolak</small><div class="huge">${rp(n.nilai)}</div></div><div class="jn kn4">${box('tunggu', 'Menunggu persetujuan')}${box('setuju', 'Belum ditransfer')}${box('bayar', 'Sudah ditransfer')}${box('tolak', 'Ditolak')}</div></section>
      ${office && names.length ? `<section class="sec"><div class="sec-h"><h2>Rekap per orang</h2>${s.by ? `<button type="button" class="link" data-act="kby" data-v="${esc(s.by)}">Tampilkan semua</button>` : ''}</div><div class="grid g-list">${names.filter(p => s.by === p || in1.some(k => k.by === p)).map(per).join('') || '<p class="muted">Belum ada klaim di tanggal ini.</p>'}</div></section>` : ''}
      <section class="sec"><div class="sec-h"><h2>${s.by ? 'Klaim ' + esc(C.titleCase(picShort(s.by))) : office ? 'Semua klaim' : 'Klaim saya'}</h2></div>${chips('kst', [['', 'Semua', all.length], ...(duty || s.st === 'perlu' ? [['perlu', 'Perlu tindakan Anda', duty]] : []), ...Object.keys(K.KSTATE).filter(k => n[k].n || s.st === k).map(k => [k, K.KSTATE[k][0], n[k].n])], s.st)}
      ${ks.length ? `<div class="grid g-list kcards">${ks.map(klaimCard).join('')}</div>` : empty('Belum ada klaim', s.from || s.st || s.by ? 'Ubah tanggal atau pilihan di atas.' : 'Klaim yang dikirim akan tampil di sini.', 'receipt')}</section>${add ? `<a class="btn p fab" href="#/forms/klaim">${icon('plus')}Ajukan klaim</a>` : ''}` });
  }
  function viewKlaimOne(id) {
    const k = S.klaim.find(x => x.id === id); if (!k) return h.viewMissing();
    const s = K.klaimState(k), own = K.ownKlaim(k, u()) || K.isAdmin(u()), no = Object.entries(k.acc || {}).find(([, a]) => a && a.ok === false), src = k.bukti ? img(k.bukti.src) : '', pdf = /^data:application\/pdf/.test(src), send = K.canTransfer(u()) && /^(setuju|bayar)$/.test(s);
    const proof = !k.bukti ? `<p class="muted">${s === 'setuju' ? 'Menunggu Head Office mengirim bukti transfer.' : s === 'tolak' ? 'Klaim ini ditolak, jadi tidak ada transfer.' : 'Dikirim Head Office setelah klaim disetujui.'}</p>`
      : `${src && !pdf ? zoom(src, 'Bukti transfer') : ''}${kv([['Tanggal transfer', fmt(k.tglBayar)], ['Dikirim oleh', 'Head Office'], ...(src && !pdf ? [['Nama file', k.bukti.name]] : [])])}${src && !pdf ? '' : `<div class="docs">${docSlot('Bukti transfer', k.bukti)}</div>`}`;
    shell({ title: 'Detail Klaim', body: `<article class="mdetail"><div class="mtop ${s === 'bayar' ? 'setuju' : s === 'setuju' ? 'siap' : s}"><span class="mh"><span class="dt2">Dikirim ${esc(day(k.at))}${demo(k)}</span>${kpill(k)}</span><h2>${rp(K.klaimSum(k.items))}</h2><p>${k.items.length} keperluan</p></div>
      ${no ? `<div class="alert">${icon('triangle-alert')}<div><b>Ditolak ${esc(K.APPROVER_NAMES[no[0]])}${no[1].via ? ' oleh ' + esc(no[1].via) : ''}</b><p>${esc(no[1].why)}</p>${own ? `<button type="button" class="btn p" data-act="fixklaim" data-id="${esc(k.id)}">${icon('pencil')}Perbaiki dan ajukan lagi</button>` : ''}</div></div>` : ''}
      ${h.bento([[1.25, `<section class="card"><h2>Rincian</h2>${klaimRows(k.items, true)}<div class="ktot"><span>Total</span><b>${rp(K.klaimSum(k.items))}</b></div></section>`], [1, `<section class="card"><h2>Yang mengajukan</h2>${who(k.by, { from: 'staff', cls: 'big' }) || esc(k.by)}${k.via ? `<p class="muted small">Diisi oleh ${esc(k.via)}</p>` : ''}</section><section class="card"><h2>Persetujuan</h2><div class="signs col">${signs(k, true)}</div></section>`], [1, `<section class="card kproof"><h2>Bukti transfer</h2>${proof}${send && k.bukti ? `<button type="button" class="btn full" data-act="ktransfer" data-id="${esc(k.id)}">${icon('pencil')}Ganti bukti transfer</button>` : ''}</section>`]])}
      ${needMe(k) ? `<div class="foot"><button type="button" class="btn" data-act="kno" data-id="${esc(k.id)}">${icon('x')}Tolak</button><button type="button" class="btn p" data-act="kok" data-id="${esc(k.id)}">${icon('check')}Setujui</button></div>` : send && !k.bukti ? `<div class="foot"><button type="button" class="btn p" data-act="ktransfer" data-id="${esc(k.id)}">${icon('wallet')}Kirim bukti transfer</button></div>` : ''}</article>` });
  }
  function decideKlaim(id, ok, text, key) {
    const old = W.klaim.find(k => k.id === id), next = old && K.openKeys(u(), old).includes(key) ? K.decide(old, key, ok, text, stamp(), via()) : old; if (next === old) return;
    W.klaim = W.klaim.map(k => (k.id === id ? next : k)); save(); h.render(true);
    toast(!ok ? 'Klaim ditolak' : K.klaimState(next) === 'setuju' ? 'Klaim disetujui, menunggu bukti transfer' : 'Persetujuan Anda dicatat');
  }
  /* Klaim di halaman pribadi pengaju, termasuk bukti transfernya. S.klaim sudah dibatasi per akun oleh K.scope. */
  function klaimSection(name, mine) {
    if (!h.pages.includes('klaim') || !name) return '';
    const ks = S.klaim.filter(k => norm(k.by) === norm(name)).sort((a, b) => (a.at < b.at ? 1 : -1)); if (!ks.length && !mine) return '';
    return `<section class="sec ksec"><div class="sec-h"><h2>Klaim Operasional</h2>${ks.length ? `<${mine ? 'a href="#/klaim"' : `button type="button" class="link" data-act="kall" data-v="${esc(name)}"`}>Lihat semua</${mine ? 'a' : 'button'}>` : ''}</div>${ks.length ? `<div class="stack">${ks.slice(0, 4).map(klaimRow).join('')}</div>` : ''}${mine ? `<a class="btn full" href="#/forms/klaim">${icon('plus')}Ajukan klaim</a>` : ''}</section>`;
  }
  /* Baris isian klaim. Tanggal, keperluan, dan jumlah sejajar di layar lebar, bertumpuk di HP. */
  function klaimField(d, id) {
    const rows = d.v.baris, many = rows.length > 1, lab = (l, i) => `aria-label="${l}${many ? ' klaim ' + (i + 1) : ''}"`;
    /* Layar lebar: nomor, tanggal, keperluan, jumlah, bukti, hapus dalam satu baris. HP: dua baris. */
    return `<div class="slots kslots">${rows.map((x, i) => `<div class="slot kr${many ? ' many' : ''}">${many ? `<b class="kno"><span>Klaim </span>${i + 1}</b><button type="button" class="ib kdel" data-act="delklaim" data-i="${i}" aria-label="Hapus klaim ${i + 1}">${icon('x')}</button>` : ''}
      <label class="jc kt"><span>Tanggal</span><input class="inp" type="date" max="${today()}" value="${esc(x.tgl || '')}" data-kr="${i}" data-p="tgl" ${i ? '' : `id="${id}"`} ${lab('Tanggal', i)}></label>
      <label class="jc kp"><span>Keperluan</span><textarea class="inp" rows="1" maxlength="600" placeholder="Contoh: BBM kunjungan outlet" data-kr="${i}" data-p="perlu" ${lab('Keperluan', i)}>${esc(x.perlu || '')}</textarea></label>
      <label class="jc kj"><span>Jumlah uang</span><span class="money"><span>Rp</span><input class="inp" inputmode="numeric" autocomplete="off" maxlength="15" value="${num(x.nilai) ? num(x.nilai).toLocaleString('id-ID') : ''}" data-kr="${i}" data-p="nilai" ${lab('Jumlah uang', i)}></span></label>
      <label class="jc kb"><span>Bukti</span><span class="kpick${x.bukti ? ' on' : ''}" title="${x.bukti ? esc(x.bukti.name) + ', ketuk untuk mengganti' : 'Foto struk, nota, atau PDF. Boleh dikosongkan'}">${x.bukti instanceof File && /^image\//.test(x.bukti.type) ? `<img src="${thumb(x.bukti)}" alt="">` : icon(x.bukti ? 'file-text' : 'paperclip')}<span class="g">${x.bukti ? esc(x.bukti.name) : 'Unggah'}</span><input class="sr" type="file" accept="image/jpeg,image/png,image/webp,application/pdf" data-krf="${i}" ${lab('Unggah bukti', i)}></span></label></div>`).join('')}</div><p class="help">Bukti berupa foto struk, nota, atau PDF. Boleh dikosongkan.</p><button type="button" class="btn o full" data-act="addklaim">${icon('plus')}Klaim</button>`;
  }
  /* Kotak Keperluan membesar mengikuti isinya; pegangan di sudutnya juga bisa ditarik. */
  function grow(el) { const n = el.scrollHeight + el.offsetHeight - el.clientHeight; if (n > el.offsetHeight + 1) el.style.height = n + 'px'; }
  function klaimFile(el) {
    const d = h.current(), i = Number(el.dataset.krf); if (!d || !d.v.baris || !el.files[0]) return;
    d.v.baris = d.v.baris.map((x, k) => (k === i ? { ...x, bukti: el.files[0] } : x)); delete d.errors.baris; h.saveDraft(d.id); h.redraw(`[data-krf="${i}"]`);
  }
  function klaimChanged(el) {
    const d = h.current(), i = Number(el.dataset.kr), p = el.dataset.p; if (!d || !d.v.baris) return;
    if (p === 'perlu') grow(el);
    if (p === 'nilai') { const raw = el.value.replace(/\D/g, ''); el.value = raw ? Number(raw).toLocaleString('id-ID') : ''; }
    d.v.baris = d.v.baris.map((x, k) => (k === i ? { ...x, [p]: p === 'nilai' ? num(el.value) : el.value } : x)); h.saveDraft(d.id);
    if (d.errors.baris) { delete d.errors.baris; const w = el.closest('.fld'); w.classList.remove('bad'); $('.err', w).hidden = true; }
  }

  /* ---------- kerja SPG ---------- */
  const targetCard = (st, title = 'Target bulan ini') => `<section class="card tgt"><span class="mh"><h2>${esc(title)}</h2>${demo(st)}</span><div class="duo2"><div><div class="huge">${st.btl}<small> ${st.tBtl ? '/ ' + st.tBtl : ''} botol</small></div>${bar(st.btl, st.tBtl)}</div><div><div class="huge s">${rp(st.rp)}</div>${bar(st.rp, st.tRp)}<p class="muted small">${st.tRp ? 'Target ' + rp(st.tRp) : 'Target belum diisi'}</p></div></div></section>`;
  const saleRow = s => `<div class="row sale${s.who ? ' lk1' : ''}">${s.foto ? `<button type="button" class="shotm" data-act="zoom" data-alt="Bukti penjualan ${esc(s.produk)}" aria-label="Lihat bukti foto"><img src="${esc(img(s.foto))}" alt=""></button>` : `<img class="ph sq" src="media/${esc(s.produk.split(' ')[1])}.webp" alt="">`}<span class="g"><b>${esc(s.produk)}</b><small>${s.qty} botol × ${rp(s.harga)}</small><small>${esc(day(s.tgl))}, ${esc(clock(s.at))} · ${esc(s.outlet)}</small>${gpsLink(s.gps)}${s.who ? who(s.who, { kind: 'spg', from: 'kerja', cls: 'sm' }) : ''}</span><span class="amt"><b>${rp(s.qty * s.harga)}</b>${demo(s)}</span></div>`;
  const jadwalRow = (j, byName) => `<div class="row">${byName ? who(spgRow(j.spg), { kind: 'spg', from: 'kerja', only: true, cls: 'big' }) : `<span class="ico">${icon('calendar-clock')}</span>`}<span class="g"><b>${esc(byName ? C.titleCase((spgRow(j.spg) || {}).name || '') : j.outlet)}</b><small>${esc(j.tgl === today() ? 'Hari ini' : fmt(j.tgl, { weekday: 'long', day: 'numeric', month: 'long' }))} · ${esc(j.mulai)}–${esc(j.selesai)}</small>${byName || j.kota ? `<small>${esc(byName ? j.outlet : C.titleCase(j.kota))}</small>` : ''}${j.catatan ? `<small>${esc(j.catatan)}</small>` : ''}</span>${demo(j)}</div>`;
  /* Daftar jadwal ringkas untuk satu SPG; sisanya dibuka lewat "jadwal lainnya". */
  const jadwalLine = (j, edit) => `<div class="jline"><span class="g"><b>${esc(j.tgl === today() ? 'Hari ini' : fmt(j.tgl, { weekday: 'short', day: 'numeric', month: 'short', ...(j.tgl.slice(0, 4) === today().slice(0, 4) ? {} : { year: 'numeric' }) }))} · ${esc(j.mulai)}–${esc(j.selesai)}</b><small>${outletLink(j.outlet, j.outletId)}${j.kota ? ', ' + esc(C.titleCase(j.kota)) : ''}</small>${j.catatan ? `<small>${esc(j.catatan)}</small>` : ''}${K.izinAt(S, j.spg, j.tgl) ? '<small class="izt">SPG izin di tanggal ini</small>' : ''}</span>${demo(j)}${edit ? `<button type="button" class="ib" data-act="batalj" data-id="${esc(j.id)}" aria-label="Batalkan jadwal ${esc(fmt(j.tgl, { day: 'numeric', month: 'long' }))}">${icon('x')}</button>` : ''}</div>`;
  const jadwalList = (js, edit, n = 3) => js.slice(0, n).map(j => jadwalLine(j, edit)).join('') + (js.length > n ? `<details class="jmore"><summary>${js.length - n} jadwal lainnya</summary>${js.slice(n).map(j => jadwalLine(j, edit)).join('')}</details>` : '');
  const upcoming = () => S.jadwal.filter(j => j.tgl >= today()).sort((a, b) => ((a.tgl + a.mulai) < (b.tgl + b.mulai) ? -1 : 1));
  /* SPG yang sedang diisikan: akun SPG sendiri, atau SPG yang dipilih Admin Utama. */
  const workId = () => (u().role === 'spg' ? u().id : K.isAdmin(u()) ? ui.wakil || '' : '');
  const workLink = (form, cls, inner) => (u().role === 'spg' ? `<a class="${cls}" href="#/forms/${form}">${inner}</a>` : `<button type="button" class="${cls}" data-act="wakil" data-form="${form}">${inner}</button>`);
  function shiftCard(id = u().id) {
    const a = K.openShift(S, id), j = upcoming().find(x => x.tgl === today() && x.spg === id);
    if (a) return `<section class="card shift on"><span class="live">Sedang bekerja</span><h2>${esc(a.outlet)}</h2><p>Absen masuk ${esc(a.tgl === today() ? '' : day(a.tgl) + ' ')}pukul ${esc(clock(a.masuk))}</p><div class="btns">${workLink('jual', 'btn p w', icon('camera') + 'Catat penjualan')}${workLink('pulang', 'btn w', icon('log-out') + 'Absen keluar')}</div><a class="link" href="#/kerja/laporan/${a.id}">Lihat Start Report</a></section>`;
    const iz = K.izinAt(S, id, today()); if (iz) return `<section class="card shift"><h2>Izin hari ini</h2><p>${esc(iz.jenis)}, sampai ${esc(day(iz.sampai))}. ${u().role === 'spg' ? 'Jika ternyata masuk kerja, Anda tetap bisa absen.' : ''}</p>${workLink('masuk', 'btn full', icon('log-in') + 'Absen masuk')}</section>`;
    return `<section class="card shift"><h2>${j ? esc(j.outlet) : 'Belum ada jadwal hari ini'}</h2><p>${j ? `Jadwal hari ini ${esc(j.mulai)}–${esc(j.selesai)}` : u().role === 'spg' ? 'Anda tetap bisa absen jika sedang bertugas.' : 'Start Report diisi atas nama SPG ini.'}</p>${workLink('masuk', 'btn p full', icon('log-in') + 'Absen masuk')}</section>`;
  }
  function viewKerjaSpg() {
    const id = u().id, a = K.openShift(S, id), now = a ? K.stockNow(S, a) : null, sold = S.sales.slice().sort((x, y) => (x.at < y.at ? 1 : -1)).slice(0, 20), up = upcoming();
    shell({ title: 'Penjualan', active: 'kerja', body: `<div class="cols stack">${shiftCard()}${targetCard(K.salesStat(S, id, month()))}
      ${now ? `<section class="card"><h2>Stok di outlet</h2><div class="bots">${Object.keys(now).filter(k => num(a.stok[k])).map(k => `<span><img src="media/${k.split(' ')[1]}.webp" alt=""><b>${now[k]}</b><small>${esc(k)}</small></span>`).join('')}</div></section>` : ''}
      <section class="card"><h2>Jadwal kerja</h2>${up.length ? jadwalList(up) : '<p class="muted">Belum ada jadwal dari PIC.</p>'}</section></div>
      <section class="sec"><div class="sec-h"><h2>Penjualan terakhir</h2></div>${sold.length ? `<div class="grid g-list">${sold.map(saleRow).join('')}</div>` : empty('Belum ada penjualan', 'Penjualan yang dicatat akan tampil di sini.', 'receipt')}</section>
` });
  }

  /* ---------- Absensi: SPG melihat miliknya, PIC area, Nasional, dan Admin Utama melihat rekap SPG ---------- */
  const IZP = { tunggu: ['hourglass', 'Menunggu PIC Leader'], setuju: ['circle-check', 'Disetujui'], tolak: ['triangle-alert', 'Ditolak'] };
  const absenUi = () => (ui.absen = ui.absen || { ym: today().slice(0, 7), st: '', area: '' });
  const canIzin = q => { const r = spgRow(q.spg); return u().role !== 'spg' && K.izinState(q) === 'tunggu' && !!r && K.canPropose(u(), r); };
  const monthNav = () => { const ym = absenUi().ym, cur = today().slice(0, 7); return `<div class="jweek"><button type="button" class="ib" data-act="abln" data-d="-1" aria-label="Bulan sebelumnya">${icon('chevron-left')}</button><button type="button" class="jnow" data-act="abln" data-d="0" aria-label="Kembali ke bulan ini"><b>${esc(fmt(ym + '-01', { month: 'long', year: 'numeric' }))}</b><small>${ym === cur ? 'Bulan ini' : 'Ketuk untuk bulan ini'}</small></button><button type="button" class="ib" data-act="abln" data-d="1" aria-label="Bulan berikutnya"${ym >= cur ? ' disabled' : ''}>${icon('chevron-right')}</button></div>`; };
  function izinCard(q) {
    const s = K.izinState(q), n = K.daysOf(q.dari, q.sampai), me = u().role === 'spg', lead = list(q.leader)[0];
    return `<article class="card izc"><span class="mh"><span class="pill ${s}">${icon(IZP[s][0])}${s === 'tunggu' && canIzin(q) ? 'Menunggu Anda' : IZP[s][1]}</span>${demo(q)}</span>${me ? '' : who(spgRow(q.spg), { kind: 'spg', from: 'kerja', cls: 'big' })}<h3>${esc(q.jenis)}</h3><p class="izd">${esc(K.rangeText([q.dari, q.sampai]))} <span class="muted">· ${n} hari</span></p>
      ${q.tutup ? '<p class="muted small">Alasan hanya terlihat oleh PIC Leader, Nasional, dan Admin Utama.</p>' : `<p class="pre">${esc(q.alasan)}</p>`}${q.bukti ? `<div class="docs">${docSlot('Bukti', q.bukti)}</div>` : ''}${s === 'tolak' ? `<p class="note">Alasan ditolak: ${esc(q.acc.why)}</p>` : ''}
      <small class="muted">${q.acc ? `${q.acc.ok ? 'Disetujui' : 'Ditolak'} ${esc(picShort(q.acc.by))}, ${esc(day(q.acc.at))}` : `Diajukan ${esc(day(q.at))}. PIC Leader: ${esc(picShort(lead) || 'belum diatur, hubungi Admin Utama')}`}</small>
      ${canIzin(q) ? `<div class="btns"><button type="button" class="btn" data-act="izno" data-id="${esc(q.id)}">${icon('x')}Tolak</button><button type="button" class="btn p" data-act="izok" data-id="${esc(q.id)}">${icon('check')}Setujui</button></div>` : me && s === 'tunggu' ? `<button type="button" class="btn full" data-act="izdel" data-id="${esc(q.id)}">Batalkan izin</button>` : ''}</article>`;
  }
  const izinSort = (a, b) => (K.izinState(b) === 'tunggu') - (K.izinState(a) === 'tunggu') || (a.at < b.at ? 1 : -1);
  const HST = { hadir: ['setuju', 'circle-check', 'Hadir'], izin: ['tunggu', 'calendar-x', 'Izin'], alfa: ['tolak', 'circle-x', 'Tanpa absen'] };
  const hadirBox = t => `<div class="jn ab3"><span class="ya"><b>${t.hadir}</b>Hadir</span><span class="lewat"><b>${t.izin}</b>Izin</span><span class="tidak"><b>${t.alfa}</b>Tanpa absen</span></div>`;
  const shiftGps = a => { const g = a.gps || {}; return g.masuk === undefined && g.keluar === undefined ? '' : `<span class="gpss">${gpsLink(g.masuk, 'Lokasi masuk')}${gpsLink(g.keluar, 'Lokasi pulang')}</span>`; };
  function hadirRow(x) {
    const a = x.absen, [c, ic, l] = HST[x.st], tgl = x.izin && x.hari > 1 ? K.rangeText([x.tgl, x.sampai]) : fmt(x.tgl, { weekday: 'long', day: 'numeric', month: 'long' });
    return `<div class="row lk1 hrow"><span class="g">${a ? `<a class="cov" href="#/kerja/laporan/${a.id}"><b>${esc(tgl)}</b></a>` : `<b>${esc(tgl)}</b>`}<small>${esc(a ? `Masuk ${clock(a.masuk)}${a.keluar ? `, keluar ${clock(a.keluar)}` : ', sedang bekerja'}` : x.izin ? x.izin.jenis : `Jadwal ${x.jadwal.mulai}–${x.jadwal.selesai}`)}</small>${x.izin ? '' : `<small>${esc((a || x.jadwal).outlet)}</small>`}${a ? shiftGps(a) : ''}</span><span class="pill ${c}">${icon(ic)}${l}</span></div>`;
  }
  const hadirCard = (id, t) => `<section class="card">${monthNav()}${hadirBox(t)}</section>`;
  const hadirRows = t => (t.rows.length ? `<div class="grid g-list">${t.rows.map(hadirRow).join('')}</div>` : '<p class="muted">Belum ada absen di bulan ini.</p>');
  function viewAbsensi(tab = '', id = '') {
    if (u().role === 'spg') {
      const me = u().id, t = K.hadirBulan(S, me, absenUi().ym), iz = S.izin.slice().sort(izinSort), up = upcoming();
      return shell({ title: 'Absensi', active: 'absensi', body: `<div class="cols stack">${shiftCard()}${hadirCard(me, t)}<section class="card"><h2>Jadwal kerja</h2>${up.length ? jadwalList(up) : '<p class="muted">Belum ada jadwal dari PIC.</p>'}</section></div>
        <section class="sec"><div class="sec-h"><h2>Izin tidak masuk</h2></div><a class="btn p izb" href="#/forms/izin">${icon('calendar-x')}Ajukan izin</a>${iz.length ? `<div class="grid g-list kcards">${iz.map(izinCard).join('')}</div>` : '<p class="muted">Belum ada izin. Izin berlaku setelah disetujui PIC Leader Anda.</p>'}</section>
        <section class="sec"><div class="sec-h"><h2>Kehadiran ${esc(fmt(absenUi().ym + '-01', { month: 'long' }))}</h2></div>${hadirRows(t)}</section>` });
    }
    if (tab === 'spg') {
      const r = spgRow(id); if (!r) return h.viewMissing(); const isi = K.isAdmin(u()) && norm(r.status) === 'aktif', t = K.hadirBulan(S, id, absenUi().ym), iz = S.izin.filter(q => q.spg === id).sort(izinSort); if (isi) ui.wakil = id;
      return shell({ title: 'Absensi ' + C.titleCase(r.name), active: 'absensi', body: h.bento([[4, h.tile(who(r, { kind: 'spg', from: 'kerja', sub: [C.titleCase(r.city || ''), h.areaText(r.area)].filter(Boolean).join(' · '), cls: 'big' }), 'bhero') + hadirCard(id, t) + (isi ? shiftCard(id) + workLink('izin', 'btn full', icon('calendar-x') + 'Isi izin atas nama SPG') : '')], [4, h.tile(`<h2>Kehadiran</h2>${hadirRows(t)}`)], [4, h.tile(`<h2>Izin</h2>${iz.length ? iz.map(izinCard).join('') : '<p class="muted">Belum ada izin.</p>'}`)]]) });
    }
    const s = absenUi(), team = h.of('spg').filter(r => norm(r.status) === 'aktif'), areas = [...new Set(team.flatMap(r => list(r.area)).map(C.titleCase))].sort(), inArea = r => !s.area || (!!r && C.sharesArea(r.area, [s.area])), all = S.izin.filter(q => inArea(spgRow(q.spg))).sort(izinSort), wait = S.izin.filter(q => (u().role === 'nasional' ? K.izinState(q) === 'tunggu' : canIzin(q))).length;
    const nav = `<div class="chips"><a class="chip" href="#/absensi"${tab === 'izin' ? '' : ' aria-current="true"'}>Kehadiran</a><a class="chip" href="#/absensi/izin"${tab === 'izin' ? ' aria-current="true"' : ''}>Izin${wait ? ` <b class="n">${wait}</b>` : ''}</a></div>${areas.length > 1 ? chips('absen', [['', 'Semua area'], ...areas.map(a => [a, a])], s.area) : ''}`;
    if (tab === 'izin') { const qs = all.filter(q => !s.st || K.izinState(q) === s.st); return shell({ title: 'Absensi SPG', active: 'absensi', body: `${nav}${chips('izst', [['', 'Semua', all.length], ...Object.entries({ tunggu: 'Menunggu', setuju: 'Disetujui', tolak: 'Ditolak' }).map(([k, l]) => [k, l, all.filter(q => K.izinState(q) === k).length])], s.st)}${qs.length ? `<div class="grid g-list kcards">${qs.map(izinCard).join('')}</div>` : empty('Belum ada izin', 'Izin yang diajukan SPG akan tampil di sini.', 'calendar-x')}` }); }
    const rows = team.filter(inArea).map(r => ({ r, t: K.hadirBulan(S, r.id, s.ym), a: K.openShift(S, r.id) })).sort((a, b) => !!b.a - !!a.a || b.t.rows.length - a.t.rows.length || a.r.name.localeCompare(b.r.name)), sum = rows.reduce((x, y) => ({ hadir: x.hadir + y.t.hadir, izin: x.izin + y.t.izin, alfa: x.alfa + y.t.alfa }), { hadir: 0, izin: 0, alfa: 0 });
    shell({ title: 'Absensi SPG', active: 'absensi', body: `${nav}<section class="card">${monthNav()}${hadirBox(sum)}</section><section class="sec"><div class="sec-h"><h2>Per SPG</h2></div>${rows.length ? `<div class="grid g-list">${rows.map(({ r, t, a }) => `<a class="row" href="#/absensi/spg/${r.id}">${face(r, 'ph')}<span class="g"><b>${esc(C.titleCase(r.name))}</b>${a ? `<small class="live">Bekerja di ${esc(a.outlet)}</small>` : K.izinAt(S, r.id, today()) ? '<small>Izin hari ini</small>' : `<small>${esc(C.titleCase(r.city || ''))}</small>`}<small>${t.hadir} hadir · ${t.izin} izin · ${t.alfa} tanpa absen</small></span>${icon('chevron-right')}</a>`).join('')}</div>` : empty('Belum ada SPG', 'SPG aktif di area ini akan tampil di sini.', 'users')}</section>` });
  }
  function decideIzin(id, ok, text) {
    const q = S.izin.find(x => x.id === id); if (!q || !canIzin(q)) return;
    W.izin = W.izin.map(x => (x.id === id ? { ...x, acc: { ok, why: text || '', at: stamp(), by: K.isAdmin(u()) ? 'Admin Utama' : u().rowName } } : x)); save(); h.render(true); toast(ok ? 'Izin disetujui' : 'Izin ditolak');
  }
  const absenList = a => (a.length ? `<div class="grid g-list">${a.slice().sort((x, y) => (x.masuk < y.masuk ? 1 : -1)).slice(0, 12).map(x => `<div class="card abs">${outletTag(x.outlet, x.outletId).html}<small class="muted">${esc(day(x.tgl))} · masuk ${esc(clock(x.masuk))}${x.keluar ? ` · keluar ${esc(clock(x.keluar))}` : ' · sedang bekerja'}</small>${x.foto && Object.values(x.foto).some(img) ? `<div class="ex shots">${Object.entries(x.foto).filter(([, f]) => img(f)).map(([k, f]) => `<button type="button" data-act="zoom" data-alt="${esc(k)}" aria-label="Perbesar ${esc(k)}"><img src="${esc(img(f))}" alt="${esc(k)}"></button>`).join('')}</div>` : ''}${shiftGps(x)}${x.catatan ? `<p class="small">${esc(x.catatan)}</p>` : ''}<a class="link" href="#/kerja/laporan/${x.id}">${x.keluar ? 'Lihat Start dan End Report' : 'Lihat Start Report'}</a></div>`).join('')}</div>` : '<p class="muted">Belum ada absen.</p>');
  function viewLaporan(id) {
    const a = S.absen.find(x => x.id === id); if (!a) return h.viewMissing();
    if (!ui.lap || ui.lap.id !== id) ui.lap = { id, tab: '' };
    const end = lapEnd(a), rows = K.reportRows(S, a), [ba, leader] = lapInfo(a), n = x => x || '–', sum = k => rows.reduce((t, r) => t + r[k], 0), beda = rows.filter(r => r.selisih), ket = end ? a.catatan : a.ket, foto = img((a.foto || {})[end ? 'Foto keluar' : 'Foto masuk'] || (a.foto || {})[end ? 'Area keluar' : 'Area masuk']);
    shell({ title: end ? 'End Report' : 'Start Report', back: u().role === 'spg' ? '/kerja' : '/kerja/spg/' + a.spg, active: 'kerja', plain: true, body: `<div class="lap">${a.keluar ? chips('lap', [['start', 'Start Report'], ['', 'End Report']], end ? '' : 'start') : ''}
      ${h.bento([[4, `<section class="card"><span class="mh"><h2>${outletTag(a.outlet, a.outletId).html}</h2>${demo(a)}</span>${kv([['Tanggal', `${day(a.tgl)}, ${end ? 'keluar' : 'masuk'} ${clock(end ? a.keluar : a.masuk)}`], ['Lokasi foto', { html: gpsLink((a.gps || {})[end ? 'keluar' : 'masuk']) }], ['Nama BA', { html: who(spgRow(a.spg), { kind: 'spg', from: 'kerja' }) || esc(ba) }], ['Team leader', { html: who(leaderOf(a.spg)[0], { from: 'event' }) || esc(leader) }], ['Activity', a.activity || 'Reguler duty'], ...(end ? [['Total konsumen', num(a.konsumen) + ' orang']] : [])])}</section>${(end && a.kompetitor) || ket ? `<section class="card">${kv([['Aktivitas kompetitor', end ? a.kompetitor : ''], ['Keterangan', ket]])}</section>` : ''}${foto ? `<section class="card">${zoom(foto, end ? 'Foto keluar' : 'Foto masuk')}</section>` : ''}`], [6, `<section class="card"><table class="rep"><thead><tr><th>Produk</th><th>Harga</th><th>Stok</th>${end ? '<th>Cup</th><th>Terjual</th>' : ''}</tr></thead><tbody>${rows.map(r => `<tr><th scope="row">${esc(r.p)}</th><td>${r.harga ? r.harga.toLocaleString('id-ID') : '–'}</td><td>${n(end ? r.akhir : r.awal)}</td>${end ? `<td>${n(r.cup)}</td><td><b>${n(r.jual)}</b></td>` : ''}</tr>`).join('')}</tbody><tfoot><tr><th scope="row">Total</th><td></td><td>${sum(end ? 'akhir' : 'awal')}</td>${end ? `<td>${sum('cup')}</td><td>${sum('jual')}</td>` : ''}</tr></tfoot></table>${end && beda.length ? `<p class="note">Stok akhir berbeda dari hitungan penjualan: ${esc(beda.map(r => `${r.p} ${r.selisih > 0 ? 'kurang' : 'lebih'} ${Math.abs(r.selisih)}`).join(', '))}.</p>` : ''}</section>`]])}
      <div class="foot"><button type="button" class="btn" data-act="salinlap" data-id="${esc(id)}">${icon('copy')}Salin</button><button type="button" class="btn p" data-act="wal" data-id="${esc(id)}">${icon('message-circle')}Kirim WhatsApp</button></div></div>` });
  }
  function viewKerja(tab = '', id = '') {
    if (tab === 'laporan') return viewLaporan(id);
    if (u().role === 'spg') return viewKerjaSpg();
    if (tab === 'spg') return viewSales(id);
    const s = (ui.kerja = ui.kerja || { area: '' }), team = h.of('spg').filter(r => norm(r.status) === 'aktif' && (!s.area || C.sharesArea(r.area, [s.area]))), areas = [...new Set(h.of('spg').flatMap(r => list(r.area)).map(C.titleCase))].sort();
    const stats = team.map(r => ({ r, st: K.salesStat(S, r.id, month()), a: K.openShift(S, r.id) })).sort((x, y) => y.st.rp - x.st.rp || x.r.name.localeCompare(y.r.name)), sum = stats.reduce((t, x) => { ['btl', 'rp', 'tBtl', 'tRp'].forEach(k => { t[k] += x.st[k]; }); t.demo = t.demo || x.st.demo; return t; }, { btl: 0, rp: 0, tBtl: 0, tRp: 0 });
    const nav = `<div class="chips"><a class="chip" href="#/kerja"${tab ? '' : ' aria-current="true"'}>Penjualan</a><a class="chip" href="#/kerja/jadwal"${tab === 'jadwal' ? ' aria-current="true"' : ''}>Jadwal SPG</a></div>${areas.length > 1 ? chips('kerja', [['', 'Semua area'], ...areas.map(a => [a, a])], s.area) : ''}`;
    const ids = new Set(team.map(r => r.id)), js = upcoming().filter(j => ids.has(j.spg)), sold = S.sales.filter(x => ids.has(x.spg)).sort((x, y) => (x.at < y.at ? 1 : -1)).slice(0, 6);
    const body = tab === 'jadwal' ? `${h.canFill('jadwal') ? `<a class="btn p full" href="#/forms/jadwal" style="margin-bottom:14px">${icon('plus')}Beri jadwal SPG</a>` : ''}${js.length ? `<div class="grid g-list jspg">${[...new Set(js.map(j => j.spg))].map(id => { const r = spgRow(id), mine = js.filter(j => j.spg === id); return `<section class="card">${who(r, { kind: 'spg', from: 'kerja', sub: `${mine.length} jadwal`, cls: 'big' })}${jadwalList(mine, h.canFill('jadwal'))}</section>`; }).join('')}</div>` : empty('Belum ada jadwal', 'Jadwal yang dibuat PIC akan tampil di sini dan di akun SPG.', 'calendar-clock')}`
      : `${targetCard(sum, 'Total ' + (s.area || (u().role === 'pic' ? C.titleCase(u().area.join(', ')) : 'semua area')) + ', ' + K.monthName(today()))}
        <div class="sec-h" style="margin-top:16px"><h2>Per SPG</h2>${h.canFill('target') ? '<a href="#/forms/target">Atur target</a>' : ''}</div><div class="grid g-list">${stats.map(({ r, st, a }) => `<a class="row spgs" href="#/kerja/spg/${r.id}">${face(r, 'ph')}<span class="g"><b>${esc(C.titleCase(r.name))}</b>${a ? `<small class="live">Bekerja di ${esc(a.outlet)}</small>` : `<small>${esc(C.titleCase(r.city || ''))}</small>`}<small>${st.btl}${st.tBtl ? ' / ' + st.tBtl : ''} botol · ${rp(st.rp)}</small>${bar(st.btl, st.tBtl)}</span>${icon('chevron-right')}</a>`).join('')}</div>
        <section class="sec"><div class="sec-h"><h2>Penjualan terbaru</h2></div>${sold.length ? `<div class="grid g-list">${sold.map(x => saleRow({ ...x, who: spgRow(x.spg) })).join('')}</div>` : '<p class="muted">Belum ada penjualan.</p>'}</section>`;
    shell({ title: 'Penjualan SPG', active: 'kerja', body: nav + `<div class="banner">${icon('info')}<span>Target, jadwal, dan penjualan di preview ini adalah data contoh.</span></div>` + body });
  }
  const planBtn = r => (h.canFill('jadwal') && norm(r.status) === 'aktif' ? `<button type="button" class="btn p" data-act="plan" data-name="${esc(r.name)}">${icon('calendar-clock')}Beri jadwal</button>` : '');
  function viewSales(id) {
    const r = spgRow(id); if (!r) return h.viewMissing(); const isi = K.isAdmin(u()) && norm(r.status) === 'aktif'; if (isi) ui.wakil = id;
    const mine = S.sales.filter(s => s.spg === id).sort((a, b) => (a.at < b.at ? 1 : -1));
    shell({ title: C.titleCase(r.name), back: '/kerja', active: 'kerja', plain: true, body: h.bento([[4, h.tile(who(r, { kind: 'spg', from: 'kerja', sub: [C.titleCase(r.city || ''), h.areaText(r.area)].filter(Boolean).join(' · '), cls: 'big' }), 'bhero') + (isi ? shiftCard(id) : '') + targetCard(K.salesStat(S, id, month())) + (norm(r.status) === 'aktif' && h.canFill('target') ? `<div class="btns">${planBtn(r)}<button type="button" class="btn" data-act="goal" data-name="${esc(r.name)}">${icon('target')}Atur target</button></div>` : '')],
      [4, h.tile(`<h2>Penjualan</h2>${mine.length ? `<div class="stack">${mine.slice(0, 40).map(saleRow).join('')}</div>` : '<p class="muted">Belum ada penjualan.</p>'}`)], [4, h.tile(`<h2>Laporan dan absen</h2>${absenList(S.absen.filter(a => a.spg === id))}`)]]) });
  }

  /* ---------- pemberitahuan, meeting, dan bagian Beranda ---------- */
  /* Notifikasi dianggap dibaca hanya setelah dipilih. Membuka daftarnya saja tidak mengubah angka di ikon. */
  const todos = () => [...h.newsTodo(u()), ...K.todo(S, u(), '')];
  const nkey = t => [t.title, t.id || t.to, t.text, t.at].join('|');
  const readList = () => store.get('read.' + u().id, []);
  const unread = () => { const done = new Set(readList()); return todos().filter(t => !done.has(nkey(t))); };
  function markRead(key) {
    const live = new Set(todos().map(nkey)), was = readList().filter(k => live.has(k)); if (was.includes(key)) return;
    store.set('read.' + u().id, [...was, key]); const b = $('.bar [data-act="pop"][data-k="notif"]'); if (!b) return;
    const n = unread().length, dot = $('.dot', b); if (dot) { if (n) dot.textContent = n; else dot.remove(); } b.setAttribute('aria-label', 'Notifikasi' + (n ? `, ${n} belum dibuka` : ''));
  }
  document.addEventListener('click', e => { const c = e.target.closest('[data-n]'); if (c && u() && e.target.closest('a,button')) markRead(c.dataset.n); }, true);
  const todoCard = t => {
    const pic = t.who ? who(t.who, { from: /memo/.test(t.to) ? 'memo' : /spg/.test(t.to) ? 'spg' : 'posm', only: true, cls: 'big' }) : t.whoSpg ? who(t.whoSpg, { kind: 'spg', only: true, cls: 'big' }) : '', [open, close] = t.act ? [`button type="button" data-act="${t.act}" data-id="${esc(t.id)}"`, 'button'] : [`a href="#${t.to}"`, 'a']; 
    return `<div class="todo lk1 ${t.tone}${readList().includes(nkey(t)) ? ' seen' : ''}" data-n="${esc(nkey(t))}">${pic || `<span class="ico">${icon(t.icon)}</span>`}<span class="g"><${open} class="cov"><b>${esc(t.title)}</b></${close}><small>${esc(t.text)}</small></span>${icon('chevron-right')}</div>`;
  };
  /* Kartu bertumpuk (gambar di atas, teks di bawah) untuk "Perlu Persetujuan" di Beranda. */
  const todoTile = t => {
    const p = t.who ? h.person(t.who) : t.whoSpg && h.person(t.whoSpg, 'spg'), f = (t.foto && h.person({ id: t.foto })) || p, text = p ? t.text.replace(' · ' + t.who, '') : t.text, [a, ...rest] = text.split(' · ');
    return `<div class="tile tdt lk1 ${t.tone}" data-n="${esc(nkey(t))}"><div class="im">${f && f.photo ? `<img src="${esc(f.photo)}" alt="" loading="lazy">` : icon(t.icon)}<span class="tic">${icon(t.icon)}</span></div><div class="tx"><small class="tt">${esc(t.title)}</small>${t.act ? `<button type="button" class="cov" data-act="${t.act}" data-id="${esc(t.id)}">` : `<a class="cov" href="#${t.to}">`}<b class="clamp">${esc(rest.join(' · ') || a)}</b>${t.act ? '</button>' : '</a>'}${rest.length ? `<small>${esc(a)}</small>` : ''}${p ? who(t.who, { from: /memo/.test(t.to) ? 'memo' : /spg/.test(t.to) ? 'spg' : 'posm', cls: 'sm' }) : ''}</div></div>`;
  };
  function viewNotif() {
    const t = todos();
    shell({ title: 'Pemberitahuan', back: '/home', active: 'home', body: t.length ? `<div class="stack">${t.map(todoCard).join('')}</div>` : empty('Tidak ada pemberitahuan', 'Persetujuan dan tugas baru akan tampil di sini.', 'bell') });
  }
  const bell = () => { const n = unread().length; return `<button type="button" class="ib" data-act="pop" data-k="notif" aria-haspopup="true" aria-expanded="false" aria-label="Notifikasi${n ? `, ${n} belum dibuka` : ''}">${icon('bell')}${n ? `<span class="dot">${n}</span>` : ''}</button>`; };
  /* Isi daftar notifikasi di header, sesuai role. */
  function notifList() { const t = todos(); return `<h2>Notifikasi</h2>${t.length ? `<div class="stack">${t.map(todoCard).join('')}</div>` : '<p class="muted">Tidak ada notifikasi.</p>'}`; }
  /* Titik sambung server: ganti dengan jadwal Google Calendar dari aplikasi publish. */
  /* Meeting berikutnya dari salinan kalender WEEKLY MEETING MAZEMAZE. */
  const meeting = () => ((window.MAZE_MEETINGS || {}).rows || []).find(x => x.end > Date.now());
  const meetCard = m => { if (!m) return ''; const d = new Date(m.start), k = C.localDay(d), t = x => new Date(x).toLocaleTimeString('id-ID', { timeZone: 'Asia/Jakarta', hour: '2-digit', minute: '2-digit' }).replace('.', ':'), next = new Date(); next.setDate(next.getDate() + 1); return `<section class="card meet boxed"><span class="ico">${icon('video')}</span><div class="g"><b>${esc(m.title)}</b><small>${k === today() ? 'Hari ini' : k === C.localDay(next) ? 'Besok' : esc(day(k))}, ${t(m.start)}–${t(m.end)} WIB</small></div><a class="btn p all" href="#/meeting">Buka</a></section>`; };
  const recent = iso => iso && (new Date() - new Date(iso)) < 14 * 864e5 && String(iso).slice(0, 10) <= C.localDay(new Date(Date.now() + 864e5));
  function home() {
    const me = u(), t = K.todo(S, me, ''), top = [], late = [];
    if (t.length && me.role !== 'spg') top.push(`<section class="boxed ask"><div class="sec-h"><h2>Perlu Persetujuan <em class="n">${t.length}</em></h2><span class="askn"><a href="#/notif">Lihat semua</a><button type="button" class="ib" data-act="asknav" data-d="-1" aria-label="Geser ke kiri">${icon('chevron-left')}</button><button type="button" class="ib" data-act="asknav" data-d="1" aria-label="Geser ke kanan">${icon('chevron-right')}</button></span></div><div class="tds" id="ask">${t.map(todoTile).join('')}</div></section>`);
    if (me.role === 'spg') top.push(`<div class="cols stack" style="margin-top:14px">${shiftCard()}${targetCard(K.salesStat(S, me.id, month()))}</div>`);
    if (h.pages.includes('meeting')) top.push(meetCard(meeting()));
    if (me.role === 'pic' && h.pages.includes('memo')) {
      const mine = S.memos.filter(m => K.ownMemo(m, me)).sort((a, b) => (a.at < b.at ? 1 : -1)).slice(0, 4);
      late.push(`<section class="sec"><div class="sec-h"><h2>Memo recon saya</h2><a href="#/memo">Lihat semua</a></div>${mine.length ? `<div class="grid g-list">${mine.map(m => `<a class="row mrow" href="#/memo/${m.id}"><span class="g"><span class="mh"><span class="dt2">${esc(day(m.tgl))}</span>${pill(m)}</span><b>${esc(m.event)}</b><small>${esc(m.outlet)} · ${rp(K.actualValue(m))}</small></span></a>`).join('')}</div>` : `<a class="btn full" href="#/forms/memo">${icon('plus')}Ajukan memo recon pertama</a>`}</section>`);
    }
    if (me.role === 'pic') late.push(klaimSection(me.rowName, true));
    const ev = h.of('event').filter(r => recent(r.fresh)), sp = me.role === 'spg' ? [] : h.of('spg').filter(r => recent(r.fresh || (r.joined && r.joined + 'T12:00:00')) && norm(r.status) === 'aktif');
    if (ev.length || sp.length) late.push(`<section class="sec"><div class="sec-h"><h2>Baru masuk</h2></div><div class="grid g-list">${[...sp.slice(0, 4).map(r => `<a class="row" href="#/spg/${r.id}">${face(r, 'ph')}<span class="g"><small class="when">SPG baru</small><b>${esc(C.titleCase(r.name))}</b><small>${esc([C.titleCase(r.city || ''), h.areaText(r.area)].filter(Boolean).join(' · '))}</small></span>${icon('chevron-right')}</a>`), ...ev.slice(0, 4).map(r => `<a class="row" href="#/event/${r.id}">${r.photo ? `<img class="ph sq" src="${esc(r.photo)}" alt="">` : `<span class="ico">${icon('calendar-days')}</span>`}<span class="g"><small class="when">Event baru, ${esc(day(r.date))}</small><b>${esc(r.name)}</b><small>${esc([r.outlet, C.titleCase(r.city || '')].filter(Boolean).join(' · '))}</small></span>${demo(r)}${icon('chevron-right')}</a>`)].join('')}</div></section>`);
    return { top: top.join(''), late: late.join('') };
  }

  /* ---------- isian form khusus ---------- */
  const ctx = c => { const id = u() ? workId() : '', a = id ? K.openShift(S, id) : null; return { ...c, outlets: S ? S.outlets : [], jadwal: S ? S.jadwal : [], posm: S ? S.posm : [], companies: D.companies, lokasi: u() && u().role === 'pic' ? lokasiList() : [], klaimBy: klaimNames, izin: S && id ? S.izin.filter(q => q.spg === id) : [], shift: a, stok: a ? K.stockNow(S, a) : {}, leader: id ? leaderOf(id) : [] }; };
  const leaderOf = id => list(([...spgAll, ...(W ? W.spgs : [])].find(r => r.id === id) || {}).leader);
  function fieldHtml(f, d, c, id, desc) {
    const x = d.v[f.k];
    if (f.type === 'outlet') { const o = S.outlets.find(q => q.id === x), name = d.v[f.k + '_n']; return `<button type="button" class="inp picko" id="${id}" data-act="pickoutlet" data-k="${f.k}"${desc}>${icon('store')}<span class="g">${x ? `<b>${esc(name)}</b>${o ? `<small>${esc([C.titleCase(o.kota), o.type].filter(Boolean).join(' · ') || o.alamat || '')}</small>` : ''}` : f.bebas ? 'Pilih outlet atau ketik nama tempat' : 'Pilih outlet'}</span>${icon('chevron-right')}</button>`; }
    if (f.type === 'visitone') return visitField(d, id);
    if (f.type === 'slots') return slotsHtml(d, id);
    if (f.type === 'klaim') return klaimField(d, id);
    if (f.type === 'outlets') return `${list(x).map(k => { const o = S.outlets.find(q => q.id === k) || {}; return `<div class="card found"><span class="g"><b>${esc(o.nama)}</b><small>${esc([C.titleCase(o.kota || ''), o.type].filter(Boolean).join(' · '))}</small></span><button type="button" class="ib" data-act="delfound" data-v="${esc(k)}" aria-label="Hapus ${esc(o.nama)}">${icon('x')}</button></div>`; }).join('')}<button type="button" class="btn o full" id="${id}" data-act="pickoutlet" data-k="${f.k}">${icon('plus')}Tambah outlet</button>`;
    if (f.type === 'posm') { const got = Object.keys(x || {}).filter(k => num(x[k])); return `${got.length ? `<div class="card cnts">${got.map(k => { const p = S.posm.find(q => q.id === k) || { nama: k }; return `<div class="cnt"><b>${esc(C.titleCase(p.nama))}</b><button type="button" class="ib" data-act="pcnt" data-k="${f.k}" data-o="${esc(k)}" data-d="-1" aria-label="Kurangi ${esc(p.nama)}">${icon('minus')}</button><input inputmode="numeric" maxlength="4" data-c="${f.k}" data-o="${esc(k)}" value="${num(x[k])}" aria-label="Jumlah ${esc(p.nama)}"><button type="button" class="ib" data-act="pcnt" data-k="${f.k}" data-o="${esc(k)}" data-d="1" aria-label="Tambah ${esc(p.nama)}">${icon('plus')}</button></div>`; }).join('')}</div>` : ''}<button type="button" class="btn o full" id="${id}" data-act="pickposm" data-k="${f.k}" style="margin-top:8px">${icon('package')}${got.length ? 'Tambah PoSM' : 'Pilih PoSM tersedia'}</button>`; }
    if (f.type === 'stokharga') { const h2 = d.v.harga || {}; return `<div class="card cnts sh"><div class="cnt hd"><span></span><small>Botol</small><small>Harga per botol</small></div>${f.opts.map((o, i) => `<div class="cnt"><b>${esc(o)}</b><input class="inp" ${i ? '' : `id="${id}" `}data-c="${f.k}" data-o="${esc(o)}" inputmode="numeric" maxlength="4" autocomplete="off" placeholder="0" value="${num((x || {})[o]) || ''}" aria-label="Stok ${esc(o)}"><div class="money"><span>Rp</span><input class="inp" data-c="harga" data-o="${esc(o)}" data-money inputmode="numeric" autocomplete="off" value="${num(h2[o]) ? num(h2[o]).toLocaleString('id-ID') : ''}" aria-label="Harga ${esc(o)}"></div></div>`).join('')}</div>`; }
    if (f.type === 'kontrak') { const o = W.outlets.find(q => q.id === d.v.outlet); return `<div class="card auto"><span class="mh"><b>${icon('circle-check')}Terisi otomatis</b>${demo(o && o.k)}</span><p>${esc(kontrakText(d.v)).replace(/\n/g, '<br>')}</p><button type="button" class="link" id="${id}" data-act="ubahkontrak">Ubah data kontrak</button></div>`; }
    if (f.type === 'terjual') { const ss = S.sales.filter(s => c.shift && s.shift === c.shift.id), by = {}; ss.forEach(s => { by[s.produk] = num(by[s.produk]) + s.qty; }); return `<div class="card auto" id="${id}"><b>${ss.reduce((t, s) => t + s.qty, 0)} botol · ${rp(ss.reduce((t, s) => t + s.qty * s.harga, 0))}</b><p>${Object.entries(by).map(([p, n]) => `${esc(p)}: ${n}`).join('<br>') || 'Belum ada penjualan yang dicatat.'}</p></div>`; }
    return null;
  }
  /* Baris jadwal: tanggal (atau bulan), jam mulai, dan jam selesai selalu sejajar. */
  const months = () => { const d = new Date(); return Array.from({ length: 12 }, (_, i) => { const m = new Date(d.getFullYear(), d.getMonth() + i, 1); return [C.localDay(m).slice(0, 7), m.toLocaleDateString('id-ID', { month: 'short', year: 'numeric' })]; }); };
  const slotNote = (s, pola) => { const days = K.slotDays(s, pola); return days.length ? `${K.rangeText(days)}, ${days.length} hari kerja` : ''; };
  function slotSum(v) {
    const x = K.expandJadwal(v, K.jadwalOf(v, { spgs: h.of('spg'), jadwal: S.jadwal })), full = v.slots.every(s => (v.pola === 'Per bulan' ? s.bln : s.tgl) && s.mulai && s.selesai);
    return full && !x.error ? `<b>${x.rows.length} jadwal akan disimpan</b>${x.skipped.length ? `<small>${x.skipped.length} tanggal dilewati karena SPG ini sudah punya jadwal di jam yang sama: ${esc(x.skipped.slice(0, 6).map(t => fmt(t, { day: 'numeric', month: 'short' })).join(', '))}${x.skipped.length > 6 ? ', dan lainnya' : ''}.</small>` : ''}` : '';
  }
  function slotsHtml(d, id) {
    const v = d.v, bulan = v.pola === 'Per bulan', many = v.slots.length > 1, lab = bulan ? 'Bulan' : v.pola === 'Per minggu' ? 'Mulai tanggal' : 'Tanggal';
    const cell = (i, p, l, html) => `<label class="jc"><span>${l}</span>${html(`data-slot="${i}" data-p="${p}"${i || p === 'mulai' || p === 'selesai' ? '' : ` id="${id}"`} aria-label="${l}${many ? ' jadwal ' + (i + 1) : ''}"`)}</label>`;
    return `<div class="slots">${v.slots.map((s, i) => `<div class="slot">${many ? `<div class="sloth"><b>Jadwal ${i + 1}</b><button type="button" class="ib" data-act="delslot" data-i="${i}" aria-label="Hapus jadwal ${i + 1}">${icon('x')}</button></div>` : ''}<div class="jr">${bulan
      ? cell(i, 'bln', lab, a => `<select class="inp" ${a}><option value="">Pilih</option>${months().map(([k, t]) => `<option value="${k}"${s.bln === k ? ' selected' : ''}>${esc(t)}</option>`).join('')}</select>`)
      : cell(i, 'tgl', lab, a => `<input class="inp" type="date" min="${today()}" value="${esc(s.tgl || '')}" ${a}>`)}${cell(i, 'mulai', 'Jam mulai', a => `<input class="inp" type="time" value="${esc(s.mulai || '')}" ${a}>`)}${cell(i, 'selesai', 'Jam selesai', a => `<input class="inp" type="time" value="${esc(s.selesai || '')}" ${a}>`)}</div>${v.pola === 'Harian' ? '' : `<div class="hari" role="group" aria-label="Hari kerja${many ? ' jadwal ' + (i + 1) : ''}">${K.HARI.map((n, k) => `<button type="button" data-act="hari" data-i="${i}" data-d="${k}" aria-pressed="${!s.hari || s.hari.includes(k)}">${n}</button>`).join('')}</div><p class="help" data-note="${i}">${esc(slotNote(s, v.pola))}</p>`}</div>`).join('')}</div>
      <button type="button" class="btn o full" data-act="addslot">${icon('plus')}Tambah</button><div class="slotsum" id="slotsum" role="status">${slotSum(v)}</div>`;
  }
  function slotChanged(el) {
    const d = h.current(), i = Number(el.dataset.slot); if (!d || !d.v.slots) return;
    d.v.slots = d.v.slots.map((s, k) => (k === i ? { ...s, [el.dataset.p]: el.value } : s)); h.saveDraft(d.id);
    const w = el.closest('.fld'), n = $(`[data-note="${i}"]`); $('#slotsum').innerHTML = slotSum(d.v); if (n) n.textContent = slotNote(d.v.slots[i], d.v.pola);
    if (d.errors.slots) { delete d.errors.slots; w.classList.remove('bad'); $('.err', w).hidden = true; }
  }
  const kontrakText = v => [[v.kontrak, v.trade].filter(Boolean).join(' · '), v.kontrak === 'Non Kontrak' ? '' : K.periodeText(v), `Target ${num(v.target)} botol per bulan`, `Agree value ${rp(num(v.agree))}`].filter(Boolean).join('\n');
  const shown = (f, x, v) => (f.type === 'kontrak' ? kontrakText(v) : f.type === 'outlet' ? v[f.k + '_n'] : f.type === 'posm' ? Object.entries(x).filter(([, n]) => num(n)).map(([k, n]) => `${C.titleCase((S.posm.find(p => p.id === k) || { nama: k }).nama)}: ${num(n)}`).join('\n') : null);

  let picking = null;
  function pickRows() {
    const q = norm(($('#pq') || {}).value), hit = (...a) => q.split(' ').every(w => norm(a.join(' ')).includes(w)), f = picking.f;
    if (f.type === 'posm') { const ps = S.posm.filter(p => p.stok !== 0 && hit(p.nama, p.kode, p.kategori)); return ps.map(p => `<button type="button" class="row" data-act="choose" data-v="${esc(p.id)}"><span class="ico">${icon(p.icon || 'package')}</span><span class="g"><b>${esc(C.titleCase(p.nama))}</b><small>${esc(p.kategori)} · tersedia</small></span>${icon('plus')}</button>`).join('') || '<p class="muted">Tidak ada PoSM tersedia dengan nama itu.</p>'; }
    /* Outlet baru dan yang sudah punya kontrak tampil lebih dulu. */
    const known = o => (o.baru ? 0 : o.k ? 1 : 2), all = S.outlets.filter(o => hit(o.nama, o.kota, o.type)).sort((a, b) => known(a) - known(b) || order(a.nama, b.nama)), os = all.slice(0, 40), cs = f.company && q ? D.companies.filter(c => hit(c)).slice(0, 6) : [];
    /* Bukti Visit: nama yang belum terdaftar boleh langsung dipakai. */
    const typed = f.bebas ? ($('#pq') || { value: '' }).value.trim() : '', own = typed && !all.some(o => norm(o.nama) === q) ? `<button type="button" class="row" data-act="choose" data-v="=${esc(typed)}"><span class="ico">${icon('map-pin')}</span><span class="g"><b>Pakai "${esc(typed)}"</b><small>Belum terdaftar di Outlet Directory</small></span>${icon('plus')}</button>` : '';
    return own + (f.free || []).filter(t => hit(t)).map(t => `<button type="button" class="row" data-act="choose" data-v="=${esc(t)}"><span class="ico">${icon('package')}</span><span class="g"><b>${esc(t)}</b><small>Untuk kebutuhan umum</small></span></button>`).join('')
      + os.map(o => `<button type="button" class="row" data-act="choose" data-v="${esc(o.id)}"><span class="ico">${icon('store')}</span><span class="g"><b>${esc(o.nama)}</b><small>${esc([C.titleCase(o.kota), o.type].filter(Boolean).join(' · ') || o.alamat || '')}</small></span>${o.perlu ? '<span class="tag">Belum lengkap</span>' : o.baru ? '<span class="tag on">Baru</span>' : ''}</button>`).join('')
      + cs.map(c => `<button type="button" class="row" data-act="choose" data-v="=${esc(c)}"><span class="ico">${icon('building')}</span><span class="g"><b>${esc(c)}</b><small>Company Directory</small></span></button>`).join('') + (all.length > os.length ? `<p class="muted small">Masih ada ${(all.length - os.length).toLocaleString('id-ID')} outlet lain. Ketik nama atau kota untuk mencari.</p>` : '') || `<p class="muted">Outlet tidak ditemukan.${u().role === 'spg' || h.canFill('outlet') ? ' Tambahkan sebagai outlet baru.' : ' Outlet baru ditambahkan oleh PIC areanya.'}</p>`;
  }
  function setOutlet(d, k, o) {
    if (d.id === 'visit' && k === 'temuan') { d.v.temuan = [...list(d.v.temuan).filter(x => x !== o.id), o.id]; return; }
    const v = d.v; v[k] = o.id; v[k + '_n'] = o.nama; delete d.errors[k];
    if (d.id === 'visit') { v.ditemui = o.picOutlet || v.ditemui || ''; restamp(d); }
    /* Outlet diganti setelah foto diambil: capnya ditulis ulang, jam fotonya tetap. */
    if (v.fArea && v.fArea.raw) { const p = v.fArea; onFile({ stamp: 'ABSEN MASUK' }, d, p.raw, p.at).then(f => { if (v.fArea === p) { f.gps = p.gps; f.fix = p.fix; v.fArea = f; if (h.current() === d) h.redraw(); } }); }
    if (/^(event|design)$/.test(d.id) && o.kota) v.kota = C.titleCase(o.kota);
    if (d.id === 'memo') {
      v.no = K.nextMemoNo(W.memos.filter(m => m.id !== d.ref), o.nama, o.kota || u().area[0] || '', v.tgl || today()); const k = K.contractOf(o, S.memos);
      K.KONTRAK.forEach(f => { v[f] = String(k[f] ?? ''); }); v.kAuto = K.contractReady(k) ? '1' : '';
    }
    if (d.id === 'masuk') v.harga = { ...(W.harga[o.id] || {}) };
  }

  /* Isi awal form dari data yang sudah diketahui. */
  function preset(id, v) {
    if (/^(memo|posmmasuk|posmkeluar)$/.test(id) && !v.tgl) v.tgl = today();
    if (id === 'outletspg' && !v.leader) v.leader = leaderOf(workId())[0] || '';
    if (id === 'jadwal') { v.pola = v.pola || 'Harian'; v.slots = v.slots || [{}]; }
    if (id === 'klaim') v.baris = list(v.baris).length ? v.baris : [{}];
    if (/^(memo|klaim)$/.test(id) && K.isAdmin(u())) v.admin = '1';
    if (id === 'masuk') { v.activity = 'Reguler duty'; const j = upcoming().find(x => x.tgl === today() && x.spg === workId()), o = j && S.outlets.find(q => q.id === j.outletId); if (o) setOutlet({ id, v, errors: {} }, 'outlet', o); }
    if (id === 'pulang') { const a = K.openShift(S, workId()); if (a) { v.stok = K.stockNow(S, a); v.terjual = '1'; } }
  }
  const workHome = () => (u().role === 'spg' ? '/kerja' : '/kerja/spg/' + workId());
  /* Form yang butuh keadaan tertentu; mengembalikan halaman tujuan bila belum terpenuhi. */
  function guard(id, d) {
    if (id === 'realisasi' && !(d && d.ref)) return '/journey';
    if (id === 'transfer' && !(d && d.ref)) return '/klaim';
    if (/^(hasil|finance)$/.test(id) && !(d && d.ref)) return '/memo';
    if (/^(masuk|jual|pulang|outletspg)$/.test(id) && !workId()) return '/kerja';
    if (id === 'izin' && !workId()) return '/absensi';
    if (/^(jual|pulang)$/.test(id) && !K.openShift(S, workId())) return workHome();
    if (id === 'masuk' && K.openShift(S, workId())) return workHome();
    return '';
  }

  /* ---------- simpan (simulasi). Setiap fungsi adalah titik sambung satu endpoint server. ---------- */
  const num0 = (v, ...ks) => Object.fromEntries(ks.map(k => [k, C.isEmpty(v[k]) ? '' : num(v[k])]));
  const outletOf = v => W.outlets.find(o => o.id === v.outlet) || { id: v.outlet, nama: v.outlet_n || '', kota: '', area: '' };
  const areaOf = pic => (pic ? String(pic).split(' - ')[1] || '' : u().area[0] || '');
  const SAVE = {
    async memo(v, d) {
      const o = outletOf(v), old = W.memos.find(m => m.id === d.ref), F = C.FORMS.memo, c = C.clean(F, v);
      const m = { id: old ? old.id : uid('m'), pic: c.pic || u().rowName, area: o.area || areaOf(c.pic), kota: o.kota, outletId: o.id, outlet: o.nama, at: stamp(), acc: {}, fin: null, rev: old ? (old.rev || 0) + 1 : 0, posm: c.posm || {}, botol: c.botol || {}, hasil: c.hasil || '' };
      ['jenis', 'tgl', 'no', 'event', 'subject'].forEach(k => { m[k] = c[k]; });
      const non = v.kontrak === 'Non Kontrak', kon = { kontrak: v.kontrak, trade: v.trade, mulai: non ? '' : v.mulai, selesai: non ? '' : v.selesai, target: num(v.target), agree: num(v.agree) }; Object.assign(m, kon);
      W.outlets = W.outlets.map(x => (x.id === o.id && !(v.kAuto && x.k) ? { ...x, k: kon } : x)); Object.assign(m, num0(c, 'fresh', 'merch', 'targetJual', 'actEvent', 'act'));
      if (c.tglEvent) m.ev = { tglEvent: c.tglEvent, guest: c.guest, spgReguler: c.spgReguler || [], tim: c.tim, namaSpg: c.namaSpg || '', namaBar: c.namaBar || '', dok: c.dok || [], ketEvent: c.ketEvent || '', flyer: c.flyer.old ? old.ev.flyer : await keep(c.flyer, 900) };
      W.memos = old ? W.memos.map(x => (x.id === old.id ? m : x)) : [m, ...W.memos]; save();
    },
    /* Izin diputuskan PIC Leader; server wajib memeriksa lagi siapa PIC Leader-nya. */
    async izin(v) {
      const spg = workId(), r = spgRow(spg) || u();
      W.izin = [{ id: uid('iz'), spg, nama: r.name, jenis: v.jenis, dari: v.dari, sampai: v.sampai, alasan: v.alasan.trim(), bukti: await keepDoc(v.bukti, 'BUKTI IZIN', { outlet: r.name }, v.dari), at: stamp(), ...(via() ? { via: via() } : {}), acc: null }, ...W.izin]; save();
      return { to: u().role === 'spg' ? '/absensi' : '/absensi/spg/' + spg, msg: 'Izin terkirim, menunggu PIC Leader' };
    },
    hasil(v, d) { W.memos = W.memos.map(m => (m.id === d.ref ? { ...m, ...num0(v, 'actEvent', 'act'), hasil: v.hasil } : m)); save(); return { to: '/memo/' + d.ref, msg: 'Hasil program disimpan' }; },
    async finance(v, d) {
      const m0 = W.memos.find(m => m.id === d.ref), f0 = m0.fin || {}, surat = await keepDoc(v.surat, 'SURAT JALAN', m0, v.terkirim, f0.surat), bukti = await keepDoc(v.bukti, 'BUKTI TRANSFER', m0, v.terbayar, f0.bukti);
      W.memos = W.memos.map(m => (m.id === d.ref ? { ...m, merch: num(v.merch), fin: { ...num0(v, 'spg', 'klaim'), tgl: v.tgl || '', terkirim: v.terkirim || '', terbayar: v.terbayar || '', surat, bukti, at: stamp(), by: 'Admin Finance' } } : m)); save();
      return { to: '/memo/' + d.ref, msg: 'Kolom Finance disimpan' };
    },
    outletspg(v, d) {
      const o = { id: uid('o'), nama: v.nama.trim().toUpperCase(), alamat: v.alamat.trim(), leader: v.leader, area: C.titleCase(list((spgRow(workId()) || u()).area)[0] || ''), kota: '', channel: '', type: '', baru: 1, perlu: 1, by: C.titleCase((spgRow(workId()) || u()).name), at: stamp(), status: 'Prospek', verifikasi: 'Belum Diverifikasi' };
      W.outlets = [o, ...W.outlets]; save(); const b = d.backTo; if (b && drafts[b.id]) setOutlet(drafts[b.id], b.k, o);
      return { to: b ? b.hash : '/kerja', msg: `${o.nama} dipilih. PIC Leader akan melengkapi datanya` };
    },
    async outlet(v, d) {
      const c = C.clean(C.FORMS.outlet, v), old = W.outlets.find(x => x.id === d.ref), txt = Object.fromEntries(Object.entries(c).filter(([k]) => !/^(foto|logo)$/.test(k)));
      const o = { ...txt, nama: c.nama.trim().toUpperCase(), kota: C.titleCase(c.kota.trim()), channel: /^Toko/.test(c.type) ? 'OFF Trade' : 'ON Trade', ...(c.foto ? { foto: await keep(c.foto) } : {}), ...(c.logo ? { logo: await keep(c.logo, 400) } : {}), diubah: u().name, diubahAt: stamp() };
      if (o.ig && !/^https?:/.test(o.ig)) o.ig = 'https://www.instagram.com/' + o.ig.trim().replace(/^@/, '').replace(/[^\w.]/g, '') + '/';
      /* Isian opsional yang dikosongkan ikut terhapus dari data lama. */
      if (old) { ['ig', 'web', 'maps'].forEach(k => { if (!c[k]) o[k] = ''; }); if (old.type === c.type && old.channel) o.channel = old.channel; Object.assign(o, { id: old.id, ...(old.baru ? { leader: old.leader, spg: old.spg || old.by, perlu: 0 } : {}) }); W.outlets = W.outlets.map(x => (x.id === old.id ? { ...old, ...o } : x));
        ['absen', 'sales', 'jadwal', 'journey'].forEach(t => { W[t] = W[t].map(x => (x.outletId === old.id ? { ...x, outlet: o.nama, ...('kota' in x ? { kota: o.kota } : {}) } : x)); });
      } else { Object.assign(o, { id: uid('o'), baru: 1, by: u().name, status: 'Prospek', verifikasi: 'Belum Diverifikasi' }); W.outlets = [o, ...W.outlets]; }
      save();
      const b = d.backTo; if (b && drafts[b.id]) { setOutlet(drafts[b.id], b.k, o); return { to: b.hash, msg: `${o.nama} ${old ? 'dilengkapi' : 'ditambahkan'} dan dipilih` }; } return { to: '/outlet/' + o.id, msg: old ? `Data ${o.nama} diperbarui` : `${o.nama} ditambahkan` };
    },
    journey(v, d) {
      const old = S.journey.find(j => j.id === d.ref), visit = v.jenis === K.JENIS[1], o = visit ? outletOf(v) : null, baru = !visit && v.lokasi === K.AREA_BARU;
      const j = { id: old ? old.id : uid('jp'), pic: u().rowName, jenis: v.jenis, tgl: v.tgl, outletId: o ? o.id : '', outlet: o ? o.nama : '', lokasi: o ? C.titleCase(o.kota) || o.area : baru ? C.titleCase(v.areaBaru.trim()) : v.lokasi, ket: v.ket.trim(), at: stamp(), ...(baru || (old && old.baru && old.lokasi === v.lokasi) ? { baru: 1 } : {}) };
      W.journey = old ? W.journey.map(x => (x.id === old.id ? j : x)) : [...W.journey, j]; save(); showWeek(v.tgl); return { to: '/journey', msg: old ? 'Rencana diperbarui' : 'Rencana disimpan' };
    },
    async klaim(v, d) {
      const old = S.klaim.find(k => k.id === d.ref && K.klaimState(k) === 'tolak'), admin = K.isAdmin(u());
      const by = admin ? v.by : u().rowName, items = [];
      for (const [i, x] of v.baris.entries()) items.push({ tgl: x.tgl, perlu: x.perlu.trim(), nilai: num(x.nilai), bukti: x.bukti instanceof File ? await keepDoc(x.bukti, 'BUKTI KLAIM', { outlet: `${by} ${i + 1}` }, x.tgl) : x.bukti || null });
      const k = { id: old ? old.id : uid('kl'), by, ...(admin ? { via: 'Admin Utama' } : {}), at: stamp(), items, acc: {}, rev: old ? (old.rev || 0) + 1 : 0 };
      W.klaim = old ? W.klaim.map(x => (x.id === old.id ? k : x)) : [k, ...W.klaim]; save(); Object.assign(klaimUi(), { from: '', to: '', st: '', by: '' });
      return { to: '/klaim', msg: 'Klaim terkirim, menunggu persetujuan' };
    },
    /* Head Office mengunggah bukti transfer. Namanya selalu "Head Office", juga di nama file. */
    async transfer(v, d) {
      const old = S.klaim.find(k => k.id === d.ref); if (!old || !K.canTransfer(u()) || !/^(setuju|bayar)$/.test(K.klaimState(old))) return { to: '/klaim', msg: 'Klaim ini belum bisa ditransfer' };
      const bukti = await keepDoc(v.bukti, 'BUKTI TRANSFER KLAIM', { outlet: old.by }, v.tgl, old.bukti);
      W.klaim = W.klaim.map(k => (k.id === old.id ? { ...k, bukti, tglBayar: v.tgl, kirimAt: stamp() } : k)); save(); return { to: '/klaim/' + old.id, msg: 'Bukti transfer terkirim ke ' + C.titleCase(picShort(old.by)) };
    },
    realisasi(v, d) {
      const old = S.journey.find(j => j.id === d.ref); if (!old || old.jadi === 'ya') return { to: '/journey', msg: 'Rencana tidak ditemukan' };
      const { alasan, lapor, jadi, ...plan } = old; W.journey = W.journey.map(x => (x.id === old.id ? { ...plan, jadi: 'tidak', alasan: v.alasan.trim(), lapor: stamp() } : x));
      if (v.ulang) W.journey = [...W.journey, { ...plan, id: uid('jp'), demo: 0, tgl: v.ulang, at: stamp() }];
      save(); return { to: '/journey', msg: v.ulang ? 'Dicatat dan dijadwalkan ulang' : 'Tercatat tidak terealisasi' };
    },
    /* Bukti Visit: rencana yang dipilih menjadi Terealisasi. Lanjutan dan kunjungan baru masuk Journey Plan hari itu (luar: 1).
     * Bila outletnya ternyata punya rencana hari itu, rencana itulah yang terealisasi. */
    async visit(v, d) {
      await restamp(d); const bebas = /^(lanjut|baru)$/.test(v.rencana), edit = d.ref && S.journey.find(j => j.id === d.ref), c = C.clean(C.FORMS.visit, v), name = id => (W.outlets.find(o => o.id === id) || {}).nama || '';
      const at = v.foto.old ? null : shotAt(v.foto), tgl = at ? C.localDay(at) : edit && edit.tglReal, reg = bebas && W.outlets.find(o => o.id === v.outlet);
      const same = bebas && !edit && reg ? S.journey.find(j => !j.luar && !j.jadi && j.tgl === tgl && j.outletId === reg.id) : null, luar = bebas && !same, old = edit || same || (bebas ? null : S.journey.find(j => j.id === v.rencana));
      if (!luar && !old) return { to: '/journey', msg: 'Rencana tidak ditemukan' };
      const kegiatan = list(c.kegiatan).map(x => (x === 'Lainnya' ? c.lain.trim() : x)), catatan = String(c.catatan || '').trim(), from = v.rencana === 'lanjut' && !edit ? S.journey.find(j => j.id === v.lanjut) : null;
      const { alasan, status, temuan, hasil, kegiatan: k0, catatan: c0, ditemui, ...base } = old || {};
      const j = { ...base, ...(luar ? { id: old ? old.id : uid('jv'), pic: u().rowName, luar: 1, tgl, jenis: old && v.rencana === 'lanjut' ? old.jenis : reg ? 'Kunjungan outlet' : 'Kunjungan', outletId: reg ? reg.id : '', outlet: reg ? reg.nama : '', lokasi: reg ? C.titleCase(reg.kota || '') || reg.area || '' : String(v.outlet_n || '').trim(), at: old ? old.at : stamp() } : {}),
        ...(from ? { lanjut: from.id, lanjutTgl: from.tglReal || from.tgl } : {}),
        jadi: 'ya', tglReal: tgl, lapor: stamp(), ...(at ? { jam: at.toISOString(), foto: await keep(v.foto, 1000), gps: await gpsOf(v.foto) } : {}),
        kegiatan, catatan, hasil: [kegiatan.join(', '), catatan].filter(Boolean).join('. '), ...(c.ditemui ? { ditemui: c.ditemui.trim() } : {}),
        ...(list(c.temuan).length ? { temuan: c.temuan.map(id => ({ id, nama: name(id) })) } : {}), ...(c.status ? { status: c.status } : {}) };
      W.journey = old ? W.journey.map(x => (x.id === old.id ? j : x)) : [...W.journey, j];
      if (c.status && j.outletId) W.outlets = W.outlets.map(x => (x.id === j.outletId ? { ...x, status: c.status } : x));
      save(); showWeek(j.tgl); return { to: '/journey/' + j.id, msg: edit ? 'Bukti visit diperbarui' : same ? 'Rencana hari ini di outlet ini terealisasi' : !luar ? 'Rencana terealisasi' : from ? 'Lanjutan kunjungan tercatat' : 'Kunjungan baru tercatat' };
    },
    async ajuposm(v) {
      const c = C.clean(C.FORMS.ajuposm, v), o = outletOf(v), r = { id: uid('r'), by: u().rowName, at: stamp(), outlet: o.nama, kota: o.kota, area: o.area, butuh: c.butuh, alasan: c.alasan, items: [] };
      if (c.sumber) Object.assign(r, { state: 'tunggu', baru: { nama: c.nama.trim().toUpperCase(), kategori: c.kategori, satuan: c.satuan, qty: num(c.qty), harga: num(c.harga) }, foto: await keep(c.foto) });
      else Object.assign(r, { state: 'siap', items: itemsOf(c.posm) });
      W.posmReq = [r, ...W.posmReq]; save(); return { to: '/posm/ajuan', msg: 'Pengajuan PoSM terkirim' };
    },
    posmmasuk(v) {
      let p = W.posm.find(x => x.nama === v.barang);
      if (!p) { p = { id: uid('b'), kode: v.kode.trim().toUpperCase(), nama: v.nama.trim().toUpperCase(), kategori: v.kategori, satuan: v.satuan, harga: 0, beredar: 0, stok: 0, icon: v.kategori === 'Merchandise' ? 'gift' : 'package' }; W.posm = [p, ...W.posm]; }
      W.posm = W.posm.map(x => (x.id === p.id ? { ...x, stok: x.stok + num(v.qty), harga: num(v.harga) || x.harga } : x));
      W.posmLog = [{ id: uid('l'), posm: p.id, jenis: 'Masuk (Produksi)', qty: num(v.qty), tgl: v.tgl, gudang: v.gudang, ke: '', by: u().name, catatan: v.catatan || '' }, ...W.posmLog]; save(); return { to: '/posm/riwayat', msg: 'Barang masuk dicatat' };
    },
    posmkeluar(v) { const p = W.posm.find(x => x.nama === v.barang), back = /Retur/.test(v.jenis); move(p.id, num(v.qty), back, { jenis: v.jenis, tgl: v.tgl, gudang: v.gudang, inv: v.inv || '', ke: v.tipe === 'Outlet' ? v.outlet_n : v.penerima, catatan: v.catatan || '' }); save(); return { to: '/posm/riwayat', msg: back ? 'Retur dicatat' : 'Barang keluar dicatat' }; },
    jadwal(v) { const s = spgByName(v.spg), o = outletOf(v), x = K.expandJadwal(v, W.jadwal.filter(j => j.spg === s.id)), set = uid('g'), at = stamp(); W.jadwal = [...W.jadwal, ...x.rows.map(j => ({ id: uid('j'), set, spg: s.id, outletId: o.id, outlet: o.nama, kota: o.kota, ...j, catatan: v.catatan || '', by: u().rowName, at }))]; save(); return { to: '/kerja/jadwal', msg: `${x.rows.length} jadwal ${C.titleCase(s.name)} disimpan` }; },
    target(v) { const s = spgByName(v.spg); W.target[s.id + '|' + month()] = { btl: num(v.btl), rp: num(v.rp) }; save(); return { to: '/kerja/spg/' + s.id, msg: 'Target disimpan' }; },
    /* Jam absen sama dengan jam yang tertulis di foto. */
    async masuk(v) { const o = outletOf(v), harga = Object.fromEntries(Object.entries(v.harga || {}).filter(([, n]) => num(n)).map(([k, n]) => [k, num(n)])), a = { id: uid('a'), spg: workId(), outletId: o.id, outlet: o.nama, kota: o.kota, tgl: C.localDay(shotAt(v.fArea)), masuk: shotAt(v.fArea).toISOString(), keluar: '', stok: Object.fromEntries(Object.entries(v.stok).map(([k, n]) => [k, num(n)])), harga, activity: v.activity, ket: v.ket || '', foto: { 'Foto masuk': await keep(v.fArea, 1000) }, gps: { masuk: await gpsOf(v.fArea) } }; W.harga[o.id] = { ...W.harga[o.id], ...harga }; W.absen = [a, ...W.absen]; save(); return { to: '/kerja/laporan/' + a.id, msg: 'Absen masuk tercatat' }; },
    async jual(v) { const a = K.openShift(S, workId()); W.sales = [{ id: uid('s'), shift: a.id, spg: a.spg, outletId: a.outletId, outlet: a.outlet, tgl: today(), at: stamp(), produk: v.produk, qty: num(v.qty), harga: num(v.harga), foto: await keep(v.foto, 1000), gps: await gpsOf(v.foto) }, ...W.sales]; save(); return { to: workHome(), msg: 'Penjualan tercatat' }; },
    async pulang(v) { const a = K.openShift(S, workId()), foto = { ...a.foto, 'Foto keluar': await keep(v.fArea, 1000) }, gps = { ...a.gps, keluar: await gpsOf(v.fArea) }; W.absen = W.absen.map(x => (x.id === a.id ? { ...x, keluar: shotAt(v.fArea).toISOString(), stokAkhir: v.stok || {}, konsumen: num(v.konsumen), sampling: v.sampling || {}, kompetitor: v.kompetitor || '', catatan: v.catatan || '', foto, gps } : x)); save(); if (ui.lap) ui.lap.tab = ''; return { to: '/kerja/laporan/' + a.id, msg: 'Absen keluar tercatat' }; },
    async event(v) {
      const c = C.clean(C.FORMS.event, v), o = outletOf(v), t = C.FORMS.event.totals(v);
      const notes = Object.fromEntries([['Support', c.support], ['Total botol sampling', t[0][1] ? t[0][1] + ' botol' : ''], ['Total botol support', t[1][1] ? t[1][1] + ' botol' : ''], ['Total budgeting event', t[3][1] ? rp(t[3][1]) : ''], ['Keterangan', c.ket]].filter(p => p[1]));
      W.events = [{ kind: 'event', id: uid('ev'), name: c.nama, master: c.pic, leader: c.pic, area: c.provinsi, city: c.kota, outlet: o.nama, date: c.tanggal, guest: c.guest, regular: c.spgReguler || [], photo: await keep(c.flyer, 900), notes, fresh: stamp() }, ...W.events]; save();
    },
    /* SPG baru mulai sebagai Probation; menjadi Reguler lewat pengajuan status. Data pribadi (KTP, KK, alamat, rekening, kontak) tidak disimpan di browser. */
    async spg(v) { if (u() && u().role === 'spg') { W.formSpg = { ...W.formSpg, [u().id]: today() }; return void save(); } W.spgs = [{ kind: 'spg', id: uid('spg'), name: v.panggilan, fullName: v.nama, area: [v.area], city: v.kota, leader: [v.leader], status: 'Aktif', sub: 'Probation', joined: v.masuk, photo: await keep(v.fBody || v.fProfil, 900), fresh: stamp() }, ...W.spgs]; if (u()) save(); else store.set('work', W); }
  };
  const itemsOf = x => Object.entries(x || {}).filter(([, n]) => num(n)).map(([id, n]) => ({ id, nama: (W.posm.find(p => p.id === id) || { nama: id }).nama, qty: num(n) }));
  function move(id, qty, back, more) {
    W.posm = W.posm.map(p => (p.id === id ? { ...p, stok: p.stok + (back ? qty : -qty), beredar: Math.max(0, num(p.beredar) + (back ? -qty : qty)) } : p));
    W.posmLog = [{ id: uid('l'), posm: id, qty, by: u().name, ...more }, ...W.posmLog];
  }

  const setReq = (id, more) => { W.posmReq = W.posmReq.map(r => (r.id === id ? { ...r, ...more, done: stamp() } : r)); save(); };
  const oldFile = (name, src = '') => Object.assign(new File([], name), { old: 1, src });
  const openForm = (id, v, more) => { drafts[id] = { v, errors: {}, sent: null, ...more }; (more && more.hop ? h.hop : go)('/forms/' + id); };
  /* Admin Utama memilih atas nama siapa keputusannya dicatat. */
  const askKey = m => (K.isAdmin(u()) && m ? `<form id="askForm"><h3>Atas nama</h3><div class="chips wrap">${K.openKeys(u(), m).map((x, i) => `<label class="chip" aria-pressed="${!i}"><input class="sr" type="radio" name="key" value="${x}"${i ? '' : ' checked'}>${K.APPROVER_NAMES[x]}</label>`).join('')}</div></form>` : '');
  const keyOf = () => { const e = $('#askForm input[name="key"]:checked'); return e ? e.value : K.approver(u()); };
  const via = () => (K.isAdmin(u()) ? 'Admin Utama' : '');
  const why = (title, act, id, m) => openSheet(title, `${askKey(m)}<div class="fld" style="margin-top:4px"><label for="why">Alasan penolakan</label><p class="help">Alasan ini tampil di akun pengaju.</p><textarea class="inp" id="why"></textarea><p class="err" id="whyErr" role="alert" hidden>Tulis alasannya dahulu.</p></div>`, `<button type="button" class="btn" data-act="close">Batal</button><button type="button" class="btn p" data-act="${act}" data-id="${id}">Tolak</button>`);
  const reason = () => { const t = $('#why').value.trim(); if (!t) { $('#whyErr').hidden = false; $('#why').focus(); } return t; };
  function approve(id, ok, text, key) {
    const old = W.memos.find(m => m.id === id), next = K.openKeys(u(), old).includes(key) ? K.decide(old, key, ok, text, stamp(), via()) : old; if (next === old) return;
    W.memos = W.memos.map(m => (m.id === id ? next : m));
    const items = itemsOf(next.posm); if (K.memoState(next) === 'setuju' && items.length && !W.posmReq.some(r => r.memo === id)) W.posmReq = [{ id: uid('r'), memo: id, by: next.pic, at: stamp(), state: 'siap', items, outlet: next.outlet, kota: next.kota, area: next.area, butuh: next.ev ? next.ev.tglEvent : '', alasan: 'Dari memo recon ' + next.no }, ...W.posmReq];
    save(); h.render(true); toast(ok ? (K.memoState(next) === 'setuju' ? 'Memo disetujui' : 'Persetujuan Anda dicatat') : 'Memo ditolak');
  }
  const askOk = (title, act, id, m) => openSheet(title, askKey(m), `<button type="button" class="btn" data-act="close">Batal</button><button type="button" class="btn p" data-act="${act}" data-id="${id}">Setujui</button>`);

  /* ---------- pengajuan status SPG ---------- */
  const waiting = id => S.statusReq.find(q => q.spg === id && K.memoState(q) === 'tunggu');
  const mySpg = () => h.of('spg').filter(r => K.canPropose(u(), r));
  const move2 = q => `<span class="chg">${h.badge(q.dari)}${icon('chevron-right')}${h.badge(q.ke)}</span>`;
  function decideStatus(id, ok, text, key) {
    const old = W.statusReq.find(q => q.id === id), next = old && K.openKeys(u(), old).includes(key) ? K.decide(old, key, ok, text, stamp(), via()) : old; if (next === old) return;
    W.statusReq = W.statusReq.map(q => (q.id === id ? next : q)); save(); h.render(true);
    toast(!ok ? 'Pengajuan status ditolak' : K.memoState(next) === 'setuju' ? `${C.titleCase(next.nama)} sekarang ${next.ke}` : 'Persetujuan Anda dicatat');
  }
  function sheetStatus(id) {
    const r = h.of('spg').find(x => x.id === id); if (!r || !K.canPropose(u(), r)) return; const now = K.spgStatus(r);
    openSheet('Ajukan perubahan status', `<div class="stnow">${who(r, { kind: 'spg', cls: 'big', only: true })}<span class="g"><b>${esc(C.titleCase(r.name))}</b><small>Status sekarang</small></span>${h.badge(now)}</div><form id="askForm"><h3>Status baru</h3><div class="chips wrap">${K.SPG_STATUS.filter(s => s !== now).map(s => `<label class="chip" aria-pressed="false"><input class="sr" type="radio" name="ke" value="${s}">${s === 'Cut Off' ? 'Cut Off (nonaktif)' : s}</label>`).join('')}</div></form>
      <div class="fld"><label for="why">Alasan</label><textarea class="inp" id="why"></textarea><p class="err" id="whyErr" role="alert" hidden></p></div><p class="muted small">Status berubah setelah disetujui Benny, Andreas, dan Head Office.</p>`, `<button type="button" class="btn" data-act="close">Batal</button><button type="button" class="btn p" data-act="ajustatus2" data-id="${esc(id)}">Kirim pengajuan</button>`);
  }
  const statusTabs = page => { const n = S.statusReq.filter(q => (K.approver(u()) || K.isAdmin(u()) ? needMe(q) : K.memoState(q) === 'tunggu')).length; return `<div class="thead"><div class="chips"><a class="chip" href="#/spg"${page ? '' : ' aria-current="true"'}>Daftar SPG</a><a class="chip" href="#/spg/status"${page ? ' aria-current="true"' : ''}>Pengajuan status${n ? ` <b class="n">${n}</b>` : ''}</a></div>${h.canFill('spg') ? h.addBtn('forms/spg', 'Tambah SPG') : ''}</div>`; };
  /* Kartu di profil SPG: status sekarang, tombol ajukan, dan pengajuan yang sedang berjalan. */
  function statusCard(r, atas) {
    const q = waiting(r.id), can = K.canPropose(u(), r);
    if (!q && !can) {
      if (u().role !== 'pic') return '';
      const lead = [].concat(r.leader || []).map(n => String(n).split(' - ')[0]).filter(Boolean).join(', '), t = `<p class="muted">Perubahan status SPG ini diajukan oleh PIC Leader${lead ? `, yaitu <b>${esc(lead)}</b>` : '-nya'}.</p>`;
      return atas ? `<div class="stm">${t}</div>` : `<section class="card stc"><span class="mh"><h2>Status SPG</h2>${h.badge(K.spgStatus(r))}</span>${t}</section>`;
    }
    /* Di HP kartunya jauh di bawah foto dan data, jadi isinya dipasang tepat di bawah nama. */
    if (atas) return `<div class="stm">${q ? `<p class="muted">Menunggu persetujuan menjadi ${esc(q.ke)}.</p><a class="btn full" href="#/spg/status">Lihat pengajuan</a>` : `<button type="button" class="btn p full" data-act="ajustatus" data-id="${esc(r.id)}">${icon('pencil')}Ajukan perubahan status</button>`}</div>`;
    return `<section class="card stc"><span class="mh"><h2>Status SPG</h2>${h.badge(K.spgStatus(r))}</span>${q ? `<p class="muted">Menunggu persetujuan menjadi ${esc(q.ke)}.</p><a class="btn full" href="#/spg/status">Lihat pengajuan</a>` : `<button type="button" class="btn full" data-act="ajustatus" data-id="${esc(r.id)}">${icon('pencil')}Ajukan perubahan status</button>`}</section>`;
  }
  function statusReqCard(q) {
    const st = K.memoState(q), no = Object.entries(q.acc || {}).find(([, a]) => a && a.ok === false);
    return `<div class="card req sreq"><span class="mh"><span class="dt2">${esc(day(q.at))}${demo(q)}</span>${pill(q)}</span>${who(spgRow(q.spg) || q.nama, { kind: 'spg', from: 'spg', cls: 'big', sub: C.titleCase(q.area) })}${move2(q)}<p>${esc(q.alasan)}</p>${no ? `<p class="note">Ditolak ${esc(K.APPROVER_NAMES[no[0]])}${no[1].via ? ' oleh ' + esc(no[1].via) : ''}: ${esc(no[1].why)}</p>` : ''}
      <span class="signs">${signs(q)}</span><span class="by">${who(q.by, { from: 'spg', sub: q.via ? 'Diajukan oleh ' + q.via : 'Yang mengajukan' })}</span>${needMe(q) ? `<div class="btns"><button type="button" class="btn" data-act="stno" data-id="${q.id}">${icon('x')}Tolak</button><button type="button" class="btn p" data-act="stok" data-id="${q.id}">${icon('check')}Setujui</button></div>` : ''}</div>`;
  }
  function viewStatus() {
    const s = (ui.stq = ui.stq || { tab: '' }), key = K.approver(u()) || K.isAdmin(u()), all = S.statusReq.slice().sort((a, b) => (a.at < b.at ? 1 : -1)), is = x => q => K.memoState(q) === x, T = { perlu: needMe, tunggu: is('tunggu'), setuju: is('setuju'), tolak: is('tolak') };
    const tabs = [['', 'Semua', all.length], ...(key ? [['perlu', 'Perlu keputusan Anda']] : []), ['tunggu', 'Menunggu'], ['setuju', 'Disetujui'], ['tolak', 'Ditolak']].map(([v, l, n]) => [v, l, n != null ? n : all.filter(T[v]).length]), qs = all.filter(q => !s.tab || T[s.tab](q));
    const mine = u().role === 'pic' ? mySpg().sort((a, b) => (norm(b.status) === 'aktif') - (norm(a.status) === 'aktif') || a.name.localeCompare(b.name)) : [];
    shell({ title: 'SPG Directory', active: 'spg', body: `${statusTabs('status')}${u().role === 'pic' ? `<section class="sec first"><div class="sec-h"><h2>SPG Anda</h2></div>${mine.length ? `<div class="grid g-list">${mine.map(r => `<div class="row lk1">${who(r, { kind: 'spg', from: 'spg', only: true, cls: 'big' })}<span class="g"><b>${esc(C.titleCase(r.name))}</b>${h.badge(K.spgStatus(r))}</span>${waiting(r.id) ? '<span class="tag">Menunggu</span>' : `<button type="button" class="btn sm" data-act="ajustatus" data-id="${esc(r.id)}">Ajukan</button>`}</div>`).join('')}</div>` : '<p class="muted">Belum ada SPG dengan Anda sebagai PIC Leader.</p>'}</section><div class="sec-h" style="margin-top:22px"><h2>Pengajuan</h2></div>` : ''}${chips('stq', tabs, s.tab)}${qs.length ? `<div class="cols stack">${qs.map(statusReqCard).join('')}</div>` : empty('Tidak ada pengajuan di sini', 'Pengajuan perubahan status SPG akan tampil di sini.', 'user-round')}` });
  }
  /* Outlet dari SPG dibuka lagi dengan isian yang sudah ada, lalu dilengkapi PIC Leader. */
  function completeOutlet(o, backTo) { const a = u().area, v = { area: o.area || a[0] || '' }; ['nama', 'type', 'alamat', 'kota', 'provinsi', 'picOutlet', 'jabatan', 'hpPic', 'ig', 'web', 'maps'].forEach(k => { v[k] = o[k] || ''; }); openForm('outlet', v, { ref: o.id, backTo: backTo || { hash: '/outlet/' + o.id } }); }
  const lapInfo = a => { const p = spgRow(a.spg) || {}; return [C.titleCase(p.name || ''), picShort(leaderOf(a.spg)[0]) || 'Belum diatur']; };
  const lapEnd = a => !!a.keluar && (ui.lap || {}).tab !== 'start';
  const lapText = id => { const a = S.absen.find(x => x.id === id); return K.reportText(S, a, lapEnd(a), ...lapInfo(a)); };
  const ACT = {
    wtab(el) { const { key, v } = el.dataset; if (key === 'memo') ui.memo.tab = v; if (key === 'mview') ui.memo.view = v; if (key === 'posmkat') ui.posm.kat = v; if (key === 'kerja') ui.kerja.area = v; if (key === 'lap') ui.lap.tab = v; if (key === 'jst') ui.journey.st = v; if (key === 'kst') ui.klaim.st = v; if (key === 'absen') ui.absen.area = v; if (key === 'izst') ui.absen.st = v; if (key === 'och') Object.assign(ui.outlet, { ch: v, n: STEP }); if (key === 'stq') ui.stq.tab = v; h.redraw(); const b = $$('[data-act="wtab"]').find(x => x.dataset.key === key && x.dataset.v === v); if (b) { b.focus({ preventScroll: true }); b.scrollIntoView({ block: 'nearest', inline: 'center' }); } },
    approve(el) { const id = el.dataset.id; if (K.isAdmin(u())) askOk('Setujui memo recon', 'approve2', id, W.memos.find(m => m.id === id)); else approve(id, true, '', K.approver(u())); },
    approve2(el) { const id = el.dataset.id, key = keyOf(); closeDialog(() => approve(id, true, '', key)); },
    deny: el => why('Tolak memo recon', 'deny2', el.dataset.id, W.memos.find(m => m.id === el.dataset.id)),
    deny2(el) { const t = reason(), id = el.dataset.id, key = keyOf(); if (t) closeDialog(() => approve(id, false, t, key)); },
    ajustatus: el => sheetStatus(el.dataset.id),
    ajustatus2(el) {
      const id = el.dataset.id, ke = ($('#askForm input[name="ke"]:checked') || {}).value, alasan = $('#why').value.trim(), e = $('#whyErr'), r = h.of('spg').find(x => x.id === id);
      if (!ke || !alasan) { e.textContent = ke ? 'Tulis alasannya dahulu.' : 'Pilih status barunya dahulu.'; e.hidden = false; return; }
      if (!r || !K.canPropose(u(), r) || waiting(id)) return;
      W.statusReq = [{ id: uid('q'), spg: id, nama: r.name, by: u().rowKind === 'pic' || u().role === 'pic' ? u().rowName : list(r.leader)[0] || '', ...(via() ? { via: via() } : {}), area: list(r.area)[0] || '', dari: K.spgStatus(r), ke, alasan, at: stamp(), acc: {} }, ...W.statusReq];
      save(); closeDialog(() => { go('/spg/status'); h.render(true); toast('Pengajuan status terkirim'); });
    },
    stok(el) { const id = el.dataset.id; if (K.isAdmin(u())) askOk('Setujui status SPG', 'stok2', id, W.statusReq.find(q => q.id === id)); else decideStatus(id, true, '', K.approver(u())); },
    stok2(el) { const id = el.dataset.id, key = keyOf(); closeDialog(() => decideStatus(id, true, '', key)); },
    stno: el => why('Tolak perubahan status', 'stno2', el.dataset.id, W.statusReq.find(q => q.id === el.dataset.id)),
    stno2(el) { const t = reason(), id = el.dataset.id, key = keyOf(); if (t) closeDialog(() => decideStatus(id, false, t, key)); },
    wakil(el) { const f = el.dataset.form, v = {}; preset(f, v); openForm(f, v, { backTo: { hash: f === 'izin' ? '/absensi/spg/' + workId() : workHome() } }); },
    xls(el) { const m = S.memos.find(x => x.id === el.dataset.id); excel([m]); },
    xlslist() { const ms = memoPick(), pick = ui.memo.view === 'daftar' ? selected(ms) : []; excel(pick.length ? pick : ms); },
    mpic(el) { const s = memoUi(), v = el.dataset.v; s.pic = s.pic === v ? '' : v; h.redrawDir(b => b.dataset.act === 'mpic' && b.dataset.v === v); },
    mreset() { Object.assign(ui.memo, { q: '', outlet: '', pic: '', from: '', to: '' }); h.redraw('#q'); },
    async opendoc(el) { const url = URL.createObjectURL(await (await fetch(img(el.dataset.src))).blob()); window.open(url, '_blank', 'noopener'); setTimeout(() => URL.revokeObjectURL(url), 6e4); },
    finance(el) { const m = S.memos.find(x => x.id === el.dataset.id), f = m.fin || {}, t = x => (C.isEmpty(x) ? '' : String(x)); openForm('finance', { merch: t(m.merch), spg: t(f.spg), klaim: t(f.klaim), tgl: f.tgl || '', terkirim: f.terkirim || '', terbayar: f.terbayar || '', ...(f.surat ? { surat: oldFile(f.surat.name) } : {}), ...(f.bukti ? { bukti: oldFile(f.bukti.name) } : {}) }, { ref: m.id }); },
    hasil(el) { const m = S.memos.find(x => x.id === el.dataset.id); openForm('hasil', { actEvent: num(m.actEvent) ? String(m.actEvent) : '', act: num(m.act) ? String(m.act) : '', hasil: m.hasil || '' }, { ref: m.id }); },
    fixmemo(el) { const m = S.memos.find(x => x.id === el.dataset.id), v = { ...(m.ev || {}), outlet: m.outletId, outlet_n: m.outlet, botol: { ...m.botol }, posm: { ...m.posm } }; if (K.contractReady(m)) v.kAuto = '1'; if (m.ev) v.flyer = oldFile('Flyer sebelumnya'); if (K.isAdmin(u())) Object.assign(v, { admin: '1', pic: m.pic }); ['jenis', 'tgl', 'no', 'kontrak', 'trade', 'mulai', 'selesai', 'target', 'agree', 'event', 'subject', 'fresh', 'merch', 'targetJual', 'actEvent', 'act', 'hasil'].forEach(k => { v[k] = m[k] == null ? '' : String(m[k]); }); v.jenis = list(m.jenis); openForm('memo', v, { ref: m.id }); },
    ubahkontrak() { const d = h.current(); d.v.kAuto = ''; h.saveDraft(d.id); h.redraw('#f-no'); toast('Data kontrak bisa diubah di langkah berikutnya'); },
    lengkapi: el => completeOutlet(S.outlets.find(o => o.id === el.dataset.id)),
    salinlap(el) { copy(lapText(el.dataset.id), 'Laporan disalin'); },
    wal(el) { window.open('https://wa.me/?text=' + encodeURIComponent(lapText(el.dataset.id)), '_blank', 'noopener'); },
    posm: el => h.go('/posm/' + encodeURIComponent(el.dataset.id)),
    askposm(el) { const id = el.dataset.id; closeDialog(() => openForm('ajuposm', { posm: { [id]: 1 } })); },
    posmbaru: () => openForm('ajuposm', { sumber: 'Barang baru', nama: ui.posm ? ui.posm.q : '' }),
    reqno: el => why('Tolak pengajuan PoSM', 'reqno2', el.dataset.id),
    reqno2(el) { const t = reason(), id = el.dataset.id; if (t) closeDialog(() => { setReq(id, { state: 'tolak', why: t }); h.render(true); }); },
    reqok(el) { const r = W.posmReq.find(x => x.id === el.dataset.id), b = r.baru; W.posm = [{ id: uid('b'), kode: 'BARU', nama: b.nama, kategori: b.kategori, satuan: b.satuan, harga: b.harga, beredar: 0, stok: 0, icon: b.kategori === 'Merchandise' ? 'gift' : 'package' }, ...W.posm]; setReq(r.id, { state: 'setuju' }); h.render(true); toast('Disetujui dan masuk PoSM Inventory'); },
    reqout(el) {
      const r = W.posmReq.find(x => x.id === el.dataset.id), kurang = r.items.find(i => { const p = W.posm.find(x => x.id === i.id); return !p || p.stok < i.qty; });
      if (kurang) return toast(`Stok ${C.titleCase(kurang.nama)} tidak cukup`);
      r.items.forEach(i => move(i.id, i.qty, false, { jenis: 'Keluar (INV)', tgl: today(), gudang: 'Solo', ke: r.outlet })); setReq(r.id, { state: 'keluar' }); h.render(true); toast('PoSM dikeluarkan dan stok berkurang');
    },
    plan(el) { const v = { ...(el.dataset.name ? { spg: el.dataset.name } : {}) }, o = el.dataset.outlet && S.outlets.find(x => x.id === el.dataset.outlet); if (o) Object.assign(v, { outlet: o.id, outlet_n: o.nama }); preset('jadwal', v); openForm('jadwal', v); },
    addslot() { const d = h.current(), s = d.v.slots; d.v.slots = [...s, K.nextSlot(s[s.length - 1], d.v.pola)]; h.saveDraft(d.id); h.redraw(); const a = $$('[data-slot]').find(x => x.dataset.slot === String(s.length)); a.focus({ preventScroll: true }); a.closest('.slot').scrollIntoView({ block: 'center' }); },
    delslot(el) { const d = h.current(), i = Number(el.dataset.i); d.v.slots = d.v.slots.filter((_, k) => k !== i); delete d.errors.slots; h.saveDraft(d.id); h.redraw('[data-act="addslot"]'); },
    hari(el) { const d = h.current(), i = Number(el.dataset.i), k = Number(el.dataset.d); d.v.slots = d.v.slots.map((s, n) => { if (n !== i) return s; const on = s.hari || K.HARI.map((_, q) => q); return { ...s, hari: on.includes(k) ? on.filter(q => q !== k) : [...on, k].sort() }; }); delete d.errors.slots; h.saveDraft(d.id); h.redraw(`[data-act="hari"][data-i="${i}"][data-d="${k}"]`); },
    batalj(el) { const j = S.jadwal.find(x => x.id === el.dataset.id); if (!j) return; const n = j.set ? upcoming().filter(x => x.set === j.set).length : 1; openSheet('Batalkan jadwal ini?', `<p>${esc(C.titleCase((spgRow(j.spg) || {}).name || ''))}, ${esc(j.outlet)}<br>${esc(fmt(j.tgl, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }))}, ${esc(j.mulai)}–${esc(j.selesai)}</p><p class="muted">Jadwal ini juga hilang dari akun SPG.</p>`, `${n > 1 ? `<button type="button" class="btn" data-act="batalj2" data-id="${esc(j.id)}" data-all="1">Batalkan semua ${n} jadwal</button>` : '<button type="button" class="btn" data-act="close">Kembali</button>'}<button type="button" class="btn p" data-act="batalj2" data-id="${esc(j.id)}">Batalkan ${n > 1 ? 'tanggal ini' : 'jadwal'}</button>`); },
    batalj2(el) { const j = S.jadwal.find(x => x.id === el.dataset.id), all = el.dataset.all; closeDialog(() => { if (!j || !h.canFill('jadwal')) return; const n = W.jadwal.length; W.jadwal = W.jadwal.filter(x => !(x.id === j.id || (all && j.set && x.set === j.set && x.tgl >= today()))); save(); h.redraw(); toast(`${n - W.jadwal.length} jadwal dibatalkan`); }); },
    delfound(el) { const d = h.current(); d.v.temuan = d.v.temuan.filter(x => x !== el.dataset.v); h.saveDraft(d.id); h.redraw('#f-temuan'); },
    jweek(el) { const s = journeyUi(), n = Number(el.dataset.d); if (n) { const [a, b] = K.weekOf(K.addDays(s.from, n * 7)); Object.assign(s, { from: a, to: b }); } else showWeek(today()); h.redraw(); const b = $$('[data-act="jweek"]').find(x => x.dataset.d === el.dataset.d); if (b) b.focus({ preventScroll: true }); },
    jpic(el) { const s = journeyUi(), v = el.dataset.v; s.pic = s.pic === v ? '' : v; h.redrawDir(b => b.dataset.act === 'jpic' && b.dataset.v === v); },
    jplan(el) { const s = journeyUi(), day = el.dataset.tgl || (s.from > today() ? s.from : today()), v = { tgl: day }; openForm('journey', v, { backTo: { hash: '/journey' } }); },
    jedit(el) { const j = S.journey.find(x => x.id === el.dataset.id); if (!j) return; openForm('journey', { jenis: j.jenis, tgl: j.tgl, ket: j.ket, ...(j.outletId ? { outlet: j.outletId, outlet_n: j.outlet } : { lokasi: j.lokasi }) }, { ref: j.id, backTo: { hash: '/journey' } }); },
    jreal(el) { const j = S.journey.find(x => x.id === el.dataset.id); if (j) openForm('realisasi', { alasan: j.alasan || '' }, { ref: j.id, backTo: { hash: '/journey' } }); },
    vmode(el) { const d = h.current(), k = el.dataset.v; if (d.v.mode !== k) { visitReset(d.v); d.errors = {}; d.v.mode = k; if (k === 'baru') d.v.rencana = 'baru'; restamp(d); h.saveDraft(d.id); } h.redraw(`[data-act="vmode"][data-v="${k}"]`); if (k === 'baru' && !d.v.outlet) ACT.pickoutlet({ dataset: { k: 'outlet' } }); },
    vmore() { h.current().v.semua = 1; h.redraw(); },
    pickplan: el => pickVisit(el, pickPlan), picklast: el => pickVisit(el, pickLast),
    /* Dari kartu Journey Plan: rencana yang belum selesai langsung membuka kamera, yang sudah selesai dibuka untuk diubah. */
    jvisit(el) {
      const j = S.journey.find(x => x.id === el.dataset.id); if (!j) return;
      if (j.jadi !== 'ya') { const d = { id: 'visit', v: {}, errors: {}, sent: null }; pickPlan(d, j.id); return h.quickCam('visit', d); }
      const std = C.FORMS.visit.steps[0].fields.find(f => f.k === 'kegiatan').opts, ks = list(j.kegiatan), lain = ks.find(x => !std.includes(x)) || '';
      const mode = j.lanjut ? 'lanjut' : j.luar ? 'baru' : 'rencana';
      openForm('visit', { mode, rencana: j.luar ? mode : j.id, pjenis: j.luar ? '' : j.jenis, ...(j.luar ? { outlet: j.outletId || '=' + j.lokasi, outlet_n: j.outlet || j.lokasi } : {}), kegiatan: ks.length ? [...ks.filter(x => std.includes(x)), ...(lain ? ['Lainnya'] : [])] : j.jenis === K.JENIS[0] ? [K.JENIS[0]] : [], lain, ditemui: j.ditemui || '', catatan: ks.length ? j.catatan || '' : j.hasil || '', temuan: list(j.temuan).map(t => t.id), status: j.status || '', ...(img(j.foto) ? { foto: oldFile('Foto visit', img(j.foto)) } : {}) }, { ref: j.id, backTo: { hash: '/journey' } });
    },
    jwa(el) {
      const j = S.journey.find(x => x.id === el.dataset.id), f = img(j.foto); if (!j) return;
      openSheet('Bagikan ke WhatsApp', `<p class="muted">Foto dan teks sudah disiapkan. Anda memilih grupnya, lalu menekan kirim di WhatsApp.</p><div class="wab">${f ? `<img src="${esc(f)}" alt="Foto visit">` : ''}<p>${esc(K.visitText(j)).replace(/\n/g, '<br>')}</p></div>`, `<button type="button" class="btn" data-act="close">Nanti saja</button><button type="button" class="btn p" data-act="jwa2" data-id="${esc(j.id)}">${icon('whatsapp')}Buka WhatsApp</button>`);
    },
    /* HP: foto dan teks dikirim bersama lewat menu Bagikan. Browser tanpa fitur itu: teks dibuka di WhatsApp dan foto diunduh untuk dilampirkan. */
    async jwa2(el) {
      const j = S.journey.find(x => x.id === el.dataset.id), text = K.visitText(j), src = img(j.foto), name = `VISIT_${(j.outlet || j.lokasi).replace(/[^\w]+/g, '_')}_${j.tglReal}.jpg`;
      const file = src && src.startsWith('data:') ? new File([Uint8Array.from(atob(src.split(',')[1]), c => c.charCodeAt(0))], name, { type: 'image/jpeg' }) : null;
      if (file && matchMedia('(pointer:coarse)').matches && navigator.canShare && navigator.canShare({ files: [file], text })) { try { await navigator.share({ files: [file], text }); closeDialog(); } catch (e) { if (e.name !== 'AbortError') toast('Tidak bisa membuka menu Bagikan'); } return; }
      window.open('https://wa.me/?text=' + encodeURIComponent(text), '_blank', 'noopener'); if (file) saveFile(file, name, 'image/jpeg'); closeDialog(() => toast(file ? 'Foto diunduh, lampirkan di WhatsApp' : 'Teks dibuka di WhatsApp'));
    },
    jdel(el) { const j = S.journey.find(x => x.id === el.dataset.id); if (j) openSheet('Hapus rencana ini?', `<p>${esc(j.outlet || j.lokasi)}<br>${esc(fmt(j.tgl, { weekday: 'long', day: 'numeric', month: 'long' }))}</p>`, `<button type="button" class="btn" data-act="close">Kembali</button><button type="button" class="btn p" data-act="jdel2" data-id="${esc(j.id)}">Hapus</button>`); },
    jdel2(el) { const j = S.journey.find(x => x.id === el.dataset.id); closeDialog(() => { if (!j || u().role !== 'pic' || K.journeyState(j) !== 'rencana') return; W.journey = W.journey.filter(x => x.id !== j.id); save(); h.leave(); h.redraw(); toast('Rencana dihapus'); }); },
    jxls() { const s = journeyUi(), js = journeyPick(''); if (!js.length) return toast('Tidak ada data di tanggal ini'); saveFile(window.MAZE_XLSX.table(K.journeySheets(js, journeyPics().filter(p => !s.pic || p === s.pic), s.from, s.to)), `JOURNEY_PLAN_${(u().role === 'pic' ? u().rowName : s.pic || 'SEMUA PIC').replace(/[^\w]+/g, '_')}_${s.from}_${s.to}.xlsx`); toast('File Excel dibuat'); },
    abln(el) { const s = absenUi(), d = Number(el.dataset.d), x = new Date(Number(s.ym.slice(0, 4)), Number(s.ym.slice(5)) - 1 + d, 1), cur = today().slice(0, 7), to = d ? C.localDay(x).slice(0, 7) : cur; s.ym = to > cur ? cur : to; if (h.inFly) h.render(true); else h.redraw(`[data-act="abln"][data-d="${d}"]`); },
    izok: el => decideIzin(el.dataset.id, true),
    izno: el => why('Tolak izin', 'izno2', el.dataset.id),
    izno2(el) { const t = reason(), id = el.dataset.id; if (t) closeDialog(() => decideIzin(id, false, t)); },
    izdel: el => openSheet('Batalkan izin ini?', '<p>Pengajuan izin akan dihapus.</p>', `<button type="button" class="btn" data-act="close">Kembali</button><button type="button" class="btn p" data-act="izdel2" data-id="${esc(el.dataset.id)}">Ya, batalkan</button>`),
    izdel2(el) { const id = el.dataset.id; closeDialog(() => { W.izin = W.izin.filter(q => !(q.id === id && q.spg === u().id && !q.acc)); save(); h.redraw(); toast('Izin dibatalkan'); }); },
    kper(el) { Object.assign(klaimUi(), { from: el.dataset.from, to: el.dataset.to }); h.redraw(`[data-act="kper"][data-from="${el.dataset.from}"]`); },
    kby(el) { const s = klaimUi(), p = el.dataset.v; s.by = s.by === p ? '' : p; s.st = ''; h.redraw(); const b = $$('.jpic').find(x => x.dataset.v === p); if (b) b.focus({ preventScroll: true }); },
    kall(el) { Object.assign(klaimUi(), { from: '', to: '', st: '', by: el.dataset.v }); go('/klaim'); },
    kxls() { const s = klaimUi(), ks = klaimPick(s.st); if (!ks.length) return toast('Tidak ada klaim di pilihan ini'); const name = K.isOffice(u()) ? s.by || 'SEMUA' : u().rowName; saveFile(window.MAZE_XLSX.table(K.klaimSheets(ks, s.from, s.to)), `KLAIM_OPERASIONAL_${name.toUpperCase().replace(/[^A-Z0-9]+/g, '_')}_${s.from || s.to ? `${s.from || 'awal'}_sd_${s.to || today()}` : 'SEMUA_TANGGAL'}.xlsx`); toast('File Excel dibuat'); },
    kok(el) { const id = el.dataset.id; if (K.isAdmin(u())) askOk('Setujui klaim', 'kok2', id, W.klaim.find(k => k.id === id)); else decideKlaim(id, true, '', K.approver(u())); },
    kok2(el) { const id = el.dataset.id, key = keyOf(); closeDialog(() => decideKlaim(id, true, '', key)); },
    kno: el => why('Tolak klaim', 'kno2', el.dataset.id, W.klaim.find(k => k.id === el.dataset.id)),
    kno2(el) { const t = reason(), id = el.dataset.id, key = keyOf(); if (t) closeDialog(() => decideKlaim(id, false, t, key)); },
    ktransfer(el) { const k = S.klaim.find(x => x.id === el.dataset.id); openForm('transfer', { tgl: k.tglBayar || today(), ...(k.bukti ? { bukti: oldFile(k.bukti.name) } : {}) }, { ref: k.id, backTo: { hash: '/klaim/' + k.id } }); },
    fixklaim(el) { const k = S.klaim.find(x => x.id === el.dataset.id); openForm('klaim', { baris: k.items.map(x => ({ ...x })), ...(K.isAdmin(u()) ? { admin: '1', by: k.by } : {}) }, { ref: k.id, backTo: { hash: '/klaim/' + k.id } }); },
    addklaim() { const d = h.current(), r = d.v.baris, n = r.length; d.v.baris = [...r, { tgl: r[n - 1].tgl || '' }]; h.saveDraft(d.id); h.redraw(); const a = $(`[data-kr="${n}"][data-p="${r[n - 1].tgl ? 'nilai' : 'tgl'}"]`); a.focus({ preventScroll: true }); a.closest('.slot').scrollIntoView({ block: 'center' }); },
    delklaim(el) { const d = h.current(), i = Number(el.dataset.i); d.v.baris = d.v.baris.filter((_, k) => k !== i); delete d.errors.baris; h.saveDraft(d.id); h.redraw('[data-act="addklaim"]'); },
    omore() { ui.outlet.n += STEP; $('#results').innerHTML = outletResults(); },
    goal: el => openForm('target', { spg: el.dataset.name }),
    pickoutlet(el) { const d = h.current(), f = h.fieldOf(d, el.dataset.k); picking = { d, f, hash: location.hash.slice(1) }; openSheet('Pilih outlet', `<label class="search">${icon('search')}<span class="sr">Cari outlet</span><input type="search" id="pq" placeholder="Cari nama atau kota" autocomplete="off"></label><div id="prows">${pickRows()}</div>`, u().role === 'spg' || h.canFill('outlet') ? `<button type="button" class="btn p" data-act="newoutlet">${icon('plus')}Tambah outlet baru</button>` : '', 'wide'); },
    pickposm(el) { const d = h.current(), f = h.fieldOf(d, el.dataset.k); picking = { d, f, hash: location.hash.slice(1) }; openSheet('PoSM tersedia', `<label class="search">${icon('search')}<span class="sr">Cari PoSM</span><input type="search" id="pq" placeholder="Cari barang" autocomplete="off"></label><div id="prows">${pickRows()}</div>`, `<button type="button" class="btn" data-act="noposm">${icon('plus')}Tidak ada, ajukan barang baru</button>`, 'wide'); },
    choose(el) {
      const { d, f, hash } = picking, x = el.dataset.v, kurang = f.type === 'outlet' && u().role === 'pic' && /^(memo|event)$/.test(d.id) && S.outlets.find(o => o.id === x && o.perlu);
      if (kurang) { toast('Lengkapi data outlet ini dahulu'); return closeDialog(() => completeOutlet(kurang, { id: d.id, k: f.k, hash })); }
      if (f.type === 'posm') { d.v[f.k] = { ...(d.v[f.k] || {}), [x]: num((d.v[f.k] || {})[x]) + 1 }; delete d.errors[f.k]; }
      else setOutlet(d, f.k, x[0] === '=' ? { id: x, nama: x.slice(1), kota: '' } : S.outlets.find(o => o.id === x));
      h.saveDraft(d.id); closeDialog(() => h.redraw('#f-' + f.k));
    },
    newoutlet() { const q = $('#pq').value.trim(), { d, f, hash } = picking, a = u().area; if (u().role === 'spg' || (K.isAdmin(u()) && d.id === 'masuk')) return closeDialog(() => { drafts.outletspg = { v: { nama: q, leader: leaderOf(workId())[0] || '' }, errors: {}, sent: null, backTo: { id: d.id, k: f.k, hash } }; go('/forms/outletspg'); }); closeDialog(() => { drafts.outlet = { v: { nama: q, ...(u().role !== 'nasional' && u().role !== 'admin' && a.length === 1 ? { area: a[0] } : {}) }, errors: {}, sent: null, backTo: { id: d.id, k: f.k, hash } }; go('/forms/outlet'); }); },
    noposm() { const { d } = picking, q = $('#pq').value.trim(); closeDialog(() => { if (d.id === 'ajuposm') { d.v.sumber = 'Barang baru'; if (q) d.v.nama = q; h.redraw('#f-nama'); } else openForm('ajuposm', { sumber: 'Barang baru', nama: q, ...(d.v.outlet ? { outlet: d.v.outlet, outlet_n: d.v.outlet_n } : {}) }, { hop: 1 }); }); },
    pcnt(el) { const d = h.current(), { k, o } = el.dataset, x = { ...d.v[k] }; x[o] = Math.max(0, num(x[o]) + Number(el.dataset.d)); if (!x[o]) delete x[o]; d.v[k] = x; h.saveDraft(d.id); h.redraw(); const b = $$('[data-act="pcnt"]').find(e => e.dataset.o === o && e.dataset.d === el.dataset.d); if (b) b.focus({ preventScroll: true }); },
    resetsim: () => openSheet('Kembalikan data contoh?', '<p>Memo, klaim, izin, outlet baru, PoSM, absen, dan penjualan yang Anda coba di browser ini akan dihapus.</p>', '<button type="button" class="btn" data-act="close">Batal</button><button type="button" class="btn p" data-act="resetsim2">Hapus</button>'),
    resetsim2: () => closeDialog(() => { reset(); h.render(); toast('Data contoh dikembalikan'); })
  };
  document.addEventListener('input', e => { if (e.target.id === 'oq') $('#orows').innerHTML = panelRows(e.target.value); if (e.target.id === 'pq') $('#prows').innerHTML = pickRows(); if (e.target.dataset.slot) slotChanged(e.target); if (e.target.dataset.kr) klaimChanged(e.target); });
  document.addEventListener('change', e => { if (e.target.dataset.krf) klaimFile(e.target); });
  document.addEventListener('change', e => { if (e.target.closest('#askForm') && $('#whyErr')) $('#whyErr').hidden = true; if (e.target.dataset.jsel) { const s = journeyUi(), k = e.target.dataset.jsel; if (e.target.value) { s[k] = e.target.value; if (s.from > s.to) s[k === 'from' ? 'to' : 'from'] = s[k]; } return h.redraw(`[data-jsel="${k}"]`); } if (e.target.dataset.ksel) { const s = klaimUi(), k = e.target.dataset.ksel; s[k] = e.target.value; if (s.from && s.to && s.from > s.to) s[k === 'from' ? 'to' : 'from'] = s[k]; return h.redraw(`[data-ksel="${k}"]`); } if (e.target.dataset.osel) { Object.assign(ui.outlet, { [e.target.dataset.osel]: e.target.value, n: STEP }, e.target.dataset.osel === 'area' ? { kota: '' } : {}); return h.redraw(`[data-osel="${e.target.dataset.osel}"]`); } const k = e.target.dataset && e.target.dataset.wsel; if (k) { ui.memo[k] = e.target.value; $('#results').innerHTML = memoResults(); return; }
    const { msel, mall } = e.target.dataset || {}; if (!msel && !mall) return;
    const ids = msel ? [msel] : memoPick().filter(m => groupKey(m) === mall).map(m => m.id), set = new Set(ui.memo.sel); ids.forEach(id => (e.target.checked ? set.add(id) : set.delete(id))); ui.memo.sel = [...set];
    $('#results').innerHTML = memoResults(); const again = $$(msel ? '[data-msel]' : '[data-mall]').find(x => (msel ? x.dataset.msel === msel : x.dataset.mall === mall)); if (again) again.focus({ preventScroll: true });
  });
  /* Perubahan dari tab lain langsung terlihat, meniru pantauan live. */
  window.addEventListener('storage', e => { if (e.key !== 'mazev3.work' || !u()) return; load(); h.refresh(); if (!/^#\/(forms|login)/.test(location.hash) && !$('#sheet[open],#lb[open]')) h.redraw(); });

  function results(k, q) { ui[k].q = q; if (k === 'outlet') { ui.outlet.n = STEP; return outletResults(); } return k === 'memo' ? memoResults() : posmResults(); }
  const place = d => { if (d.id === 'visit') return visitPlace(d.v); if (d.v.outlet_n) return d.v.outlet_n; const a = K.openShift(S, workId()); return a ? a.outlet : ''; };
  const stampInfo = (f, d) => { const a = K.openShift(S, workId()); return { stamp: f.stamp, name: C.titleCase(picShort((spgRow(workId()) || u()).name)), outlet: place(d) || (d.id === 'visit' ? '' : 'Outlet belum dipilih'), from: f.stamp === 'ABSEN KELUAR' && a ? a.masuk : '' }; };
  const onFile = (f, d, file, at) => watermark(file, stampInfo(f, d), at);
  /* Tombol kamera di tengah menu bawah: penjualan untuk SPG yang bertugas, bukti visit untuk PIC Area. */
  const camMode = () => (u().role === 'pic' ? 'visit' : u().role === 'spg' && K.openShift(S, u().id) ? 'jual' : ''), urgent = () => K.urgent(S, u());
  function onPick(d, k, v) { if (d.id === 'jual' && k === 'produk') { const a = K.openShift(S, workId()), n = num((a.harga || {})[v]); d.v.harga = n ? String(n) : ''; } }
  const memoOf = id => S.memos.find(m => m.id === id);
  const canMemo = m => m && (K.ownMemo(m, u()) || K.isOffice(u()));
  const memosBy = name => S.memos.filter(m => m.pic === name).length;
  const soldBy = id => { const st = K.salesStat(S, id, month()); return `${st.btl}${st.tBtl ? ' / ' + st.tBtl : ''} botol bulan ini`; };
  function eventExtra(r) { const m = r.memo && memoOf(r.memo); return canMemo(m) && h.pages.includes('memo') ? `<section class="card memolink"><span class="mh"><h2>Memo recon</h2>${pill(m)}</span><p class="muted">${esc(m.no)}<br>${rp(K.actualValue(m))} · ${C.sumObj(m.botol)} botol</p><div class="btns"><a class="btn" href="#/memo/${m.id}">Lihat detail</a><button type="button" class="btn xl" data-act="xls" data-id="${m.id}">${icon('file-spreadsheet')}Unduh Excel</button></div></section>` : ''; }
  function spgExtra(r) { const st = K.salesStat(S, r.id, month()); return h.pages.includes('kerja') ? `${targetCard(st)}<div class="btns" style="margin-top:12px">${planBtn(r)}<a class="btn" href="#/kerja/spg/${r.id}">${icon('chart-column')}Penjualan</a></div>` : ''; }

  const approverName = () => K.APPROVER_NAMES[K.approver(u())] || '';
  const shrink = async (file, max) => draw(await decode(file), max).toDataURL('image/jpeg', 0.72);
  return { gpsForm, stampOn, stampInfo, camMode, restamp, urgent, shrink, withStatus, formSpgAt, statusTabs, statusCard, viewStatus, memosBy, memoCards, soldBy, tasks, dutyText, outletsOf, outletTag, outletPanel, search, approverName, extraRows, rescope, ACT, SAVE, bell, notifList, home, viewMemos, viewMemo, viewPosm, viewOutlet, viewJourney, viewKlaim, viewAbsensi, klaimSection, viewKerja, viewNotif, meetCard, meeting, ctx, fieldHtml, shown, preset, guard, results, onFile, onPick, eventExtra, spgExtra };
};
