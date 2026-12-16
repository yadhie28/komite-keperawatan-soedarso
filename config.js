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
    GAS_PENSIUN_URL: 'https://script.google.com/macros/s/AKfycbzDGTzvHbHute9qIEmXQsbKgrEvDI69fOIATs0_xBovlpgZpR8iBc73tEDUItmwk9hs/exec',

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
      {
        id: 'calon-01',
        number: null,
        name: 'Alfonsus Agus Ainaro Simamora, S.Kep., Ners, M.H.',
        nip: '199308012020121021',
        unit: 'HCU Umum',
        pengalaman: '',
        visi: 'Terwujudnya tata kelola klinis keperawatan yang profesional, akuntabel, dan berorientasi pada keselamatan pasien pada tahun 2030. Visi ini dicapai melalui penguatan kompetensi terstandar, budaya mutu berbasis bukti, serta penegakan etika profesi yang berintegritas.',
        misi: '1. Menyelenggarakan proses kredensial dan rekredensial yang objektif, transparan, dan tepat waktu guna menjamin kewenangan klinis yang kompeten.\n2. Meningkatkan mutu asuhan keperawatan melalui audit klinis dan penerapan praktik berbasis bukti (evidence-based nursing) secara berkelanjutan.\n3. Menegakkan kode etik dan disiplin profesi untuk membangun budaya kerja yang berintegritas, aman, dan berpusat pada pasien.\n4. Mendorong pengembangan keprofesian berkelanjutan (Continuing Professional Development) untuk akselerasi jenjang karier dan kompetensi perawat.\n5. Membentuk dan mengoptimalkan peran Kelompok Fungsional Keperawatan (KFK) sebagai pusat pengembangan keilmuan dan standardisasi praktik klinis.',
        programKerja: '• Kredensial & Rekredensial: Pembaruan White Paper, pemetaan kompetensi, penertiban jadwal kredensial berbasis web, supervisi mitra bestari, hingga target 100% SPK/RKK aktif (zero expired).\n• Penjagaan Mutu & Audit Klinis: Penetapan indikator mutu prioritas, audit klinis kasus risiko tinggi, audit kepatuhan SAK & tindak lanjut PDSA, serta evaluasi penurunan IKP.\n• Penegakan Etik & Disiplin Profesi: Sosialisasi Kode Etik, alur penyelesaian konflik etik, lokakarya dilema etik & pendampingan psikologis/etik, serta rekomendasi perlindungan hukum perawat.\n• Pengembangan Keprofesian Berkelanjutan (PKB): Penyusunan TNA PK I–V, kewajiban DRK bulanan, optimalisasi preceptorship/mentoring, dan fasilitasi publikasi riset berbasis bukti.\n• Kelompok Fungsional Keperawatan (KFK): Inisiasi 4–5 KFK (Medikal Bedah, Anak, Maternitas, Gadar, Kritis), penyusunan/revisi PAK & Clinical Pathway, serta forum ilmiah tahunan.',
        videoUrl: 'https://youtu.be/pi5bcucAXw4',
        videoThumbnail: '',
        videoDuration: '1:38'
      },
      {
        id: 'calon-02',
        number: null,
        name: 'Ns. Febianty Dwi Kozanti, S.Kep.',
        nip: '198902112014022002',
        unit: 'Kerapu',
        pengalaman: '',
        visi: 'Mewujudkan Komite Keperawatan RSUD dr. Soedarso sebagai mitra strategis rumah sakit dalam membangun tenaga keperawatan yang profesional, kompeten, berintegritas, berdaya saing, dan sejahtera, serta mampu memberikan pelayanan keperawatan yang bermutu, aman, humanis, dan berorientasi pada keselamatan pasien guna mendukung terwujudnya rumah sakit terbaik, mandiri, dan profesional.',
        misi: '1. Meningkatkan Profesionalisme\n2. Pengembangan Kompetensi\n3. Peningkatan Mutu Pelayanan\n4. Perlindungan Profesi dan Aspirasi\n5. Berperan Aktif dalam Tata Kelola Digitalisasi',
        programKerja: '1. Meningkatkan profesionalisme tenaga keperawatan melalui proses kredensial, rekredensial, dan penataan kewenangan klinis yang objektif, transparan, serta akuntabel.\n2. Mengembangkan kompetensi dan kapasitas perawat melalui pendidikan berkelanjutan, pelatihan, seminar, workshop, mentoring, dan pembinaan sesuai kebutuhan pelayanan.\n3. Meningkatkan mutu dan keselamatan pasien melalui penguatan standar praktik keperawatan, audit keperawatan, evaluasi asuhan, serta penerapan praktik berbasis bukti (evidence-based nursing).\n4. Membangun budaya etik, disiplin, dan profesionalisme melalui pembinaan, pendampingan, komunikasi terbuka, serta penanganan masalah secara adil dan sesuai ketentuan.\n5. Mendorong pengembangan karier dan kesejahteraan perawat melalui pemetaan kompetensi, rekomendasi pengembangan, penghargaan prestasi, dan penyampaian aspirasi secara konstruktif.\n6. Mewujudkan tata kelola Komite Keperawatan yang efektif, transparan, inovatif, dan akuntabel melalui penguatan administrasi, digitalisasi data, monitoring, evaluasi, dan pelaporan.\n7. Memperkuat kolaborasi dengan manajemen rumah sakit, Bidang Keperawatan, komite lainnya, organisasi profesi, institusi pendidikan, dan seluruh unit pelayanan.',
        videoUrl: 'https://youtu.be/xKUPp-s4V3I',
        videoThumbnail: '',
        videoDuration: '1:11'
      },
      {
        id: 'calon-03',
        number: null,
        name: 'Ns. Nurmila Sari, S.Kep., M.Kep.',
        nip: '198004012006042025',
        unit: 'Poli Perawatan Luka dan Stoma',
        pengalaman: '',
        visi: 'Menjadi Komite Keperawatan yang Profesional dan Akuntabel, dalam Menjamin Mutu Asuhan Keperawatan di RSUD dr. Soedarso.',
        misi: '1. Menjamin kredensial perawat dan bidan yang transparan dan akuntabel.\n2. Menjamin setiap perawat dan bidan memiliki kewenangan klinis yang jelas sesuai kompetensi (RKK/SPK).\n3. Meningkatkan kompetensi melalui pendidikan, pelatihan berkelanjutan, dan sertifikasi.\n4. Menguatkan budaya etik, disiplin, dan keselamatan pasien.\n5. Menjadi mitra strategis Direktur dalam pengambilan kebijakan keperawatan.',
        programKerja: '• Kredensial dan Re-kredensial: Sistem re-kredensial berbasis SKP dan logbook digital.\n• Penjagaan Mutu Profesi dan Audit: Audit dokumentasi, kepatuhan hand hygiene, audit insiden, dan feedback ke ruangan.\n• Pengembangan Keprofesian Berkelanjutan: Clinical Pathway keperawatan dan in-house training.\n• Penegakan Etik dan Disiplin Profesi: Sosialisasi kode etik PPNI dan pembinaan kasus.\n• Pembentukan Kelompok Fungsional Perawat.',
        videoUrl: 'https://drive.google.com/file/d/1tipNr05omhSFzydYSXQZ68yV8iqDGs7Y/view?usp=sharing',
        videoThumbnail: '',
        videoDuration: '2:05'
      },
      { id: 'calon-04', number: null, name: 'Randy Pratama, S.Kep., Ners', nip: '199301292023211007', unit: 'HCU Umum', pengalaman: '', visi: '', misi: '', programKerja: '', videoUrl: 'https://youtu.be/0mX2tWZqz44', videoThumbnail: '', videoDuration: '0:59' },
      { id: 'calon-05', number: null, name: 'Sugi Ujiana, S.Kep., Ners, M.Kep.', nip: '197306161996032003', unit: 'MPP / Instalasi Rawat Inap', pengalaman: '', visi: '', misi: '', programKerja: '', videoUrl: 'https://youtu.be/2vLjFy2p3o0', videoThumbnail: '', videoDuration: '3:22' },
      { id: 'calon-06', number: null, name: 'Wisnu Kartika Sari, S.Kep., Ners', nip: '198206282015022001', unit: 'ICU', pengalaman: '', visi: '', misi: '', programKerja: '', videoUrl: 'https://youtu.be/c4BcZLoH33s', videoThumbnail: '', videoDuration: '1:18' }
    ]
  };
})(window);
