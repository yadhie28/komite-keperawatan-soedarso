/**
 * ============================================================================
 * KONFIGURASI PUBLIK PORTAL & E-VOTING KOMITE KEPERAWATAN RSUD dr. SOEDARSO
 * ============================================================================
 * - File ini dimuat oleh seluruh peramban pemilih.
 * - Agar suara dari SEMUA HP / laptop masuk ke 1 kotak suara pusat,
 *   isi GAS_EXEC_URL di bawah dengan URL Web App Google Apps Script (/exec).
 * ============================================================================
 */
(function (window) {
  'use strict';

  window.KOMKEP_CONFIG = {
    // Tempel URL Web App Google Apps Script yang berakhiran /exec di sini:
    GAS_EXEC_URL: 'https://script.google.com/macros/s/AKfycbzglms4tYovrpOL0256Iu9hDMBSI824UrMtmrraAExt13GVyEBfY6BNWNszxnD_HPQX/exec',

    // Satu sumber kebenaran jadwal pemilihan resmi (Zona Waktu Asia/Jakarta, UTC+7)
    // Setel PEMILIHAN_AKTIF: true dan isi WAKTU_BUKA_DEFAULT & WAKTU_TUTUP_DEFAULT saat pemilihan resmi dibuka.
    PEMILIHAN_AKTIF: false,
    WAKTU_BUKA_DEFAULT: '',
    WAKTU_TUTUP_DEFAULT: '',
    JADWAL_LABEL: 'Belum ada jadwal pemilihan resmi yang aktif',
    LABEL_PEMILIHAN: 'PEMILIHAN KETUA KOMITE KEPERAWATAN (2027–2030)'
  };
})(window);
