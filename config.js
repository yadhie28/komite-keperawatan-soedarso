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

    // URL Web App Google Apps Script khusus Pengurus Komite untuk memuat nama calon pensiun secara privat.
    // Isi dengan URL /exec hasil deploy google_apps_script_pensiun_pengurus.js (kosongkan jika belum dideploy).
    GAS_PENSIUN_URL: 'https://script.google.com/macros/s/AKfycbzrSGdPp_OsAyL5-p2VlhkPea88JpTTlkHPXrwOA6e32HOpBqDCdRsiuCnoRwgaASi3/exec',

    // Satu sumber kebenaran jadwal pemilihan resmi (Zona Waktu Asia/Jakarta, UTC+7)
    // Setel PEMILIHAN_AKTIF: true dan isi WAKTU_BUKA_DEFAULT & WAKTU_TUTUP_DEFAULT saat pemilihan resmi dibuka.
    PEMILIHAN_AKTIF: false,
    WAKTU_BUKA_DEFAULT: '',
    WAKTU_TUTUP_DEFAULT: '',
    JADWAL_LABEL: 'Belum ada jadwal pemilihan resmi yang aktif',
    LABEL_PEMILIHAN: 'PEMILIHAN KETUA KOMITE KEPERAWATAN (2027–2030)',

    // Setel TAMPILKAN_CALON: true untuk menampilkan daftar 6 calon & video visi misi (Click-to-Play / Lazy Embed)
    TAMPILKAN_CALON: true,

    // Daftar 6 Calon Ketua Komite Keperawatan yang bersedia
    // Catatan: number masih null karena nomor urut belum ditetapkan panitia (isi angka 1..6 setelah pengundian).
    CALON_RESMI: [
      { id: 'calon-01', number: null, name: 'Alfonsus Agus Ainaro Simamora, S.Kep., Ners, M.H.', nip: '199308012020121021', unit: 'HCU Umum', pengalaman: '', visi: '', misi: '', videoUrl: '', videoThumbnail: '', videoDuration: '' },
      { id: 'calon-02', number: null, name: 'Ns. Febianty Dwi Kozanti, S.Kep.', nip: '198902112014022002', unit: 'Kerapu', pengalaman: '', visi: '', misi: '', videoUrl: '', videoThumbnail: '', videoDuration: '' },
      { id: 'calon-03', number: null, name: 'Ns. Nurmila Sari, S.Kep., M.Kep.', nip: '198004012006042025', unit: 'Poli Perawatan Luka dan Stoma', pengalaman: '', visi: '', misi: '', videoUrl: '', videoThumbnail: '', videoDuration: '' },
      { id: 'calon-04', number: null, name: 'Randy Pratama, S.Kep., Ners', nip: '199301292023211007', unit: 'HCU Umum', pengalaman: '', visi: '', misi: '', videoUrl: '', videoThumbnail: '', videoDuration: '' },
      { id: 'calon-05', number: null, name: 'Sugi Ujiana, S.Kep., Ners, M.Kep.', nip: '197306161996032003', unit: 'MPP / Instalasi Rawat Inap', pengalaman: '', visi: '', misi: '', videoUrl: '', videoThumbnail: '', videoDuration: '' },
      { id: 'calon-06', number: null, name: 'Wisnu Kartika Sari, S.Kep., Ners', nip: '198206282015022001', unit: 'ICU', pengalaman: '', visi: '', misi: '', videoUrl: '', videoThumbnail: '', videoDuration: '' }
    ]
  };
})(window);
