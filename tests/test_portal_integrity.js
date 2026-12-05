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

console.log(`\nTotal passed: ${passed}/6`);
process.exit(process.exitCode || 0);

