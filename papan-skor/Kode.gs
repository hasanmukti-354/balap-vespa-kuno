// Papan skor Balap Vespa Kuno. Tempel di Google Sheets: Ekstensi > Apps Script.
// Satu nama punya satu baris per sirkuit dan tingkat, yaitu waktu terbaiknya.

/**
 * Batasi izin ke spreadsheet ini saja, bukan semua spreadsheet di akun.
 * @OnlyCurrentDoc
 */
const SIRKUIT = ['Puncak', 'Pantura', 'Kota Tua'];
const TINGKAT = ['Santai', 'Normal', 'Ngebut'];
const SKUTER = ['Congo', 'Super', 'PX'];
const WAKTU_MIN = 55, WAKTU_MAKS = 900; // detik, di luar ini ditolak
const MAKS_BARIS = 5000, TAMPIL = 10;

function doGet(e) {
  const p = (e && e.parameter) || {};
  if (!SIRKUIT.includes(p.sirkuit) || !TINGKAT.includes(p.tingkat)) return balas({ ok: false, pesan: 'Sirkuit atau tingkat tidak dikenal.' });
  return balas({ ok: true, skor: teratas(baca(lembar()), p.sirkuit, p.tingkat) });
}

function doPost(e) {
  let d;
  try { d = JSON.parse(e.postData.contents); } catch (x) { return balas({ ok: false, pesan: 'Data tidak terbaca.' }); }
  const nama = String((d && d.nama) || '').replace(/[^\p{L}\p{N} ._-]/gu, '').replace(/\s+/g, ' ').replace(/^[ ._-]+/, '').slice(0, 16).trim();
  const waktu = Math.round(Number(d && d.waktu) * 100) / 100;
  if (!nama) return balas({ ok: false, pesan: 'Isi nama dengan huruf atau angka.' });
  if (!SIRKUIT.includes(d.sirkuit) || !TINGKAT.includes(d.tingkat) || !SKUTER.includes(d.skuter) || !(waktu >= WAKTU_MIN && waktu <= WAKTU_MAKS)) return balas({ ok: false, pesan: 'Skor tidak valid.' });

  const kunci = LockService.getScriptLock();
  if (!kunci.tryLock(10000)) return balas({ ok: false, pesan: 'Papan skor sedang ramai, coba lagi.' });
  try {
    const sh = lembar(), data = baca(sh);
    const i = data.findIndex(r => r[0].toLowerCase() === nama.toLowerCase() && r[1] === d.sirkuit && r[2] === d.tingkat);
    if (i < 0 && data.length >= MAKS_BARIS) return balas({ ok: false, pesan: 'Papan skor penuh.' });
    if (i < 0 || waktu < data[i][4]) {
      const baris = [nama, d.sirkuit, d.tingkat, d.skuter, waktu, new Date()];
      const n = i < 0 ? data.length + 2 : i + 2;
      sh.getRange(n, 1).setNumberFormat('@'); // nama selalu teks, bukan rumus atau tanggal
      sh.getRange(n, 1, 1, 6).setValues([baris]);
      if (i < 0) data.push(baris); else data[i] = baris;
      SpreadsheetApp.flush();
    }
    return balas({ ok: true, nama: nama, skor: teratas(data, d.sirkuit, d.tingkat) });
  } finally { kunci.releaseLock(); }
}

function lembar() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName('Skor');
  if (!sh) { sh = ss.insertSheet('Skor'); sh.getRange(1, 1, 1, 6).setValues([['Nama', 'Sirkuit', 'Tingkat', 'Skuter', 'Waktu (detik)', 'Dikirim']]); sh.setFrozenRows(1); }
  return sh;
}
function baca(sh) {
  const n = sh.getLastRow() - 1;
  return n < 1 ? [] : sh.getRange(2, 1, n, 6).getValues().map(r => [String(r[0]), r[1], r[2], r[3], Number(r[4]), r[5]]);
}
function teratas(data, sirkuit, tingkat) {
  return data.filter(r => r[0] && r[1] === sirkuit && r[2] === tingkat && r[4] > 0).sort((a, b) => a[4] - b[4]).slice(0, TAMPIL).map(r => ({ nama: r[0], skuter: r[3], waktu: r[4] }));
}
function balas(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
