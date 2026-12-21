/**
 * ============================================================================
 * BACKEND SERVER PUSAT — SIMULASI PEMILIHAN TAHAP 2 (LINTAS PERANGKAT)
 * Komite Keperawatan RSUD dr. Soedarso Pontianak
 * ============================================================================
 * Cara pasang (2 menit, tanpa upload CSV):
 * 1. Buka https://sheets.new (buat Google Spreadsheet baru).
 * 2. Klik menu: Ekstensi -> Apps Script.
 * 3. Hapus semua isi Code.gs, lalu tempel SELURUH kode ini & tekan Ctrl+S / Cmd+S.
 * 4. Klik "Terapkan" (Deploy) -> "Deployment baru" -> Jenis: "Aplikasi web".
 *    - Jalankan sebagai: Saya (Me)
 *    - Yang memiliki akses: Siapa saja (Anyone)
 * 5. Klik "Terapkan", izinkan akses, lalu salin URL yang berakhiran "/exec".
 * 6. Tempel URL "/exec" tersebut ke file config.js pada GAS_EXEC_URL.
 * ============================================================================
 */

var TAB_PEMILIH   = 'PEMILIH';
var TAB_SUARA     = 'SUARA';
var TAB_AKUN      = 'AKUN';
var TAB_AKTIVITAS = 'AKTIVITAS';
var DEFAULT_PASS_HASH = 'b3b21041d6775add44aa44c10820f6623254e5192e485bd4cb9614428a2bac59';
var WAKTU_BUKA  = '2026-12-21T09:00:00+07:00';
var WAKTU_TUTUP = '2026-12-22T09:00:00+07:00';
var CALON_SAH   = ['calon-01', 'calon-02', 'calon-03', 'calon-04', 'calon-05', 'calon-06', 'cand-1', 'cand-2', 'cand-3', 'cand-abstain'];
var CALON_RESMI_IDS = ['calon-01', 'calon-02', 'calon-03', 'calon-04', 'calon-05', 'calon-06'];
var ANON_SNAPSHOT_BATCH = 25;
var ANON_SNAPSHOT_MIN_BATCH_TIME = 5;
var ANON_SNAPSHOT_MAX_AGE_MS = 60 * 60 * 1000;
var PROP_ANON_SNAPSHOT = 'KOMKEP_ANON_RANK_SNAPSHOT_V1';
var SALT_PEPPER = 'rsds_soedarso_salt_2026';
var EMAIL_KOMITE = 'komitekeperawatanrsds2023@gmail.com';
var PORTAL_URL   = 'https://yadhie28.github.io/komite-keperawatan-soedarso/';

function getOrCreateSheets_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var shPemilih = ss.getSheetByName(TAB_PEMILIH);
  if (!shPemilih) {
    shPemilih = ss.insertSheet(TAB_PEMILIH);
    shPemilih.appendRow(['nip', 'kode_bukti', 'waktu_iso', 'waktu_wib']);
    shPemilih.getRange('A:A').setNumberFormat('@');
  }
  var shSuara = ss.getSheetByName(TAB_SUARA);
  if (!shSuara) {
    shSuara = ss.insertSheet(TAB_SUARA);
    shSuara.appendRow(['id_acak', 'kode_calon']);
  }
  var shAkun = ss.getSheetByName(TAB_AKUN);
  if (!shAkun) {
    shAkun = ss.insertSheet(TAB_AKUN);
    shAkun.appendRow(['nip', 'hash_sandi', 'gmail', 'waktu_update']);
    shAkun.getRange('A:A').setNumberFormat('@');
  }
  var shAktivitas = ss.getSheetByName(TAB_AKTIVITAS);
  if (!shAktivitas) {
    shAktivitas = ss.insertSheet(TAB_AKTIVITAS);
    shAktivitas.appendRow([
      'nip', 'nama', 'unit', 'login_pertama_wib', 'login_terakhir_wib',
      'jumlah_login', 'cv_dilihat', 'video_diputar', 'waktu_update_iso'
    ]);
    shAktivitas.getRange('A:A').setNumberFormat('@');
  }
  return { pemilih: shPemilih, suara: shSuara, akun: shAkun, aktivitas: shAktivitas };
}

function jsonOut_(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

function normalizeId_(v) {
  return String(v || '').replace(/[^a-zA-Z0-9]/g, '').trim();
}

function isValidGmail_(email) {
  return /^[a-z0-9](?:[a-z0-9.+_-]*[a-z0-9])?@(gmail|googlemail)\.com$/i.test(String(email || '').trim());
}

function escapeHtml_(str) {
  return String(str === null || str === undefined ? '' : str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function computeSha256_(text) {
  var raw = Utilities.computeDigest(
    Utilities.DigestAlgorithm.SHA_256,
    String(text || '') + SALT_PEPPER,
    Utilities.Charset.UTF_8
  );
  var hex = '';
  for (var i = 0; i < raw.length; i++) {
    var b = raw[i];
    if (b < 0) b += 256;
    var h = b.toString(16);
    hex += (h.length === 1 ? '0' : '') + h;
  }
  return hex;
}

function generateTempPassword_() {
  var upper = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
  var digits = '23456789';
  var mix = upper + digits;
  var out = 'Kmp';
  out += digits.charAt(Math.floor(Math.random() * digits.length));
  out += upper.charAt(Math.floor(Math.random() * upper.length));
  for (var i = 0; i < 4; i++) {
    out += mix.charAt(Math.floor(Math.random() * mix.length));
  }
  return out;
}

function formatWaktuWib_(dateObj) {
  var d = dateObj || new Date();
  return Utilities.formatDate(d, 'Asia/Jakarta', 'dd MMMM yyyy, HH:mm:ss') + ' WIB';
}

function kirimEmailNotifikasiAkun_(opts) {
  var toEmail = String(opts.gmail || '').trim().toLowerCase();
  if (!isValidGmail_(toEmail)) {
    throw new Error('Alamat Gmail penerima tidak valid.');
  }
  var isReset = opts.mode === 'reset';
  var nama = String(opts.nama || 'Tenaga Keperawatan / Kebidanan').trim();
  var nip = String(opts.nip || '-').trim();
  var unit = String(opts.unit || 'RSUD dr. Soedarso').trim();
  var passBaru = String(opts.passwordBaru || '').trim();
  var waktuWib = String(opts.waktuWib || formatWaktuWib_(new Date()));

  var subject = isReset
    ? '[Portal Komite Keperawatan] Reset Kata Sandi Akun Anda'
    : '[Portal Komite Keperawatan] Notifikasi Akses Akun & Kata Sandi Baru';

  var judulHeader = isReset
    ? 'RESET KATA SANDI AKUN PORTAL'
    : 'NOTIFIKASI AKSES & PERUBAHAN KATA SANDI';

  var paragrafPembuka = isReset
    ? 'Permintaan reset kata sandi akun Portal Terpadu Komite Keperawatan RSUD dr. Soedarso Anda telah berhasil diproses. Gunakan kata sandi baru di bawah ini untuk masuk kembali ke portal:'
    : 'Anda tercatat telah mengakses akun Portal Terpadu Komite Keperawatan RSUD dr. Soedarso, mendaftarkan alamat Gmail, dan mengganti kata sandi akun Anda. Berikut rincian akses dan kata sandi baru Anda:';

  var plainBody =
    'Yth. ' + nama + ',\n\n' +
    paragrafPembuka + '\n\n' +
    'Nama            : ' + nama + '\n' +
    'NIP/NIPPPK/NIK  : ' + nip + '\n' +
    'Unit Kerja      : ' + unit + '\n' +
    'Gmail Terdaftar : ' + toEmail + '\n' +
    'Waktu           : ' + waktuWib + '\n' +
    'Kata Sandi Baru : ' + passBaru + '\n\n' +
    'Tautan Portal   : ' + PORTAL_URL + '\n\n' +
    'Mohon simpan email ini dengan baik dan jangan bagikan kata sandi Anda kepada pihak lain.\n' +
    'Jika Anda merasa tidak melakukan aktivitas ini, segera hubungi Sekretariat Komite Keperawatan RSUD dr. Soedarso (' + EMAIL_KOMITE + ').\n\n' +
    'Hormat kami,\n' +
    'Komite Keperawatan RSUD dr. Soedarso Pontianak';

  var htmlBody =
    '<div style="font-family: -apple-system, BlinkMacSystemFont, \'Segoe UI\', Roboto, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #e2e8f0; border-radius: 12px; overflow: hidden; background: #ffffff;">' +
      '<div style="background: linear-gradient(135deg, #042f2e 0%, #0d5f5b 100%); color: #ffffff; padding: 20px 24px;">' +
        '<div style="font-size: 11px; letter-spacing: 0.08em; text-transform: uppercase; color: #99f6e4; font-weight: 700;">Komite Keperawatan RSUD dr. Soedarso Pontianak</div>' +
        '<h2 style="margin: 6px 0 0 0; font-size: 18px; font-weight: 800;">' + judulHeader + '</h2>' +
      '</div>' +
      '<div style="padding: 24px; color: #1e293b; font-size: 14px; line-height: 1.65;">' +
        '<p style="margin-top: 0;">Yth. <strong>' + escapeHtml_(nama) + '</strong>,</p>' +
        '<p>' + escapeHtml_(paragrafPembuka) + '</p>' +
        '<table style="width: 100%; border-collapse: collapse; margin: 16px 0; font-size: 13px; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px;">' +
          '<tr><td style="padding: 8px 12px; font-weight: 700; color: #475569; width: 150px; border-bottom: 1px solid #e2e8f0;">Nama</td><td style="padding: 8px 12px; border-bottom: 1px solid #e2e8f0;">' + escapeHtml_(nama) + '</td></tr>' +
          '<tr><td style="padding: 8px 12px; font-weight: 700; color: #475569; border-bottom: 1px solid #e2e8f0;">NIP / NIPPPK / NIK</td><td style="padding: 8px 12px; font-family: monospace; border-bottom: 1px solid #e2e8f0;">' + escapeHtml_(nip) + '</td></tr>' +
          '<tr><td style="padding: 8px 12px; font-weight: 700; color: #475569; border-bottom: 1px solid #e2e8f0;">Unit Kerja</td><td style="padding: 8px 12px; border-bottom: 1px solid #e2e8f0;">' + escapeHtml_(unit) + '</td></tr>' +
          '<tr><td style="padding: 8px 12px; font-weight: 700; color: #475569; border-bottom: 1px solid #e2e8f0;">Gmail Terdaftar</td><td style="padding: 8px 12px; border-bottom: 1px solid #e2e8f0;">' + escapeHtml_(toEmail) + '</td></tr>' +
          '<tr><td style="padding: 8px 12px; font-weight: 700; color: #475569;">Waktu</td><td style="padding: 8px 12px;">' + escapeHtml_(waktuWib) + '</td></tr>' +
        '</table>' +
        '<div style="background: #ecfdf5; border: 1.5px solid #10b981; border-radius: 10px; padding: 14px 18px; margin: 18px 0; text-align: center;">' +
          '<div style="font-size: 12px; font-weight: 700; color: #065f46; text-transform: uppercase; letter-spacing: 0.05em;">Kata Sandi Baru Anda</div>' +
          '<div style="font-family: \'Courier New\', monospace; font-size: 22px; font-weight: 800; color: #042f2e; letter-spacing: 0.06em; margin-top: 6px;">' + escapeHtml_(passBaru) + '</div>' +
        '</div>' +
        '<div style="text-align: center; margin: 20px 0;">' +
          '<a href="' + PORTAL_URL + '" style="display: inline-block; background: #0d5f5b; color: #ffffff; text-decoration: none; font-weight: 700; padding: 11px 22px; border-radius: 8px; font-size: 13px;">Buka Portal Komite Keperawatan</a>' +
        '</div>' +
        '<p style="font-size: 12px; color: #64748b; border-top: 1px dashed #cbd5e1; padding-top: 12px; margin-bottom: 0;">' +
          'Email ini dikirim otomatis oleh sistem Portal Komite Keperawatan RSUD dr. Soedarso. Demi keamanan akun, jangan bagikan kata sandi Anda kepada siapa pun. ' +
          'Jika Anda tidak merasa melakukan perubahan ini, segera hubungi Sekretariat Komite Keperawatan di <a href="mailto:' + EMAIL_KOMITE + '" style="color: #0d5f5b;">' + EMAIL_KOMITE + '</a>.' +
        '</p>' +
      '</div>' +
    '</div>';

  MailApp.sendEmail({
    to: toEmail,
    name: 'Komite Keperawatan RSUD dr. Soedarso',
    replyTo: EMAIL_KOMITE,
    subject: subject,
    body: plainBody,
    htmlBody: htmlBody
  });
}

function makeReceiptCode_() {
  var chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  var out = 'SIM2-';
  for (var i = 0; i < 8; i++) {
    if (i === 4) out += '-';
    out += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return out;
}

function doGet() {
  return jsonOut_({
    ok: true,
    layanan: 'E-Voting Resmi Pemilihan Ketua Komite Keperawatan RSUD dr. Soedarso (2027–2030)',
    waktu_server: new Date().toISOString()
  });
}

function doPost(e) {
  try {
    var body = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    var aksi = String(body.aksi || '').trim();

    if (aksi === 'rekap') {
      return handleRekap_();
    }
    if (aksi === 'rekap_pantauan_publik') {
      return handleRekapPantauanPublik_();
    }
    if (aksi === 'cek_pemilih') {
      return handleCekPemilih_(body);
    }
    if (aksi === 'pilih') {
      return handlePilih_(body);
    }
    if (aksi === 'cek_akun') {
      return handleCekAkun_(body);
    }
    if (aksi === 'simpan_akun') {
      return handleSimpanAkun_(body);
    }
    if (aksi === 'reset_password') {
      return handleResetPassword_(body);
    }
    if (aksi === 'catat_aktivitas') {
      return handleCatatAktivitas_(body);
    }
    if (aksi === 'rekap_pantauan') {
      return handleRekapPantauan_();
    }
    if (aksi === 'reset') {
      return handleReset_(body);
    }
    return jsonOut_({ ok: false, pesan: 'Aksi tidak dikenal: ' + aksi });
  } catch (err) {
    return jsonOut_({ ok: false, pesan: 'Galat server: ' + err.message });
  }
}

function handleCekPemilih_(body) {
  var nip = normalizeId_(body.nip);
  if (!nip) return jsonOut_({ ok: true, sudah_memilih: false, receipt: null });

  var sh = getOrCreateSheets_().pemilih;
  var rows = sh.getDataRange().getValues();
  for (var i = 1; i < rows.length; i++) {
    if (normalizeId_(rows[i][0]) === nip) {
      return jsonOut_({
        ok: true,
        sudah_memilih: true,
        receipt: {
          kode_bukti: String(rows[i][1] || ''),
          waktu_iso: String(rows[i][2] || ''),
          waktu_wib: String(rows[i][3] || '')
        }
      });
    }
  }
  return jsonOut_({ ok: true, sudah_memilih: false, receipt: null });
}

function handlePilih_(body) {
  var lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    var now = new Date();
    var start = new Date(WAKTU_BUKA);
    var end = new Date(WAKTU_TUTUP);
    if (now < start) {
      return jsonOut_({ ok: false, kode: 'SCHEDULE_CLOSED', pesan: 'Bilik suara resmi baru dibuka pada Senin, 21 Desember 2026 pukul 09.00 WIB.' });
    }
    if (now >= end) {
      return jsonOut_({ ok: false, kode: 'SCHEDULE_CLOSED', pesan: 'Pemungutan suara resmi telah ditutup pada Selasa, 22 Desember 2026 pukul 09.00 WIB.' });
    }

    var nip = normalizeId_(body.nip);
    var calon = String(body.kode_calon || '').trim();
    if (!nip || CALON_SAH.indexOf(calon) === -1) {
      return jsonOut_({ ok: false, kode: 'DATA_TIDAK_VALID', pesan: 'Data pemilih atau calon tidak valid.' });
    }

    var sheets = getOrCreateSheets_();
    var rows = sheets.pemilih.getDataRange().getValues();
    for (var i = 1; i < rows.length; i++) {
      if (normalizeId_(rows[i][0]) === nip) {
        return jsonOut_({
          ok: false,
          kode: 'ALREADY_VOTED',
          pesan: 'Akun ini sudah menggunakan hak suara pada Pemilihan Ketua Komite Keperawatan Periode 2027–2030.',
          receipt: {
            kode_bukti: String(rows[i][1] || ''),
            waktu_iso: String(rows[i][2] || ''),
            waktu_wib: String(rows[i][3] || '')
          }
        });
      }
    }

    var kodeBukti = makeReceiptCode_();
    var nowIso = now.toISOString();
    var waktuWib = String(body.waktu_wib || Utilities.formatDate(now, 'Asia/Jakarta', 'dd MMMM yyyy, HH:mm:ss') + ' WIB');

    // 1. Catat pemilih (TANPA pilihan calon)
    var nextRow = sheets.pemilih.getLastRow() + 1;
    sheets.pemilih.getRange(nextRow, 1, 1, 4).setNumberFormats([['@', '@', '@', '@']]);
    sheets.pemilih.getRange(nextRow, 1, 1, 4).setValues([[nip, kodeBukti, nowIso, waktuWib]]);

    // 2. Catat suara di posisi baris acak (TANPA NIP, TANPA waktu -> Asas Rahasia LUBER)
    var idAcak = 'B-' + Utilities.getUuid().slice(0, 8).toUpperCase();
    var lastSuaraRow = sheets.suara.getLastRow();
    var insertPos = lastSuaraRow <= 1 ? 2 : (Math.floor(Math.random() * lastSuaraRow) + 2);
    if (insertPos <= lastSuaraRow) {
      sheets.suara.insertRowBefore(insertPos);
      sheets.suara.getRange(insertPos, 1, 1, 2).setValues([[idAcak, calon]]);
    } else {
      sheets.suara.appendRow([idAcak, calon]);
    }

    return jsonOut_({
      ok: true,
      pesan: 'Suara rahasia Anda berhasil direkam di server pusat.',
      receipt: {
        kode_bukti: kodeBukti,
        waktu_iso: nowIso,
        waktu_wib: waktuWib
      }
    });
  } finally {
    lock.releaseLock();
  }
}

function handleRekap_() {
  var sheets = getOrCreateSheets_();
  var pRows = sheets.pemilih.getDataRange().getValues();
  var sRows = sheets.suara.getDataRange().getValues();

  var votersMap = {};
  for (var i = 1; i < pRows.length; i++) {
    var nip = normalizeId_(pRows[i][0]);
    if (nip) {
      votersMap[nip] = {
        kode_bukti: String(pRows[i][1] || ''),
        waktu_iso: String(pRows[i][2] || ''),
        waktu_wib: String(pRows[i][3] || '')
      };
    }
  }

  var counts = {};
  for (var j = 1; j < sRows.length; j++) {
    var cid = String(sRows[j][1] || '').trim();
    if (cid) counts[cid] = (counts[cid] || 0) + 1;
  }

  var totalVoted = Object.keys(votersMap).length;
  var rekap = CALON_SAH.map(function (cid) {
    var v = counts[cid] || 0;
    return {
      candidate_id: cid,
      votes: v,
      percentage: totalVoted > 0 ? ((v / totalVoted) * 100).toFixed(1) : '0.0'
    };
  });

  return jsonOut_({
    ok: true,
    total_voted: totalVoted,
    voters_map: votersMap,
    rekap_kandidat: rekap,
    waktu_server: new Date().toISOString()
  });
}

/**
 * Rekap khusus halaman pantauan publik (pantau.html):
 * - TIDAK mengirim candidate_id maupun kode_bukti pemilih.
 * - Peringkat anonim menggunakan snapshot berkala (diperbarui hanya tiap kelipatan
 *   ANON_SNAPSHOT_BATCH suara baru, atau tiap 60 menit jika minimal 5 suara baru masuk,
 *   atau setelah pemungutan suara ditutup) sehingga 1 suara baru tidak langsung menggeser tampilan.
 * - Hanya mengirim persentase bulat (tanpa angka suara eksak per baris).
 */
function handleRekapPantauanPublik_() {
  var sheets = getOrCreateSheets_();
  var pRows = sheets.pemilih.getDataRange().getValues();
  var sRows = sheets.suara.getDataRange().getValues();

  var votersMap = {};
  for (var i = 1; i < pRows.length; i++) {
    var nip = normalizeId_(pRows[i][0]);
    if (nip) votersMap[nip] = 1;
  }
  var totalVoted = Object.keys(votersMap).length;

  var counts = {};
  for (var j = 1; j < sRows.length; j++) {
    var cid = String(sRows[j][1] || '').trim();
    if (cid) counts[cid] = (counts[cid] || 0) + 1;
  }

  // Ambil HANYA angka terurut dari 6 calon resmi, langsung buang seluruh candidate_id
  var sortedCounts = CALON_RESMI_IDS.map(function (cid) {
    return counts[cid] || 0;
  }).sort(function (a, b) {
    return b - a;
  });
  var liveTotal = sortedCounts.reduce(function (acc, v) { return acc + v; }, 0);

  var nowMs = Date.now();
  var tutupMs = new Date(WAKTU_TUTUP).getTime();
  var isClosed = !isNaN(tutupMs) && nowMs >= tutupMs;

  var props = PropertiesService.getScriptProperties();
  var snap = null;
  try {
    var rawSnap = props.getProperty(PROP_ANON_SNAPSHOT);
    if (rawSnap) snap = JSON.parse(rawSnap);
  } catch (_) {
    snap = null;
  }

  var needRefresh = false;
  if (!snap || !Array.isArray(snap.counts) || snap.counts.length !== CALON_RESMI_IDS.length) {
    needRefresh = true;
  } else if (liveTotal < (Number(snap.total_votes) || 0)) {
    needRefresh = true;
  } else if (isClosed && liveTotal !== (Number(snap.total_votes) || 0)) {
    needRefresh = true;
  } else {
    var diffVotes = liveTotal - (Number(snap.total_votes) || 0);
    var ageMs = nowMs - (Number(snap.updated_ms) || 0);
    if (diffVotes >= ANON_SNAPSHOT_BATCH) {
      needRefresh = true;
    } else if (ageMs >= ANON_SNAPSHOT_MAX_AGE_MS && diffVotes >= ANON_SNAPSHOT_MIN_BATCH_TIME) {
      needRefresh = true;
    }
  }

  if (needRefresh) {
    snap = {
      total_votes: liveTotal,
      counts: sortedCounts,
      updated_iso: new Date(nowMs).toISOString(),
      updated_ms: nowMs
    };
    try {
      props.setProperty(PROP_ANON_SNAPSHOT, JSON.stringify(snap));
    } catch (_) {}
  }

  var snapTotal = Number(snap.total_votes) || 0;
  var peringkat = [];
  for (var k = 0; k < snap.counts.length; k++) {
    var v = Number(snap.counts[k]) || 0;
    var rank = (k > 0 && v === Number(snap.counts[k - 1])) ? peringkat[k - 1].rank : (k + 1);
    var pctBulat = snapTotal > 0 ? Math.round((v / snapTotal) * 100) : 0;
    peringkat.push({
      rank: rank,
      pct_bulat: pctBulat
    });
  }

  return jsonOut_({
    ok: true,
    total_voted: totalVoted,
    voters_map: votersMap,
    peringkat_anonim_snapshot: {
      total_suara_snapshot: snapTotal,
      diperbarui_iso: snap.updated_iso,
      batch_suara: ANON_SNAPSHOT_BATCH,
      min_suara_berkala: ANON_SNAPSHOT_MIN_BATCH_TIME,
      interval_menit: Math.round(ANON_SNAPSHOT_MAX_AGE_MS / 60000),
      final: isClosed,
      peringkat: peringkat
    },
    waktu_server: new Date(nowMs).toISOString()
  });
}

function handleCekAkun_(body) {
  var nip = normalizeId_(body.nip);
  if (!nip) return jsonOut_({ ok: true, ditemukan: false });
  var sh = getOrCreateSheets_().akun;
  var rows = sh.getDataRange().getValues();
  for (var i = 1; i < rows.length; i++) {
    if (normalizeId_(rows[i][0]) === nip) {
      return jsonOut_({
        ok: true,
        ditemukan: true,
        hash_sandi: String(rows[i][1] || ''),
        gmail: String(rows[i][2] || ''),
        waktu_update: String(rows[i][3] || '')
      });
    }
  }
  return jsonOut_({ ok: true, ditemukan: false, hash_sandi: '', gmail: '', waktu_update: '' });
}

function handleSimpanAkun_(body) {
  var nip = normalizeId_(body.nip);
  if (!nip) return jsonOut_({ ok: false, pesan: 'NIP tidak valid.' });
  var lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    var sh = getOrCreateSheets_().akun;
    var rows = sh.getDataRange().getValues();
    var now = new Date();
    var nowIso = now.toISOString();
    var waktuWib = formatWaktuWib_(now);
    var newHash = typeof body.hash_sandi === 'string' ? body.hash_sandi.trim() : '';
    var newGmail = typeof body.gmail === 'string' ? body.gmail.trim().toLowerCase() : '';
    var finalHash = newHash;
    var finalGmail = newGmail;
    var updated = false;

    for (var i = 1; i < rows.length; i++) {
      if (normalizeId_(rows[i][0]) === nip) {
        finalHash = newHash || String(rows[i][1] || '');
        finalGmail = newGmail || String(rows[i][2] || '');
        sh.getRange(i + 1, 1, 1, 4).setNumberFormats([['@', '@', '@', '@']]);
        sh.getRange(i + 1, 1, 1, 4).setValues([[nip, finalHash, finalGmail, nowIso]]);
        updated = true;
        break;
      }
    }
    if (!updated) {
      var nextRow = sh.getLastRow() + 1;
      sh.getRange(nextRow, 1, 1, 4).setNumberFormats([['@', '@', '@', '@']]);
      sh.getRange(nextRow, 1, 1, 4).setValues([[nip, finalHash, finalGmail, nowIso]]);
    }

    var emailTerkirim = false;
    var emailError = '';
    if (body.kirim_notifikasi === true && finalGmail && isValidGmail_(finalGmail) && body.password_baru) {
      try {
        kirimEmailNotifikasiAkun_({
          mode: 'ganti_password',
          nip: nip,
          nama: body.nama || '',
          unit: body.unit || '',
          gmail: finalGmail,
          passwordBaru: String(body.password_baru),
          waktuWib: waktuWib
        });
        emailTerkirim = true;
      } catch (errMail) {
        emailError = errMail && errMail.message ? errMail.message : String(errMail);
        Logger.log('Gagal kirim email notifikasi akun: ' + emailError);
      }
    }

    return jsonOut_({
      ok: true,
      hash_sandi: finalHash,
      gmail: finalGmail,
      waktu_update: nowIso,
      email_terkirim: emailTerkirim,
      email_error: emailError
    });
  } finally {
    lock.releaseLock();
  }
}

function handleResetPassword_(body) {
  var nip = normalizeId_(body.nip);
  var gmailInput = String(body.gmail || '').trim().toLowerCase();

  if (!nip || !gmailInput) {
    return jsonOut_({ ok: false, pesan: 'NIP/NIPPPK/NIK dan alamat Gmail wajib diisi.' });
  }
  if (!isValidGmail_(gmailInput)) {
    return jsonOut_({ ok: false, pesan: 'Format alamat Gmail tidak valid (harus berakhiran @gmail.com).' });
  }

  var lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    var sh = getOrCreateSheets_().akun;
    var rows = sh.getDataRange().getValues();
    var targetRowIdx = -1;
    var registeredGmail = '';

    for (var i = 1; i < rows.length; i++) {
      if (normalizeId_(rows[i][0]) === nip) {
        targetRowIdx = i + 1;
        registeredGmail = String(rows[i][2] || '').trim().toLowerCase();
        break;
      }
    }

    if (targetRowIdx === -1 || !registeredGmail) {
      return jsonOut_({
        ok: false,
        pesan: 'Akun dengan NIP/NIPPPK/NIK tersebut belum memiliki alamat Gmail terdaftar di portal. Jika belum pernah login sebelumnya, gunakan kata sandi awal dari Sekretariat Komite.'
      });
    }

    if (registeredGmail !== gmailInput) {
      return jsonOut_({
        ok: false,
        pesan: 'Kombinasi NIP/NIPPPK/NIK dan alamat Gmail tidak cocok dengan data yang terdaftar di portal. Periksa kembali penulisan Gmail Anda atau hubungi Sekretariat Komite.'
      });
    }

    var newPassword = generateTempPassword_();
    var newHash = computeSha256_(newPassword);
    var now = new Date();
    var nowIso = now.toISOString();
    var waktuWib = formatWaktuWib_(now);

    // Kirim email terlebih dahulu agar password di server tidak berubah jika pengiriman email gagal
    try {
      kirimEmailNotifikasiAkun_({
        mode: 'reset',
        nip: nip,
        nama: body.nama || '',
        unit: body.unit || '',
        gmail: registeredGmail,
        passwordBaru: newPassword,
        waktuWib: waktuWib
      });
    } catch (errMail) {
      var errMsg = errMail && errMail.message ? errMail.message : String(errMail);
      Logger.log('Gagal kirim email reset password: ' + errMsg);
      return jsonOut_({
        ok: false,
        pesan: 'Gagal mengirim email reset kata sandi dari server Komite. Silakan coba lagi beberapa saat atau hubungi Sekretariat Komite.'
      });
    }

    sh.getRange(targetRowIdx, 1, 1, 4).setNumberFormats([['@', '@', '@', '@']]);
    sh.getRange(targetRowIdx, 1, 1, 4).setValues([[nip, newHash, registeredGmail, nowIso]]);

    return jsonOut_({
      ok: true,
      pesan: 'Kata sandi baru telah dikirim ke alamat Gmail terdaftar Anda (' + registeredGmail + '). Silakan periksa kotak masuk atau folder Spam.',
      gmail: registeredGmail,
      waktu_wib: waktuWib
    });
  } finally {
    lock.releaseLock();
  }
}

function mergeUniqueList_(csvStr, item) {
  var cleanItem = String(item || '').trim();
  var parts = String(csvStr || '')
    .split(',')
    .map(function (s) { return s.trim(); })
    .filter(function (s) { return Boolean(s); });
  if (cleanItem && parts.indexOf(cleanItem) === -1) {
    parts.push(cleanItem);
  }
  return parts.join(', ');
}

function handleCatatAktivitas_(body) {
  var nip = normalizeId_(body.nip);
  var jenis = String(body.jenis || '').trim().toLowerCase(); // 'login' | 'lihat_cv' | 'putar_video'
  var target = String(body.target || '').trim();
  if (!nip || !jenis) {
    return jsonOut_({ ok: false, pesan: 'Parameter nip dan jenis aktivitas wajib diisi.' });
  }

  var lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    var sh = getOrCreateSheets_().aktivitas;
    var rows = sh.getDataRange().getValues();
    var now = new Date();
    var nowIso = now.toISOString();
    var nowWib = formatWaktuWib_(now);
    var nama = String(body.nama || '').trim();
    var unit = String(body.unit || '').trim();

    var rowIdx = -1;
    var cur = null;
    for (var i = 1; i < rows.length; i++) {
      if (normalizeId_(rows[i][0]) === nip) {
        rowIdx = i + 1;
        cur = rows[i];
        break;
      }
    }

    var finalNama = nama || (cur ? String(cur[1] || '') : '');
    var finalUnit = unit || (cur ? String(cur[2] || '') : '');
    var loginPertama = cur ? String(cur[3] || '') : '';
    var loginTerakhir = cur ? String(cur[4] || '') : '';
    var jumlahLogin = cur ? (parseInt(cur[5], 10) || 0) : 0;
    var cvDilihat = cur ? String(cur[6] || '') : '';
    var videoDiputar = cur ? String(cur[7] || '') : '';

    if (jenis === 'login') {
      if (!loginPertama) loginPertama = nowWib;
      loginTerakhir = nowWib;
      jumlahLogin += 1;
    } else if (jenis === 'lihat_cv') {
      if (!loginPertama) loginPertama = nowWib;
      cvDilihat = mergeUniqueList_(cvDilihat, target || 'CV');
    } else if (jenis === 'putar_video') {
      if (!loginPertama) loginPertama = nowWib;
      videoDiputar = mergeUniqueList_(videoDiputar, target || 'Video');
    }

    var newRow = [nip, finalNama, finalUnit, loginPertama, loginTerakhir, jumlahLogin, cvDilihat, videoDiputar, nowIso];
    if (rowIdx === -1) {
      rowIdx = sh.getLastRow() + 1;
    }
    sh.getRange(rowIdx, 1, 1, 9).setNumberFormats([['@', '@', '@', '@', '@', '0', '@', '@', '@']]);
    sh.getRange(rowIdx, 1, 1, 9).setValues([newRow]);

    return jsonOut_({
      ok: true,
      nip: nip,
      jenis: jenis,
      waktu_wib: nowWib
    });
  } finally {
    lock.releaseLock();
  }
}

function handleRekapPantauan_() {
  var sheets = getOrCreateSheets_();
  var akunRows = sheets.akun.getDataRange().getValues();
  var aktRows = sheets.aktivitas.getDataRange().getValues();
  var pemRows = sheets.pemilih.getDataRange().getValues();

  var recordsMap = {};
  function ensureRec(nip) {
    if (!recordsMap[nip]) {
      recordsMap[nip] = {
        sudah_login: false,
        login_pertama_wib: '',
        login_terakhir_wib: '',
        jumlah_login: 0,
        gmail: '',
        sudah_isi_gmail: false,
        sudah_ganti_password: false,
        cv_dilihat: [],
        video_diputar: [],
        sudah_memilih: false
      };
    }
    return recordsMap[nip];
  }

  // 1. Dari tab AKUN (Gmail & status ganti password — TANPA mengirim hash sandi)
  for (var i = 1; i < akunRows.length; i++) {
    var nipA = normalizeId_(akunRows[i][0]);
    if (!nipA) continue;
    var recA = ensureRec(nipA);
    var hash = String(akunRows[i][1] || '').trim();
    var gmail = String(akunRows[i][2] || '').trim().toLowerCase();
    if (gmail) {
      recA.gmail = gmail;
      recA.sudah_isi_gmail = true;
      recA.sudah_login = true;
    }
    if (hash && hash !== DEFAULT_PASS_HASH) {
      recA.sudah_ganti_password = true;
      recA.sudah_login = true;
    }
  }

  // 2. Dari tab AKTIVITAS (login, lihat CV, putar video)
  for (var j = 1; j < aktRows.length; j++) {
    var nipB = normalizeId_(aktRows[j][0]);
    if (!nipB) continue;
    var recB = ensureRec(nipB);
    var lp = String(aktRows[j][3] || '').trim();
    var lt = String(aktRows[j][4] || '').trim();
    var jl = parseInt(aktRows[j][5], 10) || 0;
    var cvs = String(aktRows[j][6] || '').split(',').map(function (s) { return s.trim(); }).filter(Boolean);
    var vids = String(aktRows[j][7] || '').split(',').map(function (s) { return s.trim(); }).filter(Boolean);
    if (lp || lt || jl > 0 || cvs.length > 0 || vids.length > 0) {
      recB.sudah_login = true;
    }
    if (lp) recB.login_pertama_wib = lp;
    if (lt) recB.login_terakhir_wib = lt;
    recB.jumlah_login = Math.max(recB.jumlah_login, jl);
    recB.cv_dilihat = cvs;
    recB.video_diputar = vids;
  }

  // 3. Dari tab PEMILIH (status sudah memilih saja, TANPA pilihan calon -> Asas LUBER)
  for (var k = 1; k < pemRows.length; k++) {
    var nipC = normalizeId_(pemRows[k][0]);
    if (!nipC) continue;
    var recC = ensureRec(nipC);
    recC.sudah_memilih = true;
    recC.sudah_login = true;
  }

  var keys = Object.keys(recordsMap);
  var sum = {
    sudah_login: 0,
    sudah_isi_gmail: 0,
    sudah_ganti_password: 0,
    sudah_lihat_cv: 0,
    sudah_putar_video: 0,
    sudah_memilih: 0
  };
  for (var m = 0; m < keys.length; m++) {
    var r = recordsMap[keys[m]];
    if (r.sudah_login) sum.sudah_login++;
    if (r.sudah_isi_gmail) sum.sudah_isi_gmail++;
    if (r.sudah_ganti_password) sum.sudah_ganti_password++;
    if (r.cv_dilihat.length > 0) sum.sudah_lihat_cv++;
    if (r.video_diputar.length > 0) sum.sudah_putar_video++;
    if (r.sudah_memilih) sum.sudah_memilih++;
  }

  return jsonOut_({
    ok: true,
    waktu_server: new Date().toISOString(),
    summary: sum,
    records_map: recordsMap
  });
}

function handleReset_(body) {
  if (String(body.konfirmasi || '') !== 'RESET_SIM2') {
    return jsonOut_({ ok: false, pesan: 'Konfirmasi reset tidak valid.' });
  }
  var lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    var sheets = getOrCreateSheets_();
    if (sheets.pemilih.getLastRow() > 1) {
      sheets.pemilih.deleteRows(2, sheets.pemilih.getLastRow() - 1);
    }
    if (sheets.suara.getLastRow() > 1) {
      sheets.suara.deleteRows(2, sheets.suara.getLastRow() - 1);
    }
    return jsonOut_({ ok: true, pesan: 'Seluruh data Simulasi Tahap 2 di server pusat telah direset.' });
  } finally {
    lock.releaseLock();
  }
}

