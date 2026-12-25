/* Membuat file Excel Memo Recon dari template asli, langsung di browser tanpa server.
 * Hanya sel isian yang diubah; judul, kolom, warna, dan rumus tetap milik template. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('../data/memo-template.js'));
  else root.MAZE_XLSX = factory(root.MAZE_TEMPLATE);
})(typeof self !== 'undefined' ? self : this, function (T) {
  'use strict';
  const FIRST = 14, SLOTS = 5; /* baris isian bawaan template: 14 sampai 18 */
  const DATES = ['B', 'AA', 'AB', 'AC'];
  const COLS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L', 'M', 'N', 'O', 'P', 'Q', 'R', 'S', 'T', 'U', 'V', 'W', 'X', 'Y', 'Z', 'AA', 'AB', 'AC', 'AD', 'AE'];
  const ENT = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' };
  const esc = s => String(s).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '').replace(/[&<>"]/g, c => ENT[c]);
  /* Tanggal Excel dihitung dari 30 Desember 1899. */
  function serial(iso) {
    const [y, m, d] = String(iso).slice(0, 10).split('-').map(Number);
    return Math.round((Date.UTC(y, m - 1, d) - Date.UTC(1899, 11, 30)) / 864e5);
  }

  /* nilai: teks, angka, { f, v } untuk rumus, atau { d } untuk tanggal */
  function cell(ref, s, x) {
    const a = `<c r="${ref}" s="${s}"`;
    if (x == null || x === '') return a + '/>';
    if (x.url) return `${a} t="str"><f>${esc(`HYPERLINK("${x.url}","${x.text}")`)}</f><v>${esc(x.text)}</v></c>`;
    if (typeof x === 'object') return x.f ? `${a}><f>${esc(x.f)}</f><v>${x.v}</v></c>` : `${a}><v>${serial(x.d)}</v></c>`;
    return typeof x === 'number' ? `${a}><v>${x}</v></c>` : `${a} t="inlineStr"><is><t xml:space="preserve">${esc(x)}</t></is></c>`;
  }
  const cellRe = ref => new RegExp(`<c r="${ref}" s="(\\d+)"[^>]*?(?:/>|>.*?</c>)`);
  const setCell = (xml, ref, x) => xml.replace(cellRe(ref), (m, s) => cell(ref, s, x));
  const rowOf = (xml, n) => xml.match(new RegExp(`<row r="${n}" .*?</row>`))[0];
  const styleOf = (row, col) => row.match(new RegExp(`<c r="${col}\\d+" s="(\\d+)"`))[1];

  /* Tambahan di luar template asli: kolom Head Office setelah Andreas, lalu link Bukti Transfer dan
   * Surat Jalan setelah Terbayar. Kolom realisasi bergeser satu; gaya kolom baru menyalin kolom di sebelahnya. */
  const MOVE = { Z: 'AA', AA: 'AB', AB: 'AC' };
  const HEADS = { Z13: 'HEAD OFFICE', AD13: 'BUKTI TRANSFER', AE13: 'SURAT JALAN' };
  const SHEET = T.sheet.replace(/<row r="(\d+)"[^>]*?(?:\/>|>[\s\S]*?<\/row>)/g, (row, n) => {
    const style = col => (row.match(new RegExp(`<c r="${col}${n}" s="(\\d+)"`)) || [])[1], y = style('Y'), mid = style('AA'), end = style('AB');
    row = row.replace('spans="1:28"', 'spans="1:31"');
    if (!y) return row;
    row = row.replace(/<c r="(Z|AA|AB)(\d+)"/g, (m, c, r) => `<c r="${MOVE[c]}${r}"`);
    const z = cell('Z' + n, y, HEADS['Z' + n]);
    row = row.includes(`<c r="AA${n}"`) ? row.replace(`<c r="AA${n}"`, z + `<c r="AA${n}"`) : row.replace('</row>', z + '</row>');
    if (!end) return row;
    return row.replace(new RegExp(`(<c r="AC${n}" s=")\\d+"`), `$1${mid}"`).replace('</row>', cell('AD' + n, mid, HEADS['AD' + n]) + cell('AE' + n, end, HEADS['AE' + n]) + '</row>');
  }).replace(/<cols>[\s\S]*?<\/cols>/, cols => {
    const all = cols.match(/<col [^>]*\/>/g), at = c => Number(c.match(/min="(\d+)"/)[1]), set = (c, a, b, w) => (w ? c.replace(/ width="[^"]*"/, ` width="${w}"`) : c).replace(/min="\d+"/, `min="${a}"`).replace(/max="\d+"/, `max="${b}"`);
    const y = all.find(c => at(c) === 25), ab = all.find(c => at(c) === 28);
    return '<cols>' + [...all.filter(c => at(c) <= 25), set(y, 26, 26), ...all.filter(c => at(c) > 25 && at(c) < 29).map(c => set(c, at(c) + 1, at(c) + 1)), set(ab, 30, 31, 30), ...all.filter(c => at(c) >= 29).map(c => set(c, 32, 16384))].join('') + '</cols>';
  }).replace('ref="X12:Y12"', 'ref="X12:Z12"').replace('ref="Z12:AB12"', 'ref="AA12:AE12"').replace('ref="A10:Y11"', 'ref="A10:Z11"').replace('ref="A1:AB20"', 'ref="A1:AE20"');

  /* Gaya link: sama dengan kolom RESULT, dengan huruf biru bergaris bawah. */
  let LINK = 0;
  const STYLES = (() => {
    const xfs = T.styles.match(/<cellXfs[\s\S]*?<\/cellXfs>/)[0], like = Number(styleOf(rowOf(T.sheet, 15), 'W')), xf = xfs.match(/<xf [^>]*?\/>|<xf [\s\S]*?<\/xf>/g)[like];
    const fonts = T.styles.match(/<fonts[\s\S]*?<\/fonts>/)[0], list = fonts.match(/<font>[\s\S]*?<\/font>|<font\/>/g), base = list[Number(xf.match(/fontId="(\d+)"/)[1])];
    LINK = Number(xfs.match(/count="(\d+)"/)[1]);
    return T.styles
      .replace(fonts, () => fonts.replace(/count="\d+"/, `count="${list.length + 1}"`).replace('</fonts>', base.replace('<font>', '<font><u/>').replace(/<color [^>]*\/>/, '<color rgb="FF0563C1"/>') + '</fonts>'))
      .replace(xfs, () => xfs.replace(/count="\d+"/, `count="${LINK + 1}"`).replace('</cellXfs>', xf.replace(/fontId="\d+"/, `fontId="${list.length}"`) + '</cellXfs>'));
  })();

  function sheetXml(sheet, active) {
    const rows = sheet.rows, h = sheet.head, count = Math.max(SLOTS, rows.length), last = FIRST + count - 1, tot = last + 1;
    const sum = k => rows.reduce((a, r) => a + (Number(r[k]) || 0), 0);
    let xml = SHEET;
    const heads = { C1: h.no, C3: h.pic, C4: h.area, C5: h.outlet, C6: h.periode, C7: h.target, C8: h.agree, C9: { f: `N${tot}+O${tot}+P${tot}`, v: sum('N') + sum('O') + sum('P') } };
    Object.keys(heads).forEach(ref => { xml = setCell(xml, ref, heads[ref]); });

    /* Baris 14 pada template berisi keterangan, jadi tampilannya mengikuti baris 15. */
    const base = [15, 15, 16, 17, 18].map(n => rowOf(xml, n)), out = [];
    for (let i = 0; i < count; i++) {
      const n = FIRST + i, src = base[Math.min(i, SLOTS - 1)], r = rows[i];
      const open = src.match(/^<row [^>]*>/)[0].replace(/ r="\d+"/, ` r="${n}"`);
      out.push(open + COLS.map(c => {
        let x = r ? r[c] : '';
        if (c === 'A') x = i + 1;
        else if (r && x && DATES.includes(c)) x = { d: x };
        else if (r && c === 'O') x = { f: `SUM(D${n}:J${n})*300000`, v: Number(r.O) || 0 };
        else if (r && c === 'V') x = { f: `IF(S${n}>0,U${n}/S${n}*100,0)`, v: Number(r.S) > 0 ? (Number(r.U) || 0) / Number(r.S) * 100 : 0 };
        /* Persetujuan berisi status, tanggal, dan jam dalam tiga baris, jadi memakai gaya RESULT yang membungkus teks. */
        const like = !x ? c : /^[XYZ]$/.test(c) ? 'W' : /^A[BC]$/.test(c) ? 'AA' : c;
        return cell(c + n, x && x.url ? LINK : styleOf(src, like), x);
      }).join('') + '</row>');
    }
    let total = rowOf(xml, 19);
    'DEFGHIJNOPSTU'.split('').forEach(c => { total = setCell(total, c + 19, { f: `SUM(${c}${FIRST}:${c}${last})`, v: sum(c) }); });
    total = setCell(total, 'V19', { f: `U${tot}/(24*12)`, v: sum('U') / 288 }).replace(/ r="([A-Z]*)19"/g, (m, c) => ` r="${c}${tot}"`);
    const tail = xml.match(/<row r="20"[^>]*\/>/)[0].replace('r="20"', `r="${tot + 1}"`);
    xml = xml.replace(/<row r="14" [\s\S]*<row r="20"[^>]*\/>/, () => out.join('') + total + tail);
    /* Gabungan sel D:J dan K:L di baris 14 hanya untuk keterangan "DI ISI PIC" pada template kosong. */
    xml = xml.replace('<mergeCells count="25">', '<mergeCells count="23">').replace('<mergeCell ref="D14:J14"/>', '').replace('<mergeCell ref="K14:L14"/>', '')
      .replace('ref="A19:C19"', `ref="A${tot}:C${tot}"`).replace('ref="A1:AE20"', `ref="A1:AE${tot + 1}"`);
    if (!active) xml = xml.replace(' tabSelected="1"', '');
    return { xml, end: tot + 1 };
  }

  /* Nama sheet Excel: maksimal 31 huruf, tanpa tanda khusus, tidak boleh kembar. */
  function safeNames(sheets) {
    const used = new Set();
    return sheets.map(s => {
      const base = s.name.replace(/[[\]:*?/\\']/g, ' ').replace(/\s+/g, ' ').trim() || 'Sheet';
      let name = base.slice(0, 31).trim();
      for (let i = 2; used.has(name.toLowerCase()); i++) { const t = ` (${i})`; name = base.slice(0, 31 - t.length).trim() + t; }
      used.add(name.toLowerCase());
      return name;
    });
  }

  /* ZIP tanpa kompresi, cukup untuk file .xlsx */
  const TABLE = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
  function crc(b) { let c = 0xffffffff; for (let i = 0; i < b.length; i++) c = TABLE[(c ^ b[i]) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; }
  function join(list) { const out = new Uint8Array(list.reduce((a, b) => a + b.length, 0)); let p = 0; list.forEach(b => { out.set(b, p); p += b.length; }); return out; }
  function bytes(pairs) { const a = []; pairs.forEach(([n, w]) => { for (let i = 0; i < w; i++) a.push((n >>> (8 * i)) & 255); }); return new Uint8Array(a); }
  function zip(files) {
    const enc = new TextEncoder(), parts = [], dir = [], names = Object.keys(files); let at = 0;
    names.forEach(name => {
      const n = enc.encode(name), d = enc.encode(files[name]);
      const head = [[20, 2], [0x800, 2], [0, 2], [0, 2], [0x21, 2], [crc(d), 4], [d.length, 4], [d.length, 4], [n.length, 2], [0, 2]];
      parts.push(bytes([[0x04034b50, 4], ...head]), n, d);
      dir.push(bytes([[0x02014b50, 4], [20, 2], ...head, [0, 2], [0, 2], [0, 2], [0, 4], [at, 4]]), n);
      at += 30 + n.length + d.length;
    });
    const central = join(dir);
    return join([...parts, central, bytes([[0x06054b50, 4], [0, 2], [0, 2], [names.length, 2], [names.length, 2], [central.length, 4], [at, 4], [0, 2]])]);
  }

  /* sheets: [{ name, head: { no, pic, area, outlet, periode, target, agree }, rows: [{ B, C, D, ... AE }] }] */
  function build(sheets) {
    const X = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n', R = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships', P = 'http://schemas.openxmlformats.org/package/2006/', M = 'application/vnd.openxmlformats-officedocument.';
    const names = safeNames(sheets), made = sheets.map((s, i) => sheetXml(s, i === 0)), n = sheets.length;
    const part = (name, type) => `<Override PartName="/xl/${name}.xml" ContentType="${M}${type}+xml"/>`, rel = (id, type, to) => `<Relationship Id="rId${id}" Type="${R}/${type}" Target="${to}"/>`;
    const files = {
      '[Content_Types].xml': `${X}<Types xmlns="${P}content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/>${part('workbook', 'spreadsheetml.sheet.main')}${made.map((_, i) => part('worksheets/sheet' + (i + 1), 'spreadsheetml.worksheet')).join('')}${part('theme/theme1', 'theme')}${part('styles', 'spreadsheetml.styles')}${part('sharedStrings', 'spreadsheetml.sharedStrings')}</Types>`,
      '_rels/.rels': `${X}<Relationships xmlns="${P}relationships">${rel(1, 'officeDocument', 'xl/workbook.xml')}</Relationships>`,
      'xl/workbook.xml': `${X}<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="${R}"><bookViews><workbookView xWindow="0" yWindow="0" windowWidth="20730" windowHeight="11040"/></bookViews><sheets>${names.map((s, i) => `<sheet name="${esc(s)}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`).join('')}</sheets><definedNames>${names.map((s, i) => `<definedName name="_xlnm.Print_Area" localSheetId="${i}">'${esc(s)}'!$A$1:$AE$${made[i].end}</definedName>`).join('')}</definedNames><calcPr calcId="191029" fullCalcOnLoad="1"/></workbook>`,
      'xl/_rels/workbook.xml.rels': `${X}<Relationships xmlns="${P}relationships">${made.map((_, i) => rel(i + 1, 'worksheet', `worksheets/sheet${i + 1}.xml`)).join('')}${rel(n + 1, 'styles', 'styles.xml')}${rel(n + 2, 'theme', 'theme/theme1.xml')}${rel(n + 3, 'sharedStrings', 'sharedStrings.xml')}</Relationships>`,
      'xl/styles.xml': STYLES, 'xl/theme/theme1.xml': T.theme, 'xl/sharedStrings.xml': T.shared
    };
    made.forEach((s, i) => { files[`xl/worksheets/sheet${i + 1}.xml`] = s.xml; });
    return zip(files);
  }
  /* Tabel biasa (Journey Plan). sheets: [{ name, title, sub, heads: [[judul, lebar]], rows: [[nilai]] }].
   * nilai: teks, angka, { d } tanggal, { f, v, pct } rumus persen, { m } uang, { f, v, m, b } rumus uang (b = tebal),
   * { text, url } link, atau { t, c } teks berwarna status. foot: baris terakhir adalah total, di luar filter. */
  function table(sheets) {
    const X = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n', R = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships', P = 'http://schemas.openxmlformats.org/package/2006/', M = 'application/vnd.openxmlformats-officedocument.spreadsheetml.', NS = 'http://schemas.openxmlformats.org/spreadsheetml/2006/main';
    const names = safeNames(sheets), tone = { ya: 6, tidak: 7, lewat: 8, rencana: 9, luar: 8, lanjut: 6, tebal: 12 }, fill = c => `<fill><patternFill patternType="solid"><fgColor rgb="FF${c}"/><bgColor indexed="64"/></patternFill></fill>`, font = (more, c, n = 10) => `<font>${more}<sz val="${n}"/><color rgb="FF${c}"/><name val="Arial"/><family val="2"/></font>`;
    const xf = (f, l, b, num = 0, al = '') => `<xf numFmtId="${num}" fontId="${f}" fillId="${l}" borderId="${b}" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyNumberFormat="1" applyAlignment="1"><alignment vertical="top"${al}/></xf>`;
    const styles = `${X}<styleSheet xmlns="${NS}"><numFmts count="2"><numFmt numFmtId="170" formatCode="dd/mm/yyyy"/><numFmt numFmtId="171" formatCode="#,##0"/></numFmts><fonts count="9">${font('', '222222')}${font('<b/>', '222222', 14)}${font('<b/>', 'FFFFFF')}${font('<b/>', '125C33')}${font('<b/>', '94162C')}${font('<b/>', '6D4700')}${font('<b/>', '1D4E89')}${font('<b/>', '222222')}${font('<u/>', '0563C1')}</fonts>
      <fills count="7"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill>${['8F1D35', 'D3EFDD', 'FBDADF', 'F9E4B6', 'DCE9F8'].map(fill).join('')}</fills>
      <borders count="2"><border><left/><right/><top/><bottom/><diagonal/></border><border>${['left', 'right', 'top', 'bottom'].map(s => `<${s} style="thin"><color rgb="FFC9C4BB"/></${s}>`).join('')}<diagonal/></border></borders>
      <cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="14">${xf(0, 0, 0)}${xf(1, 0, 0)}${xf(2, 2, 1, 0, ' horizontal="center" wrapText="1"')}${xf(0, 0, 1, 0, ' wrapText="1"')}${xf(0, 0, 1, 170, ' horizontal="center"')}${xf(0, 0, 1, 9, ' horizontal="center"')}${xf(3, 3, 1)}${xf(4, 4, 1)}${xf(5, 5, 1)}${xf(6, 6, 1)}${xf(0, 0, 1, 171)}${xf(7, 0, 1, 171)}${xf(7, 0, 1)}${xf(8, 0, 1, 0, ' wrapText="1"')}</cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`;
    const one = (s, i) => {
      const last = COLS[s.heads.length - 1], end = Math.max(4, 4 + s.rows.length - (s.foot ? 1 : 0)), row = (n, cs) => `<row r="${n}">${cs.join('')}</row>`;
      return `${X}<worksheet xmlns="${NS}"><sheetPr><pageSetUpPr fitToPage="1"/></sheetPr><sheetViews><sheetView workbookViewId="0"${i ? '' : ' tabSelected="1"'}><pane ySplit="4" topLeftCell="A5" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><cols>${s.heads.map(([, w], k) => `<col min="${k + 1}" max="${k + 1}" width="${w}" customWidth="1"/>`).join('')}</cols><sheetData>${row(1, [cell('A1', 1, s.title)])}${row(2, [cell('A2', 0, s.sub)])}${row(4, s.heads.map(([t], k) => cell(COLS[k] + 4, 2, t)))}${s.rows.map((r, k) => row(k + 5, r.map((x, c) => (x && x.c ? cell(COLS[c] + (k + 5), tone[x.c], x.t) : cell(COLS[c] + (k + 5), !x ? 3 : x.d ? 4 : x.pct ? 5 : x.url ? 13 : x.m != null ? (x.b ? 11 : 10) : 3, x && x.m != null && !x.f ? x.m : x))))).join('')}</sheetData><autoFilter ref="A4:${last}${end}"/><pageMargins left="0.4" right="0.4" top="0.5" bottom="0.5" header="0.3" footer="0.3"/><pageSetup paperSize="9" orientation="landscape" fitToHeight="0"/></worksheet>`;
    };
    const rel = (id, type, to) => `<Relationship Id="rId${id}" Type="${R}/${type}" Target="${to}"/>`, files = {
      '[Content_Types].xml': `${X}<Types xmlns="${P}content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="${M}sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="${M}styles+xml"/>${sheets.map((_, i) => `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="${M}worksheet+xml"/>`).join('')}</Types>`,
      '_rels/.rels': `${X}<Relationships xmlns="${P}relationships">${rel(1, 'officeDocument', 'xl/workbook.xml')}</Relationships>`,
      'xl/workbook.xml': `${X}<workbook xmlns="${NS}" xmlns:r="${R}"><sheets>${names.map((n, i) => `<sheet name="${esc(n)}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`).join('')}</sheets></workbook>`,
      'xl/_rels/workbook.xml.rels': `${X}<Relationships xmlns="${P}relationships">${sheets.map((_, i) => rel(i + 1, 'worksheet', `worksheets/sheet${i + 1}.xml`)).join('')}${rel(sheets.length + 1, 'styles', 'styles.xml')}</Relationships>`, 'xl/styles.xml': styles
    };
    sheets.forEach((s, i) => { files[`xl/worksheets/sheet${i + 1}.xml`] = one(s, i); });
    return zip(files);
  }
  return { build, table, safeNames, serial };
});
