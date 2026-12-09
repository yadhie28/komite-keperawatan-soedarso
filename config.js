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
    LABEL_PEMILIHAN: 'PEMILIHAN KETUA KOMITE KEPERAWATAN (2027–2030)',

    // Setel TAMPILKAN_CALON: true untuk menampilkan daftar 10 calon & video visi misi (Click-to-Play / Lazy Embed)
    TAMPILKAN_CALON: true,

    // Daftar 10 Calon Ketua Komite Keperawatan (isi visi, misi, dan videoUrl YouTube/Google Drive/MP4 saat tersedia)
    CALON_RESMI: [
      { id: 'calon-01', number: 1, name: 'Ns. Agus Supriyadi, S.Kep.', nip: '198408192008031001', unit: 'Cathlab', pengalaman: '', visi: '', misi: '', videoUrl: '', videoThumbnail: '', videoDuration: '' },
      { id: 'calon-02', number: 2, name: 'Alfonsus Agus Ainaro Simamora, S.Kep., Ners, M.H.', nip: '199308012020121021', unit: 'HCU Umum', pengalaman: '', visi: '', misi: '', videoUrl: '', videoThumbnail: '', videoDuration: '' },
      { id: 'calon-03', number: 3, name: 'Ns. Febianty Dwi Kozanti, S.Kep.', nip: '198902112014022002', unit: 'Kerapu', pengalaman: '', visi: '', misi: '', videoUrl: '', videoThumbnail: '', videoDuration: '' },
      { id: 'calon-04', number: 4, name: 'Ns. Feranema Widyanti, S.E., S.Kep.', nip: '198402122009032005', unit: 'Dialisis (HD)', pengalaman: '', visi: '', misi: '', videoUrl: '', videoThumbnail: '', videoDuration: '' },
      { id: 'calon-05', number: 5, name: 'Ns. Imran, S.Kep.', nip: '199107222014021003', unit: 'Camar (Kemoterapi)', pengalaman: '', visi: '', misi: '', videoUrl: '', videoThumbnail: '', videoDuration: '' },
      { id: 'calon-06', number: 6, name: 'Irvan Fazlyn, S.Kep., Ners', nip: '199103092015021003', unit: 'PICU', pengalaman: '', visi: '', misi: '', videoUrl: '', videoThumbnail: '', videoDuration: '' },
      { id: 'calon-07', number: 7, name: 'M. Separia Russanto, S.Kep., Ners', nip: '197009101998031007', unit: 'Poli Kedokteran Jiwa', pengalaman: '', visi: '', misi: '', videoUrl: '', videoThumbnail: '', videoDuration: '' },
      { id: 'calon-08', number: 8, name: 'Ns. Misyadi, S.Tr.Kep.', nip: '197907272003121007', unit: 'Cathlab', pengalaman: '', visi: '', misi: '', videoUrl: '', videoThumbnail: '', videoDuration: '' },
      { id: 'calon-09', number: 9, name: 'Ns. Nurmila Sari, S.Kep., M.Kep.', nip: '198004012006042025', unit: 'Poli Perawatan Luka dan Stoma', pengalaman: '', visi: '', misi: '', videoUrl: '', videoThumbnail: '', videoDuration: '' },
      { id: 'calon-10', number: 10, name: 'Pariati, S.ST., Ners', nip: '197908092003122003', unit: 'MPP / Instalasi Rawat Inap', pengalaman: '', visi: '', misi: '', videoUrl: '', videoThumbnail: '', videoDuration: '' }
    ]
  };
})(window);
