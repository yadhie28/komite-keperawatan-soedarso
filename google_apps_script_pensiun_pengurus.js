/**
 * ==============================================================================
 * GOOGLE APPS SCRIPT: ENDPOINT PRIVAT NAMA CALON PENSIUN (KHUSUS PENGURUS KOMITE)
 * RSUD dr. SOEDARSO PONTIANAK
 * ==============================================================================
 * Tujuan:
 *   Menyimpan pemetaan retKey -> nama tenaga calon pensiun di Google Sheet privat
 *   (tidak dipublikasikan ke GitHub Pages). Nama hanya dikirim jika permintaan
 *   membawa Kunci Akses Pengurus (PENSIUN_ADMIN_KEY) yang valid.
 *
 * LANGKAH PASANG (3–5 MENIT, 1 KALI SAJA):
 * 1. Buka Google Sheets baru (atau Spreadsheet Komite yang sudah ada), buat tab
 *    bernama: PROYEKSI_PENSIUN_PRIVAT
 *    lalu File -> Impor -> Unggah file CSV privat:
 *    PRIVAT_PROYEKSI_PENSIUN_UNTUK_GOOGLE_SHEET.csv
 * 2. Buka Ekstensi -> Apps Script, tempel seluruh skrip ini, lalu jalankan
 *    fungsi setupPensiunKey() sekali setelah mengganti kode PIN sementara Anda
 *    (atau langsung setel di Project Settings -> Script Properties:
 *    kunci = PENSIUN_ADMIN_KEY, nilai = PIN rahasia pengurus minimal 8 karakter).
 * 3. Klik Terapkan (Deploy) -> Penerapan baru (New deployment) -> Aplikasi Web:
 *    - Jalankan sebagai: Saya (Me)
 *    - Yang memiliki akses: Siapa saja (Anyone)
 *    Salin URL /exec lalu tempel ke GAS_PENSIUN_URL pada config.js di portal.
 * ==============================================================================
 */

var TAB_PENSIUN_PRIVAT = 'PROYEKSI_PENSIUN_PRIVAT';
var PROP_ADMIN_KEY = 'PENSIUN_ADMIN_KEY';
var MAX_FAIL_PER_15M = 5;

/**
 * Jalankan SEKALI dari editor Apps Script untuk menyimpan kunci akses pengurus
 * di Script Properties. Ganti string di bawah sebelum dijalankan, lalu hapus
 * nilainya dari kode ini setelah tersimpan.
 */
function setupPensiunKey() {
  var kunciBaru = 'GANTI_DENGAN_PIN_PENGURUS_MIN_8_KARAKTER';
  if (!kunciBaru || kunciBaru.indexOf('GANTI_') === 0 || kunciBaru.length < 8) {
    throw new Error('Ganti kunciBaru dengan PIN rahasia pengurus minimal 8 karakter terlebih dahulu.');
  }
  PropertiesService.getScriptProperties().setProperty(PROP_ADMIN_KEY, kunciBaru);
  Logger.log('PENSIUN_ADMIN_KEY berhasil disimpan di Script Properties.');
}

function safeEquals_(a, b) {
  var sa = String(a || '');
  var sb = String(b || '');
  var maxLen = Math.max(sa.length, sb.length);
  var diff = sa.length ^ sb.length;
  for (var i = 0; i < maxLen; i++) {
    diff |= (sa.charCodeAt(i) || 0) ^ (sb.charCodeAt(i) || 0);
  }
  return diff === 0 && sa.length > 0;
}

function jsonOut_(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

function doGet() {
  return jsonOut_({
    ok: true,
    service: 'komkep-pensiun-pengurus',
    message: 'Gunakan POST dengan action=getRetireeNames dan kunci pengurus.'
  });
}

function doPost(e) {
  try {
    var body = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    if (body.action !== 'getRetireeNames') {
      return jsonOut_({ ok: false, error: 'Aksi tidak dikenal.' });
    }

    var cache = CacheService.getScriptCache();
    var failKey = 'pensiun_fail_count';
    var failCount = parseInt(cache.get(failKey) || '0', 10);
    if (failCount >= MAX_FAIL_PER_15M) {
      return jsonOut_({ ok: false, error: 'Terlalu banyak percobaan gagal. Coba lagi dalam 15 menit.' });
    }

    var expectedKey = PropertiesService.getScriptProperties().getProperty(PROP_ADMIN_KEY) || '';
    if (!expectedKey) {
      return jsonOut_({ ok: false, error: 'PENSIUN_ADMIN_KEY belum dikonfigurasi di Script Properties.' });
    }

    if (!safeEquals_(body.key, expectedKey)) {
      cache.put(failKey, String(failCount + 1), 900);
      return jsonOut_({ ok: false, error: 'Kunci akses Pengurus Komite tidak valid.' });
    }

    // Reset counter gagal setelah autentikasi berhasil
    cache.remove(failKey);

    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var sheet = ss.getSheetByName(TAB_PENSIUN_PRIVAT);
    if (!sheet) {
      return jsonOut_({ ok: false, error: 'Tab ' + TAB_PENSIUN_PRIVAT + ' belum ditemukan di Spreadsheet.' });
    }

    var values = sheet.getDataRange().getValues();
    if (values.length < 2) {
      return jsonOut_({ ok: true, count: 0, map: {} });
    }

    var headers = values[0].map(function (h) { return String(h || '').trim(); });
    var idxRetKey = headers.indexOf('retKey');
    var idxPeg = headers.indexOf('peg');
    var idxNama = headers.indexOf('nama');
    var idxTmt = headers.indexOf('tmt');
    var idxBup = headers.indexOf('bup');
    var idxPensiun = headers.indexOf('pensiun');

    if (idxRetKey < 0 || idxNama < 0) {
      return jsonOut_({ ok: false, error: 'Header wajib (retKey, nama) tidak ditemukan di tab ' + TAB_PENSIUN_PRIVAT + '.' });
    }

    var map = {};
    var count = 0;
    for (var r = 1; r < values.length; r++) {
      var row = values[r];
      var retKey = String(row[idxRetKey] || '').trim();
      var nama = String(row[idxNama] || '').trim();
      if (!retKey || !nama) continue;
      map[retKey] = {
        nama: nama,
        peg: idxPeg >= 0 ? String(row[idxPeg] || '').trim() : '',
        tmt: idxTmt >= 0 ? String(row[idxTmt] || '').trim() : '',
        bup: idxBup >= 0 ? row[idxBup] : '',
        pensiun: idxPensiun >= 0 ? String(row[idxPensiun] || '').trim() : ''
      };
      count++;
    }

    return jsonOut_({ ok: true, count: count, map: map });
  } catch (err) {
    return jsonOut_({ ok: false, error: 'Kesalahan server Apps Script: ' + (err && err.message ? err.message : String(err)) });
  }
}
