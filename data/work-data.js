/* Data awal simulasi Memo Recon, PoSM, dan kerja SPG.
 * companies, posm: sebagian kecil data asli Notion per 23 Desember 2026.
 * Jumlah "stok" PoSM adalah angka contoh, karena Notion belum mencatat stok gudang. */
(function (d) { if (typeof module === 'object' && module.exports) module.exports = d; else window.MAZE_WORK_DATA = d; })({
  /* Outlet yang memakai kontrak contoh. Daftar outlet lengkap ada di outlet-data.js. */
  contoh: ['58', '59', '8', '4', '10', '52', '51', '50', '44', '43', '42', '24', '20', '2091', '16', '15', '110', '134', '73', '78', '54', '55'],
  /* Kode outlet di preview sebelum putaran 10, supaya data percobaan di browser tetap tersambung. */
  idLama: { zoi: '16', wow: '15', embassy: '110', soju: '134', euforia: '73', wong: '78', teratas: '54', rich: '55' },
  companies: ['PT FOOBE INDO PERSADA', 'PT GEMILANG WARUNG KOE', 'PT ONE ASIA EVENT', 'PT TRI AGUNG NUSANTARA', 'UD PERMAI INDAH', 'PT BEER GARDEN INDONESIA', 'PT TATA GLOBAL INDONESIA', 'PT KOPI DALAM NEGERI', 'PT TAMAN HIRO INDONESIA', 'PT DAISEI SELERA INDONESIA'],
  /* kode, nama, kategori, satuan, harga (0 = belum ada di Notion), beredar, stok contoh, ikon */
  posm: [
    ['BPMM', 'BAR PORTABLE MAZE MAZE', 'Inventaris', 'SET', 11500000, 16, 4, 'martini'],
    ['BSBP', 'BAK STAINLESS BAR PORTABLE', 'Inventaris', 'PCS', 0, 10, 3, 'package'],
    ['NBMMK', 'NEON BOX MAZE MAZE CUTTING KECIL 60X60CM', 'Inventaris', 'PCS', 1100000, 34, 7, 'lamp'],
    ['GLORHOLDMZ', 'GLORIFIER HOLD MAZE MAZE', 'Inventaris', 'PCS', 0, 1, 6, 'wine'],
    ['NeonLLMM', 'NEONLIGHT LETTER LED MEJA', 'Inventaris', 'PCS', 0, 1, 0, 'lamp'],
    ['TVCC50', 'TV COOCAA 50 INCH', 'Inventaris', 'UNIT', 0, 1, 0, 'tv'],
    ['KORCMPDB', 'KOREK API CRICKET PUTIH DESIGN BARU', 'Merchandise', 'PCS', 0, 484, 220, 'gift'],
    ['GWM', 'GELAS WHISKEY MAZE MAZE', 'Merchandise', 'PCS', 0, 1395, 360, 'glass-water'],
    ['GSMZ2', 'GELAS SLOKY MAZE MAZE', 'Merchandise', 'PCS', 0, 1442, 288, 'glass-water'],
    ['TOHHMMH', 'TOPI HIPHOP HITAM', 'Merchandise', 'PCS', 0, 240, 45, 'gift'],
    ['TOHHMMP', 'TOPI HIPHOP PUTIH', 'Merchandise', 'PCS', 0, 236, 0, 'gift'],
    ['KAOBMML', 'KAOS OBLONG MAZE MAZE L', 'Merchandise', 'PCS', 0, 846, 130, 'shirt'],
    ['KAOBMMXL', 'KAOS OBLONG MAZE MAZE XL', 'Merchandise', 'PCS', 0, 277, 64, 'shirt'],
    ['JAKBMML', 'JAKET BOMBER MAZE MAZE L', 'Merchandise', 'PCS', 0, 64, 12, 'shirt'],
    ['KSMPS', 'KAOS SPG PUTIH S', 'Merchandise', 'PCS', 0, 22, 10, 'shirt'],
    ['PINMM', 'PIN MAZE MAZE', 'Merchandise', 'PCS', 0, 47, 150, 'gift'],
    ['PCJT43', 'POPCORN JOLLY TIME 43 GR', 'Merchandise', 'PCS', 14000, 1000, 200, 'package']
  ]
});
