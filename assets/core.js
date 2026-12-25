/* MAZE MAZE Marketing V.3: aturan inti.
 * Berisi peran, pembatasan data, dan definisi form. Tidak menyentuh tampilan,
 * sehingga file yang sama bisa dipakai server nanti dan diuji dengan Node. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.MAZE_CORE = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const ADMIN_EMAILS = ['mazemaze.ofc@gmail.com'];
  const norm = s => String(s ?? '').trim().toLowerCase().replace(/\s+/g, ' ');
  const list = v => (Array.isArray(v) ? v : v ? [v] : []);
  const titleCase = s => String(s ?? '').toLowerCase().replace(/(^|\s)\S/g, c => c.toUpperCase());
  const AREAS = ['Bali', 'Jabodetabek', 'Jawa Barat', 'Jawa Tengah', 'Jawa Timur', 'Kalimantan', 'Sulawesi', 'Sumatra'];

  const ROLES = {
    admin: { label: 'Admin Utama', desc: 'Melihat semua data dan mengatur aplikasi.' },
    nasional: { label: 'Nasional', desc: 'Melihat data lengkap sesuai Notion.' },
    pic: { label: 'PIC Area', desc: 'Data sendiri, SPG area, dan areanya.' },
    spg: { label: 'SPG', desc: 'Data sendiri dan areanya.' }
  };

  const PAGES = {
    home: { label: 'Beranda', icon: 'house', group: '' },
    news: { label: 'Pengumuman', icon: 'megaphone', group: 'Informasi' },
    meeting: { label: 'Online Meeting', short: 'Meeting', icon: 'video', group: 'Informasi' },
    event: { label: 'Jadwal Event', short: 'Event', icon: 'calendar-days', group: 'Aktivitas' },
    journey: { label: 'Journey Plan', short: 'Journey', icon: 'route', group: 'Aktivitas' },
    absensi: { label: 'Absensi SPG', short: 'Absensi', icon: 'user-check', group: 'Aktivitas' },
    kerja: { label: 'Penjualan SPG', short: 'Penjualan', icon: 'chart-column', group: 'Aktivitas' },
    memo: { label: 'Memo Recon', short: 'Memo', icon: 'file-spreadsheet', group: 'Pengajuan' },
    klaim: { label: 'Klaim Operasional', short: 'Klaim', icon: 'receipt', group: 'Pengajuan' },
    design: { label: 'Design Request', short: 'Design', icon: 'palette', group: 'Pengajuan' },
    forms: { label: 'Form', icon: 'clipboard-list', group: 'Pengajuan' },
    spg: { label: 'SPG Directory', short: 'SPG', icon: 'users', group: 'Direktori' },
    staff: { label: 'Staff Directory', short: 'Staff', icon: 'contact', group: 'Direktori' },
    outlet: { label: 'Outlet Directory', short: 'Outlet', icon: 'store', group: 'Direktori' },
    posm: { label: 'PoSM Inventory', short: 'PoSM', icon: 'package', group: 'Stok' },
    apparel: { label: 'T-Shirt', icon: 'shirt', group: 'Stok' },
    library: { label: 'File Design', icon: 'folder-open', group: 'Stok' },
    deck: { label: 'Brandbook', icon: 'presentation', group: 'Brand' },
    guide: { label: 'Guideline', icon: 'book-open', group: 'Brand' },
    prod: { label: 'Pricelist', icon: 'wine', group: 'Brand' },
    setting: { label: 'Setting', icon: 'settings', group: 'Akun' },
    admin: { label: 'Atur Aplikasi', short: 'Admin', icon: 'shield-check', group: 'Akun' }
  };

  const FULL = ['home', 'news', 'event', 'memo', 'absensi', 'kerja', 'journey', 'klaim', 'posm', 'design', 'forms', 'meeting', 'spg', 'staff', 'outlet', 'deck', 'prod', 'library', 'apparel', 'guide', 'setting'];
  const ROLE_PAGES = {
    admin: [...FULL, 'admin'],
    nasional: FULL,
    pic: FULL,
    spg: ['home', 'news', 'absensi', 'kerja', 'event', 'outlet', 'deck', 'prod', 'guide', 'setting']
  };
  const ROLE_NAV = {
    admin: ['home', 'memo', 'event', 'kerja'],
    nasional: ['home', 'memo', 'event', 'kerja'],
    pic: ['home', 'memo', 'event', 'spg'],
    spg: ['home', 'absensi', 'event', 'kerja'] /* selama SPG bertugas, tombol tengah menjadi kamera */
  };
  /* Halaman yang tidak boleh dimatikan admin, supaya tidak ada akun yang terkunci. */
  const FIXED_PAGES = ['home', 'setting', 'admin'];

  function pagesFor(role, hidden) {
    const off = new Set((hidden && hidden[role]) || []);
    return (ROLE_PAGES[role] || []).filter(p => FIXED_PAGES.includes(p) || !off.has(p));
  }

  /* SPG melihat halaman produk tanpa harga, jadi namanya juga berbeda. */
  const SPG_LABEL = { prod: 'Produk', absensi: 'Absensi', kerja: 'Penjualan' };
  const GROUPS = ['Informasi', 'Aktivitas', 'Pengajuan', 'Direktori', 'Stok', 'Brand', 'Akun'];
  const pageOf = (id, role) => (role === 'spg' && SPG_LABEL[id] ? { ...PAGES[id], label: SPG_LABEL[id] } : PAGES[id]);

  const areaKey = a => (norm(a) === 'nasional' ? 'national' : norm(a));
  const sharesArea = (a, b) => {
    const set = new Set(list(a).map(areaKey));
    return list(b).some(x => set.has(areaKey(x)));
  };

  /* Pembagian tim di role Nasional, dari pengguna 24 Desember 2026. */
  const TEAMS = {
    Manager: ['amink.mazemaze@gmail.com', 'andreas.mazemaze@gmail.com', 'benny.mazemaze@gmail.com'],
    Finance: ['fanny.mazemaze@gmail.com', 'chaly.mazemaze@gmail.com', 'hary.mazemaze@gmail.com'],
    Logistik: ['sukris.mazemaze@gmail.com']
  };
  const teamOf = u => (u && u.role === 'nasional' ? Object.keys(TEAMS).find(t => TEAMS[t].includes(norm(u.email))) || '' : '');

  /* Daftar akun diturunkan dari direktori Notion: Staff, PIC, dan SPG. */
  function buildUsers(rows) {
    const users = [], byMail = new Set();
    const add = (row, role) => {
      const email = norm(row.email);
      if (!email || byMail.has(email)) return;
      byMail.add(email);
      users.push({
        id: row.id || email, email, name: row.alias || row.name, rowName: row.name, rowKind: row.kind || '', role,
        area: list(row.area).map(titleCase), active: norm(row.status) === 'aktif', photo: row.photo || '', sub: row.sub || ''
      });
    };
    const isNational = r => list(r.area).some(a => areaKey(a) === 'national');
    ADMIN_EMAILS.forEach(email => add({ id: 'admin-utama', email, name: 'Admin Utama', status: 'Aktif', area: ['National'] }, 'admin'));
    const active = r => norm(r.status) === 'aktif';
    /* Baris aktif dahulu, agar baris nonaktif dengan email sama tidak mengunci akun. */
    [active, r => !active(r)].forEach(pass => {
      rows.filter(r => r.kind === 'staff' && isNational(r) && pass(r)).forEach(r => add(r, 'nasional'));
      rows.filter(r => r.kind === 'pic' && pass(r)).forEach(r => add(r, 'pic'));
      rows.filter(r => r.kind === 'staff' && !isNational(r) && pass(r)).forEach(r => add(r, 'pic'));
      rows.filter(r => r.kind === 'spg' && pass(r)).forEach(r => add(r, 'spg'));
    });
    return users;
  }

  /* Pengaturan admin ditumpuk di atas data Notion, tidak mengubah sumbernya. */
  function applyUserEdits(users, edits) {
    const e = edits || {};
    const out = users.map(u => (e.changed && e.changed[u.id] ? { ...u, ...e.changed[u.id] } : u));
    list(e.added).forEach(u => { if (!out.some(x => norm(x.email) === norm(u.email))) out.push(u); });
    return out.map(u => (ADMIN_EMAILS.includes(norm(u.email)) ? { ...u, role: 'admin', active: true } : u));
  }

  function checkLogin(users, email) {
    const mail = norm(email);
    if (!/^\S+@\S+\.\S+$/.test(mail)) return { error: 'Tulis alamat email yang lengkap, misalnya nama@gmail.com.' };
    const user = users.find(u => norm(u.email) === mail);
    if (!user) return { error: 'Email ini belum ditunjuk. Minta Admin Utama untuk menambahkannya.' };
    if (!user.active) return { error: 'Akun ini berstatus nonaktif. Hubungi Admin Utama bila ini keliru.' };
    return { user };
  }

  const isSelf = (row, user) => (user.rowName && norm(row.name) === norm(user.rowName) && (!row.email || norm(row.email) === norm(user.email))) || (row.email && norm(row.email) === norm(user.email));
  const leaderArea = names => list(names).map(n => String(n).split(' - ').slice(1).join(' - ')).filter(Boolean);

  /* Satu-satunya pintu data. Tampilan hanya menerima hasil fungsi ini. */
  function scopeRows(rows, user) {
    if (!user) return [];
    if (user.role === 'admin' || user.role === 'nasional') return rows;
    const shared = new Set(user.role === 'spg' ? ['prod'] : ['prod', 'library', 'staff', 'pic']);
    const own = rows.find(r => r.kind === 'spg' && user.role === 'spg' && isSelf(r, user));
    return rows.filter(r => {
      if (shared.has(r.kind)) return true;
      if (user.role === 'pic') {
        if (r.kind === 'spg') return sharesArea(r.area, user.area) || list(r.leader).some(n => norm(n) === norm(user.rowName));
        if (r.kind === 'event') return sharesArea(r.area, user.area) || norm(r.master) === norm(user.rowName);
        if (r.kind === 'design') return list(r.leader).some(n => norm(n) === norm(user.rowName)) || sharesArea(leaderArea(r.leader), user.area);
        return false;
      }
      if (user.role === 'spg') {
        if (r.kind === 'spg') return isSelf(r, user);
        if (r.kind === 'pic') return !!own && list(own.leader).some(n => norm(n) === norm(r.name));
        if (r.kind === 'event') return sharesArea(r.area, user.area);
      }
      return false;
    }).map(r => (user.role !== 'spg' ? r : r.kind === 'event' ? { ...r, notes: {}, regular: [], memo: '' } : r.kind === 'prod' ? { ...r, price: null } : r));
  }

  /* Staff Directory: baris Staff dan Principal untuk orang yang sama menjadi satu. */
  function mergeStaff(rows) {
    const pics = rows.filter(r => r.kind === 'pic'), used = new Set();
    const out = rows.filter(r => r.kind === 'staff').map(r => {
      const p = pics.find(x => norm(x.name) === norm(r.name)); if (!p) return r;
      used.add(p.id); return { ...r, picId: p.id, photo: r.photo || p.photo, area: [...new Set([...list(r.area), ...list(p.area)])] };
    });
    return [...out, ...pics.filter(p => !used.has(p.id)).map(p => ({ ...p, kind: 'staff', picId: p.id }))];
  }
  /* Kartu nama untuk foto profil di samping nama. Tanpa kontak, karena sebagian nama
   * milik orang yang datanya tidak boleh dibuka akun ini. SPG hanya mendapat kartunya sendiri dan staff. */
  function directory(rows, user) {
    if (!user) return [];
    const spg = rows.filter(r => r.kind === 'spg' && (user.role !== 'spg' || isSelf(r, user)));
    return [...mergeStaff(rows), ...spg].map(r => ({ id: r.id, picId: r.picId || '', kind: r.kind, name: r.name, alias: r.alias || '', full: r.fullName || '', photo: r.photo || '', status: r.status || '', sub: r.sub || '', area: list(r.area), city: r.city || '', leader: r.leader || [] }));
  }
  const firstPart = n => norm(String(n || '').split(' - ')[0]);
  /* Penulisan nama di Notion tidak seragam ("Hendra - JATENG"), jadi dicocokkan bertahap. Bila tetap ragu, tidak ditebak. */
  function findPerson(dir, name, kind, area) {
    if (!norm(name)) return null;
    const all = dir.filter(p => p.kind === kind), one = a => (a.length === 1 ? a[0] : null);
    const exact = all.filter(p => norm(p.name) === norm(name)), near = exact.length ? exact : all.filter(p => (kind === 'spg' ? [norm(p.full)] : [firstPart(p.name), norm(p.alias)]).includes(kind === 'spg' ? norm(name) : firstPart(name)));
    const live = near.filter(p => norm(p.status) === 'aktif'), local = near.filter(p => area && sharesArea(p.area, area));
    return one(near) || one(local) || one(local.filter(p => live.includes(p))) || one(live);
  }

  /* ---------- FORM ---------- */
  const BOTTLES = ['Whisky Gold', 'Whisky Blue', 'Vodka Original', 'Vodka Blackcurrant', 'Vodka Cranberry', 'Vodka Lychee', 'Vodka Orange'];
  const support = (v, opt) => v.support === opt || v.support === 'All Support';
  const spgOn = v => v.tim === 'SPG Event' || v.tim === 'SPG & Bartender';
  const barOn = v => v.tim === 'Bartender' || v.tim === 'SPG & Bartender';
  const num = x => Number(String(x ?? '').replace(/[^\d]/g, '')) || 0;
  const sumObj = o => Object.values(o || {}).reduce((a, b) => a + num(b), 0);
  const picNames = (ctx, area) => ctx.pics.filter(p => !area || sharesArea(p.area, [area])).map(p => p.name);

  const FORMS = {
    event: {
      title: 'Jadwal Event', icon: 'calendar-plus', from: 'Google Form', target: 'JADWAL EVENT', roles: ['admin', 'pic'],
      intro: 'Wajib dikirim PIC area masing-masing, maksimal 14 hari sebelum hari-H event.', done: 'Jadwal event',
      summary: v => [v.nama, v.outlet, v.kota].filter(Boolean).join(' · '),
      steps: [
        { title: 'Area dan PIC', fields: [
          { k: 'provinsi', label: 'Provinsi', help: 'Di provinsi mana event akan berlangsung?', type: 'select', req: 1, opts: ctx => (ctx.user.role === 'pic' && ctx.user.area.length ? ctx.user.area : AREAS), resets: ['pic', 'spgReguler'] },
          { k: 'pic', label: 'Nama PIC', help: 'PIC yang bertanggung jawab pada event.', type: 'select', req: 1, opts: (ctx, v) => (ctx.user.role === 'pic' ? [ctx.user.rowName] : v.provinsi ? picNames(ctx, v.provinsi) : []), empty: 'Pilih provinsi dahulu.' },
          { k: 'spgReguler', label: 'SPG reguler', type: 'multi', who: 'spg', opts: (ctx, v) => ctx.spgs.filter(s => v.provinsi && sharesArea(s.area, [v.provinsi])).map(s => s.name), empty: v => (v.provinsi ? 'Belum ada SPG aktif di provinsi ini.' : 'Pilih provinsi dahulu.') }
        ] },
        { title: 'Venue event', fields: [
          { k: 'tanggal', label: 'Tanggal acara', type: 'date', req: 1, lead: 14 },
          { k: 'nama', label: 'Nama event', help: 'Maksimal 5 kata, huruf dan angka saja. Contoh: MAZEMAZE PARTY', type: 'text', req: 1, words: 5 },
          { k: 'guest', label: 'Guest star', help: 'Nama artis, talent, atau DJ. Contoh: DJ Rara', type: 'text', req: 1, words: 5 },
          { k: 'outlet', label: 'Nama outlet', help: 'Nama outlet, club, atau venue, bukan alamat lengkap. Contoh: BLACK OWL', type: 'text', req: 1, words: 5 },
          { k: 'kota', label: 'Nama kota', help: 'Contoh: SURABAYA', type: 'text', req: 1, words: 4 }
        ] },
        { title: 'Support event', fields: [
          { k: 'support', label: 'Support yang dibutuhkan', help: 'Pilih salah satu. All Support mencakup semuanya.', type: 'one', req: 1, opts: ['Bottle Support', 'Bottle Sampling', 'Fresh Money', 'All Support', 'TIDAK ADA'] },
          { k: 'sampling', label: 'Botol sampling', help: 'Dalam satuan botol. Biarkan 0 jika tidak ada.', type: 'counts', opts: BOTTLES, show: v => support(v, 'Bottle Sampling') },
          { k: 'ketSampling', label: 'Keterangan botol sampling', type: 'textarea', show: v => support(v, 'Bottle Sampling') },
          { k: 'botolSupport', label: 'Botol support', help: 'Dalam satuan botol. Biarkan 0 jika tidak ada.', type: 'counts', opts: BOTTLES, show: v => support(v, 'Bottle Support') },
          { k: 'ketSupport', label: 'Keterangan botol support', type: 'textarea', show: v => support(v, 'Bottle Support') },
          { k: 'freshMoney', label: 'Jumlah fresh money', help: 'Jika tidak ada, isi 0.', type: 'money', req: 1, show: v => support(v, 'Fresh Money') },
          { k: 'ketFresh', label: 'Keterangan fresh money', help: 'Contoh: biaya SPG 2 orang, pasang-bongkar gate, support talent.', type: 'textarea', show: v => support(v, 'Fresh Money') }
        ] },
        { title: 'SPG event dan bartender', fields: [
          { k: 'tim', label: 'Butuh SPG event atau bartender?', help: 'SPG event di luar SPG reguler.', type: 'one', req: 1, opts: ['SPG Event', 'Bartender', 'SPG & Bartender', 'TIDAK'] },
          { k: 'jmlSpg', label: 'Jumlah SPG', type: 'number', show: spgOn },
          { k: 'namaSpg', label: 'Nama SPG event', help: 'Pisahkan dengan koma. Jika belum ada nama, tulis: BELUM ADA', type: 'text', req: 1, show: spgOn },
          { k: 'biayaSpg', label: 'Biaya SPG', help: 'Jika tidak ada, isi 0.', type: 'money', req: 1, show: spgOn },
          { k: 'jmlBar', label: 'Jumlah bartender', type: 'number', show: barOn },
          { k: 'namaBar', label: 'Nama bartender', help: 'Pisahkan dengan koma. Jika belum ada nama, tulis: BELUM ADA', type: 'text', req: 1, show: barOn },
          { k: 'biayaBar', label: 'Biaya bartender', help: 'Jika tidak ada, isi 0.', type: 'money', req: 1, show: barOn }
        ] },
        { title: 'PoSM dan dokumentasi', fields: [
          { k: 'adaPosm', label: 'Butuh PoSM atau properti tambahan?', type: 'one', req: 1, opts: ['Ada', 'Tidak Ada'] },
          { k: 'posm', label: 'PoSM dan properti', help: 'Boleh pilih lebih dari satu.', type: 'multi', opts: ['Gate Maze Maze', 'Glorifier Stand Bottle', 'Bar Portable', 'Tencard', 'Poster'], show: v => v.adaPosm === 'Ada' },
          { k: 'posmLain', label: 'PoSM lainnya', help: 'Pisahkan dengan koma.', type: 'text', show: v => v.adaPosm === 'Ada' },
          { k: 'ketPosm', label: 'Keterangan lain PoSM', type: 'textarea', show: v => v.adaPosm === 'Ada' },
          { k: 'adaDok', label: 'Butuh dokumentasi foto atau video?', type: 'one', req: 1, opts: ['Ada', 'Tidak Ada'] },
          { k: 'dok', label: 'Dokumentasi foto video', help: 'Boleh pilih lebih dari satu.', type: 'multi', req: 1, opts: ['Fotografi', 'Videografi', 'Lainnya'], show: v => v.adaDok === 'Ada' },
          { k: 'biayaDok', label: 'Biaya dokumentasi', help: 'Jika tidak ada, isi 0.', type: 'money', req: 1, show: v => v.adaDok === 'Ada' },
          { k: 'ketDok', label: 'Keterangan dokumentasi', type: 'textarea', show: v => v.adaDok === 'Ada' }
        ] },
        { title: 'Flyer dan catatan', fields: [
          { k: 'flyer', label: 'Flyer event', help: 'Upload foto flyer. Jika flyer berupa video, kirim screenshot.', type: 'file', req: 1 },
          { k: 'ket', label: 'Keterangan tambahan', help: 'Keterangan lain yang tidak ada dalam pertanyaan.', type: 'textarea' }
        ] }
      ],
      totals(v) {
        const c = clean(FORMS.event, v), team = num(c.biayaSpg) + num(c.biayaBar);
        return [
          ['Total botol sampling', sumObj(c.sampling), 'botol'], ['Total botol support', sumObj(c.botolSupport), 'botol'],
          ['Biaya SPG & bartender', team, 'rp'], ['Total budgeting event', team + num(c.biayaDok) + num(c.freshMoney), 'rp']
        ];
      }
    },
    design: {
      title: 'Request Design', icon: 'palette', from: 'Notion Form', target: 'DESIGN REQUEST', roles: ['admin', 'nasional', 'pic'],
      intro: 'Kirim kebutuhan materi design untuk outlet atau PoSM.', done: 'Request design',
      summary: v => [v.headline, v.outlet, v.kota].filter(Boolean).join(' · '),
      steps: [
        { title: 'Requester dan outlet', fields: [
          { k: 'requester', label: 'Nama requester', help: 'Nama Principal perequest.', type: 'select', req: 1, opts: ctx => (ctx.user.role === 'pic' ? [ctx.user.rowName] : picNames(ctx)) },
          { k: 'outlet', label: 'Nama outlet', help: 'Jika kebutuhannya untuk umum, tulis PoSM.', type: 'text', req: 1 },
          { k: 'kota', label: 'Kota outlet', help: 'Jika kebutuhannya untuk umum, tulis NATIONAL.', type: 'text', req: 1 },
          { k: 'deadline', label: 'Deadline design', help: 'Tanggal maksimal design harus selesai sebelum acara.', type: 'date', req: 1, min: 'today' }
        ] },
        { title: 'Kebutuhan design', fields: [
          { k: 'jenis', label: 'Jenis design', help: 'Flyer Sosmed, Flyer Print, Tencard, Poster, Banner, Roll Banner, Branding Outlet.', type: 'text', req: 1, suggest: ['Flyer Sosmed', 'Flyer Print', 'Tencard', 'Poster', 'Banner', 'Roll Banner', 'Branding Outlet'] },
          { k: 'ukuran', label: 'Ukuran dan orientasi', help: 'Contoh: 3x1 m Horizontal / 210x310mm Vertical.', type: 'text', req: 1 },
          { k: 'headline', label: 'Headline text', help: 'Judul utama pada design. Contoh: Maze Party, Promo Maze, Buy 2 Get 3 Whisky Blue.', type: 'text', req: 1 },
          { k: 'isi', label: 'Isi materi', help: 'Detail teks dalam design. Contoh: detail promo, tanggal, jam, alamat, guest star.', type: 'textarea', req: 1 },
          { k: 'produk', label: 'Produk MAZE MAZE', help: 'Botol yang ditampilkan dalam design.', type: 'multi', opts: BOTTLES }
        ] },
        { title: 'File pendukung', fields: [
          { k: 'logo', label: 'Logo outlet', help: 'Gambar atau screenshot JPEG/PNG. File selain itu lewat File tambahan atau Keterangan tambahan.', type: 'file', req: 1, accept: 'image/jpeg,image/png' },
          { k: 'tambahan', label: 'File tambahan', help: 'File lain yang perlu ditampilkan. Contoh: foto artis.', type: 'file', multiple: 1, accept: '' },
          { k: 'ket', label: 'Keterangan tambahan', help: 'Informasi yang belum ada di pertanyaan, termasuk link file.', type: 'textarea' }
        ] }
      ]
    },
    spg: {
      title: 'Data SPG Reguler', icon: 'user-plus', from: 'Notion Form', target: 'SPG DIRECTORY', roles: ['admin', 'spg', 'guest'], private: 1,
      intro: 'Wajib diisi sendiri oleh SPG baru.', done: 'Data SPG',
      steps: [
        { title: 'Identitas', fields: [
          { k: 'nama', label: 'Nama asli', help: 'Tulis nama sesuai identitas KTP/SIM.', type: 'text', req: 1, auto: 'name' },
          { k: 'panggilan', label: 'Nama panggilan', help: 'Nama singkat atau julukan.', type: 'text', req: 1 },
          { k: 'kotaLahir', label: 'Kota kelahiran', type: 'text', req: 1 },
          { k: 'tglLahir', label: 'Tanggal lahir', type: 'date', req: 1, max: 'today' },
          { k: 'alamat', label: 'Alamat tinggal', help: 'Tulis lengkap alamat tinggal saat ini.', type: 'textarea', req: 1 },
          { k: 'gender', label: 'Jenis kelamin', type: 'one', opts: ['Perempuan', 'Laki-Laki'] },
          { k: 'agama', label: 'Agama', type: 'select', opts: ['Islam', 'Kristen', 'Katolik', 'Hindu', 'Budha', 'Konghucu', 'Kepercayaan', 'lainnya'] },
          { k: 'wn', label: 'Kewarganegaraan', type: 'one', req: 1, opts: ['Indonesia', 'Mancanegara'] },
          { k: 'status', label: 'Status', type: 'one', req: 1, opts: ['Single', 'Menikah', 'Janda', 'Lainnya'] }
        ] },
        { title: 'Pendidikan dan pengalaman', fields: [
          { k: 'sd', label: 'SD', type: 'text' }, { k: 'smp', label: 'SMP', type: 'text' }, { k: 'sma', label: 'SMA', type: 'text' },
          { k: 'pt', label: 'Perguruan tinggi', type: 'text' },
          { k: 'kerja', label: 'Pengalaman kerja', help: 'Tulis lengkap pengalaman kerja sebelumnya.', type: 'textarea' }
        ] },
        { title: 'Penugasan', fields: [
          { k: 'area', label: 'Area', help: 'Area penugasan sesuai provinsi.', type: 'select', req: 1, opts: ctx => (ctx.user.role === 'spg' && ctx.user.area.length ? ctx.user.area : AREAS), resets: ['leader'] },
          { k: 'leader', label: 'Nama PIC leader', help: 'PIC leader di area tersebut.', type: 'select', req: 1, opts: (ctx, v) => (v.area ? picNames(ctx, v.area) : []), empty: 'Pilih area dahulu.' },
          { k: 'kota', label: 'Kota penugasan', type: 'text', req: 1 },
          { k: 'masuk', label: 'Tanggal masuk kerja', type: 'date', req: 1 }
        ] },
        { title: 'Kontak dan media sosial', fields: [
          { k: 'email', label: 'Email', help: 'Alamat email aktif. Email ini dipakai untuk login setelah disetujui.', type: 'email', req: 1, auto: 'email' },
          { k: 'wa', label: 'WhatsApp', help: 'Nomor WhatsApp aktif.', type: 'tel', req: 1, auto: 'tel' },
          { k: 'ig', label: 'Instagram', help: 'Akun pribadi. Contoh: @rinagunawan', type: 'text', req: 1 },
          { k: 'tt', label: 'TikTok', type: 'text', req: 1 },
          { k: 'hp', label: 'Tipe HP', help: 'Merek dan tipe. Contoh: Samsung S26 Ultra, iPhone 17 Pro Max.', type: 'text', req: 1 }
        ] },
        { title: 'Rekening', fields: [
          { k: 'bank', label: 'Nama bank', help: 'Jika tidak ada, pilih Lainnya.', type: 'one', req: 1, opts: ['BCA', 'MANDIRI', 'BRI', 'BNI', 'SEABANK', 'LAINNYA'] },
          { k: 'bankLain', label: 'Bank lain', type: 'text', req: 1, show: v => v.bank === 'LAINNYA' },
          { k: 'penerima', label: 'Nama penerima di rekening', type: 'text', req: 1 },
          { k: 'rek', label: 'Nomor rekening', type: 'digits', req: 1 }
        ] },
        { title: 'Foto dan dokumen', fields: [
          ['fProfil', 'Foto profil'], ['fBody', 'Foto full body'], ['fKtp', 'Foto KTP'], ['fKk', 'Foto KK'], ['fIg', 'Screenshot akun Instagram'], ['fTt', 'Screenshot akun TikTok']
        ].map(([k, label]) => ({ k, label, type: 'file', req: 1 })) }
      ]
    }
  };

  const stepsOf = (form, v) => form.steps.filter(s => !s.when || s.when(v));
  const fieldsOf = (step, v) => step.fields.filter(f => !f.show || f.show(v));
  const optsOf = (f, ctx, v) => (typeof f.opts === 'function' ? f.opts(ctx, v) : f.opts || []);
  /* Jawaban dari pertanyaan yang sudah tersembunyi tidak ikut terkirim. */
  function clean(form, v) {
    const out = {};
    stepsOf(form, v).forEach(s => fieldsOf(s, v).forEach(f => { if (!isEmpty(v[f.k])) out[f.k] = v[f.k]; }));
    return out;
  }
  const isEmpty = x => x == null || x === '' || (Array.isArray(x) && !x.length) || (Object.prototype.toString.call(x) === '[object Object]' && !Object.values(x).some(n => num(n)));
  const localDay = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

  function validateStep(step, v, ctx) {
    const errors = {};
    fieldsOf(step, v).forEach(f => {
      const x = typeof v[f.k] === 'string' ? v[f.k].trim() : v[f.k];
      if (isEmpty(x)) { if (f.req) errors[f.k] = f.type === 'file' ? 'Pilih file dahulu.' : f.type === 'date' ? 'Pilih tanggal dahulu.' : /select|one|multi|outlet|posm/.test(f.type) ? 'Pilih salah satu dahulu.' : f.type === 'slots' ? 'Isi minimal satu jadwal.' : f.type === 'klaim' ? 'Isi minimal satu klaim.' : /^(counts|stokharga)$/.test(f.type) ? 'Isi stok minimal satu produk.' : 'Bagian ini wajib diisi.'; return; }
      if (f.type === 'date') {
        if (f.min === 'today' && x < localDay()) errors[f.k] = 'Tanggal ini sudah lewat.';
        if (f.max === 'today' && x > localDay()) errors[f.k] = 'Tanggal ini belum terjadi.';
        if (f.after && v[f.after] && x < v[f.after]) errors[f.k] = 'Tanggal selesai harus setelah tanggal mulai.';
      }
      if (f.type === 'number' && !/^\d+$/.test(String(x).replace(/[\s.]/g, ''))) errors[f.k] = 'Tulis angka saja.';
      if (f.min1 && num(x) < 1) errors[f.k] = 'Isi minimal 1.';
      if (f.type === 'url' && !/^https:\/\/\S+\.\S+$/.test(x)) errors[f.k] = 'Tulis link lengkap yang diawali https://';
      if (f.check && !errors[f.k] && ctx) { const t = f.check(x, v, ctx); if (t) errors[f.k] = t; }
      if (f.words && x.split(/\s+/).length > f.words) errors[f.k] = `Maksimal ${f.words} kata.`;
      if (f.type === 'email' && !/^\S+@\S+\.\S+$/.test(x)) errors[f.k] = 'Tulis alamat email yang lengkap.';
      if (f.type === 'tel' && !/^(\+?62|0)8\d{7,12}$/.test(String(x).replace(/[\s-]/g, ''))) errors[f.k] = 'Tulis nomor HP Indonesia, misalnya 0812 3456 7890.';
      if (f.type === 'digits' && !/^\d{6,20}$/.test(String(x).replace(/[\s-]/g, ''))) errors[f.k] = 'Tulis angka saja, 6 sampai 20 digit.';
      if (/^(select|one)$/.test(f.type) && ctx && !optsOf(f, ctx, v).includes(x)) errors[f.k] = 'Pilih dari daftar.';
      if (f.type === 'file' && f.accept && [].concat(x).some(file => file.type && !f.accept.split(',').includes(file.type))) errors[f.k] = f.hint ? `Gunakan ${f.hint.toLowerCase().replace('pdf', 'PDF')}.` : 'Gunakan file JPEG atau PNG.';
    });
    return errors;
  }

  return { GROUPS, TEAMS, teamOf, ADMIN_EMAILS, AREAS, ROLES, PAGES, pageOf, ROLE_PAGES, ROLE_NAV, FIXED_PAGES, FORMS, BOTTLES, pagesFor, buildUsers, applyUserEdits, checkLogin, scopeRows, mergeStaff, directory, findPerson, sharesArea, stepsOf, fieldsOf, optsOf, clean, validateStep, isEmpty, isSelf, localDay, norm, list, num, sumObj, titleCase };
});
