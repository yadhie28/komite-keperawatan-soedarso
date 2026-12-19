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
    PEMILIHAN_AKTIF: true,
    IS_SIMULASI: false,
    ELECTION_ID: 'e1ec7100-2026-1221-0000-202720300001',
    WAKTU_BUKA_DEFAULT: '2026-12-21T09:00:00+07:00',
    WAKTU_TUTUP_DEFAULT: '2026-12-22T09:00:00+07:00',
    JADWAL_LABEL: 'Pemungutan Suara Resmi: Senin, 21 Desember 2026 pukul 09.00 WIB – Selasa, 22 Desember 2026 pukul 09.00 WIB',
    LABEL_PEMILIHAN: 'PEMUNGUTAN SUARA RESMI KETUA KOMITE KEPERAWATAN (2027–2030)',
    JADWAL_PEMUNGUTAN_RESMI_LABEL: 'Senin, 21 Desember 2026 pukul 09.00 WIB – Selasa, 22 Desember 2026 pukul 09.00 WIB',

    // Setel TAMPILKAN_CALON: true untuk menampilkan daftar 6 calon & video visi misi (Click-to-Play / Lazy Embed)
    TAMPILKAN_CALON: true,

    // Daftar 6 Calon Ketua Komite Keperawatan yang bersedia
    // Nomor urut 01-06 ditetapkan berdasarkan Berita Acara Pengundian Nomor Urut (14 Desember 2026)
    // Hash Audit SHA-256: a56e934cc0886eff8bd73a0e3ffca866253ba954bf8f45935e281eddae72080f
    // Teks visi/misi dihapus dari kartu profil dan digantikan CV resmi (bagian Daftar Riwayat Hidup saja).
    CALON_RESMI: [
      {
        id: 'calon-01',
        number: 4,
        name: 'Alfonsus Agus Ainaro Simamora, S.Kep., Ners, M.H.',
        nip: '199308012020121021',
        unit: 'HCU Umum',
        pengalaman: 'Kepala Ruangan HCU',
        visi: '',
        misi: '',
        programKerja: '',
        cv: {
          gelarLengkap: 'Alfonsus Agus Ainaro Simamora, S.Kep., Ns., M.H., CIM',
          jabatanSaatIni: 'Kepala Ruangan High Care Unit (HCU)',
          metaBadges: ['S2 Hukum Kesehatan (UGM)', 'PK II', 'PNS III/b • 6 Thn'],
          pendidikan: [
            { jenjang: 'Magister Hukum Kesehatan (M.H.)', institusi: 'Universitas Gadjah Mada Yogyakarta', tahun: '2019' },
            { jenjang: 'Profesi Ners', institusi: 'STIKES Bethesda Yakkum Yogyakarta', tahun: '2016' },
            { jenjang: 'Sarjana Keperawatan (S.Kep.)', institusi: 'STIKES Bethesda Yakkum Yogyakarta', tahun: '2016' },
            { jenjang: 'SMA', institusi: 'SMA Santo Paulus Pontianak', tahun: '2011' },
            { jenjang: 'SMP', institusi: 'SMP Bruder Pontianak', tahun: '2008' },
            { jenjang: 'SD', institusi: 'SD Bruder Melati Pontianak', tahun: '2005' }
          ],
          pekerjaan: [
            { jabatan: 'Kepala Ruangan High Care Unit (HCU)', instansi: 'RSUD dr. Soedarso Pontianak', tahun: 'Jan 2025 – sekarang' },
            { jabatan: 'Dosen Tamu Keperawatan', instansi: 'Universitas Katolik Santo Agustinus HIPPO Pontianak', tahun: 'Jan 2026 – sekarang' },
            { jabatan: 'Clinical Instructor', instansi: 'RSUD dr. Soedarso Pontianak', tahun: '2023 – sekarang' },
            { jabatan: 'Anggota Tim Akreditasi Bidang AKP', instansi: 'RSUD dr. Soedarso Pontianak', tahun: '2022 – sekarang' },
            { jabatan: 'Tim Manager On Duty (MOD)', instansi: 'RSUD dr. Soedarso Pontianak', tahun: '2022 – sekarang' },
            { jabatan: 'Perawat Pelaksana Ruang ICU', instansi: 'RSUD dr. Soedarso Pontianak', tahun: 'Feb 2022 – Des 2024' },
            { jabatan: 'Perawat Pelaksana Ruang Bedah Arwana', instansi: 'RSUD dr. Soedarso Pontianak', tahun: '2021 – Feb 2022' },
            { jabatan: 'Relawan Covid-19 IGD', instansi: 'RSUD dr. Soedarso Pontianak', tahun: 'Okt – Des 2020' }
          ],
          pelatihan: [
            { nama: 'Pelatihan Penyusunan Analisis Unit Cost Pelayanan RS', penyelenggara: 'RSUD dr. Soedarso', tahun: '2026' },
            { nama: 'Pelatihan Identifikasi & Mitigasi Risiko Tenaga Kesehatan Angk. 1', penyelenggara: 'RSUD dr. Soedarso', tahun: '2026' },
            { nama: 'Sertifikasi Mediator (CIM)', penyelenggara: 'International Mediation and Arbitration Center (IMAC)', tahun: 'Jun 2025' },
            { nama: '28th World Congress for Medical Law: Fraud in Healthcare & Dispute Resolution in Hospital', penyelenggara: 'WAML', tahun: '2024' },
            { nama: 'Workshop Penyusunan Kebijakan Keperawatan & Nursing Staff ByLaws Batch 2', penyelenggara: 'PT Medica Caring Sejahtera', tahun: '2024' },
            { nama: 'Pelatihan Preceptorship', penyelenggara: 'STIKES YARSI Pontianak', tahun: '2023' },
            { nama: 'Pelatihan ICU Komprehensif', penyelenggara: 'RS Universitas Indonesia Depok', tahun: '2022' },
            { nama: 'Pelatihan Jabatan Fungsional Perawat', penyelenggara: 'UPT Pelkes Prov. Kalbar', tahun: '2022' },
            { nama: 'Pelatihan Early Warning System & Service Excellence From Heart', penyelenggara: 'RSUD dr. Soedarso', tahun: '2022' },
            { nama: 'BTCLS', penyelenggara: 'PUSBANKES 118 PERSI DIY', tahun: '2015' }
          ],
          organisasi: [
            { organisasi: 'Komite Etik dan Hukum RSUD dr. Soedarso', peran: 'Sekretaris 1', tahun: 'Des 2024 – sekarang' },
            { organisasi: 'Komite Keperawatan RSUD dr. Soedarso', peran: 'Ketua Subkomite Etika & Disiplin', tahun: '2024 – 2027' },
            { organisasi: 'Masyarakat Hukum Kesehatan Indonesia (MHKI) DPW Kalbar', peran: 'Sekretaris & Pengurus', tahun: '2023 – 2026' },
            { organisasi: 'DPD/DPW PPNI Kalimantan Barat', peran: 'Wakil Kepala Bidang Hukum & Pemberdayaan Politik', tahun: '2021 – 2026' }
          ],
          prestasi: []
        },
        videoUrl: 'https://youtu.be/pi5bcucAXw4',
        videoThumbnail: '',
        videoDuration: '1:38'
      },
      {
        id: 'calon-02',
        number: 5,
        name: 'Ns. Febianty Dwi Kozanti, S.Kep.',
        nip: '198902112014022002',
        unit: 'Kerapu',
        pengalaman: 'Katim Ruang Kerapu',
        visi: '',
        misi: '',
        programKerja: '',
        cv: {
          gelarLengkap: 'Ns. Febianty Dwi Kozanti, S.Kep.',
          jabatanSaatIni: 'Perawat Ahli Pertama / Katim Ruang Kerapu',
          metaBadges: ['Profesi Ners', 'PK III', 'PNS III/b • 12 Thn'],
          pendidikan: [
            { jenjang: 'Profesi Keperawatan (Ners)', institusi: 'ITEKES Muhammadiyah Pontianak', tahun: '2022' },
            { jenjang: 'Sarjana Keperawatan (S.Kep.)', institusi: 'STIKES Muhammadiyah Pontianak', tahun: '2021' },
            { jenjang: 'D3 Keperawatan', institusi: 'AKPER Pemprov Kalbar', tahun: '2009' }
          ],
          pekerjaan: [
            { jabatan: 'Katim Ruang Kerapu', instansi: 'RSUD dr. Soedarso Pontianak', tahun: 'Apr 2026 – sekarang' },
            { jabatan: 'Katim Ruang PICU', instansi: 'RSUD dr. Soedarso Pontianak', tahun: '2021 – Apr 2026' },
            { jabatan: 'Perawat Pelaksana Ruang Isolasi Perawatan Khusus Covid', instansi: 'RSUD dr. Soedarso Pontianak', tahun: '2019 – 2021' },
            { jabatan: 'Perawat Pelaksana Ruang IRNA VIP', instansi: 'RSUD dr. Soedarso Pontianak', tahun: '2014 – 2019' }
          ],
          pelatihan: [
            { nama: 'Pelatihan Perawat Pediatrik Intensif', penyelenggara: 'ICTEC RSCM FKUI', tahun: '2022' },
            { nama: 'Pendidik Klinik Keperawatan', penyelenggara: 'Asosiasi Institusi Pendidikan Ners Indonesia (AIPNI)', tahun: '-' },
            { nama: 'BTCLS', penyelenggara: 'Medical Services and Training 119', tahun: '2019' },
            { nama: 'Pelatihan EWS dan Code Blue System', penyelenggara: 'RSUD dr. Soedarso', tahun: '2019' },
            { nama: 'Pelatihan Triase', penyelenggara: 'RSUD dr. Soedarso', tahun: '2019' }
          ],
          organisasi: [
            { organisasi: 'Komite PPRA RSUD dr. Soedarso', peran: 'Anggota', tahun: '2026' }
          ],
          prestasi: [
            { judul: 'The Best Participant 1 Pelatihan BTCLS', detail: 'Medical Services and Training 119', tahun: '2019' }
          ]
        },
        videoUrl: 'https://youtu.be/xKUPp-s4V3I',
        videoThumbnail: '',
        videoDuration: '1:11'
      },
      {
        id: 'calon-03',
        number: 3,
        name: 'Ns. Nurmila Sari, S.Kep., M.Kep.',
        nip: '198004012006042025',
        unit: 'Poli Perawatan Luka dan Stoma',
        pengalaman: 'Poli Luka & Stoma',
        visi: '',
        misi: '',
        programKerja: '',
        cv: {
          gelarLengkap: 'Ns. Nurmila Sari, S.Kep., M.Kep.',
          jabatanSaatIni: 'Perawat Poliklinik Luka dan Stoma',
          metaBadges: ['S2 Keperawatan (M.Kep.)', 'Publikasi Scopus Q1', 'Satyalancana X Thn'],
          pendidikan: [
            { jenjang: 'Magister Keperawatan (M.Kep.)', institusi: 'ITEKES Muhammadiyah Kalimantan Barat', tahun: '2024' },
            { jenjang: 'Profesi Ners', institusi: 'STIK Muhammadiyah Pontianak', tahun: '2012' },
            { jenjang: 'Sarjana Keperawatan (S.Kep.)', institusi: 'STIK Muhammadiyah Pontianak', tahun: '2011' },
            { jenjang: 'D3 Keperawatan', institusi: 'Akademi Keperawatan Muhammadiyah Pontianak', tahun: '2002' }
          ],
          pekerjaan: [
            { jabatan: 'Plh. Kepala Instalasi Rawat Jalan', instansi: 'RSUD dr. Soedarso Pontianak', tahun: '2026' },
            { jabatan: 'Perawat Poliklinik Luka dan Stoma', instansi: 'RSUD dr. Soedarso Pontianak', tahun: '2012 – sekarang' },
            { jabatan: 'Perawat Ruang PICU NICU', instansi: 'RSUD dr. Soedarso Pontianak', tahun: '2011 – 2012' },
            { jabatan: 'Perawat Ruang Bedah Pria', instansi: 'RSUD dr. Soedarso Pontianak', tahun: '2006 – 2011' },
            { jabatan: 'Perawat Ruang Perinatologi', instansi: 'RSUD dr. Soedarso Pontianak', tahun: '2004 – 2006' },
            { jabatan: 'Perawat Pelaksana', instansi: 'Klinik Pelangi 24 Jam', tahun: '2002 – 2004' }
          ],
          pelatihan: [
            { nama: 'Pelatihan Identifikasi & Mitigasi Risiko Tenaga Kesehatan', penyelenggara: 'RSUD dr. Soedarso', tahun: 'Jul 2026' },
            { nama: 'Pelatihan Perawatan Luka Bagi Praktisi Kesehatan', penyelenggara: 'RSUD dr. Soedarso', tahun: 'Apr 2026' },
            { nama: 'Peningkatan Kompetensi Dasar (K3RS, BHD, Keselamatan Pasien, Komunikasi Efektif, Medication Error)', penyelenggara: 'Kementerian Kesehatan RI', tahun: 'Feb 2026' },
            { nama: 'Pelatihan Optimalisasi Klaim INACBGs', penyelenggara: 'RSUD dr. Soedarso', tahun: 'Feb 2023' },
            { nama: 'Optimalisasi Peran Perawat dalam Penanganan Luka Diabetes', penyelenggara: 'Himpunan Alumni STIK Muhammadiyah Pontianak', tahun: 'Sep 2022' }
          ],
          organisasi: [
            { organisasi: 'DPW PPNI Kalimantan Barat', peran: 'Ketua Divisi Pelayanan', tahun: '2025 – sekarang' },
            { organisasi: 'PPNI Komisariat RSUD dr. Soedarso Pontianak', peran: 'Sekretaris', tahun: '2017 – sekarang' },
            { organisasi: 'Pengurus Wilayah InWOCNA Kalimantan Barat', peran: 'Koordinator Bidang Pelayanan & Mutu', tahun: '2017 – sekarang' }
          ],
          prestasi: [
            { judul: 'Jurnal Internasional Scopus Q1 — Health Science Reports (Wiley)', detail: 'Effects of diabetes-related foot ulcer depth on healing days, cost, and quality of life: A prospective observational study', tahun: '2024' },
            { judul: 'Jurnal Internasional SINTA 2 — Malahayati Int. Journal of Nursing & Health Science', detail: 'Validity and reliability test for assessing the bleeding factor in breast cancer wounds', tahun: '2025' },
            { judul: 'Jurnal Nasional SINTA 2 — Indonesian Contemporary Nursing Journal, 9(1)', detail: 'Factors Contributing to Bleeding in Breast Cancer Wounds: A Literature Review', tahun: '2024' },
            { judul: 'Tanda Kehormatan Satyalancana Karya Satya X Tahun & ASN Teladan', detail: 'RSUD dr. Soedarso Pontianak', tahun: '-' }
          ]
        },
        videoUrl: 'https://drive.google.com/file/d/1tipNr05omhSFzydYSXQZ68yV8iqDGs7Y/view?usp=sharing',
        videoThumbnail: '',
        videoDuration: '2:05'
      },
      {
        id: 'calon-04',
        number: 6,
        name: 'Randy Pratama, S.Kep., Ners',
        nip: '199301292023211007',
        unit: 'HCU Umum',
        pengalaman: 'Perawat Pelaksana HCU',
        visi: '',
        misi: '',
        programKerja: '',
        cv: {
          gelarLengkap: 'Randy Pratama, S.Kep., Ners',
          jabatanSaatIni: 'Perawat Pelaksana Ruang HCU',
          metaBadges: ['S1 Profesi Ners (UMY)', 'PK I', 'PPPK Gol. X • 3 Thn'],
          pendidikan: [
            { jenjang: 'S1 Profesi Ners (IPK 3,26)', institusi: 'Universitas Muhammadiyah Yogyakarta', tahun: '2015' }
          ],
          pekerjaan: [
            { jabatan: 'Perawat Pelaksana Ruang HCU', instansi: 'RSUD dr. Soedarso Pontianak', tahun: 'Agt 2023 – sekarang' },
            { jabatan: 'Leader & Home Care Nurse', instansi: "Randy's Home Care (RHC)", tahun: '2016 – sekarang' },
            { jabatan: 'Surveillance', instansi: 'Puskesmas Sungai Durian, Kab. Kubu Raya', tahun: 'Feb 2020 – Feb 2023' },
            { jabatan: 'Perawat / Surgery Nurse', instansi: 'RS Mitra Medika Pontianak', tahun: '2017 – Feb 2020' },
            { jabatan: 'Nurse / Asisten Phaco Emulsifikasi', instansi: 'Klinik Mata Pontianak Eye Center', tahun: 'Agt 2016 – Nov 2017' }
          ],
          pelatihan: [
            { nama: 'Pelatihan Keperawatan Dasar Kamar Bedah', penyelenggara: 'RSUP dr. Hasan Sadikin Bandung', tahun: '2016' },
            { nama: 'Sertifikasi BT & CLS', penyelenggara: 'Tersertifikasi', tahun: '-' },
            { nama: 'Sertifikasi Akupuntur dan Komplementer Terapi', penyelenggara: 'Tersertifikasi', tahun: '-' },
            { nama: 'Sertifikasi Bahasa Inggris (Setara D1) & Keahlian Perawatan Luka / Sirkumsisi', penyelenggara: 'Tersertifikasi', tahun: '-' }
          ],
          organisasi: [
            { organisasi: "Randy's Home Care (RHC)", peran: 'Leader & Founder', tahun: '2016 – sekarang' }
          ],
          prestasi: []
        },
        videoUrl: 'https://youtu.be/0mX2tWZqz44',
        videoThumbnail: '',
        videoDuration: '0:59'
      },
      {
        id: 'calon-05',
        number: 2,
        name: 'Sugi Ujiana, S.Kep., Ners, M.Kep.',
        nip: '197306161996032003',
        unit: 'MPP / Instalasi Rawat Inap',
        pengalaman: 'Perawat Ahli Madya / IPCN',
        visi: '',
        misi: '',
        programKerja: '',
        cv: {
          gelarLengkap: 'Sugi Ujiana, S.Kep., Ners, M.Kep.',
          jabatanSaatIni: 'Perawat Ahli Madya / IPCN KPPI',
          metaBadges: ['S2 Keperawatan (M.Kep.)', 'PK IV', 'PNS IV/c • 27+ Thn'],
          pendidikan: [
            { jenjang: 'S2 Keperawatan / Manajemen (M.Kep.)', institusi: 'ITEKES Muhammadiyah Pontianak', tahun: '2024' },
            { jenjang: 'Profesi Ners', institusi: 'STIKES Muhammadiyah Pontianak', tahun: '2013' },
            { jenjang: 'Sarjana Keperawatan (S.Kep.)', institusi: 'STIKES Muhammadiyah Pontianak', tahun: '2012' },
            { jenjang: 'D3 Keperawatan', institusi: 'AKPER Muhammadiyah Pontianak', tahun: '1995' },
            { jenjang: 'SMA (Fisika)', institusi: 'SMA Mujahidin Pontianak', tahun: '1992' },
            { jenjang: 'SMP', institusi: 'SMPN 12 Kubu Raya', tahun: '1989' },
            { jenjang: 'SD', institusi: 'SDN 169 Kubu Raya', tahun: '1986' }
          ],
          pekerjaan: [
            { jabatan: 'Infection Prevention Control Nurse (IPCN KPPI)', instansi: 'RSUD dr. Soedarso Pontianak', tahun: 'Jul 2026 – sekarang' },
            { jabatan: 'Team Case Manager / Manajer Pelayanan Pasien (MPP)', instansi: 'RSUD dr. Soedarso Pontianak', tahun: '2018 – Jun 2026' },
            { jabatan: 'Koordinator Gedung COVID-19 (4 bln) & PJ Lt. 2 Gedung COVID-19 (3 bln)', instansi: 'RSUD dr. Soedarso Pontianak', tahun: '2019 – 2020' },
            { jabatan: 'Kepala Ruangan Instalasi Rawat Inap (IRNA)', instansi: 'RSUD dr. Soedarso Pontianak', tahun: '2015 – 2018' },
            { jabatan: 'Kepala Ruangan Arwana Kelas 1', instansi: 'RSUD dr. Soedarso Pontianak', tahun: '2013 – 2015' },
            { jabatan: 'Kepala Ruangan Jamsostek Kelas 2', instansi: 'RSUD dr. Soedarso Pontianak', tahun: '2011 – 2013' },
            { jabatan: 'Perawat Pelaksana (Perinatologi, Syaraf B, Penyakit Dalam H)', instansi: 'RSUD dr. Soedarso Pontianak', tahun: '1995 – 2011' }
          ],
          pelatihan: [
            { nama: 'Pelatihan IPCN di Faskes Angkatan 7', penyelenggara: 'HIPPI Banten', tahun: 'Agt 2026' },
            { nama: 'Pelatihan Coaching dan Mentoring (57 JP)', penyelenggara: 'BPSDM Provinsi Kalimantan Barat', tahun: 'Agt 2023' },
            { nama: 'Tata Kelola Casemix Rumah Sakit', penyelenggara: 'Proqua Hospital Management Jakarta', tahun: 'Agt 2022' },
            { nama: 'Manager Pelayanan Pasien / Case Manager', penyelenggara: 'DISI Training Center Bogor', tahun: 'Okt 2018' }
          ],
          organisasi: [
            { organisasi: 'Persatuan Perawat Nasional Indonesia (PPNI)', peran: 'Anggota', tahun: 'sekarang' }
          ],
          prestasi: []
        },
        videoUrl: 'https://youtu.be/2vLjFy2p3o0',
        videoThumbnail: '',
        videoDuration: '3:22'
      },
      {
        id: 'calon-06',
        number: 1,
        name: 'Wisnu Kartika Sari, S.Kep., Ners',
        nip: '198206282015022001',
        unit: 'ICU',
        pengalaman: 'Ketua Tim ICU',
        visi: '',
        misi: '',
        programKerja: '',
        cv: {
          gelarLengkap: 'Wisnu Kartika Sari, S.Kep., Ners',
          jabatanSaatIni: 'Perawat Ahli Muda / Ketua Tim ICU',
          metaBadges: ['Profesi Ners', 'PK III', 'PNS III/c • 11 Thn'],
          pendidikan: [
            { jenjang: 'Profesi Ners', institusi: 'STIK Muhammadiyah Pontianak', tahun: '2014' },
            { jenjang: 'Sarjana Keperawatan (S.Kep.)', institusi: 'STIKES Surya Global Yogyakarta', tahun: '2009' },
            { jenjang: 'Jurusan Bahasa Asing', institusi: 'ABA Pontianak', tahun: '2004' },
            { jenjang: 'SMK', institusi: 'SMKN 3 Pontianak', tahun: '2000' },
            { jenjang: 'SMP', institusi: 'SMPN 1 Sukomoro', tahun: '1997' },
            { jenjang: 'SD', institusi: 'SDN Bulu 1 Sukomoro', tahun: '1994' }
          ],
          pekerjaan: [
            { jabatan: 'Ketua Tim ICU', instansi: 'RSUD dr. Soedarso Pontianak', tahun: '2016 – sekarang' },
            { jabatan: 'Perawat Pelaksana ICU', instansi: 'RS Promedika Pontianak', tahun: '2009 – 2015' }
          ],
          pelatihan: [
            { nama: 'Pelatihan Tenaga Pelatih Kesehatan (TPK)', penyelenggara: 'Balai Pelatihan Kesehatan Semarang', tahun: '2023' },
            { nama: 'Code Blue', penyelenggara: 'RSUD dr. Soedarso', tahun: '2023' },
            { nama: 'Pelatihan Keperawatan Intensif Komprehensif', penyelenggara: 'HIPERCCI / RSUP Fatmawati', tahun: '2022' },
            { nama: 'Pelatihan Keperawatan Intensif Dasar', penyelenggara: 'HIPERCCI', tahun: '2019' },
            { nama: 'Pelatihan Clinical Instructor', penyelenggara: 'STIKES Muhammadiyah Pontianak', tahun: '2018' }
          ],
          organisasi: [],
          prestasi: []
        },
        videoUrl: 'https://youtu.be/c4BcZLoH33s',
        videoThumbnail: '',
        videoDuration: '1:18'
      }
    ]
  };
})(window);
