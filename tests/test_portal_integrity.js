/**
 * Automated integrity & smoke test suite untuk Portal Komite Keperawatan RSUD dr. Soedarso.
 * Memverifikasi sintaks JS, keberadaan seluruh aset lokal (mencegah 404), struktur tab utama,
 * dan kepatuhan privasi manifest pegawai publik.
 * Jalankan: node tests/test_portal_integrity.js
 */
'use strict';

const fs = require('fs');
const path = require('path');
const vm = require('vm');
const assert = require('assert');

const ROOT = path.resolve(__dirname, '..');
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');

let passed = 0;
function test(name, fn) {
  try {
    fn();
    passed++;
    console.log(`  PASS: ${name}`);
  } catch (err) {
    console.error(`  FAIL: ${name}\n   -> ${err.message}`);
    process.exitCode = 1;
  }
}

console.log('Running tests/test_portal_integrity.js ...');

test('1. Semua file JS inti portal valid secara sintaks (parseable oleh V8)', () => {
  const jsFiles = [
    'app.js',
    'config.js',
    'data.js',
    'data_pegawai_manifest.js',
    'elogbook.js',
    'pemilihan.js',
    'supabase_client.js',
  ];
  for (const f of jsFiles) {
    const full = path.join(ROOT, f);
    assert.ok(fs.existsSync(full), `File JS tidak ditemukan: ${f}`);
    const code = fs.readFileSync(full, 'utf8');
    // Compile-only syntax check via vm.Script
    new vm.Script(code, { filename: f });
  }
});

test('2. Semua referensi aset lokal (script, stylesheet, img) di index.html benar-benar ada di disk (anti-404)', () => {
  const attrRx = /(?:src|href)="([^"]+)"/gi;
  const missing = [];
  let m;
  while ((m = attrRx.exec(html)) !== null) {
    const raw = m[1].trim();
    if (!raw || /^(https?:|mailto:|tel:|javascript:|#|data:)/i.test(raw)) continue;
    const cleanRel = raw.split('?')[0].split('#')[0];
    if (!cleanRel || cleanRel.endsWith('/')) continue;
    const target = path.join(ROOT, cleanRel);
    if (!fs.existsSync(target)) {
      missing.push(cleanRel);
    }
  }
  assert.deepStrictEqual(missing, [], `Aset lokal hilang (akan 404 di GitHub Pages): ${missing.join(', ')}`);
});

test('3. Tab navigasi utama (#beranda, #kredensial, #mutu, #etik, #regulasi, #evoting) tersedia di index.html', () => {
  const requiredHashes = ['#beranda', '#kredensial', '#mutu', '#etik', '#regulasi', '#evoting'];
  for (const h of requiredHashes) {
    assert.ok(html.includes(h), `Hash navigasi ${h} tidak ditemukan di index.html`);
  }
});

test('4. Emblem logo copyright terpasang di footer bawah dan file PNG-nya tersedia', () => {
  assert.ok(html.includes('logo_copyright_rusmulyadi.png'), 'Referensi logo_copyright_rusmulyadi.png tidak ditemukan di index.html');
  assert.ok(fs.existsSync(path.join(ROOT, 'logo_copyright_rusmulyadi.png')), 'File logo_copyright_rusmulyadi.png hilang');
});

test('5. Manifest pegawai publik (data_pegawai_manifest.js) tidak membocorkan password plaintext maupun hash sandi', () => {
  const manifestRaw = fs.readFileSync(path.join(ROOT, 'data_pegawai_manifest.js'), 'utf8');
  assert.ok(!/password_hash|plaintext_password|"password"\s*:/i.test(manifestRaw), 'Terdeteksi field password pada data_pegawai_manifest.js');
});

test('6. Aturan aksesibilitas prefers-reduced-motion dan mobile-native polish terpasang di index.css', () => {
  const css = fs.readFileSync(path.join(ROOT, 'index.css'), 'utf8');
  assert.ok(css.includes('prefers-reduced-motion: reduce'), 'Media query prefers-reduced-motion tidak ditemukan');
  assert.ok(css.includes('-webkit-tap-highlight-color: transparent'), 'Mobile tap-highlight reset tidak ditemukan');
  assert.ok(css.includes('touch-action: manipulation'), 'touch-action: manipulation tidak ditemukan');
});

test('7. Regulasi KMK HK.01.07/MENKES/972/2026 dan database standarKompetensi2026 terpasang lengkap', () => {
  const sandbox = { window: {} };
  vm.createContext(sandbox);
  vm.runInContext(fs.readFileSync(path.join(ROOT, 'data.js'), 'utf8'), sandbox);
  const data = sandbox.window.KOMITE_DATA;
  assert.ok(data && Array.isArray(data.regulations), 'data.regulations tidak ditemukan');
  const reg972 = data.regulations.find(r => r.id === 'REG-00I');
  assert.ok(reg972, 'Entri REG-00I (KMK 972/2026) tidak ditemukan di regulations');
  assert.ok(fs.existsSync(path.join(ROOT, reg972.url)), `File PDF regulasi hilang: ${reg972.url}`);
  const sk = data.standarKompetensi2026;
  assert.ok(sk && sk.regulation.number === 'HK.01.07/MENKES/972/2026', 'standarKompetensi2026 tidak valid');
  assert.strictEqual(sk.competencyAreas.length, 7, 'Jumlah area kompetensi harus 7');
  assert.strictEqual(sk.clinicalDomains.length, 8, 'Jumlah domain klinis Area 3 harus 8');
  assert.strictEqual(sk.nersKeunggulan.length, 6, 'Jumlah bidang Ners Keunggulan harus 6');
});

test('8. Regulasi SK/181101/RSUD/2026 dan database panitiaAdHocSK terpasang lengkap', () => {
  const sandbox = { window: {} };
  vm.createContext(sandbox);
  vm.runInContext(fs.readFileSync(path.join(ROOT, 'data.js'), 'utf8'), sandbox);
  const data = sandbox.window.KOMITE_DATA;
  const reg1811 = data.regulations.find(r => r.id === 'REG-00J');
  assert.ok(reg1811, 'Entri REG-00J (SK/181101/RSUD/2026) tidak ditemukan di regulations');
  assert.ok(fs.existsSync(path.join(ROOT, reg1811.url)), `File PDF SK Panitia Ad Hoc hilang: ${reg1811.url}`);
  const skPanitia = data.panitiaAdHocSK;
  assert.ok(skPanitia && skPanitia.nomorSK === 'SK/181101/RSUD/2026', 'panitiaAdHocSK.nomorSK belum diperbarui');
  assert.strictEqual(skPanitia.tanggalDitetapkan, '2026-11-18', 'tanggalDitetapkan harus 2026-11-18');
  assert.strictEqual(skPanitia.anggota.length, 7, 'Jumlah anggota Panitia Ad Hoc harus 7');
});

test('9. Regulasi Perdir 01/16/11 Tahun 2026 dan database pedomanPemilihan2026 terpasang lengkap', () => {
  const sandbox = { window: {} };
  vm.createContext(sandbox);
  vm.runInContext(fs.readFileSync(path.join(ROOT, 'data.js'), 'utf8'), sandbox);
  const data = sandbox.window.KOMITE_DATA;
  const regPerdir = data.regulations.find(r => r.id === 'REG-00K');
  assert.ok(regPerdir, 'Entri REG-00K (PERDIR 01/16/11 / 2026) tidak ditemukan di regulations');
  assert.ok(fs.existsSync(path.join(ROOT, regPerdir.url)), `File PDF Perdir Pedoman Pemilihan hilang: ${regPerdir.url}`);
  const ped = data.pedomanPemilihan2026;
  assert.ok(ped && ped.nomorPerdir === '01/16/11 Tahun 2026', 'pedomanPemilihan2026 tidak valid');
  assert.strictEqual(ped.tanggalDitetapkan, '2026-11-16', 'tanggalDitetapkan harus 2026-11-16');
  assert.strictEqual(ped.tahapanPemilihan.length, 10, 'Jumlah tahapan pemilihan harus 10');
  assert.strictEqual(ped.ketentuanJabatan.rekomendasiCalonTerpilih, 3, 'Rekomendasi calon terpilih harus 3');
  assert.strictEqual(ped.ketentuanEvoting.kuorumPersenDpt, 50, 'Kuorum DPT harus 50%');
});

test('10. Tidak ada NIP dummy (00000000000000...) maupun persona fiktif tersisa di skrip inti', () => {
  const coreFiles = ['app.js', 'data.js', 'elogbook.js', 'pemilihan.js'];
  const badRx = /00000000000000\d{4}|Hendra Kurniawan|Hendra Wijaya|Siti Nurhaliza|140152123-2893812|503\/412\/Dinkes-PP\/SIPP\/2023/;
  for (const f of coreFiles) {
    const txt = fs.readFileSync(path.join(ROOT, f), 'utf8');
    const m = txt.match(badRx);
    assert.ok(!m, `Ditemukan sisa data dummy "${m ? m[0] : ''}" di ${f}`);
  }
});

test('11. Handler notifikasi alur kerja dan kontrol pemilihan tersedia di window/JS', () => {
  const appCode = fs.readFileSync(path.join(ROOT, 'app.js'), 'utf8');
  const pemCode = fs.readFileSync(path.join(ROOT, 'pemilihan.js'), 'utf8');
  assert.ok(/function openWorkflowNotifModal\b/.test(appCode), 'openWorkflowNotifModal tidak ditemukan di app.js');
  assert.ok(/function filterWorkflowNotifModal\b/.test(appCode), 'filterWorkflowNotifModal tidak ditemukan di app.js');
  assert.ok(/function toggleWfUnreadFilter\b/.test(appCode), 'toggleWfUnreadFilter tidak ditemukan di app.js');
  assert.ok(/exportLogVotesCsv\s*:/.test(pemCode), 'exportLogVotesCsv tidak ditemukan di pemilihan.js');
  assert.ok(/resetAllVotes\s*:/.test(pemCode), 'resetAllVotes tidak ditemukan di pemilihan.js');
});

test('12. Nama tenaga pada Proyeksi Pensiun dibatasi khusus akun Pengurus Komite (isKomiteAdminUser)', () => {
  const appCode = fs.readFileSync(path.join(ROOT, 'app.js'), 'utf8');
  const matches = appCode.match(/function renderRetirementProjectionChart\s*\(/g) || [];
  assert.strictEqual(matches.length, 1, 'renderRetirementProjectionChart tidak boleh terduplikasi');
  assert.ok(appCode.includes('const canSeeRetNames = isKomiteAdminUser()'), 'Guard isKomiteAdminUser() tidak ditemukan di renderRetirementProjectionChart');
});

test('13. NIK selalu disamarkan penuh pada Registry E-Kredensialing & detail tenaga', () => {
  const appCode = fs.readFileSync(path.join(ROOT, 'app.js'), 'utf8');
  assert.ok(/function isNikIdentifier\s*\(/.test(appCode), 'Helper isNikIdentifier() tidak ditemukan di app.js');
  assert.ok(/function maskNikCompletely\s*\(/.test(appCode), 'Helper maskNikCompletely() tidak ditemukan di app.js');
  const guardMatches = appCode.match(/isNikIdentifier\(nurse\) \? maskNikCompletely\(\)/g) || [];
  assert.strictEqual(guardMatches.length, 2, 'Guard penyamaran penuh NIK harus terpasang di tabel Registry dan modal Detail');
});

test('14. Sanitasi XSS escapeHtml() pada app.js berfungsi akurat dan dipakai di katalog White Book', () => {
  const appCode = fs.readFileSync(path.join(ROOT, 'app.js'), 'utf8');
  const fnMatch = appCode.match(/function escapeHtml\s*\([^)]*\)\s*\{[\s\S]*?\n\}/);
  assert.ok(fnMatch, 'Definisi function escapeHtml() tidak ditemukan di app.js');
  const sandbox = {};
  vm.createContext(sandbox);
  vm.runInContext(fnMatch[0], sandbox);
  assert.strictEqual(sandbox.escapeHtml('<img src=x onerror="alert(\'1\')">&'), '&lt;img src=x onerror=&quot;alert(&#39;1&#39;)&quot;&gt;&amp;');
  assert.strictEqual(sandbox.escapeHtml(null), '');
  assert.strictEqual(sandbox.escapeHtml(undefined), '');
  assert.strictEqual(sandbox.escapeHtml(0), '0');
  assert.ok(appCode.includes('(Kategori: ${escapeHtml(cat)})'), 'Parameter cat pada countInfo.innerHTML wajib di-escape dengan escapeHtml(cat)');
  assert.ok(appCode.includes('(Pencarian: "${escapeHtml(query)}")'), 'Parameter query pada countInfo.innerHTML wajib di-escape dengan escapeHtml(query)');
});

test('15. Sanitasi CSV exportCsv() pada elogbook.js menahan formula injection & tanda kutip ganda', () => {
  const elogCode = fs.readFileSync(path.join(ROOT, 'elogbook.js'), 'utf8');
  const exportMatch = elogCode.match(/function exportCsv\s*\(\)\s*\{[\s\S]*?const blob = new Blob/);
  assert.ok(exportMatch, 'Fungsi exportCsv() tidak ditemukan di elogbook.js');
  const sanitizeMatch = exportMatch[0].match(/const sanitize = \(str\) => \{[\s\S]*?\};/);
  assert.ok(sanitizeMatch, 'Helper sanitize() di exportCsv() tidak ditemukan');
  const sandbox = {};
  vm.createContext(sandbox);
  vm.runInContext(`${sanitizeMatch[0]}\nthis.sanitize = sanitize;`, sandbox);
  assert.strictEqual(sandbox.sanitize('=CMD()'), `"'=CMD()"`);
  assert.strictEqual(sandbox.sanitize(' +SUM(A1:A2)'), `"' +SUM(A1:A2)"`);
  assert.strictEqual(sandbox.sanitize('-2+3'), `"'-2+3"`);
  assert.strictEqual(sandbox.sanitize('@HYPERLINK("x")'), `"'@HYPERLINK(""x"")"`);
  assert.strictEqual(sandbox.sanitize('Normal "teks", aman'), '"Normal ""teks"", aman"');
  assert.strictEqual(sandbox.sanitize(null), '""');
  assert.strictEqual(sandbox.sanitize(0), '"0"');
  // Pastikan semua 12 kolom di-sanitize
  const sanitizeCalls = exportMatch[0].match(/sanitize\(/g) || [];
  assert.ok(sanitizeCalls.length >= 12, `Semua 12 kolom CSV harus melalui sanitize() (ditemukan ${sanitizeCalls.length})`);
});

test('16. Privasi Proyeksi Pensiun: tidak ada nama/NIP di KOMKEP_PROYEKSI_PENSIUN_ANON & tidak ada tanggal pensiun di KOMKEP_PEGAWAI_717', () => {
  const sandbox = { window: {} };
  vm.createContext(sandbox);
  vm.runInContext(fs.readFileSync(path.join(ROOT, 'data_pegawai_manifest.js'), 'utf8'), sandbox);
  const pegawai = sandbox.window.KOMKEP_PEGAWAI_717;
  const anonRet = sandbox.window.KOMKEP_PROYEKSI_PENSIUN_ANON;
  assert.ok(Array.isArray(pegawai) && pegawai.length > 0, 'KOMKEP_PEGAWAI_717 harus berupa array non-kosong');
  assert.ok(Array.isArray(anonRet) && anonRet.length > 0, 'KOMKEP_PROYEKSI_PENSIUN_ANON harus berupa array non-kosong');
  for (const p of pegawai) {
    assert.ok(!('pensiun' in p) && !('pensiunIso' in p) && !('tmt' in p) && !('tmtIso' in p) && !('bup' in p),
      'KOMKEP_PEGAWAI_717 publik tidak boleh menyimpan field tmt/bup/pensiun');
  }
  for (const r of anonRet) {
    assert.ok(!('nama' in r) && !('id' in r) && !('peg' in r),
      'KOMKEP_PROYEKSI_PENSIUN_ANON publik tidak boleh menyimpan nama, id/NIP/NIK, atau peg');
    assert.ok(typeof r.retKey === 'string' && r.retKey.startsWith('RET-'), 'Setiap baris anonim wajib memiliki retKey');
  }
  // Validasi sintaks skrip Google Apps Script khusus pengurus
  const gasPath = path.join(ROOT, 'google_apps_script_pensiun_pengurus.js');
  assert.ok(fs.existsSync(gasPath), 'File google_apps_script_pensiun_pengurus.js tidak ditemukan');
  new vm.Script(fs.readFileSync(gasPath, 'utf8'), { filename: 'google_apps_script_pensiun_pengurus.js' });
});

test('17. Reset password standar (soedarso2026) membersihkan hash non-pengurus dan mempertahankan hash Pengurus Komite', () => {
  const store = {
    komkep_sim2_password_hashes: JSON.stringify({
      '198001012005011001': 'hash_pengurus_tetap',
      '199505052020122002': 'hash_perawat_lama'
    }),
    komkep_sim2_passwords_changed: JSON.stringify(['198001012005011001', '199505052020122002'])
  };
  const localStorageMock = {
    getItem: (k) => (k in store ? store[k] : null),
    setItem: (k, v) => { store[k] = String(v); },
    removeItem: (k) => { delete store[k]; }
  };
  const sandbox = {
    window: {
      KOMITE_DATA: { adminUsers: [{ nip: '198001012005011001', name: 'Pengurus Uji', role: 'Ketua Komite' }] },
      KOMKEP_CONFIG: {}
    },
    localStorage: localStorageMock,
    console
  };
  sandbox.globalThis = sandbox;
  vm.createContext(sandbox);
  vm.runInContext(fs.readFileSync(path.join(ROOT, 'supabase_client.js'), 'utf8'), sandbox);
  const changed = sandbox.window.SupabaseKomkep.enforceNonPengurusPasswordResetEpoch();
  assert.strictEqual(changed, true, 'Epoch reset harus berjalan pada kali pertama');
  const hashesAfter = JSON.parse(store.komkep_sim2_password_hashes);
  assert.strictEqual(hashesAfter['198001012005011001'], 'hash_pengurus_tetap', 'Password kustom Pengurus Komite wajib dipertahankan');
  assert.strictEqual(hashesAfter['199505052020122002'], undefined, 'Password kustom akun non-pengurus wajib dihapus agar kembali ke soedarso2026');
  const changedAfter = JSON.parse(store.komkep_sim2_passwords_changed);
  assert.deepStrictEqual(changedAfter, ['198001012005011001'], 'Daftar changed hanya boleh menyisakan akun Pengurus Komite');
});

console.log(`\nTotal passed: ${passed}/17`);
process.exit(process.exitCode || 0);

