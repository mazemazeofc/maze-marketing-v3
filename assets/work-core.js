/* MAZE MAZE Marketing V.3: aturan Memo Recon, outlet, PoSM, dan kerja SPG.
 * Seperti core.js, file ini tidak menyentuh tampilan sehingga bisa dipakai server nanti. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./core.js'));
  else root.MAZE_WORK = factory(root.MAZE_CORE);
})(typeof self !== 'undefined' ? self : this, function (C) {
  'use strict';
  const { norm, list, num, sumObj, sharesArea, BOTTLES, AREAS } = C;

  const CFG = {
    BOTTLE_VALUE: 300000,       /* nilai tetap per botol di template ("PATEN") */
    PIC_SEES_FINANCE: true,     /* PIC boleh melihat kolom kuning Admin Finance */
    APPROVERS: { 'benny.mazemaze@gmail.com': 'benny', 'andreas.mazemaze@gmail.com': 'andreas', 'fanny.mazemaze@gmail.com': 'ho' }
  };
  /* Pemegang peran Head Office tidak disebut namanya di tampilan maupun Excel. */
  const APPROVER_NAMES = { benny: 'Benny', andreas: 'Andreas', ho: 'Head Office' };
  /* Urutan kolom D sampai J pada template: BL, GLD, BLC, CRB, LYC, ORA, ORI */
  const BOTTLE_COLS = { D: 'Whisky Blue', E: 'Whisky Gold', F: 'Vodka Blackcurrant', G: 'Vodka Cranberry', H: 'Vodka Lychee', I: 'Vodka Orange', J: 'Vodka Original' };

  /* ---------- peran khusus ---------- */
  const approver = u => (u && u.role === 'nasional' ? CFG.APPROVERS[norm(u.email)] || '' : '');
  const isAdmin = u => !!u && u.role === 'admin';
  const posmApprover = u => { const k = approver(u); return isAdmin(u) ? 'admin' : k === 'ho' ? '' : k; };
  /* Persetujuan yang masih bisa diputuskan akun ini. Admin Utama memutuskan atas nama salah satu penyetuju. */
  const openKeys = (u, m) => (memoState(m) !== 'tunggu' ? [] : (isAdmin(u) ? Object.keys(APPROVER_NAMES) : [approver(u)].filter(Boolean)).filter(k => !(m.acc || {})[k]));
  /* Isian Admin Finance hanya diubah pemegang Head Office (Fanny) dan Admin Utama. Anggota Finance lain hanya melihat. */
  const isFinance = u => isAdmin(u) || approver(u) === 'ho';
  const isLogistik = u => !!u && (u.role === 'admin' || (u.role === 'nasional' && (C.teamOf(u) === 'Logistik' || /logistik/i.test(u.sub || ''))));
  /* Dari Excel Hak Akses, 24 Desember 2026: Finance dan Logistik tidak mengatur target, Head Office boleh mengurus outlet. */
  const canTarget = u => !!u && (u.role !== 'nasional' || !!approver(u) || !/^(Finance|Logistik)$/.test(C.teamOf(u)));
  const canOutlet = u => !!u && (u.role !== 'nasional' || approver(u) === 'ho');
  const isOffice = u => !!u && (u.role === 'admin' || u.role === 'nasional');

  /* ---------- memo recon ---------- */
  function memoState(m) {
    const a = Object.values(m.acc || {});
    if (a.some(x => x && x.ok === false)) return 'tolak';
    return a.filter(x => x && x.ok).length === Object.keys(APPROVER_NAMES).length ? 'setuju' : 'tunggu';
  }
  const STATE = { tunggu: 'MENUNGGU', setuju: 'DISETUJUI', tolak: 'DITOLAK' };
  const ownMemo = (m, u) => !!u && norm(m.pic) === norm(u.rowName) && !!u.rowName;
  /* PIC hanya melihat memo miliknya sendiri, disetujui atau belum. Nasional dan Admin Utama semua. SPG tidak pernah. */
  function canSeeMemo(m, u) {
    if (isOffice(u)) return true;
    return !!u && u.role === 'pic' && ownMemo(m, u);
  }
  const seesFinance = u => isOffice(u) || (!!u && u.role === 'pic' && CFG.PIC_SEES_FINANCE);
  const bottleValue = m => sumObj(m.botol) * CFG.BOTTLE_VALUE;
  const actualValue = m => num(m.fresh) + bottleValue(m) + num(m.merch);
  /* Realisasi lengkap setelah tanggal terkirim dan terbayar serta kedua dokumennya ada. */
  const finDone = m => !!(m.fin && m.fin.at && m.fin.terkirim && m.fin.terbayar && m.fin.surat && m.fin.bukti);
  /* Titik sambung server: ganti dengan link file dari Google Drive. Di simulasi, link membuka pencarian nama file. */
  const docLink = d => (d ? { text: d.name, url: d.url || 'https://drive.google.com/drive/search?q=' + encodeURIComponent(d.name) } : '');

  /* Tanggal dan jam tombol Setujui atau Tolak ditekan, menurut jam perangkat. */
  const two = n => String(n).padStart(2, '0');
  const stampText = iso => { const d = new Date(iso); return iso && !isNaN(d) ? `${two(d.getDate())}/${two(d.getMonth() + 1)}/${d.getFullYear()} ${two(d.getHours())}:${two(d.getMinutes())}` : ''; };
  function decide(m, key, ok, why, at, via) {
    if (!APPROVER_NAMES[key] || memoState(m) !== 'tunggu') return m;
    return { ...m, acc: { ...m.acc, [key]: { ok, why: why || '', at, ...(via ? { via } : {}) } } };
  }

  /* ---------- status SPG ----------
   * PIC Leader mengajukan, lalu perlu ketiga persetujuan yang sama dengan Memo Recon. */
  const SPG_STATUS = ['Probation', 'Reguler', 'Cut Off'];
  const spgStatus = r => (norm(r.status) !== 'aktif' ? 'Cut Off' : /reguler/i.test(r.sub) ? 'Reguler' : 'Probation');
  const canPropose = (u, r) => isAdmin(u) || (!!u && u.role === 'pic' && !!u.rowName && list(r.leader).some(n => norm(n) === norm(u.rowName)));
  const lastAt = m => Object.values(m.acc || {}).reduce((a, x) => (x && x.at > a ? x.at : a), '');
  /* Status baru berlaku setelah ketiganya setuju. Bila ada beberapa, yang terakhir disetujui yang dipakai. */
  function applyStatus(rows, reqs) {
    const now = {};
    list(reqs).filter(q => memoState(q) === 'setuju').forEach(q => { if (!now[q.spg] || lastAt(q) > lastAt(now[q.spg])) now[q.spg] = q; });
    return rows.map(r => { const q = r.kind === 'spg' && now[r.id]; return q ? { ...r, status: q.ke === 'Cut Off' ? 'Nonaktif' : 'Aktif', sub: q.ke } : r; });
  }

  /* ---------- kontrak outlet ----------
   * Dipakai mengisi kepala template, supaya PIC tidak ditanya ulang.
   * Urutan sumber: kontrak tersimpan, isian Outlet Directory, lalu memo terakhir outlet itu. */
  const KONTRAK = ['kontrak', 'trade', 'mulai', 'selesai', 'target', 'agree'];
  function contractOf(o, memos) {
    if (o.k) return o.k;
    const last = list(memos).filter(m => m.outletId === o.id).sort((a, b) => (a.at < b.at ? 1 : -1))[0];
    if (last && !o.statusKontrak) return Object.fromEntries(KONTRAK.map(x => [x, last[x]]));
    return { kontrak: /^CO/.test(o.statusKontrak || '') ? 'Kontrak' : /^NCO/.test(o.statusKontrak || '') ? 'Non Kontrak' : '', trade: o.channel ? (o.channel === 'OFF Trade' ? 'Off Trade' : 'On Trade') : '', mulai: o.kMulai || '', selesai: o.kSelesai || '', target: o.targetBulan || '', agree: o.kNilai || '' };
  }
  /* Kontrak yang belum lengkap atau sudah berakhir tetap ditanyakan. */
  const contractReady = (k, day = C.localDay()) => !!(k.kontrak && k.trade && num(k.target) && num(k.agree) && (k.kontrak === 'Non Kontrak' || (k.mulai && k.selesai && k.selesai >= day)));

  const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
  const monthName = iso => (iso ? `${MONTHS[Number(iso.slice(5, 7)) - 1]} ${iso.slice(0, 4)}` : '');
  const periodeText = m => { const a = monthName(m.mulai), b = monthName(m.selesai); return a && b && a !== b ? `${a} – ${b}` : a || b; };
  function nextMemoNo(memos, outlet, kota, iso) {
    const year = String(iso).slice(0, 4), n = memos.reduce((a, m) => (String(m.no).endsWith('/' + year) ? Math.max(a, parseInt(m.no, 10) || 0) : a), 0) + 1;
    return `${String(n).padStart(3, '0')}/${C.titleCase(outlet)}-${C.titleCase(kota)}/${year}`;
  }
  /* Satu baris template. Kolom A dan rumus O, V, total diisi oleh memo-xlsx.js. */
  function memoRow(m, u) {
    const f = seesFinance(u) ? m.fin || {} : {}, word = k => { const a = (m.acc || {})[k]; return a ? [a.ok ? 'ACC' : 'Ditolak', a.via && 'oleh ' + a.via, ...stampText(a.at).split(' ')].filter(Boolean).join('\n') : 'Menunggu'; };
    const r = { B: m.tgl, C: m.event, K: m.kontrak, L: m.trade, M: m.subject, N: num(m.fresh), O: bottleValue(m), P: num(m.merch), Q: C.isEmpty(f.spg) ? '' : num(f.spg), R: C.isEmpty(f.klaim) ? '' : num(f.klaim), S: num(m.targetJual), T: num(m.actEvent), U: num(m.act), W: m.hasil || '', X: word('benny'), Y: word('andreas'), Z: word('ho'), AA: f.tgl || '', AB: f.terkirim || '', AC: f.terbayar || '', AD: docLink(f.bukti), AE: docLink(f.surat) };
    Object.keys(BOTTLE_COLS).forEach(c => { r[c] = num((m.botol || {})[BOTTLE_COLS[c]]); });
    return r;
  }
  /* Satu sheet per bulan pengajuan. Kepala template hanya memuat satu PIC dan satu outlet,
   * jadi outlet lain di bulan yang sama mendapat sheet sendiri. */
  function memoSheets(memos, u) {
    const groups = new Map();
    memos.filter(m => canSeeMemo(m, u) && memoState(m) === 'setuju').sort((a, b) => (a.tgl < b.tgl ? -1 : a.tgl > b.tgl ? 1 : 0)).forEach(m => {
      const k = [m.tgl.slice(0, 7), m.pic, m.outletId || m.outlet].join('|');
      if (!groups.has(k)) groups.set(k, []);
      groups.get(k).push(m);
    });
    const all = [...groups.values()], perMonth = {};
    all.forEach(g => { const k = g[0].tgl.slice(0, 7); perMonth[k] = (perMonth[k] || 0) + 1; });
    return all.map(g => {
      const h = g[g.length - 1], month = monthName(h.tgl);
      return {
        name: perMonth[h.tgl.slice(0, 7)] > 1 ? `${month} ${new Set(memos.map(m => m.outletId || m.outlet)).size > 1 ? h.outlet : h.pic.split(' - ')[0]}` : month,
        head: { no: g[0].no, pic: h.pic.split(' - ')[0], area: [C.titleCase(h.kota), h.area].filter(Boolean).join(', '), outlet: h.outlet, periode: periodeText(h), target: num(h.target), agree: num(h.agree) },
        rows: g.map(m => memoRow(m, u))
      };
    });
  }
  /* Bagian event dari memo yang disetujui masuk ke Jadwal Event. */
  function memoEvent(m) {
    if (!m.ev || memoState(m) !== 'setuju') return null;
    const e = m.ev, notes = {};
    if (e.tim && e.tim !== 'TIDAK') notes['SPG event / bartender'] = [e.tim, e.namaSpg, e.namaBar].filter(Boolean).join(' · ');
    if (e.dok) notes.Dokumentasi = list(e.dok).join(', ');
    if (e.ketEvent) notes.Keterangan = e.ketEvent;
    return { kind: 'event', id: 'ev-' + m.id, memo: m.id, name: m.event, master: m.pic, leader: m.pic, area: m.area, city: m.kota, outlet: m.outlet, date: e.tglEvent, guest: e.guest || '', regular: list(e.spgReguler), photo: e.flyer || '', notes, fresh: m.at, demo: m.demo };
  }

  /* ---------- jadwal kerja SPG: harian, per minggu, atau per bulan ---------- */
  const POLA = ['Harian', 'Per minggu', 'Per bulan'], HARI = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];
  const dateOf = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
  const addDays = (s, n) => { const d = dateOf(s); d.setDate(d.getDate() + n); return C.localDay(d); };
  const shortDay = (s, year) => dateOf(s).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', ...(year ? { year: 'numeric' } : {}) });
  const rangeText = ds => { const s = [...ds].sort(), a = s[0], b = s[s.length - 1]; return !a ? '' : a === b ? shortDay(a, 1) : `${shortDay(a, a.slice(0, 4) !== b.slice(0, 4))} – ${shortDay(b, 1)}`; };
  /* Tanggal yang dihasilkan satu baris isian. Hari yang sudah lewat tidak ikut. */
  function slotDays(s, pola, from = C.localDay()) {
    let days = [];
    if (pola === 'Per bulan') { if (!s.bln) return []; for (let d = s.bln + '-01'; d.slice(0, 7) === s.bln; d = addDays(d, 1)) days.push(d); days = days.filter(d => d >= from); }
    else if (!s.tgl) return [];
    else if (pola === 'Per minggu') days = Array.from({ length: 7 }, (_, i) => addDays(s.tgl, i));
    else return [s.tgl];
    return s.hari ? days.filter(d => s.hari.includes((dateOf(d).getDay() + 6) % 7)) : days;
  }
  /* Rentang menit mutlak; jam selesai yang lebih kecil berarti lewat tengah malam. */
  const span = j => { const m = t => Number(t.slice(0, 2)) * 60 + Number(t.slice(3, 5)), [y, mo, d] = j.tgl.split('-').map(Number), base = Date.UTC(y, mo - 1, d) / 6e4, a = m(j.mulai), b = m(j.selesai); return [base + a, base + b + (b <= a ? 1440 : 0)]; };
  const clash = (a, b) => { const [x, y] = span(a), [p, q] = span(b); return x < q && p < y; };
  const jadwalOf = (v, ctx) => { const s = list(ctx.spgs).find(r => r.name === v.spg); return s ? list(ctx.jadwal).filter(j => j.spg === s.id) : []; };
  /* rows = jadwal yang akan disimpan, skipped = tanggal yang dilewati karena SPG sudah bertugas di jam itu. */
  function expandJadwal(v, existing, from = C.localDay()) {
    const rows = [], skipped = [], ss = list(v.slots), n = i => (ss.length > 1 ? ` di jadwal ${i + 1}` : ''); let error = '';
    ss.forEach((s, i) => {
      const bad = t => { error = error || t; }, bulan = v.pola === 'Per bulan';
      if (!(bulan ? s.bln : s.tgl) || !s.mulai || !s.selesai) return bad(`Lengkapi ${bulan ? 'bulan' : 'tanggal'}, jam mulai, dan jam selesai${n(i)}.`);
      if (!bulan && s.tgl < from) return bad(`Tanggal${n(i)} sudah lewat.`);
      if (s.mulai === s.selesai) return bad(`Jam mulai dan selesai${n(i)} tidak boleh sama.`);
      const days = slotDays(s, v.pola, from); if (!days.length) return bad(`Pilih minimal satu hari kerja${n(i)}.`);
      days.forEach(tgl => {
        const j = { tgl, mulai: s.mulai, selesai: s.selesai };
        if (rows.some(r => clash(r, j))) return bad(`Jadwal ${i + 1} bentrok dengan jadwal lain di form ini, ${shortDay(tgl)}.`);
        if (existing.some(r => clash(r, j))) return skipped.push(tgl);
        rows.push(j);
      });
    });
    if (!error && !rows.length) error = 'SPG ini sudah punya jadwal di semua tanggal itu.';
    return { rows, skipped, error };
  }
  /* Baris berikutnya melanjutkan baris terakhir: besok, minggu depan, atau bulan depan. */
  function nextSlot(s, pola) {
    const o = { ...s }; if (pola === 'Per bulan') { if (s.bln) { const d = dateOf(s.bln + '-01'); d.setMonth(d.getMonth() + 1); o.bln = C.localDay(d).slice(0, 7); } } else if (s.tgl) o.tgl = addDays(s.tgl, pola === 'Per minggu' ? 7 : 1);
    return o;
  }

  /* ---------- Journey Plan: rencana mingguan PIC dan realisasinya ---------- */
  const JSTATE = { rencana: ['Direncanakan', 'tunggu'], ya: ['Terealisasi', 'setuju'], tidak: ['Tidak terealisasi', 'tolak'], lewat: ['Belum dilaporkan', 'lewat'], luar: ['Kunjungan baru', 'k-tunggu'], lanjut: ['Lanjutan', 'k-setuju'] };
  const journeyState = (j, day = C.localDay()) => (j.luar ? (j.lanjut ? 'lanjut' : 'luar') : j.jadi ? j.jadi : j.tgl < day ? 'lewat' : 'rencana');
  const weekOf = s => { const a = addDays(s, -((dateOf(s).getDay() + 6) % 7)); return [a, addDays(a, 6)]; };
  /* Kunjungan baru dan lanjutan (luar: 1) dihitung terpisah, jadi tidak mengubah persentase realisasi. */
  const journeyStat = (js, day) => { const n = { total: 0, rencana: 0, ya: 0, tidak: 0, lewat: 0, luar: 0, lanjut: 0 }; js.forEach(j => { n[journeyState(j, day)] += 1; if (!j.luar) n.total += 1; }); return n; };
  /* Minggu yang wajib diisi: minggu ini, dan minggu depan mulai hari Jumat. */
  function weeksDue(js, day = C.localDay()) {
    const now = weekOf(day), next = weekOf(addDays(day, 7)), has = ([a, b]) => js.some(j => !j.luar && j.tgl >= a && j.tgl <= b);
    return [...(has(now) ? [] : [now]), ...((dateOf(day).getDay() + 6) % 7 >= 4 && !has(next) ? [next] : [])];
  }
  const dayName = s => dateOf(s).toLocaleDateString('id-ID', { weekday: 'long' });
  const clockOf = iso => { const d = new Date(iso), p = n => String(n).padStart(2, '0'); return `${p(d.getHours())}:${p(d.getMinutes())}`; };
  /* Kunci tempat: outlet terdaftar, atau nama yang diketik PIC. */
  const placeKey = j => j.outletId || (j.jenis === JENIS[0] ? '' : '=' + norm(j.lokasi));
  /* Tempat yang pernah dikunjungi, kunjungan terakhir saja, terbaru di atas. Outlet yang ditemukan saat mencari outlet baru ikut masuk. */
  function lastVisits(js) {
    const at = j => j.jam || j.tglReal || j.tgl, by = new Map(), add = (key, nama, j) => { const p = by.get(key); if (key && nama && (!p || at(p.j) < at(j))) by.set(key, { key, nama, j }); };
    js.filter(j => j.jadi === 'ya').forEach(j => { add(placeKey(j), j.outlet || j.lokasi, j); list(j.temuan).forEach(t => add(t.id, t.nama, j)); });
    return [...by.values()].sort((a, b) => (at(a.j) < at(b.j) ? 1 : -1));
  }
  const visitsAt = (js, key) => (key ? js.filter(j => j.jadi === 'ya' && (placeKey(j) === key || list(j.temuan).some(t => t.id === key))).sort((a, b) => ((a.jam || a.tglReal) < (b.jam || b.tglReal) ? 1 : -1)) : []);
  /* Jarak dua titik GPS dalam meter. */
  function jarak(a, b) { const r = Math.PI / 180, x = (b.lng - a.lng) * r * Math.cos((a.lat + b.lat) / 2 * r), y = (b.lat - a.lat) * r; return Math.hypot(x, y) * 6371000; }
  /* Teks untuk grup WhatsApp: nama tempat, daftar kegiatan, PIC yang ditemui, dan lokasi. */
  function visitText(j) {
    const acts = list(j.kegiatan), more = String((acts.length ? j.catatan : j.hasil) || '').split(/\n+/).map(x => x.trim()).filter(Boolean);
    return [j.outlet || j.lokasi, ...[...acts, ...more, ...(j.ditemui ? [`PIC: ${j.ditemui}`] : [])].map(x => '• ' + x), ...(j.gps ? [`Lokasi: ${mapsUrl(j.gps)}`] : [])].join('\n');
  }
  /* Isi Excel: satu lembar rekap per PIC, satu lembar rincian. */
  function journeySheets(js, pics, from, to) {
    const rows = [...js].sort((a, b) => (a.tgl < b.tgl ? -1 : a.tgl > b.tgl ? 1 : a.pic.localeCompare(b.pic)));
    return [
      { name: 'Rincian', title: 'JOURNEY PLAN PIC AREA', sub: `Periode ${rangeText([from, to])}`, heads: [['No', 6], ['Tanggal rencana', 15], ['Hari', 10], ['PIC Area', 24], ['Jenis kegiatan', 19], ['Outlet / tempat', 28], ['Area / kota', 20], ['Keterangan rencana', 40], ['Status', 20], ['Lanjutan dari', 15], ['Tanggal kunjungan', 15], ['Jam foto', 10], ['Kegiatan', 34], ['PIC outlet ditemui', 26], ['Keterangan kunjungan', 40], ['Outlet baru ditemukan', 30], ['Status outlet', 18], ['Alasan tidak terealisasi', 34], ['Lokasi foto (Google Maps)', 44]],
        rows: rows.map((j, i) => [i + 1, j.luar ? '' : { d: j.tgl }, dayName(j.tgl), j.pic, j.jenis, j.outlet || (j.luar ? j.lokasi : ''), j.luar && !j.outlet ? '' : j.lokasi || '', j.ket || '', { t: JSTATE[journeyState(j)][0], c: journeyState(j) }, j.lanjutTgl ? { d: j.lanjutTgl } : '', j.tglReal ? { d: j.tglReal } : '', j.jam ? clockOf(j.jam) : '', list(j.kegiatan).join(', '), j.ditemui || '', j.kegiatan ? j.catatan || '' : j.hasil || '', list(j.temuan).map(t => t.nama).join(', '), j.status || '', j.alasan || '', j.gps ? { url: mapsUrl(j.gps), text: 'Buka Google Maps' } : '']) },
      { name: 'Rekap per PIC', title: 'REKAP REALISASI PER PIC', sub: `Periode ${rangeText([from, to])}`, heads: [['PIC Area', 28], ['Rencana', 12], ['Terealisasi', 14], ['Tidak terealisasi', 18], ['Belum dilaporkan', 18], ['Masih direncanakan', 20], ['Realisasi %', 13], ['Kunjungan baru', 16], ['Lanjutan kunjungan', 19]],
        rows: pics.map((p, i) => { const s = journeyStat(js.filter(j => norm(j.pic) === norm(p))), n = i + 5; return [p, s.total, s.ya, s.tidak, s.lewat, s.rencana, { f: `IF(B${n}>0,C${n}/B${n},0)`, v: s.total ? s.ya / s.total : 0, pct: 1 }, s.luar, s.lanjut]; }) }
    ];
  }
  /* ---------- Absensi dan izin SPG ----------
   * Izin { spg, jenis, dari, sampai, alasan, bukti, acc } diputuskan PIC Leader SPG itu (atau Admin Utama). */
  const IZIN = ['Sakit', 'Keperluan pribadi', 'Keperluan keluarga', 'Cuti', 'Lainnya'];
  const izinState = q => (!q.acc ? 'tunggu' : q.acc.ok ? 'setuju' : 'tolak');
  const daysOf = (a, b) => Math.round((new Date(b + 'T12:00:00') - new Date(a + 'T12:00:00')) / 864e5) + 1;
  const izinAt = (S, spg, tgl) => list(S.izin).find(q => q.spg === spg && izinState(q) === 'setuju' && q.dari <= tgl && q.sampai >= tgl) || null;
  /* Izin yang masih menunggu atau sudah disetujui tidak boleh bertumpuk tanggalnya. */
  const izinError = (v, izin) => { const q = list(izin).find(x => izinState(x) !== 'tolak' && x.dari <= v.sampai && x.sampai >= v.dari); return q ? `Sudah ada izin untuk ${rangeText([q.dari, q.sampai])}.` : ''; };
  /* Kehadiran satu SPG dalam satu bulan: hadir (ada absen), izin yang disetujui, dan jadwal lewat tanpa absen. */
  function hadirBulan(S, spg, ym, day = C.localDay()) {
    const as = S.absen.filter(a => a.spg === spg && a.tgl.startsWith(ym)), ada = new Set(as.map(a => a.tgl)), rows = as.map(a => ({ tgl: a.tgl, st: 'hadir', absen: a })), last = addDays(addDays(ym + '-28', 4).slice(0, 8) + '01', -1);
    let izin = 0; list(S.izin).filter(q => q.spg === spg && izinState(q) === 'setuju' && q.dari <= last && q.sampai >= ym + '-01').forEach(q => {
      const dari = q.dari < ym + '-01' ? ym + '-01' : q.dari, sampai = q.sampai > last ? last : q.sampai, n = daysOf(dari, sampai); izin += n; rows.push({ tgl: dari, sampai, hari: n, st: 'izin', izin: q });
    });
    const kosong = S.jadwal.filter(j => j.spg === spg && j.tgl.startsWith(ym) && j.tgl < day && !ada.has(j.tgl) && !izinAt(S, spg, j.tgl)); kosong.forEach(j => rows.push({ tgl: j.tgl, st: 'alfa', jadwal: j }));
    return { rows: rows.sort((a, b) => (a.tgl < b.tgl ? 1 : a.tgl > b.tgl ? -1 : 0)), hadir: ada.size, izin, alfa: new Set(kosong.map(j => j.tgl)).size };
  }
  function seedIzin(spgRows) {
    const s = n => list(spgRows).find(r => norm(r.name) === n && norm(r.status) === 'aktif'), d = n => C.localDay(new Date(Date.now() + n * 864e5)), at = n => new Date(Date.now() + n * 864e5).toISOString(), a = s('anggun'), b = s('resty');
    return [a && { id: 'iz1', demo: 1, spg: a.id, jenis: 'Keperluan keluarga', dari: d(3), sampai: d(4), alasan: 'Contoh: acara pernikahan saudara di luar kota.', bukti: null, at: at(-0.2), acc: null },
      b && { id: 'iz2', demo: 1, spg: b.id, jenis: 'Sakit', dari: d(-2), sampai: d(-2), alasan: 'Contoh: demam, istirahat di rumah.', bukti: null, at: at(-2), acc: { ok: true, why: '', at: at(-2), by: list(b.leader)[0] || '' } }].filter(Boolean);
  }

  /* ---------- Klaim Operasional ----------
   * Satu klaim berisi satu atau beberapa baris { tgl, perlu, nilai }. Persetujuannya sama dengan Memo Recon,
   * lalu Head Office mengunggah bukti transfer. Nasional dan Admin Utama melihat semua, PIC hanya miliknya, SPG tidak melihat. */
  const rp = n => 'Rp\u00a0' + num(n).toLocaleString('id-ID');
  const KSTATE = { tunggu: ['Menunggu persetujuan', 'tunggu'], setuju: ['Belum ditransfer', 'lewat'], bayar: ['Sudah ditransfer', 'ya'], tolak: ['Ditolak', 'tidak'] };
  const klaimState = k => (memoState(k) === 'setuju' && k.bukti ? 'bayar' : memoState(k));
  const klaimSum = items => list(items).reduce((a, x) => a + num(x.nilai), 0);
  const ownKlaim = (k, u) => !!u && u.role !== 'spg' && !!u.rowName && norm(k.by) === norm(u.rowName);
  const canSeeKlaim = (k, u) => isOffice(u) || ownKlaim(k, u);
  const canTransfer = u => isAdmin(u) || approver(u) === 'ho';
  /* Baris klaim yang tanggalnya masuk periode; from dan to kosong berarti semua tanggal. */
  const klaimItems = (k, from, to) => list(k.items).filter(x => (!from || x.tgl >= from) && (!to || x.tgl <= to));
  function klaimError(rows, day = C.localDay()) {
    const bad = [], many = list(rows).length > 1;
    list(rows).forEach((x, i) => {
      const t = [!x.tgl && 'tanggal', num(x.nilai) < 1 && 'jumlah uang', !String(x.perlu || '').trim() && 'keperluan'].filter(Boolean), f = x.bukti;
      if (t.length) bad.push(`${many ? `Klaim ${i + 1}: isi` : 'Isi'} ${t.join(', ').replace(/, ([^,]*)$/, ' dan $1')}.`);
      else if (x.tgl > day) bad.push(`${many ? `Klaim ${i + 1}: tanggal` : 'Tanggal'} ini belum terjadi.`);
      else if (f && f.type && !DOC.accept.split(',').includes(f.type)) bad.push(`${many ? `Klaim ${i + 1}: bukti` : 'Bukti'} harus berupa foto atau PDF.`);
    });
    return bad.join(' ');
  }
  function klaimStat(ks, from, to) {
    const n = { total: 0, nilai: 0 }; Object.keys(KSTATE).forEach(s => { n[s] = { n: 0, nilai: 0 }; });
    ks.forEach(k => { const it = klaimItems(k, from, to), s = klaimState(k), v = klaimSum(it); if (!it.length) return; n[s].n += 1; n[s].nilai += v; n.total += 1; if (s !== 'tolak') n.nilai += v; });
    return n;
  }
  function klaimSheets(ks, from, to) {
    const rows = ks.flatMap(k => klaimItems(k, from, to).map(x => ({ k, x }))).sort((a, b) => (a.x.tgl < b.x.tgl ? -1 : a.x.tgl > b.x.tgl ? 1 : a.k.by.localeCompare(b.k.by)));
    const word = (k, a) => (a ? [a.ok ? 'Disetujui' : 'Ditolak', a.via && 'oleh ' + a.via, stampText(a.at)].filter(Boolean).join('\n') : 'Menunggu'), why = k => (Object.values(k.acc || {}).find(a => a && a.ok === false) || {}).why || '';
    const S = Object.fromEntries(Object.entries(KSTATE).map(([s, [l]]) => [s, l])), end = 4 + rows.length, names = [...new Set(rows.map(r => r.k.by))].sort((a, b) => a.localeCompare(b));
    const sub = `Tanggal ${from || to ? [from && shortDay(from, 1), to && shortDay(to, 1)].filter(Boolean).join(' sampai ') : rangeText(rows.map(r => r.x.tgl))}`, sum = (f, v) => ({ f, v, m: 1, b: 1 }), val = f => klaimSum(rows.filter(f).map(r => r.x));
    const rng = c => `Rincian!$${c}$5:$${c}$${end}`, order = ['tunggu', 'setuju', 'bayar', 'tolak'];
    return [
      { name: 'Rincian', title: 'KLAIM OPERASIONAL', sub, foot: 1, heads: [['No', 6], ['Tanggal', 13], ['Nama', 28], ['Keperluan', 46], ['Jumlah (Rp)', 17], ['Status', 24], ['Tanggal dikirim', 18], ['Benny', 20], ['Andreas', 20], ['Head Office', 20], ['Alasan ditolak', 34], ['Tanggal transfer', 15], ['Bukti transfer', 46], ['Bukti klaim', 46]],
        rows: [...rows.map(({ k, x }, i) => [i + 1, { d: x.tgl }, k.by, x.perlu, { m: num(x.nilai) }, { t: S[klaimState(k)], c: KSTATE[klaimState(k)][1] === 'tunggu' ? 'rencana' : KSTATE[klaimState(k)][1] }, stampText(k.at), ...Object.keys(APPROVER_NAMES).map(a => word(k, (k.acc || {})[a])), why(k), k.bukti && k.tglBayar ? { d: k.tglBayar } : '', docLink(k.bukti), docLink(x.bukti)]),
          ['', '', '', { t: 'Total, tanpa yang ditolak', c: 'tebal' }, sum(`SUMIF(F5:F${end},"<>${S.tolak}",E5:E${end})`, val(r => klaimState(r.k) !== 'tolak'))]] },
      { name: 'Rekap', title: 'REKAP KLAIM PER ORANG', sub, foot: 1, heads: [['Nama', 30], ...order.map(s => [`${S[s]} (Rp)`, 22]), ['Total, tanpa yang ditolak (Rp)', 24]],
        rows: [...names.map((p, i) => { const n = i + 5; return [p, ...order.map(s => ({ f: `SUMIFS(${rng('E')},${rng('C')},A${n},${rng('F')},"${S[s]}")`, v: val(r => r.k.by === p && klaimState(r.k) === s), m: 1 })), { f: `SUM(B${n}:D${n})`, v: val(r => r.k.by === p && klaimState(r.k) !== 'tolak'), m: 1 }]; }),
          [{ t: 'Total', c: 'tebal' }, ...'BCDEF'.split('').map((c, i) => sum(`SUM(${c}5:${c}${names.length + 4})`, val(r => (order[i] ? klaimState(r.k) === order[i] : klaimState(r.k) !== 'tolak'))))]] }
    ];
  }
  function seedKlaim() {
    const d = n => C.localDay(new Date(Date.now() + n * 864e5)), at = n => new Date(Date.now() + n * 864e5).toISOString(), ok = n => ({ ok: true, why: '', at: at(n) }), r = (n, perlu, nilai) => ({ tgl: d(n), perlu, nilai });
    const k1 = { id: 'kl1', demo: 1, by: 'Uliel - Jawa Timur', at: at(-9), items: [r(-12, 'BBM dan tol kunjungan outlet Malang', 385000), r(-11, 'Makan siang bersama manager outlet', 240000), r(-10, 'Parkir dan print materi promo', 65000)], acc: { benny: ok(-8), andreas: ok(-8), ho: ok(-7) }, tglBayar: d(-6), kirimAt: at(-6) };
    return [
      { id: 'kl4', demo: 1, by: 'Uliel - Jawa Timur', at: at(-1), items: [r(-3, 'Sewa mobil antar PoSM ke Gresik', 450000), r(-2, 'Konsumsi briefing SPG', 175000)], acc: { benny: ok(-0.5) } },
      { id: 'kl3', demo: 1, by: 'Hendra - Jawa Tengah', at: at(-4), items: [r(-5, 'Tiket kereta Semarang ke Solo', 220000), r(-5, 'Penginapan satu malam', 375000)], acc: { benny: ok(-3), andreas: ok(-3), ho: ok(-2) } },
      { id: 'kl2', demo: 1, by: 'Ryan - Jawa Barat', at: at(-5), items: [r(-7, 'Pembelian perlengkapan booth', 620000)], acc: { benny: ok(-4), andreas: { ok: false, why: 'Nama toko dan rincian barang belum ditulis.', at: at(-4) } } },
      { ...k1, bukti: { name: docName('BUKTI TRANSFER KLAIM', { outlet: k1.by }, k1.tglBayar, 'jpg'), src: '' } }
    ];
  }
  function seedJourney(W, by = [['Uliel - Jawa Timur', 'BLACK OWL', 'Gresik'], ['Hendra - Jawa Tengah', 'PANDAWA BSB', 'Salatiga'], ['Ryan - Jawa Barat', 'PABLO', 'Cimahi']]) {
    const now = C.localDay(), at = new Date(Date.now() - 8 * 864e5).toISOString(), out = [];
    by.forEach(([pic, on, area], i) => {
      const o = W.outlets.find(x => x.contoh != null && x.nama === on); if (!o) return;
      const add = (k, n, x) => out.push({ id: `jp${i}-${k}`, demo: 1, pic, tgl: addDays(now, n), at, ...x }), visit = { jenis: JENIS[1], outletId: o.id, outlet: o.nama, lokasi: o.kota }, cari = { jenis: JENIS[0], outletId: '', outlet: '', lokasi: area, baru: 1 };
      add(0, -6, { ...visit, ket: 'Penawaran display dan cek stok.', jadi: 'ya', tglReal: addDays(now, -6), hasil: 'Bertemu outlet manager. Display disetujui untuk bulan depan.', status: 'Dalam Pendekatan', lapor: at });
      add(1, -4, { ...cari, ket: 'Mencari bar dan lounge baru.', jadi: 'tidak', alasan: 'Hujan deras, akses lokasi ditutup.', lapor: at });
      if (i < 2) add(2, -1, { ...cari, ket: 'Mencari toko minuman baru.' });
      if (i !== 1) add(3, 1, { ...visit, ket: 'Tindak lanjut penempatan SPG.' });
      add(4, 5, { ...cari, ket: 'Survei outlet baru di pusat kota.' });
    });
    return out;
  }

  /* ---------- Outlet Directory: salinan Notion + perubahan yang disimpan di browser ini ---------- */
  const baseOutlets = D => { const at = new Map(D.contoh.map((id, i) => [id, i])); return D.outlets.map(([id, nama, kota, area, channel, type, alamat, x]) => ({ id: 'o' + id, nama, kota, area, channel, type, alamat, ...(x || {}), ...(at.has(id) ? { contoh: at.get(id) } : {}) })); };
  /* Hanya outlet baru dan isian yang berubah yang disimpan; daftar Notion tetap di outlet-data.js. */
  function packWork(W, base) { const by = new Map(base.map(o => [o.id, o])); 
    const diff = (o, b) => { const d = { id: o.id }; Object.keys(o).forEach(k => { if (JSON.stringify(o[k]) !== JSON.stringify(b[k])) d[k] = o[k]; }); return d; };
    return { ...W, dir: 1, outlets: W.outlets.filter(o => by.get(o.id) !== o).map(o => (by.has(o.id) ? diff(o, by.get(o.id)) : o)).filter(o => Object.keys(o).length > 1) };
  }
  function openWork(saved, base, D) {
    const W = saved.dir ? saved : JSON.parse(Object.entries(D.idLama).reduce((t, [a, b]) => t.split(`"o${a}"`).join(`"o${b}"`), JSON.stringify(saved)));
    const ids = new Set(base.map(o => o.id)), real = o => { const x = { ...o }; if (x.k && x.k.demo) delete x.k; return x; };
    const ed = new Map(W.outlets.filter(o => ids.has(o.id)).map(o => [o.id, saved.dir ? real(o) : o.k && !o.k.demo ? { k: o.k } : null]).filter(([, x]) => x));
    return { ...W, dir: 1, outlets: [...W.outlets.filter(o => o.nama && !ids.has(o.id)), ...base.map(o => (ed.has(o.id) ? { ...o, ...ed.get(o.id) } : o))] };
  }

  /* ---------- pembatasan data ---------- */
  function scope(W, u, spgs) {
    const none = { klaim: [], izin: [], journey: [], statusReq: [], memos: [], outlets: [], posm: [], posmLog: [], posmReq: [], jadwal: [], absen: [], sales: [], target: {}, harga: {} };
    if (!u) return none;
    const own = x => x.spg === u.id, team = new Set(list(spgs).map(s => s.id));
    const see = isOffice(u) ? () => true : u.role === 'pic' ? x => team.has(x.spg) : own;
    const out = {
      /* Izin SPG: PIC lain di area yang sama hanya melihat tanggalnya, tanpa alasan dan bukti. */
      izin: list(W.izin).filter(see).map(q => { const r = list(spgs).find(s => s.id === q.spg), open = isOffice(u) || u.role === 'spg' || (r && canPropose(u, r)), { alasan, bukti, ...x } = q; return { ...(open ? q : { ...x, tutup: 1 }), leader: r ? list(r.leader) : [], nama: r ? r.name : q.nama || '' }; }),
      klaim: list(W.klaim).filter(k => canSeeKlaim(k, u)),
      /* Journey Plan: PIC hanya melihat miliknya, Admin Utama dan Nasional melihat semua. */
      journey: list(W.journey).filter(j => isOffice(u) || (u.role === 'pic' && norm(j.pic) === norm(u.rowName))),
      statusReq: list(W.statusReq).filter(q => isOffice(u) || (u.role === 'pic' && (norm(q.by) === norm(u.rowName) || team.has(q.spg)))),
      memos: W.memos.filter(m => canSeeMemo(m, u)).map(m => (seesFinance(u) ? m : { ...m, fin: null })),
      outlets: W.outlets.filter(o => isOffice(u) || sharesArea(o.area, u.area) || (u.role === 'pic' && norm(o.leader) === norm(u.rowName))).map(o => { if (u.role !== 'spg' || !(o.picOutlet || o.hpPic)) return o; const { picOutlet, jabatan, hpPic, ...x } = o; return x; }),
      jadwal: W.jadwal.filter(see), absen: W.absen.filter(see), sales: W.sales.filter(see),
      target: Object.fromEntries(Object.entries(W.target).filter(([k]) => see({ spg: k.split('|')[0] }))),
      harga: W.harga, posm: [], posmLog: [], posmReq: []
    };
    if (isOffice(u)) Object.assign(out, { posm: W.posm, posmLog: W.posmLog, posmReq: W.posmReq });
    /* PIC hanya tahu barang itu tersedia, bukan jumlahnya. */
    if (u.role === 'pic') Object.assign(out, { posm: W.posm.filter(p => p.stok > 0).map(({ id, kode, nama, kategori, satuan, icon, demo }) => ({ id, kode, nama, kategori, satuan, icon, demo })), posmReq: W.posmReq.filter(r => norm(r.by) === norm(u.rowName)) });
    return out;
  }

  /* ---------- yang perlu dikerjakan akun ini ---------- */
  const recentIso = () => new Date(Date.now() - 14 * 864e5).toISOString();
  /* Persetujuan yang menunggu Benny, Andreas, atau Head Office; dipakai balon di pojok kanan bawah. */
  function urgent(S, u) {
    if (!approver(u)) return [];
    return [...S.statusReq.filter(q => openKeys(u, q).length).map(() => '/spg/status'), ...S.memos.filter(m => openKeys(u, m).length).map(m => '/memo/' + m.id),
      ...S.klaim.filter(k => openKeys(u, k).length).map(k => '/klaim/' + k.id), ...(posmApprover(u) ? S.posmReq.filter(r => r.state === 'tunggu' && r.baru).map(() => '/posm/ajuan') : [])];
  }
  function todo(S, u, seen) {
    const out = [], add = (icon, title, text, to, tone, at, who) => out.push({ icon, title, text, to, tone, at: at || '', who: who || '' });
    if (approver(u) || isAdmin(u)) {
      S.statusReq.filter(q => openKeys(u, q).length).forEach(q => add('user-round', 'Status SPG menunggu Anda', `${C.titleCase(q.nama)} · ${q.dari} ke ${q.ke} · ${q.by}`, '/spg/status', 'warn', '', q.by));
      out.forEach((t, i) => { t.foto = S.statusReq.filter(q => openKeys(u, q).length)[i].spg; });
      S.memos.filter(m => openKeys(u, m).length).forEach(m => add('file-spreadsheet', 'Memo recon menunggu Anda', `${m.outlet} · ${m.event} · ${m.pic}`, '/memo/' + m.id, 'warn', '', m.pic));
      if (posmApprover(u)) S.posmReq.filter(r => r.state === 'tunggu' && r.baru).forEach(r => add('package', 'Pengajuan PoSM baru', `${r.baru.nama} · ${r.by}`, '/posm/ajuan', 'warn', '', r.by));
    }
    if (isFinance(u)) S.memos.filter(m => memoState(m) === 'setuju' && !finDone(m)).forEach(m => add('wallet', m.fin && m.fin.at ? 'Realisasi belum lengkap' : 'Kolom Finance belum diisi', `${m.outlet} · ${m.event} · ${m.pic}`, '/memo/' + m.id, 'warn', '', m.pic));
    if (u.role !== 'nasional') S.izin.filter(q => izinState(q) === 'tunggu' && canPropose(u, q)).forEach(q => out.push({ icon: 'calendar-x', title: 'Izin SPG menunggu Anda', text: `${C.titleCase(q.nama)} · ${q.jenis}, ${rangeText([q.dari, q.sampai])}`, whoSpg: q.nama, foto: q.spg, to: '/absensi/izin', tone: 'warn', at: '' }));
    if (u.role === 'spg') S.izin.filter(q => q.acc && q.acc.at > (seen || recentIso())).forEach(q => add(q.acc.ok ? 'circle-check' : 'triangle-alert', q.acc.ok ? 'Izin disetujui' : 'Izin ditolak', `${q.jenis} · ${rangeText([q.dari, q.sampai])}`, '/absensi', q.acc.ok ? 'good' : 'bad', q.acc.at));
    /* Klaim Operasional: penyetuju, lalu Head Office untuk bukti transfer, lalu pengajunya sendiri. */
    const klaimText = k => `${rp(klaimSum(k.items))} · ${list(k.items).length} keperluan`;
    if (approver(u) || isAdmin(u)) S.klaim.filter(k => openKeys(u, k).length).forEach(k => add('receipt', 'Klaim operasional menunggu Anda', `${list(k.items).length} keperluan · ${rp(klaimSum(k.items))} · ${k.by}`, '/klaim/' + k.id, 'warn', '', k.by));
    if (canTransfer(u)) S.klaim.filter(k => klaimState(k) === 'setuju').forEach(k => add('wallet', 'Klaim perlu ditransfer', `Unggah bukti transfer · ${rp(klaimSum(k.items))} · ${k.by}`, '/klaim/' + k.id, 'warn', '', k.by));
    S.klaim.filter(k => ownKlaim(k, u)).forEach(k => {
      const s = klaimState(k), no = s === 'tolak', t = s === 'bayar' ? k.kirimAt : lastAt(k);
      if (s !== 'tunggu' && t > (seen || recentIso())) add(no ? 'triangle-alert' : 'circle-check', no ? 'Klaim ditolak' : s === 'bayar' ? 'Klaim sudah ditransfer' : 'Klaim disetujui', klaimText(k), '/klaim/' + k.id, no ? 'bad' : 'good', t);
    });
    if (isLogistik(u)) S.posmReq.filter(r => r.state === 'siap').forEach(r => add('truck', 'PoSM perlu dikeluarkan', `${r.items.map(i => i.nama).join(', ')} · ${r.by}`, '/posm/ajuan', 'warn', '', r.by));
    if (u.role === 'pic') S.statusReq.filter(q => norm(q.by) === norm(u.rowName) && memoState(q) !== 'tunggu' && lastAt(q) > (seen || recentIso())).forEach(q => { const no = memoState(q) === 'tolak'; add(no ? 'triangle-alert' : 'circle-check', no ? 'Status SPG ditolak' : 'Status SPG disetujui', `${C.titleCase(q.nama)} · ${q.dari} ke ${q.ke}`, '/spg/status', no ? 'bad' : 'good', lastAt(q)); });
    if (u.role === 'pic' || isAdmin(u) || approver(u) === 'ho') S.outlets.filter(o => o.perlu && (u.role !== 'pic' || norm(o.leader) === norm(u.rowName))).forEach(o => out.push({ icon: 'store', title: 'Lengkapi outlet baru', text: `${o.nama} · dari SPG ${o.by}`, whoSpg: o.by, act: 'lengkapi', id: o.id, tone: 'warn', at: o.at || '' }));
    if (u.role === 'pic') {
      weeksDue(S.journey).forEach(w => add('route', 'Rencana mingguan belum diisi', `Journey Plan ${rangeText(w)}`, '/journey', 'warn'));
      const late = S.journey.filter(j => journeyState(j) === 'lewat'); if (late.length) add('route', 'Realisasi belum dilaporkan', late.length > 1 ? `${late.length} rencana di Journey Plan` : `${late[0].outlet || late[0].lokasi} · ${shortDay(late[0].tgl)}`, '/journey', 'warn');
      S.memos.filter(m => ownMemo(m, u) && memoState(m) !== 'tunggu' && lastDecision(m) > (seen || recentIso())).forEach(m => add(memoState(m) === 'tolak' ? 'triangle-alert' : 'circle-check', memoState(m) === 'tolak' ? 'Memo recon ditolak' : 'Memo recon disetujui', `${m.outlet} · ${m.event}`, '/memo/' + m.id, memoState(m) === 'tolak' ? 'bad' : 'good', lastDecision(m)));
      S.posmReq.filter(r => /^(keluar|tolak|setuju)$/.test(r.state) && (r.done || '') > (seen || '')).forEach(r => add('package', r.state === 'tolak' ? 'Pengajuan PoSM ditolak' : r.state === 'setuju' ? 'PoSM baru disetujui' : 'PoSM sudah dikeluarkan', r.baru ? r.baru.nama : r.items.map(i => i.nama).join(', '), '/posm/ajuan', r.state === 'tolak' ? 'bad' : 'good', r.done));
    }
    if (u.role === 'spg') {
      const sets = new Map(); S.jadwal.filter(j => j.tgl >= C.localDay() && j.at > (seen || '')).forEach(j => { const k = j.set || j.id; sets.set(k, [...(sets.get(k) || []), j]); });
      sets.forEach(js => add('calendar-clock', 'Jadwal kerja baru', `${js[0].outlet} · ${rangeText(js.map(j => j.tgl))}${js.length > 1 ? ` · ${js.length} hari kerja` : ''}`, '/kerja', 'good'));
    }
    /* Penolakan paling atas, lalu yang terbaru. */
    return out.sort((a, b) => (b.tone === 'bad') - (a.tone === 'bad') || (a.at < b.at ? 1 : a.at > b.at ? -1 : 0));
  }
  const lastDecision = m => Object.values(m.acc || {}).reduce((a, x) => (x && x.at > a ? x.at : a), '');

  /* ---------- kerja SPG ---------- */
  const monthOf = iso => String(iso).slice(0, 7);
  function salesStat(S, spg, month) {
    const mine = S.sales.filter(s => s.spg === spg && monthOf(s.tgl) === month), t = S.target[spg + '|' + month] || { btl: 0, rp: 0 };
    return { btl: mine.reduce((a, s) => a + s.qty, 0), rp: mine.reduce((a, s) => a + s.qty * s.harga, 0), tBtl: num(t.btl), tRp: num(t.rp), n: mine.length, demo: !!t.demo || mine.some(s => s.demo) };
  }
  const openShift = (S, spg) => S.absen.find(a => a.spg === spg && !a.keluar) || null;
  /* Sisa stok outlet = stok saat absen masuk dikurangi penjualan setelahnya. */
  function stockNow(S, shift) {
    const out = { ...shift.stok };
    S.sales.filter(s => s.shift === shift.id).forEach(s => { out[s.produk] = num(out[s.produk]) - s.qty; });
    return out;
  }

  /* ---------- Start Report dan End Report SPG ---------- */
  const REPORT_ORDER = ['Vodka Lychee', 'Vodka Orange', 'Vodka Blackcurrant', 'Vodka Cranberry', 'Whisky Gold', 'Whisky Blue', 'Vodka Original'];
  const reportName = p => 'Maze ' + (/^Whisky|Original/.test(p) ? p : p.replace('Vodka ', '')).toLowerCase();
  function reportRows(S, a) {
    const sold = {}; S.sales.filter(s => s.shift === a.id).forEach(s => { sold[s.produk] = num(sold[s.produk]) + s.qty; });
    return REPORT_ORDER.map(p => { const awal = num((a.stok || {})[p]), akhir = a.stokAkhir ? num(a.stokAkhir[p]) : awal - num(sold[p]); return { p, harga: num((a.harga || {})[p]), awal, akhir, cup: num((a.sampling || {})[p]), jual: num(sold[p]), selisih: a.stokAkhir ? awal - num(sold[p]) - akhir : 0 }; });
  }
  /* Teks mengikuti contoh laporan yang selama ini dikirim SPG. Angka nol dikosongkan. */
  /* Titik GPS saat foto diambil, dibuka di Google Maps. */
  const mapsUrl = g => `https://www.google.com/maps/search/?api=1&query=${g.lat},${g.lng}`;
  function reportText(S, a, end, ba, leader) {
    const rows = reportRows(S, a), n = x => (x ? x + ' ' : ' '), part = (title, f) => [title, '', ...rows.map(r => `* ${reportName(r.p)} : ${f(r)}`), ''];
    const total = rows.reduce((t, r) => t + r.jual, 0), [y, m, d] = a.tgl.split('-'), ket = end ? a.catatan : a.ket;
    return [end ? 'END OF REPORT' : 'START REPORT', '', `Nama Lokasi: ${a.outlet}`, ...((g => (g ? [`Google Maps: ${mapsUrl(g)}`] : []))((a.gps || {})[end ? 'keluar' : 'masuk'])), `Tanggal : ${d}/${m}/${y.slice(2)}`, `Nama BA : ${ba}`, `Team Leader : ${leader}`, `Activity: ${a.activity || 'Reguler duty'}`, `TOTAL KONSUMEN : ${end ? n(num(a.konsumen)) : ' '}org`, '',
      ...part('Detail PRICE :', r => 'Rp ' + (r.harga ? r.harga.toLocaleString('id-ID') : '')), 'COMPETITOR ACTIVITY', `* ${(end && a.kompetitor) || ''}`, '', '============================', '', 'REPORT', '',
      ...part('STOK PRODUCT', r => n(end ? r.akhir : r.awal) + 'botol'), ...part('TOTAL SAMPLING', r => n(end ? r.cup : 0) + 'cup'), ...part('DETAIL SALES OUT', r => n(end ? r.jual : 0) + 'botol'), `* TOTAL SALES OUT : ${n(end ? total : 0)}botol`, ...(ket ? ['', `Keterangan : ${ket}`] : [])].join('\n');
  }

  /* ---------- definisi form ---------- */
  const isEvent = v => list(v.jenis).includes('Event');
  const needPosm = v => list(v.jenis).some(j => j === 'PoSM / merchandise' || j === 'Event');
  const spgOn = v => /SPG/.test(v.tim || ''), barOn = v => /Bartender/.test(v.tim || '');
  const evField = k => C.FORMS.event.steps.flatMap(s => s.fields).find(f => f.k === k);
  const myAreas = ctx => (ctx.user.role === 'pic' && ctx.user.area.length ? ctx.user.area : AREAS);
  const opt = (k, label, type, more) => ({ k, label, type, ...more });

  const JENIS = ['Cari outlet baru', 'Kunjungan outlet'], AREA_BARU = 'Area baru', OUTLET_STATUS = ['Prospek', 'Dalam Pendekatan', 'Aktif', 'Tidak Aktif', 'Tutup'];
  const OUTLET_TYPES = ['Cafe & Restaurant', 'Lounge', 'Club & KTV', 'KTV', 'Premium Club', 'Hotel', 'Standard Club', 'Billiard', 'Toko Retail', 'Kafe', 'Restoran', 'Klub Malam', 'Rumah Biliar', 'Bar', 'Pub', 'Beach Club', 'Rooftop Bar', 'Toko Minuman', 'Resor'];
  const PROVINSI = { Jatim: 'Jawa Timur', Jateng: 'Jawa Tengah', Jabar: 'Jawa Barat', 'DKI Jakarta': 'Jabodetabek', Bali: 'Bali', Kalbar: 'Kalimantan', Kaltim: 'Kalimantan', Kaltara: 'Kalimantan', Kalsel: 'Kalimantan', Sumut: 'Sumatra', Sumsel: 'Sumatra', Lampung: 'Sumatra', Jambi: 'Sumatra', Babel: 'Sumatra', Sulsel: 'Sulawesi', Sultra: 'Sulawesi', Banten: 'Jabodetabek' };

  const DOC = { accept: 'image/jpeg,image/png,image/webp,application/pdf', hint: 'Foto atau PDF' };

  /* Bukti Visit PIC: rencana = id rencana dari Journey Plan, 'lanjut' (tempat yang pernah dikunjungi), atau 'baru'. pjenis = jenis kegiatan rencana yang dipilih. */
  const KEGIATAN = ['Relationship', 'Monitoring product', 'Diskusi aktivitas', 'Cek PoSM', 'Penawaran', 'Follow up kontrak', 'Cari outlet baru', 'Meeting distributor', 'Antar barang', 'Event', 'Lainnya'];
  const picked = v => !!v.rencana && (v.rencana !== 'baru' || !!v.outlet), cari = v => v.pjenis === JENIS[0];
  const FORMS = {
    memo: {
      title: 'Memo Recon', icon: 'file-spreadsheet', target: 'Memo Recon', roles: ['admin', 'pic'], first: 1,
      intro: 'Pengajuan ke outlet, distributor, atau customer: event, botol support, PoSM, dan lainnya.', done: 'Memo recon',
      after: 'Memo menunggu persetujuan Benny, Andreas, dan Head Office. Statusnya tampil di Beranda Anda.',
      summary: v => [v.event, v.outlet_n].filter(Boolean).join(' · '),
      steps: [
        { title: 'Pengajuan dan outlet', fields: [
          opt('pic', 'Nama PIC', 'select', { req: 1, show: v => !!v.admin, opts: ctx => ctx.pics.map(p => p.name), help: 'PIC yang mengajukan memo ini.' }),
          opt('jenis', 'Jenis pengajuan', 'multi', { req: 1, opts: ['Event', 'Botol support', 'Sampling', 'PoSM / merchandise', 'FOC pembelian', 'Lainnya'], help: 'Boleh pilih lebih dari satu. Isian menyesuaikan pilihan Anda.' }),
          opt('outlet', 'Nama outlet', 'outlet', { req: 1, company: 1, help: 'Outlet, distributor, atau customer.' }),
          opt('kAuto', 'Kontrak outlet', 'kontrak', { req: 1, show: v => !!v.kAuto }),
          opt('tgl', 'Tanggal pengajuan', 'date', { req: 1 }),
          opt('no', 'Nomor memo', 'text', { req: 1, help: 'Terisi otomatis setelah outlet dipilih. Boleh diubah.' })
        ] },
        { title: 'Kontrak outlet', when: v => !!v.outlet && !v.kAuto, note: 'Cukup diisi sekali. Pengajuan berikutnya untuk outlet ini terisi otomatis.', fields: [
          opt('kontrak', 'Status kontrak', 'one', { req: 1, opts: ['Kontrak', 'Non Kontrak'] }),
          opt('trade', 'Jenis outlet', 'one', { req: 1, opts: ['On Trade', 'Off Trade'] }),
          opt('mulai', 'Periode kontrak mulai', 'date', { req: 1, show: v => v.kontrak !== 'Non Kontrak' }),
          opt('selesai', 'Periode kontrak selesai', 'date', { req: 1, after: 'mulai', show: v => v.kontrak !== 'Non Kontrak' }),
          opt('target', 'Target pengambilan per bulan', 'number', { req: 1, help: 'Dalam satuan botol.' }),
          opt('agree', 'Agree value support', 'money', { req: 1, help: 'Nilai support yang disepakati dengan outlet.' })
        ] },
        { title: 'Program dan support', fields: [
          opt('event', 'Nama event atau program', 'text', { req: 1, help: 'Contoh: Weekend Live Music, Sampling Weekend.' }),
          opt('subject', 'Subject', 'text', { req: 1, help: 'Tujuan pengajuan.', suggest: ['Support outlet', 'Support event', 'Sampling', 'Gift', 'FOC pembelian'] }),
          opt('botol', 'Botol program', 'counts', { opts: BOTTLES, help: 'Sampling, support, gift, atau FOC. Dihitung Rp 300.000 per botol.' }),
          opt('fresh', 'Fresh money', 'money', { help: 'Kosongkan jika tidak ada.' }),
          opt('posm', 'PoSM yang dibutuhkan', 'posm', { show: needPosm, help: 'Pilih dari PoSM yang masih tersedia.' }),
          opt('merch', 'Nilai merchandise', 'money', { help: 'Boleh dikosongkan, nanti dilengkapi Admin Finance.' })
        ] },
        { title: 'Isian Jadwal Event', when: isEvent, note: 'Bagian ini masuk ke Jadwal Event setelah memo disetujui, dan tidak tampil di Excel.', fields: [
          opt('tglEvent', 'Tanggal acara', 'date', { req: 1, lead: 14 }),
          opt('guest', 'Guest star atau nama DJ', 'text', { req: 1, help: 'Contoh: DJ Rara' }),
          opt('flyer', 'Flyer event', 'file', { req: 1, help: 'Upload foto flyer. Jika berupa video, kirim screenshot.' }),
          opt('spgReguler', 'SPG reguler', 'multi', { who: 'spg', opts: ctx => ctx.spgs.map(s => s.name), empty: 'Belum ada SPG aktif di area ini.' }),
          opt('tim', 'Butuh SPG event atau bartender?', 'one', { req: 1, opts: evField('tim').opts, help: 'SPG event di luar SPG reguler.' }),
          opt('namaSpg', 'Nama SPG event', 'text', { req: 1, show: spgOn, help: evField('namaSpg').help }),
          opt('namaBar', 'Nama bartender', 'text', { req: 1, show: barOn, help: evField('namaBar').help }),
          opt('dok', 'Dokumentasi yang dibutuhkan', 'multi', { opts: ['Fotografi', 'Videografi', 'Lainnya'] }),
          opt('ketEvent', 'Keterangan event', 'textarea')
        ] },
        { title: 'Target dan hasil', fields: [
          opt('targetJual', 'Target penjualan', 'number', { req: 1, help: 'Dalam satuan botol.' }),
          opt('actEvent', 'Penjualan saat event', 'number', { help: 'Botol terjual saat event. Isi setelah acara selesai.' }),
          opt('act', 'Penjualan aktual', 'number', { help: 'Total botol terjual. Boleh diisi setelah program berjalan.' }),
          opt('hasil', 'Result', 'textarea', { help: 'Contoh: Menunggu pelaksanaan, Event terlaksana.' })
        ] }
      ],
      totals(v) {
        const b = sumObj(v.botol);
        return [['Total botol', b, 'botol'], ['Nilai botol', b * CFG.BOTTLE_VALUE, 'rp'], ['Actual value support', num(v.fresh) + b * CFG.BOTTLE_VALUE + num(v.merch), 'rp']];
      }
    },
    hasil: {
      title: 'Hasil program', icon: 'target', target: 'Memo Recon', roles: ['admin', 'pic'], hidden: 1, quick: 1, ref: 'memo', done: 'Hasil program',
      steps: [{ title: 'Isi hasil program', fields: [
        opt('actEvent', 'Penjualan saat event', 'number', { req: 1, help: 'Botol terjual saat event.' }),
        opt('act', 'Penjualan aktual', 'number', { req: 1, help: 'Total botol terjual.' }),
        opt('hasil', 'Result', 'textarea', { req: 1, help: 'Contoh: Event terlaksana.' })
      ] }]
    },
    finance: {
      title: 'Isian Admin Finance', icon: 'wallet', target: 'Memo Recon', roles: ['admin', 'nasional'], allow: isFinance, hidden: 1, quick: 1, noOpt: 1, ref: 'memo', done: 'Isian Finance',
      steps: [{ title: 'Realisasi', fields: [
        opt('merch', 'Merchandise', 'money', { help: 'Nilai PoSM atau merchandise. Isi 0 jika tidak ada.', req: 1 }),
        opt('spg', 'SPG', 'money', { help: 'Biaya SPG. Isi 0 jika tidak ada.', req: 1 }),
        opt('klaim', 'Klaim PIC', 'money', { help: 'Isi 0 jika tidak ada.', req: 1 }),
        opt('tgl', 'Tanggal realisasi', 'date'),
        opt('terkirim', 'Tanggal terkirim', 'date', { pair: 1 }),
        opt('surat', 'Surat jalan', 'file', DOC),
        opt('terbayar', 'Tanggal terbayar', 'date', { pair: 1 }),
        opt('bukti', 'Bukti transfer', 'file', DOC)
      ] }]
    },
    outlet: {
      title: 'Data Outlet', icon: 'store', target: 'OUTLET DIRECTORY', roles: ['admin', 'nasional', 'pic'], allow: canOutlet,
      intro: 'Cukup Identitas Outlet serta Lokasi dan Kontak. Bagian lain di Notion terisi sendiri dari kunjungan dan kontrak.', done: 'Data outlet', after: 'Outlet sudah bisa dipilih di semua form pada perangkat ini.',
      summary: v => [v.nama, v.kota].filter(Boolean).join(' · '),
      steps: [
        { title: 'Identitas outlet', fields: [
          opt('nama', 'Nama outlet', 'text', { req: 1 }), opt('type', 'Type outlet', 'select', { req: 1, opts: OUTLET_TYPES }), opt('foto', 'Foto outlet', 'file', { pair: 1 }), opt('logo', 'Logo outlet', 'file')
        ] },
        { title: 'Lokasi dan kontak', fields: [
          opt('alamat', 'Alamat lengkap', 'textarea', { req: 1 }), opt('kota', 'Kota', 'text', { req: 1 }), opt('provinsi', 'Provinsi', 'select', { req: 1, opts: (ctx, v) => Object.keys(PROVINSI).filter(p => isOffice(ctx.user) || p === (v || {}).provinsi || myAreasOf(ctx.user).includes(PROVINSI[p]) || (p === 'Jabar' && myAreasOf(ctx.user).includes('Jabodetabek'))) }),
          opt('area', 'Area', 'select', { req: 1, opts: ctx => (isOffice(ctx.user) ? AREAS : myAreasOf(ctx.user)) }),
          opt('picOutlet', 'Nama PIC outlet', 'text', { req: 1 }), opt('jabatan', 'Jabatan PIC outlet', 'select', { req: 1, opts: ['Owner', 'Director', 'General Manager', 'Outlet Manager', 'Purchasing', 'Finance', 'Supervisor', 'Bar Manager', 'Lainnya'] }), opt('hpPic', 'Phone PIC outlet', 'tel', { req: 1 }),
          opt('ig', 'Instagram outlet', 'text', { help: 'Link atau nama akun, misalnya @namaoutlet.' }), opt('web', 'Website outlet', 'url'), opt('maps', 'Lokasi Google Maps', 'url')
        ] }
      ]
    },
    outletspg: {
      title: 'Outlet Baru', icon: 'store', target: 'OUTLET DIRECTORY', roles: ['admin', 'spg'], hidden: 1, quick: 1, done: 'Outlet baru',
      steps: [{ title: 'Outlet baru', fields: [
        opt('nama', 'Nama outlet', 'text', { req: 1 }), opt('alamat', 'Alamat', 'textarea', { req: 1 }),
        opt('leader', 'PIC Leader', 'select', { req: 1, help: 'PIC Leader akan melengkapi data outlet ini.', opts: ctx => [...new Set([...list(ctx.leader), ...ctx.pics.filter(p => sharesArea(p.area, ctx.user.area)).map(p => p.name)])] })
      ] }]
    },
    ajuposm: {
      title: 'Pengajuan PoSM', icon: 'package', target: 'PoSM INVENTORY', roles: ['admin', 'nasional', 'pic'],
      intro: 'Cari dulu PoSM yang tersedia. Jika tidak ada, ajukan barang baru.', done: 'Pengajuan PoSM', after: 'Status pengajuan tampil di halaman PoSM Inventory.',
      summary: v => [v.sumber === 'Barang baru' ? v.nama : 'PoSM tersedia', v.outlet_n].filter(Boolean).join(' · '),
      steps: [
        { title: 'Barang yang dibutuhkan', fields: [
          opt('posm', 'PoSM tersedia', 'posm', { show: v => v.sumber !== 'Barang baru', help: 'Barang yang stoknya masih ada.', req: 1 }),
          opt('sumber', 'Barang yang dicari tidak ada?', 'one', { opts: ['Barang baru'], toggle: 1, help: 'Pilih ini untuk mengajukan barang yang belum ada di inventory.' }),
          ...[opt('nama', 'Nama barang', 'text', { req: 1 }), opt('kategori', 'Kategori', 'one', { req: 1, opts: ['Inventaris', 'Merchandise'] }), opt('satuan', 'Satuan', 'one', { req: 1, opts: ['PCS', 'UNIT', 'SET', 'ROL', 'BOX', 'BTL'] }), opt('qty', 'Jumlah', 'number', { req: 1, min1: 1 }), opt('harga', 'Perkiraan harga satuan', 'money'), opt('foto', 'Foto referensi', 'file')].map(f => ({ ...f, show: v => v.sumber === 'Barang baru' }))
        ] },
        { title: 'Tujuan', fields: [
          opt('outlet', 'Untuk outlet', 'outlet', { req: 1 }), opt('butuh', 'Dibutuhkan tanggal', 'date', { req: 1, min: 'today' }), opt('alasan', 'Alasan kebutuhan', 'textarea', { req: 1 })
        ] }
      ]
    },
    posmmasuk: {
      title: 'PoSM Masuk', icon: 'warehouse', target: 'PoSM INVENTORY', roles: ['admin', 'nasional'], allow: isLogistik, intro: 'Catat PoSM yang baru diproduksi. Khusus Admin Logistik.', done: 'PoSM masuk', after: 'Stok sudah bertambah di PoSM Inventory.', quick: 1,
      summary: v => [v.barang === 'BARANG BARU' ? v.nama : v.barang, v.qty].filter(Boolean).join(' · '),
      steps: [{ title: 'Barang yang diproduksi', fields: [
        opt('barang', 'Barang', 'select', { req: 1, opts: ctx => ['BARANG BARU', ...ctx.posm.map(p => p.nama)] }),
        ...[opt('nama', 'Nama barang', 'text', { req: 1 }), opt('kode', 'Kode barang', 'text', { req: 1 }), opt('kategori', 'Kategori', 'one', { req: 1, opts: ['Inventaris', 'Merchandise'] }), opt('satuan', 'Satuan', 'one', { req: 1, opts: ['PCS', 'UNIT', 'SET', 'ROL', 'BOX', 'BTL'] })].map(f => ({ ...f, show: v => v.barang === 'BARANG BARU' })),
        opt('qty', 'Jumlah masuk', 'number', { req: 1, min1: 1 }), opt('harga', 'Harga satuan', 'money'), opt('tgl', 'Tanggal', 'date', { req: 1 }), opt('gudang', 'Kode area gudang', 'one', { req: 1, opts: ['Solo', 'Surabaya'] }), opt('desk', 'Deskripsi', 'textarea'), opt('catatan', 'Catatan', 'textarea')
      ] }]
    },
    posmkeluar: {
      title: 'PoSM Keluar atau Retur', icon: 'truck', target: 'PoSM INVENTORY', roles: ['admin', 'nasional'], allow: isLogistik, intro: 'Catat PoSM yang dikeluarkan atau dikembalikan. Khusus Admin Logistik.', done: 'Transaksi PoSM', after: 'Stok di PoSM Inventory sudah menyesuaikan.', quick: 1,
      summary: v => [v.barang, v.jenis, v.qty].filter(Boolean).join(' · '),
      steps: [{ title: 'Transaksi PoSM', fields: [
        opt('jenis', 'Jenis transaksi', 'one', { req: 1, opts: ['Keluar (INV)', 'Retur (SRI)'] }), opt('barang', 'Barang', 'select', { req: 1, opts: (ctx, v) => ctx.posm.filter(p => /Retur/.test(v.jenis || '') || p.stok > 0).map(p => p.nama) }),
        opt('qty', 'Jumlah', 'number', { req: 1, min1: 1, check: (x, v, ctx) => { const p = ctx.posm.find(i => i.nama === v.barang); return p && !/Retur/.test(v.jenis || '') && num(x) > p.stok ? `Stok hanya ${p.stok} ${p.satuan}.` : ''; } }),
        opt('inv', 'No invoice', 'text'), opt('tgl', 'Tanggal', 'date', { req: 1 }), opt('tipe', 'Tipe penerima', 'select', { req: 1, opts: ['Outlet', 'Staff / Principal', 'Distributor / PT-CV', 'Kantor / Internal', 'Event / Lainnya'] }),
        opt('outlet', 'Outlet', 'outlet', { req: 1, show: v => v.tipe === 'Outlet' }), opt('penerima', 'Nama penerima', 'text', { req: 1, show: v => v.tipe && v.tipe !== 'Outlet' }), opt('gudang', 'Kode area gudang', 'one', { req: 1, opts: ['Solo', 'Surabaya'] }), opt('catatan', 'Catatan', 'textarea')
      ] }]
    },
    klaim: {
      title: 'Klaim Operasional', icon: 'receipt', target: 'Klaim Operasional', roles: ['admin', 'nasional', 'pic'], done: 'Klaim', quick: 1, send: 1, cancel: '/klaim',
      intro: 'Tulis tanggal, jumlah uang, dan keperluannya, lalu unggah buktinya. Beberapa klaim bisa dikirim sekaligus.',
      totals: v => [['Jumlah klaim', list(v.baris).length, 'baris'], ['Total klaim', klaimSum(v.baris), 'rp']],
      summary: v => `${list(v.baris).length} keperluan`,
      steps: [{ title: 'Rincian klaim', fields: [
        opt('by', 'Nama pengaju', 'select', { req: 1, show: v => !!v.admin, opts: ctx => list(ctx.klaimBy), help: 'Orang yang mengajukan klaim ini.' }),
        opt('baris', 'Daftar klaim', 'klaim', { req: 1, check: x => klaimError(x) })
      ] }]
    },
    transfer: {
      title: 'Bukti Transfer Klaim', icon: 'wallet', target: 'Klaim Operasional', roles: ['admin', 'nasional'], allow: canTransfer, hidden: 1, quick: 1, send: 1, cancel: '/klaim', done: 'Bukti transfer',
      intro: 'Setelah dikirim, bukti ini tampil di halaman pengajunya.',
      steps: [{ title: 'Transfer', fields: [opt('tgl', 'Tanggal transfer', 'date', { req: 1, max: 'today' }), opt('bukti', 'Bukti transfer', 'file', { ...DOC, req: 1 })] }]
    },
    journey: {
      title: 'Rencana Kunjungan', icon: 'route', target: 'Journey Plan', roles: ['pic'], intro: 'Tulis rencana Anda untuk satu hari. Rencana wajib diisi setiap minggu.', done: 'Rencana', quick: 1, cancel: '/journey',
      summary: v => [v.jenis, v.outlet_n || v.areaBaru || v.lokasi].filter(Boolean).join(' · '),
      steps: [{ title: 'Rencana', fields: [
        opt('jenis', 'Apa yang direncanakan?', 'one', { req: 1, opts: JENIS }), opt('tgl', 'Tanggal rencana', 'date', { req: 1, min: 'today' }),
        opt('outlet', 'Outlet yang dikunjungi', 'outlet', { req: 1, show: v => v.jenis === JENIS[1] }),
        opt('lokasi', 'Area yang dituju', 'select', { req: 1, show: v => v.jenis === JENIS[0], opts: ctx => [...list(ctx.lokasi), AREA_BARU], help: 'Pilih area atau kota. Jika belum ada, pilih Area baru.' }),
        opt('areaBaru', 'Nama area baru', 'text', { req: 1, show: v => v.jenis === JENIS[0] && v.lokasi === AREA_BARU, help: 'Contoh: Gresik, atau Kawasan Kemang. Area ini tersimpan untuk rencana berikutnya.' }),
        opt('ket', 'Keterangan rencana', 'textarea', { req: 1, help: 'Tujuan kunjungan atau target pencarian.' })
      ] }]
    },
    /* Rencana hanya menjadi Terealisasi lewat Bukti Visit, karena fotonya wajib. Form ini untuk yang batal saja. */
    realisasi: {
      title: 'Tidak Terealisasi', icon: 'circle-x', target: 'Journey Plan', roles: ['pic'], hidden: 1, done: 'Laporan', quick: 1, cancel: '/journey',
      steps: [{ title: 'Rencana yang tidak terealisasi', fields: [
        opt('alasan', 'Alasan tidak terealisasi', 'textarea', { req: 1 }), opt('ulang', 'Jadwalkan ulang ke tanggal', 'date', { min: 'today', help: 'Rencana baru dibuat di tanggal ini.' })
      ] }]
    },
    visit: {
      title: 'Bukti Visit', icon: 'camera', target: 'Journey Plan', roles: ['pic'], hidden: 1, done: 'Bukti visit', quick: 1, cancel: '/journey',
      steps: [{ title: 'Bukti Visit', fields: [
        opt('foto', 'Foto visit', 'file', { req: 1, stamp: 'VISIT PIC', compact: 1 }),
        opt('rencana', 'Pilihan visit', 'visitone', { req: 1, quiet: 1 }),
        opt('outlet', 'Outlet atau tempat', 'outlet', { req: 1, bebas: 1, show: v => v.rencana === 'baru' }),
        opt('kegiatan', 'Kegiatan', 'multi', { req: 1, opts: KEGIATAN, show: picked }),
        opt('lain', 'Kegiatan lainnya', 'text', { req: 1, show: v => picked(v) && list(v.kegiatan).includes('Lainnya') }),
        opt('ditemui', 'PIC yang ditemui', 'text', { req: 1, show: v => picked(v) && !cari(v) }),
        opt('catatan', 'Catatan', 'textarea', { show: picked }),
        opt('temuan', 'Outlet baru yang ditemukan', 'outlets', { show: v => picked(v) && list(v.kegiatan).includes('Cari outlet baru'), help: 'Tambahkan outlet yang ditemukan supaya masuk Outlet Directory.' }),
        opt('status', 'Status outlet sekarang', 'one', { show: v => picked(v) && !cari(v) && !/^=/.test(v.outlet || ''), opts: OUTLET_STATUS, help: 'Mengubah Status Outlet di Outlet Directory.' })
      ] }]
    },
    jadwal: {
      title: 'Jadwal Kerja SPG', icon: 'calendar-clock', target: 'jadwal SPG', roles: ['admin', 'pic'], intro: 'Tentukan outlet dan jam kerja SPG di area Anda.', done: 'Jadwal SPG', after: 'Jadwal sudah tampil di Beranda SPG.', quick: 1, cancel: '/kerja/jadwal',
      summary: v => [v.spg, v.outlet_n].filter(Boolean).join(' · '),
      steps: [{ title: 'Jadwal kerja', fields: [
        opt('spg', 'SPG', 'select', { who: 'spg', req: 1, opts: ctx => ctx.spgs.map(s => s.name), empty: 'Belum ada SPG aktif di area ini.' }), opt('outlet', 'Outlet', 'outlet', { req: 1 }),
        opt('pola', 'Pemberian jadwal', 'one', { req: 1, opts: POLA }), opt('slots', 'Jadwal', 'slots', { req: 1, check: (x, v, ctx) => expandJadwal(v, jadwalOf(v, ctx)).error }), opt('catatan', 'Catatan untuk SPG', 'textarea')
      ] }]
    },
    target: {
      title: 'Target Bulanan SPG', icon: 'target', target: 'target SPG', roles: ['admin', 'nasional', 'pic'], allow: canTarget, intro: 'Target botol dan nilai penjualan per bulan.', done: 'Target SPG', after: 'Target sudah tampil di halaman SPG.', quick: 1,
      summary: v => [v.spg, v.btl && v.btl + ' botol'].filter(Boolean).join(' · '),
      steps: [{ title: 'Target bulan ini', fields: [
        opt('spg', 'SPG', 'select', { who: 'spg', req: 1, opts: ctx => ctx.spgs.map(s => s.name), empty: 'Belum ada SPG aktif di area ini.' }), opt('btl', 'Target botol', 'number', { req: 1, min1: 1 }), opt('rp', 'Target nilai penjualan', 'money', { req: 1 })
      ] }]
    },
    izin: {
      title: 'Izin Tidak Masuk', icon: 'calendar-x', target: 'absensi SPG', roles: ['admin', 'spg'], hidden: 1, quick: 1, send: 1, done: 'Izin',
      intro: 'Izin berlaku setelah disetujui PIC Leader.',
      steps: [{ title: 'Izin', fields: [
        opt('jenis', 'Jenis izin', 'one', { req: 1, opts: IZIN }), opt('dari', 'Dari tanggal', 'date', { req: 1, pair: 1 }),
        opt('sampai', 'Sampai tanggal', 'date', { req: 1, after: 'dari', check: (x, v, ctx) => izinError(v, ctx.izin) }),
        opt('alasan', 'Alasan', 'textarea', { req: 1 }), opt('bukti', 'Surat dokter atau bukti lain', 'file', DOC)
      ] }]
    },
    masuk: {
      title: 'Start Report', icon: 'log-in', target: 'absensi SPG', roles: ['admin', 'spg'], hidden: 1, done: 'Absen masuk', quick: 1,
      steps: [
        { title: 'Lokasi kerja', fields: [
          opt('outlet', 'Outlet tempat kerja', 'outlet', { req: 1 }), opt('activity', 'Activity', 'one', { req: 1, opts: ['Reguler duty', 'Event', 'Sampling'] }), opt('fArea', 'Foto di outlet', 'file', { req: 1, stamp: 'ABSEN MASUK', help: 'Cukup satu foto sebagai bukti Anda berada di outlet.' })
        ] },
        { title: 'Stok dan harga', fields: [
          opt('stok', 'Produk di outlet ini', 'stokharga', { req: 1, opts: REPORT_ORDER, help: 'Isi jumlah botol dan harga jual. Kosongkan produk yang tidak ada.', check: (x, v) => { const p = REPORT_ORDER.find(b => num(x[b]) && !num((v.harga || {})[b])); return p ? `Isi harga ${p}.` : ''; } }),
          opt('ket', 'Keterangan', 'textarea', { help: 'Hal lain yang perlu diketahui PIC.' })
        ] }
      ]
    },
    jual: {
      title: 'Catat Penjualan', icon: 'receipt', target: 'penjualan SPG', roles: ['admin', 'spg'], hidden: 1, done: 'Penjualan', quick: 1,
      steps: [{ title: 'Botol terjual', fields: [
        opt('produk', 'Produk', 'one', { req: 1, opts: ctx => Object.keys(ctx.stok).filter(k => ctx.stok[k] > 0), empty: 'Stok di outlet ini sudah habis.' }), opt('qty', 'Jumlah botol', 'number', { req: 1, min1: 1, check: (x, v, ctx) => (v.produk && num(x) > num(ctx.stok[v.produk]) ? `Sisa stok tinggal ${num(ctx.stok[v.produk])} botol.` : '') }),
        opt('harga', 'Harga per botol', 'money', { req: 1, min1: 1, help: 'Terisi dari harga outlet ini. Boleh diubah.' }), opt('foto', 'Foto produk terjual', 'file', { req: 1, stamp: 'BUKTI PENJUALAN' })
      ] }]
    },
    pulang: {
      title: 'End Report', icon: 'log-out', target: 'absensi SPG', roles: ['admin', 'spg'], hidden: 1, done: 'Absen keluar', quick: 1,
      steps: [
        { title: 'Hasil hari ini', fields: [
          opt('konsumen', 'Total konsumen', 'number', { req: 1, help: 'Jumlah orang yang Anda layani hari ini.' }),
          opt('sampling', 'Total sampling', 'counts', { opts: REPORT_ORDER, help: 'Dalam cup. Biarkan 0 jika tidak ada.' }),
          opt('kompetitor', 'Aktivitas kompetitor', 'textarea', { help: 'Contoh: promo atau SPG merek lain.' })
        ] },
        { title: 'Stok akhir dan foto', fields: [
          opt('terjual', 'Penjualan hari ini', 'terjual', { req: 1, show: () => true }),
          opt('stok', 'Stok akhir', 'counts', { opts: REPORT_ORDER, help: 'Sudah dihitung dari stok awal dikurangi penjualan. Ubah jika jumlah di outlet berbeda.' }),
          opt('fArea', 'Foto di outlet', 'file', { req: 1, stamp: 'ABSEN KELUAR', help: 'Cukup satu foto.' }), opt('catatan', 'Keterangan', 'textarea')
        ] }
      ]
    }
  };
  function myAreasOf(u) { return u.area.length ? u.area : AREAS; }
  Object.assign(C.FORMS, FORMS);
  /* Outlet pada form lama memakai daftar outlet yang sama. */
  Object.assign(evField('outlet'), { type: 'outlet', words: 0, help: 'Pilih dari daftar, atau tambah outlet baru.' });
  Object.assign(C.FORMS.design.steps[0].fields.find(f => f.k === 'outlet'), { type: 'outlet', free: ['PoSM'], help: 'Jika kebutuhannya untuk umum, pilih PoSM.' });
  C.FORMS.event.summary = C.FORMS.design.summary = v => [v.nama || v.headline, v.outlet_n, v.kota].filter(Boolean).join(' · ');

  const docName = (label, m, tgl, ext) => [label, m.outlet, tgl || m.tgl].map(x => String(x).toUpperCase().replace(/[^A-Z0-9]+/g, '-').replace(/^-|-$/g, '')).join('_') + '.' + ext;

  /* Melengkapi data contoh dengan isian yang ditambahkan belakangan, tanpa menghapus yang sudah dicoba pengguna. */
  function upgrade(W, spgRows) {
    if (!W.statusReq) W.statusReq = seedStatus(spgRows);
    if (!W.formSpg) W.formSpg = {};
    if (!W.journey) W.journey = seedJourney(W);
    if (!W.klaim) W.klaim = seedKlaim();
    if (!W.izin) W.izin = seedIzin(spgRows);
    const day = n => C.localDay(new Date(Date.now() + n * 864e5)), isDay = x => /^\d{4}-\d\d-\d\d$/.test(x || '');
    W.memos.forEach(m => {
      const a = m.acc || {};
      if (m.demo && /^m[12]$/.test(m.id) && a.benny && a.benny.ok && a.andreas && a.andreas.ok && !a.ho) m.acc = { ...a, ho: { ...a.andreas } };
      if (!m.fin) return;
      ['terkirim', 'terbayar'].forEach(k => { if (m.fin[k] && !isDay(m.fin[k])) m.fin[k] = m.fin[k] === 'Ya' ? m.fin.tgl || '' : ''; });
      if (m.demo && m.id === 'm1' && !m.fin.surat) Object.assign(m.fin, { surat: { name: docName('SURAT JALAN', m, m.fin.terkirim, 'jpg'), src: '' }, bukti: { name: docName('BUKTI TRANSFER', m, m.fin.terbayar, 'jpg'), src: '' } });
    });
    W.outlets.forEach(o => {
      const i = o.contoh; if (o.k || i == null) return; const k = contractOf(o, W.memos);
      o.k = { ...(contractReady(k) ? k : { kontrak: 'Kontrak', trade: o.channel === 'OFF Trade' ? 'Off Trade' : 'On Trade', mulai: day(-60), selesai: day(120), target: [12, 18, 24][i % 3], agree: [5000000, 7500000, 10000000][i % 3] }), demo: 1 };
    });
    W.absen.forEach((a, i) => {
      if (!a.demo || !a.keluar || a.konsumen != null) return; const left = { ...a.stok }; W.sales.filter(s => s.shift === a.id).forEach(s => { left[s.produk] = num(left[s.produk]) - s.qty; });
      Object.assign(a, { activity: 'Reguler duty', konsumen: 28 + (i * 7) % 35, sampling: { 'Vodka Lychee': 4 + i % 5, 'Vodka Cranberry': 3 + i % 4 }, kompetitor: '', stokAkhir: left });
    });
    return W;
  }
  /* ---------- isi awal simulasi ---------- */
  function seedStatus(spgRows) {
    const s = list(spgRows).find(r => norm(r.name) === 'anggun' && norm(r.status) === 'aktif'); if (!s) return [];
    const at = new Date(Date.now() - 864e5).toISOString();
    return [{ id: 'q1', demo: 1, spg: s.id, nama: s.name, by: list(s.leader)[0] || '', area: list(s.area)[0] || '', dari: spgStatus(s), ke: spgStatus(s) === 'Reguler' ? 'Cut Off' : 'Reguler', alasan: 'Contoh: target penjualan tercapai dan absen lengkap.', at, acc: {} }];
  }
  function seed(D, spgRows, now, base = baseOutlets(D)) {
    const day = n => { const d = new Date(now); d.setDate(d.getDate() + n); return C.localDay(d); };
    const iso = (n, h = 10) => { const d = new Date(now); d.setDate(d.getDate() + n); d.setHours(h, 0, 0, 0); return d.toISOString(); };
    const W = { v: 2, memos: [], posmLog: [], posmReq: [], jadwal: [], absen: [], sales: [], target: {}, harga: {}, events: [], spgs: [] };
    W.dir = 1; W.outlets = base;
    W.posm = D.posm.map(([kode, nama, kategori, satuan, harga, beredar, stok, icon]) => ({ id: kode, kode, nama, kategori, satuan, harga, beredar, stok, icon }));
    const O = n => W.outlets.find(o => o.contoh != null && o.nama === n);
    const memo = (id, pic, outlet, n, x) => { const o = O(outlet); W.memos.push({ id, demo: 1, pic, area: o.area, kota: o.kota, outletId: o.id, outlet: o.nama, at: iso(n), tgl: day(n), kontrak: 'Kontrak', trade: o.channel === 'OFF Trade' ? 'Off Trade' : 'On Trade', mulai: day(-60), selesai: day(120), acc: {}, no: nextMemoNo(W.memos, o.nama, o.kota, day(n)), ...x }); };
    const acc = n => ({ ok: true, why: '', at: iso(n, 14) });
    memo('m1', 'Uliel - Jawa Timur', 'BLACK OWL', -34, { jenis: 'Event', event: 'Gathering Komunitas', subject: 'Support outlet', target: 24, agree: 12000000, botol: { 'Whisky Blue': 2, 'Whisky Gold': 1, 'Vodka Cranberry': 1 }, fresh: 1000000, merch: 250000, targetJual: 24, actEvent: 18, act: 20, hasil: 'Event terlaksana', acc: { benny: acc(-33), andreas: acc(-33) }, fin: { spg: 300000, klaim: 150000, tgl: day(-28), terkirim: day(-29), terbayar: day(-28), at: iso(-28), by: 'Admin Finance' }, ev: { tglEvent: day(-30), guest: 'Live band', spgReguler: [], tim: 'TIDAK' } });
    memo('m2', 'Uliel - Jawa Timur', 'BLACK OWL', -4, { jenis: 'Event', event: 'Weekend Live Music', subject: 'Support event', target: 24, agree: 12000000, botol: { 'Whisky Blue': 4, 'Whisky Gold': 3, 'Vodka Lychee': 2 }, fresh: 2500000, merch: '', targetJual: 36, hasil: 'Menunggu pelaksanaan', acc: { benny: acc(-3), andreas: acc(-2) }, ev: { tglEvent: day(9), guest: 'DJ Contoh', spgReguler: [], tim: 'SPG Event', namaSpg: 'BELUM ADA', dok: ['Fotografi'] } });
    memo('m3', 'Hendra - Jawa Tengah', 'PANDAWA MEDOHO', -1, { jenis: 'Sampling', event: 'Sampling Weekend', subject: 'Sampling', target: 12, agree: 6000000, botol: { 'Vodka Cranberry': 2, 'Vodka Lychee': 2, 'Vodka Orange': 1 }, fresh: 750000, merch: 100000, targetJual: 18, acc: { benny: acc(0) } });
    memo('m4', 'Ryan - Jawa Barat', 'PABLO', -6, { jenis: 'Botol support', event: 'Buy 2 Get 1', subject: 'FOC pembelian', kontrak: 'Non Kontrak', target: 12, agree: 4500000, botol: { 'Whisky Gold': 15 }, targetJual: 20, acc: { andreas: { ok: false, why: 'Jumlah botol support melebihi agree value. Mohon dikurangi.', at: iso(-5) } } });
    memo('m5', 'Uliel - Jawa Timur', 'KOWLOON', 0, { jenis: 'PoSM / merchandise', event: 'Display bar', subject: 'Support outlet', target: 18, agree: 5000000, botol: {}, posm: { NBMMK: 1, GWM: 24 }, merch: 1100000, targetJual: 18 });
    W.posmReq.push({ id: 'r1', demo: 1, by: 'Uliel - Jawa Timur', at: iso(-2), state: 'siap', items: [{ id: 'GLORHOLDMZ', nama: 'GLORIFIER HOLD MAZE MAZE', qty: 2 }], outlet: 'BLACK OWL', kota: 'Surabaya', area: 'Jawa Timur', butuh: day(7), alasan: 'Display untuk Weekend Live Music' },
      { id: 'r2', demo: 1, by: 'Hendra - Jawa Tengah', at: iso(-1), state: 'tunggu', baru: { nama: 'ICE BUCKET LED MAZE MAZE', kategori: 'Merchandise', satuan: 'PCS', qty: 10, harga: 185000 }, items: [], outlet: 'PANDAWA MEDOHO', kota: 'Semarang', area: 'Jawa Tengah', butuh: day(20), alasan: 'Penyajian botol di meja VIP' });
    W.posmLog.push({ id: 'l1', demo: 1, posm: 'NBMMK', jenis: 'Masuk (Produksi)', qty: 10, tgl: day(-12), gudang: 'Solo', ke: '', by: 'Krisna' }, { id: 'l2', demo: 1, posm: 'GWM', jenis: 'Keluar (INV)', qty: 60, tgl: day(-9), gudang: 'Solo', ke: 'RICH SUPER LOUNGE', by: 'Krisna' });

    const month = monthOf(day(0)), dom = Number(day(0).slice(8)), minutes = n => new Date(new Date(now).getTime() - n * 6e4).toISOString();
    const spg = n => spgRows.find(s => norm(s.name) === norm(n) && norm(s.status) === 'aktif');
    [['Anggun', 'BLACK OWL', 60, 39000000, 5], ['Resty', 'KOWLOON', 48, 31200000, 4], ['Alvi', 'PANDAWA BSB', 48, 31200000, 3], ['Cytra', 'PANDAWA MEDOHO', 60, 39000000, 6], ['Icha', 'STAR KARAOKE', 60, 42000000, 5], ['Dian', 'ZOI BAR', 48, 36000000, 4]].forEach(([name, on, btl, rp, many], i) => {
      const s = spg(name), o = O(on); if (!s) return;
      W.target[s.id + '|' + month] = { btl, rp, demo: 1 };
      const harga = {}; BOTTLES.forEach((b, k) => { harga[b] = 600000 + ((i * 3 + k) % 4) * 25000; }); W.harga[o.id] = harga;
      const live = name === 'Anggun' || name === 'Icha';
      for (let k = 0; k <= many; k++) {
        const back = k === 0 ? 0 : Math.round(k * (dom - 1) / (many + 1)); if (k && !back) continue; if (!k && !live) continue;
        const a = { id: `a${i}-${k}`, demo: 1, spg: s.id, outletId: o.id, outlet: o.nama, kota: o.kota, tgl: day(-back), masuk: back ? iso(-back, 19) : minutes(95), keluar: back ? iso(-back, 23) : '', stok: { 'Whisky Gold': 9, 'Whisky Blue': 8, 'Vodka Lychee': 6, 'Vodka Cranberry': 6 }, harga };
        W.absen.push(a);
        ['Whisky Gold', 'Vodka Lychee', 'Whisky Blue'].slice(0, 1 + (i + k) % 3).forEach((p, q) => W.sales.push({ id: `s${i}-${k}-${q}`, demo: 1, shift: a.id, spg: s.id, outletId: o.id, outlet: o.nama, tgl: a.tgl, at: back ? iso(-back, 20 + q) : minutes(70 - q * 25), produk: p, qty: 1 + (i + k + q) % 4, harga: harga[p] }));
      }
      const by = list(s.leader)[0] || '';
      [0, 2, 5].forEach((n, k) => W.jadwal.push({ id: `j${i}-${k}`, demo: 1, spg: s.id, outletId: o.id, outlet: o.nama, kota: o.kota, tgl: day(n), mulai: '19:00', selesai: '23:00', catatan: '', by, at: iso(-1) }));
    });
    return upgrade(W, spgRows);
  }

  return { lastVisits, visitsAt, placeKey, jarak, visitText, mapsUrl, urgent, IZIN, izinState, izinAt, daysOf, hadirBulan, KSTATE, klaimState, klaimSum, klaimItems, klaimError, klaimStat, klaimSheets, ownKlaim, canTransfer, JENIS, AREA_BARU, JSTATE, journeyState, journeyStat, journeySheets, weekOf, weeksDue, addDays, POLA, HARI, slotDays, rangeText, expandJadwal, jadwalOf, nextSlot, baseOutlets, packWork, openWork, isAdmin, openKeys, canTarget, canOutlet, SPG_STATUS, spgStatus, canPropose, applyStatus, lastAt, posmApprover, docLink, docName, KONTRAK, contractOf, contractReady, REPORT_ORDER, reportRows, reportText, upgrade, CFG, APPROVER_NAMES, BOTTLE_COLS, STATE, approver, isFinance, isLogistik, isOffice, memoState, stampText, ownMemo, canSeeMemo, seesFinance, bottleValue, actualValue, finDone, decide, monthName, periodeText, nextMemoNo, memoSheets, memoRow, memoEvent, scope, todo, salesStat, openShift, stockNow, monthOf, PROVINSI, seed };
});
