# AUDIT DATA DUMMY, PLACEHOLDER & SISA UJI COBA

**Proyek:** Portal Terpadu Komite Keperawatan RSUD dr. Soedarso Pontianak  
**Tahap:** Tahap 1 — Audit (Read-Only, belum ada kode yang diubah)  
**Cakupan:** Seluruh file sumber (`index.html`, `index.css`, `app.js`, `data.js`, `data_pegawai_manifest.js`, `elogbook.js`, `pemilihan.js`, `config.js`, `supabase_client.js`, `supabase_schema.sql`, `Code.gs`, `google_apps_script_*.js`, `apps-script/*`, `evoting/*`, dan aset root).  
**Kepatuhan Privasi:** Tidak ada data pribadi asli (NIP/NIK/STR), kata sandi, token, atau API key yang dicetak dalam laporan ini.

---

## 1. Ringkasan Temuan per Kategori

| Kategori | Deskripsi Singkat | Jumlah Temuan Utama | Tingkat Risiko |
|---|---|---:|---|
| **A** | Nilai default tertanam (`Kakap`, `PK III`, `KMB - Bedah`, `D.0077`, `Tamu Publik`, `selected`/`checked`) | 24 kelompok (±48 titik) | Tinggi |
| **B** | Contoh data pada template SPK/RKK, CV, Surat, PSV & panel verifikasi | 17 kelompok (±26 titik) | Tinggi |
| **C** | Elemen simulasi / uji coba (label simulasi, 3 calon dummy, tombol reset/ping/demo upload, `onFormSubmit`) | 16 kelompok | Tinggi |
| **D** | Angka hardcoded bertentangan / tidak dihitung dari sumber data tunggal | 15 kelompok | Tinggi |
| **E** | Jadwal pemilihan Tahap 2 tidak konsisten (25 Nov 09.00 vs 26 Nov 23.59 vs 23–24 Nov) | 6 kelompok | Sedang–Tinggi |
| **F** | Email/kontak ganda atau placeholder (`komitekeperawatanrsds2023@gmail.com` ganda, email/HP dummy, fax berbeda) | 9 kelompok | Sedang |
| **G** | Placeholder umum, persona fiktif, array/object mock, `console.log`, file/aset contoh | 12 kelompok | Sedang |
| **H** | Data persisten `localStorage` / `sessionStorage` yang di-seed oleh kode | 6 kunci ter-seed / sisa simulasi | Tinggi |
| **I** | Klaim status hardcoded (`TERKONEKSI`, `AKTIF`, `Terverifikasi`) tanpa pengecekan nyata | 8 kelompok | Sedang |
| **SEC** | Kredensial / password default / endpoint tertanam di kode (lokasi saja, tanpa nilai) | 7 lokasi | Tinggi (Keamanan) |

---

## 2. Tabel Audit Detail (Kategori A–I)

### Kategori A — Nilai Default Tertanam

| File:baris | Cuplikan | Kategori | Tingkat keyakinan | Rekomendasi |
|---|---|---|---|---|
| `index.html:1799` | `<option value="Pagi" selected>Pagi (07.00 - 14.00 WIB)</option>` | A | Pasti | Ganti default ke `<option value="">-- Pilih Shift --</option>` tanpa `selected`. |
| `index.html:1943` | `<option value="D.0077" selected>[D.0077] Nyeri Akut</option>` | A | Pasti | Hapus `selected`; tambahkan placeholder `-- Pilih Diagnosis SDKI --`. |
| `index.html:2033` | `<option value="Agen pencedera fisik..." selected>1. Agen pencedera fisik...</option>` | A | Pasti | Hapus `selected`; isi dinamis setelah diagnosis dipilih. |
| `index.html:2048–2049` | `previewSdkiCode` / `previewSdkiText`: `D.0077 - Nyeri Akut b.d Agen pencedera fisik` | A | Pasti | Kosongkan atau tampilkan empty state `"Belum ada diagnosis dipilih"`. |
| `index.html:2060` | `<option value="Mandiri" selected>Mandiri (Kewenangan Klinis Mandiri)</option>` | A | Pasti | Hapus `selected`; gunakan `-- Pilih Tingkat Kemandirian --`. |
| `index.html:2083` | `<option value="Ruang Kakap" selected>Ruang Kakap (Penyakit Dalam, 41 TT)</option>` | A | Pasti | Hapus `selected`; render semua opsi ruangan dari konstanta tunggal SK TT. |
| `index.html:2136–2137` | `optgroup` & `<option ... selected>⭐ ... I.08238 - Manajemen Nyeri` | A | Pasti | Hapus default terpilih & simbol bintang default; tampilkan setelah SDKI dipilih. |
| `index.html:2194–2195` | `optgroup` & `<option ... selected>⭐ ... L.08066 - Tingkat Nyeri Menurun` | A | Pasti | Hapus default terpilih & simbol bintang default; tampilkan setelah SDKI dipilih. |
| `index.html:2781` | `<strong id="rkkHeaderUnit">Kakap</strong>` | A | Pasti | Ganti default teks menjadi `-` atau `"Belum dipilih"` hingga terisi dari sesi/form. |
| `index.html:2811,2817,2820` | `selected` pada `PK III`, `kmb_bedah_pk3` (`KMB - Bedah`), dan `Kakap` | A | Pasti | Hapus `selected`; pasang placeholder netral `-- Pilih --`. |
| `index.html:2823` | `<input type="radio" id="rkkJenisBerkala" value="berkala" checked>` | A | Sedang | Hapus `checked` default agar pengusul memilih jenis permohonan secara sadar. |
| `index.html:3454,3460` | `settingsUserName`: `Tamu Publik`, `settingsUserUnit`: `Ruang Kakap` | A | Pasti | Ganti default unit tamu menjadi `-` / `"Unit belum diatur"`. |
| `index.html:3854` | `<span id="verifUnit">Ruang Kakap</span>` | A | Pasti | Kosongkan (`-`), isi dinamis dari data berkas yang sedang diverifikasi. |
| `index.html:3931,3935,3939,3943,3947` | 5 checkbox verifikasi PSV (`verifChkPddikti` s.d. `verifChkBerkas8`) ter-`checked` default | A | Pasti | Hapus atribut `checked` agar verifikator wajib mencentang manual. |
| `index.html:3964` | `<option value="Proses Telaah Mitra Bestari" selected>Disetujui untuk Asesmen...` | A | Pasti | Hapus `selected`; tambahkan `-- Pilih Keputusan Verifikasi --`. |
| `index.html:4203,4241,4264,4300` | Form CV: `selected` pada `Kakap (41 TT)`, `PK II`, `PK III`, `kmb_bedah_pk3` | A | Pasti | Hapus `selected`; gunakan `-- Pilih --`. |
| `index.html:4616,4841` | Form Logbook & Lampiran: `selected` pada `PK III` dan `Kakap (41 TT)` | A | Pasti | Hapus `selected`; gunakan `-- Pilih --`. |
| `index.html:5014,5063,5084,5137,5185,5210,5247` | Form Surat Permohonan: `checked`/`selected` pada `berkala`, `NIP`, `Laki-laki`, `Kakap`, `PK II`, `PK III`, `S1+Profesi Ners` | A | Pasti | Hapus default `selected`/`checked`; gunakan placeholder netral. |
| `index.html:5326–5368` (8 baris) | Radio kelengkapan 8 berkas (`chkBerkas1`–`chkBerkas8`) default `value="ada" checked` | A | Pasti | Hapus `checked` agar pengusul mengisi status kelengkapan berkas sebenarnya. |
| `index.html:5394` | `<input type="checkbox" id="chkSetujuPernyataan" checked required>` | A | Pasti | Hapus `checked` (persetujuan hukum tidak boleh pre-checked). |
| `index.html:5790` | Form PSV: `<option value="Kakap" selected>Kakap</option>` | A | Pasti | Hapus `selected`; gunakan `-- Pilih Unit Kerja --`. |
| `app.js:357,529,720,770,1154,1168,1171,2438` | Fallback hardcoded `'Kakap'`, `'Ruang Kakap (Penyakit Dalam)'`, `'Perawat Ruang Kakap'`, `'PK III'` | A | Pasti | Ganti fallback ke `''` atau `'-'` (jangan memalsukan unit/jenjang pengguna). |
| `app.js:684,688,1129,1147,1851` | Sesi tamu diberi label `'Tamu Publik'` dengan fallback unit `'Ruang Kakap'` | A | Sedang | Pertahankan mode tamu jika fitur diperlukan, namun kosongkan unit (`'-'`). |
| `app.js:4899,4916,6236,6652,9297` | Fallback `'Kakap'` di RKK, CV, dan Surat Permohonan | A | Pasti | Ganti fallback ke `''` agar field tetap kosong bila pengguna belum memilih. |

---

### Kategori B — Contoh Data pada Template SPK/RKK, CV, Surat & Verifikasi

| File:baris | Cuplikan | Kategori | Tingkat keyakinan | Rekomendasi |
|---|---|---|---|---|
| `index.html:3072` | `...rekomendasi Ketua Komite Keperawatan tanggal <span id="docSpkDate">10 Februari 2024</span>` | B | Pasti | Ganti isi awal menjadi `-` / placeholder kosong dinamis. |
| `index.html:3086` | `Berlaku s/d <span id="docStaffStrExpiry">15 April 2028</span>` | B | Pasti | Ganti isi awal menjadi `-`. |
| `index.html:3098` | `<span id="docStaffValidity">10 Februari 2024 s/d 10 Februari 2027</span> (3 Tahun)` | B | Pasti | Ganti isi awal menjadi `-` dan isi dinamis dari data SPK nyata. |
| `index.html:3866` | `<span id="verifStr">- (Berlaku s.d. 17-08-2028)</span>` | B | Pasti | Ganti isi awal menjadi `-`. |
| `index.html:3878` | `<span id="verifTotalTindakan">40 Rincian Tindakan Mandiri (PK III)</span>` | B | Pasti | Ganti isi awal menjadi `-` dan hitung dari jumlah tindakan RKK terpilih. |
| `index.html:3944` | `Logbook kinerja 3 tahun terakhir (40 tindakan PK III)... Kepala Ruangan Kakap` | B | Pasti | Jadikan teks generik tanpa angka/jenjang/unit contoh (`Kepala Ruangan unit terkait`). |
| `index.html:3987` | `<input id="verifTanggalAksi" value="28 Oktober 2026" readonly>` | B | Pasti | Kosongkan di HTML; isi otomatis dengan tanggal hari ini saat modal dibuka. |
| `index.html:3995` | `textarea#verifCatatanTelaah`: `...(40 tindakan)... dinyatakan . Berkas direkomendasikan... Keperawatan Bedah.` | B | Pasti | Kosongkan isi `<textarea>` (gunakan `placeholder` saja); perbaiki kalimat bolong `"dinyatakan ."`. |
| `index.html:4173,4366,4370` | Form CV pre-filled: `value="Pontianak, 15 April 1992"`, `value="140152119-2849103"`, `value="15 April 2028 (Wajib Aktif)"` | B | Pasti | Hapus atribut `value` contoh; sisakan `placeholder` netral. |
| `index.html:5079,5100,5104,5280,5298` | Form Surat pre-filled: `Pontianak, 15 April 1992`, `0812-5678-9012`, `hendra.kurniawan@...`, `17 Agustus 2028` | B | Pasti | Hapus seluruh atribut `value` contoh. |
| `app.js:6648–6669` | Fallback CV: `'Ns. Contoh Perawat, S.Kep'`, `'Pontianak, 15 April 1992'`, `'140152119-2849103'`, `'15 April 2028'` | B | Pasti | Hapus semua nilai fallback fiktif; gunakan `''` atau `'-'`. |
| `app.js:9288–9309` | Fallback Surat: `'Ns. Contoh Perawat, S.Kep'`, `'Pontianak, 15 April 1992'`, `'0812-5678-9012'`, `'hendra.kurniawan@...'`, `'17 Agustus 2028'` | B | Pasti | Hapus nilai fallback fiktif; biarkan kosong bila belum diisi. |
| `app.js:9774–9819` | Objek preset contoh (`rusmulyadi@...`, `hendra.kurniawan@...`, `siti.aminah@...`, `17 Agustus 2028`) | B | Pasti | Hapus fungsi/data preset contoh pemohon. |
| `app.js:10455,10462` | Fallback tanggal SPK `'2024-02-10'` dan `'2027-02-10'` saat render cetak SPK | B | Pasti | Ganti fallback menjadi `'-'` bila `spkDate`/`spkExpiry` kosong. |
| `app.js:12384–12485` | Fallback PSV: `'Ns. Contoh Perawat, S.Kep'` dan `'17 Agustus 2028'` | B | Pasti | Ganti fallback ke `''` / `'____'` saat cetak kosong. |
| `data.js:2144–2287` | Objek `sampleCv` & preset PSV dengan tanggal/STR contoh (`15 April 2028`, `17 Agustus 2028`, `140152119-2849103`) | B | Pasti | Kosongkan atau hapus data contoh CV/PSV/Logbook dari `data.js`. |
| `google_apps_script_surat_kredensial.js:37,40,41,51,53` | Fallback `getResp(...)` ke `Pontianak, 15 April 1992`, `0812-5678-9012`, `hendra.kurniawan@...`, `17 Agustus 2028` | B | Pasti | Ganti default `getResp(...)` menjadi `'-'` atau `''`. |

---

### Kategori C — Elemen Simulasi / Uji Coba

| File:baris | Cuplikan | Kategori | Tingkat keyakinan | Rekomendasi |
|---|---|---|---|---|
| `index.html:144` | `Pengingat Pemilihan: Anda belum menyalurkan suara pada simulasi pemilihan.` | C | Pasti | Hapus kata "simulasi" atau sesuaikan dengan status pemilihan nyata (empty state bila belum aktif). |
| `index.html:359–378` | Banner Beranda: `SIMULASI TAHAP 2 — HASIL TIDAK MENGIKAT` | C | Perlu Konfirmasi | Konfirmasi apakah banner simulasi dihapus/disembunyikan hingga pemilihan resmi dibuka. |
| `index.html:2440,2470,2599–2602` | Label `Profil 3 Calon (Simulasi)`, `Jadwal Pelaksanaan Simulasi`, `PERCOBAAN / SIMULASI - HASIL TIDAK MENGIKAT` | C | Pasti | Hapus label simulasi/percobaan; tampilkan empty state `"Belum ada daftar calon resmi"` jika daftar calon kosong. |
| `index.html:2590–2591` | Tombol `<button id="pemilihanBtnResetVotes">Reset Semua Suara</button>` | C | Pasti | Hapus dari tampilan publik atau batasi ketat di panel Super Admin terautentikasi. |
| `index.html:3273–3323` | Modal `#modalNotifikasiSimulasi` (`PERCOBAAN / SIMULASI — HASIL TIDAK MENGIKAT`) | C | Pasti | Hapus modal simulasi (kode `showSimulasiElectionBanner` di `app.js:13206` juga sudah menonaktifkannya). |
| `index.html:6470,6482,6511` | Tombol `Otomasi Google Apps Script (onFormSubmit)`, `Uji Coba Kirim Ping Notifikasi`, `Uji Koneksi Email` | C | Pasti | Hapus tombol uji coba dari tampilan publik (atau sembunyikan hanya untuk Super Admin). |
| `app.js:9040,12375` | Tombol/toast `Tampilkan Contoh Data Terisi` & `Contoh data verifikasi sah PSV dimuat!` | C | Pasti | Hapus fitur muat data contoh dari alur produksi. |
| `app.js:9939,9958–9993,12974` | `demoSimulasiUploadBerkas()` (membuat PDF palsu `%PDF-1.4 simulasi berkas...`) & unduh skrip `onFormSubmit` contoh | C | Pasti | Hapus `demoSimulasiUploadBerkas()` & tombol terkait. |
| `app.js:10938–10978` | Fungsi uji coba ping notifikasi email | C | Pasti | Hapus atau batasi khusus Super Admin. |
| `app.js:13200–13266,13925–13977` | `showSimulasiElectionBanner()` (dead/disabled code) & teks simulasi pada banner beranda | C | Pasti | Bersihkan dead code simulasi; tarik teks/jadwal dari satu konstanta konfigurasi. |
| `pemilihan.js:20–86` | `CANDIDATES_SIMULASI`: 3 calon dummy (`Ns. Siti Rahmawati... (SIMULASI)`, `Ns. Muhammad Fadli Hidayat... (SIMULASI)`, `Ns. Rusmulyadi... (SIMULASI)`) | C | Pasti | Kosongkan array calon dummy (pertahankan mekanisme voting & tampilkan empty state `"Belum ada calon resmi"`). |
| `pemilihan.js:155–156,216–238,365–386,817–877` | Banner disclaimer simulasi & `resetAllVotes` / `resetSimulationData` | C | Pasti | Hilangkan teks percobaan/dummy; jaga reset hanya untuk admin terautentikasi (atau hapus dari klien). |
| `config.js:17–22` | `LABEL_SIMULASI: 'SIMULASI PEMILIHAN TAHAP 2 — HASIL TIDAK MENGIKAT'` | C | Perlu Konfirmasi | Konfirmasi apakah konfigurasi pemilihan disetel ke mode belum aktif / resmi. |
| `supabase_client.js:24–25,445,495–769` | Teks `SIMULASI PEMILIHAN TAHAP 2` di respons client & fungsi reset simulasi | C | Pasti | Sinkronkan label & jadwal ke satu konstanta di `config.js`. |
| `apps-script/SimulasiTahap2.gs` | File Apps Script khusus `SimulasiTahap2` | C | Perlu Konfirmasi | Konfirmasi apakah file ini masih dipakai produksi atau diarsipkan/dihapus. |
| `evoting/prisma/seed.ts` | Script seeding database dummy (admin `ADMIN001`, 3 kandidat & 5 pemilih fiktif) | C | Perlu Konfirmasi | Konfirmasi apakah folder `evoting/` masih digunakan atau arsip terpisah. |

---

### Kategori D — Angka Hardcoded yang Bertentangan / Tidak dari Sumber Data Tunggal

| File:baris | Cuplikan | Kategori | Tingkat keyakinan | Rekomendasi |
|---|---|---|---|---|
| `index.html:477,859` & `app.js:1701–1731` | `24 Pengurus Resmi` / `24 Pengurus Sesuai SK Direktur` (hardcoded) | D | Sedang | Hitung dinamis dari `KOMITE_DATA.structureSK.length` / `adminUsers.length` (terverifikasi = 24). |
| `index.html:834` | `> 700 Tenaga Klinis Aktif` | D | Pasti | Ganti dengan elemen dinamis yang diisi dari `KOMKEP_PEGAWAI_717.length` (terverifikasi = 717). |
| `index.html:1428,1444,1460,1475` | Hardcoded `717 tenaga`, `65 unit/ruangan`, `717 AKTIF`, `646 Perawat` | D | Sedang | Hitung dinamis dari `KOMKEP_PEGAWAI_717` (terverifikasi: 717 total, 646 perawat, 71 bidan, 65 unit). |
| `index.html:2509,2608,2658,3296` & `pemilihan.js:546,548,698,717` | Hardcoded `717 Pemilih` / `717 Pegawai` / fallback `|| 717` | D | Sedang | Ambil dari `window.KOMKEP_PEGAWAI_717.length` secara dinamis. |
| `app.js:3904,3929,3981,4378,4754` | Hardcoded literal `717` dan `65 unit` di string label grafik | D | Sedang | Ganti literal dengan variabel terhitung (`totals.total`, `roster.length`, `uniqueUnits`). |
| `index.html:2071–2096` | Dropdown Logbook: `574 TT`, `Ruang A - Anak (95 TT)`, `Ruang Ramin (25 TT)`, `Ruang Arwana (10 TT)`, `Jantung Terpadu (50 TT)` | D | Pasti | **Kontradiksi nyata** dengan SK TT & dropdown lain (`99 TT`, `28 TT`, `20 TT`, `55 TT`). Ganti agar seluruh dropdown dirender dari satu konstanta `hospitalRoomsSK`. |
| `index.html:4184–4204` & `4822–4842` | Dropdown CV & Lampiran: `574 TT`, `A (Anak) (99 TT)`, `Ramin - Dewasa (28 TT)`, `Arwana (20 TT)` | D | Pasti | Hapus `<option>` hardcoded; render otomatis dari sumber data tunggal ruangan. |
| `index.html:5771–5816` | Dropdown PSV: `Rawat Inap (574 TT)`, `Jantung Terpadu (55 TT)`, `Ruang Tindakan (53 TT)`, `Ruang Rawat Khusus (51 TT)`, footer `749 Tempat Tidur` | D | Pasti | **Kontradiksi internal**: `574 + 55 + 53 + 51 = 733`, sedangkan `data.js:1713,1716` menulis `50 TT` & `51 TT`, `data.js:1737` menulis `totalTempatTidur: 749`, namun penjumlahan aktual seluruh `tt` di `KOMITE_DATA.hospitalRoomsSK` = **754 TT** (37 ruangan). Perlu konfirmasi angka SK resmi. |
| `data.js:1705–1763` | `totalTempatTidur: 749`, komentar `574 TT / 50 TT / 51 TT`, namun sum aktual kamar = `754 TT` | D | Perlu Konfirmasi | Audit terhadap dokumen fisik SK Direktur `SK/031103/RSUD/2025` untuk memastikan total TT resmi (749 vs 754) dan rincian tiap ruangan. |
| `index.html:4701,4913,4925,4959` & `app.js:7969,7973,8058,8384` | Hardcoded `"582 Tindakan"` / `"582+ Prosedur Tindakan"` White Book | D | Pasti | **Kontradiksi nyata**: total aktual di `KOMITE_DATA.whiteBookActions` = **377 tindakan** (+ 6 tindakan dasar wajib = **383**). Hitung dinamis dari objek `whiteBookActions`. |
| `index.html:7032` | Badge katalog SDKI: `"30 Entri Resmi"` | D | Pasti | **Kontradiksi nyata**: jumlah aktual diagnosis SDKI di `index.html` dan `elogbook.js` = **147 kode unik**. Hitung dinamis dari katalog SDKI. |

---

### Kategori E — Jadwal Pemilihan Tidak Konsisten

| File:baris | Cuplikan | Kategori | Tingkat keyakinan | Rekomendasi |
|---|---|---|---|---|
| `config.js:18–19` | `WAKTU_BUKA_DEFAULT: '2026-11-24T09:00:00+07:00'`, `WAKTU_TUTUP_DEFAULT: '2026-11-26T23:59:59+07:00'` | E | Pasti | Jadikan satu-satunya sumber kebenaran jadwal di `config.js`. |
| `index.html:3292` | `Jadwal Tahap 2: Selasa, 24 Nov 2026 09.00 WIB s.d. Rabu, 25 Nov 2026 09.00 WIB` | E | Pasti | **Bertentangan** dengan `26 Nov 2026 23.59 WIB` di `config.js` & `index.html:371,2606`. Render dinamis dari `KOMKEP_CONFIG`. |
| `app.js:13231` | `...Selasa, 24 Nov 2026 pukul 09.00 WIB s.d. Rabu, 25 Nov 2026 pukul 09.00 WIB` | E | Pasti | **Bertentangan** dengan `config.js` & `app.js:13947` (`26 Nov 2026 23.59 WIB`). Ambil dari `KOMKEP_CONFIG`. |
| `supabase_client.js:445` | Komentar header `24–25 NOV 2026, 09.00–09.00 WIB` vs kode baris 23 (`26 Nov 2026 23.59 WIB`) | E | Pasti | Selaraskan komentar & seluruh string penutupan ke `KOMKEP_CONFIG`. |
| `supabase_schema.sql:7` | `-- Jadwal Simulasi: 23 Nov 2026 10:00 WIB s.d. 24 Nov 2026 10:00 WIB` | E | Pasti | **Bertentangan** (jadwal lama Tahap 1). Perbarui atau hapus komentar jadwal simulasi. |
| `index.html:371,378,2527,2605–2606`, `pemilihan.js:244,367,585`, `apps-script/SimulasiTahap2.gs:21–22` | String jadwal hardcoded `24 Nov 2026` – `26 Nov 2026 23.59 WIB` tersebar di banyak tempat | E | Pasti | Sentralisasi format jadwal ke helper pembaca `KOMKEP_CONFIG`. |

---

### Kategori F — Email / Kontak Ganda atau Placeholder

| File:baris | Cuplikan | Kategori | Tingkat keyakinan | Rekomendasi |
|---|---|---|---|---|
| `index.html:193–200,6301,6311,6409–6449` | Email Komite dan Email Sekretaris identik (`komitekeperawatanrsds2023@gmail.com`) ditampilkan sebagai 2 kartu/tujuan terpisah | F | Perlu Konfirmasi | Konfirmasi: satukan menjadi 1 alamat resmi Sekretariat Komite, atau bedakan jika ada email Sekretaris terpisah. |
| `app.js:1362,1374,2656,2915–2916,6443–6444,8759–8760,9230–9246,10129–10130,10770–10780,10914–10915,10944–10978` | Array `recipients` menduplikasi alamat yang sama dua kali (`['komitekeperawatanrsds2023@gmail.com', 'komitekeperawatanrsds2023@gmail.com']`) | F | Pasti | Deduplikasi daftar penerima menjadi 1 alamat unik (dari satu konstanta konfigurasi). |
| `google_apps_script_surat_kredensial.js:16–18` | `ADMIN_EMAILS = "komitekeperawatanrsds2023@gmail.com, komitekeperawatanrsds2023@gmail.com"` | F | Pasti | Hapus duplikasi email penerima agar tidak mengirim email ganda. |
| `index.html:2806–2807,5100,5104` | Nilai input default `081234567890`, `0812-5678-9012`, `hendra.kurniawan@rsudsoedarso.kalbarprov.go.id` | F | Pasti | Hapus `value` contoh; gunakan `placeholder` generik saja. |
| `index.html:3060` & `app.js:10532` vs `app.js:7118,8825,9366,11846,12554` & `data.js:11` | Nomor Fax berbeda: `(0561) 737702` di template SPK vs `(0561) 736528` di kop surat & `data.js` | F | Perlu Konfirmasi | Konfirmasi nomor Fax resmi RSUD dr. Soedarso, lalu tarik dari `KOMITE_DATA.hospitalInfo`. |
| `index.html:3515,6414,6446` & `app.js:708,10822–10823` & `pemilihan.js:873` | Link `mailto:` dan Gmail compose bawaan menuju `komitekeperawatanrsds2023@gmail.com` | F | Perlu Konfirmasi | Konfirmasi apakah tombol `mailto:`/Gmail compose tetap dipertahankan sebagai jalur kontak resmi. |
| `evoting/prisma/seed.ts:25,94–138` | Email fiktif `admin@rsud-soedarso.go.id`, `rina.marlina@...`, `bambang.wahyudi@...`, dll. | F | Pasti | Data dummy khusus seed `evoting/` (lihat daftar konfirmasi folder `evoting/`). |

---

### Kategori G — Placeholder Umum, Data Mock, `console.log`, dan Aset Tak Terpakai

| File:baris | Cuplikan | Kategori | Tingkat keyakinan | Rekomendasi |
|---|---|---|---|---|
| `data.js:1828–1838` | `returnedRkk`: 1 data contoh `Ns. Bambang Prasetyo, S.Kep` (`ICU Sentral`, `PK IV`, `16 Oktober 2026`) | G | Pasti | Kosongkan array menjadi `returnedRkk: []` dan tampilkan empty state bila kosong. |
| `data.js:2144–2215` | `sampleCv` (riwayat pendidikan/kerja/pelatihan contoh) & data logbook contoh (`RM: 510340` di `data.js:2250`) | G | Pasti | Hapus data contoh pasien/staf fiktif dari `data.js`. |
| `app.js:1357–1375` | Seed 2 notifikasi admin contoh (`Ns. Contoh Perawat, S.Kep`, `Ruang Kakap (Bedah)`) | G | Pasti | Ganti inisialisasi default ke `[]` (empty state: `"Belum ada notifikasi"`). |
| `app.js:2105–2140` | `sampleLogs`: 3 log audit keamanan palsu (`Ns. Contoh Perawat, S.Kep`) | G | Pasti | Ganti inisialisasi default ke `[]` (empty state: `"Belum ada catatan audit"`). |
| `app.js:11038–11039` | Notifikasi workflow contoh `Ns. Contoh Perawat, S.Kep (PK III - Ruang Kakap)` | G | Pasti | Hapus data mock notifikasi workflow. |
| `app.js:4896,4912,10000,10360,10986,11535,11723,11765` | Fallback nama `'Ns. Contoh Perawat, S.Kep'` di berbagai modul | G | Pasti | Ganti dengan `''` atau `'-'`. |
| `apps-script/test-logic.js:217–473` & `evoting/prisma/seed.ts:7–184` | `console.log(...)` pada skrip test & seed (catatan: di `app.js` produksi tidak ditemukan `console.log` berisi data sensitif) | G | Sedang | Biarkan `test-logic.js` hanya untuk pengujian lokal, atau pindahkan ke folder dev/test terpisah. |
| Root repo: `screenshot_*.png` (7 file, ~2,0 MB) & `logo_kalbar.svg` (106 KB) | Aset gambar screenshot & SVG tidak direferensikan oleh `index.html`/`index.css`/`app.js`/`manifest.json` | G | Perlu Konfirmasi | Konfirmasi apakah 7 file `screenshot_*.png` dan `logo_kalbar.svg` boleh dihapus untuk merampingkan repo Pages. |

---

### Kategori H — Data Persisten (`localStorage` / `sessionStorage`) Sisa Uji / Di-seed

| File:baris | Cuplikan | Kategori | Tingkat keyakinan | Rekomendasi |
|---|---|---|---|---|
| `app.js:1344–1379` | `komite_admin_notifications` — di-seed otomatis dengan 2 notifikasi dummy (`Ns. Contoh Perawat`) bila kosong | H | Pasti | Hapus seeding dummy; tambahkan versi skema migrasi sekali jalan untuk membuang entri ber-ID/nama dummy tanpa menghapus data asli pengguna. |
| `app.js:2096–2140` | `komite_security_audit_logs` — di-seed otomatis dengan `sampleLogs` (3 log palsu) bila kosong | H | Pasti | Hapus seeding `sampleLogs`; bersihkan hanya entri dummy lewat migrasi skema satu kali. |
| `app.js:1382–1405` | `komite_credential_applications` & `komite_workflow_notifications` — berpotensi menyimpan draf/notifikasi contoh | H | Sedang | Pastikan default `[]` dan bersihkan entri berlabel `Ns. Contoh Perawat` via migrasi skema. |
| `supabase_client.js:454–462,750–776` | Kunci simulasi E-Voting (`KEY_VOTERS`, `KEY_BALLOTS`, `KEY_BOOTH_LOGS`, `KEY_OVERRIDE`) di `localStorage` | H | Pasti | Tambahkan versi skema untuk membersihkan kunci simulasi lokal bila mode produksi aktif. |
| `app.js:6426,8743,9221,10050,12419` | Flag & draf lokal (`komite_cv_data`, `komite_logbook_data`, `komite_applicant_data`, `komite_*_generated`) | H | Sedang | Pertahankan data milik pengguna asli; hanya hapus nilai contoh yang persis cocok dengan persona dummy (`hendra.kurniawan`, `140152119-2849103`, `Ns. Contoh Perawat`). |
| `supabase_client.js:383` | `sessionStorage`: `komkep_sesi_aktif_v1` | H | Rendah | Aman (sesi login aktif), tidak perlu dihapus kecuali saat logout. |

---

### Kategori I — Klaim Status Hardcoded Tanpa Pengecekan Nyata

| File:baris | Cuplikan | Kategori | Tingkat keyakinan | Rekomendasi |
|---|---|---|---|---|
| `index.html:6304,6314` | Badge hardcoded `AKTIF` pada modal notifikasi email | I | Pasti | Ganti menjadi status dinamis berdasarkan ketersediaan `GAS_EXEC_URL` / hasil pengiriman nyata (mis. `"Siap (Via Klien Email)"` atau `"Belum Terhubung Server"`). |
| `index.html:6404,6436` | Badge hardcoded `TERKONEKSI` (titik hijau & kuning) di panel integrasi email | I | Pasti | Jangan klaim `TERKONEKSI` secara statis; tampilkan status hasil cek nyata atau label netral `"Alamat Tujuan Terdaftar"`. |
| `index.html:5455,5520,5582,6243,6276,6459` | Teks statis `"Terhubung ke: komitekeperawatanrsds2023@gmail.com"` / `"Terkoneksi ke Email"` | I | Sedang | Ubah redaksi menjadi jujur sesuai mekanisme aktual (mis. `"Tujuan Pengiriman Email: ..."`). |
| `app.js:1363,1375,10805` | Property hardcoded `status: 'Terkoneksi'` pada objek log notifikasi meski hanya membuka `mailto:`/Gmail compose | I | Pasti | Ganti status menjadi `'Siap Dikirim'` / `'Tercatat Lokal'` kecuali benar-benar mendapat respons sukses dari server. |
| `index.html:6979` | `<i class="fa-solid fa-circle-check"></i> Terverifikasi & Sah Masuk Database` (statis di markup modal slip) | I | Sedang | Pastikan teks ini hanya diisi dinamis setelah server mengonfirmasi simpan (bukan hardcoded di HTML awal). |
| `index.html:1125,3579` | Badge statis `Proteksi Aktif` dan `Otentikasi & Enkripsi Sesi Aktif` | I | Perlu Konfirmasi | Konfirmasi apakah teks ini ingin disesuaikan dengan kondisi sesi aktual (mis. saat mode Tamu vs login terautentikasi). |

---

## 3. Temuan Keamanan & Kredensial Tertanam (Lokasi Saja — Nilai Disembunyikan)

Sesuai **Aturan Keras #2**, berikut lokasi kredensial / rahasia / endpoint yang tertanam di kode sumber **tanpa menampilkan nilainya**:

| File:baris | Jenis Temuan | Nama Identifier | Rekomendasi |
|---|---|---|---|
| `Code.gs:24` | Password default tertanam | `DEFAULT_PASSWORD` | Pindahkan ke `PropertiesService.getScriptProperties()` di Google Apps Script. |
| `google_apps_script_backend.js:24` | Password default tertanam (salinan `Code.gs`) | `DEFAULT_PASSWORD` | Hapus duplikasi file atau pindahkan ke `ScriptProperties`. |
| `apps-script/Code.gs:94` | Password awal default tertanam | `DEFAULT_INITIAL_PASSWORD` | Pindahkan ke `ScriptProperties`; jangan simpan literal di repositori publik. |
| `config.js:15` | URL Web App deployment Google Apps Script tertanam | `GAS_EXEC_URL` | Catatan: wajar untuk klien statis GitHub Pages, pastikan endpoint GAS menerapkan autentikasi & validasi server-side penuh. |
| `supabase_schema.sql:395` | Literal kata sandi pada contoh/validasi SQL | `p_new_password` | Periksa agar tidak berisi sandi produksi. |
| `evoting/.env.example:5` | Contoh secret placeholder | `NEXTAUTH_SECRET` | Aman bila hanya placeholder dokumentasi (bukan secret produksi). |
| `evoting/prisma/seed.ts:177` | Kredensial akun admin seed tercetak di `console.log` | `ADMIN001` / password seed | Jangan jalankan di produksi; pindahkan ke env jika folder `evoting/` tetap dipakai. |

---

## 4. Data Resmi yang Dilindungi (Tidak Akan Diubah)

Sesuai **Aturan Keras #1**, seluruh data resmi berikut telah diverifikasi dan **tidak akan dihapus atau diubah**:
- Struktur organisasi & 24 nama pengurus sesuai **SK Direktur No. SK/280801/RSUD/2026** (`KOMITE_DATA.structureSK`, `KOMITE_DATA.adminUsers`).
- Daftar resmi 717 tenaga perawat & bidan (`data_pegawai_manifest.js`) dan 558 catatan SPK/RKK (`KOMITE_DATA.nurses`).
- Daftar ruangan resmi sesuai SK Tempat Tidur (`KOMITE_DATA.hospitalRoomsSK` — hanya akan disatukan sebagai sumber tunggal seluruh dropdown).
- Katalog **147 diagnosis SDKI / SIKI / SLKI PPNI** (`elogbook.js` & `index.html`).
- Daftar tindakan **White Book** (`KOMITE_DATA.whiteBookActions`, `mandatoryBaseActions`).
- Daftar regulasi (`KOMITE_DATA.regulations`) dan teks Kebijakan Privasi (UU PDP No. 27/2022).

---

## 5. Daftar "Perlu Konfirmasi Pemilik"

Sebelum masuk ke **Tahap 3 (Pembersihan)**, mohon konfirmasi Anda untuk 7 poin berikut:

1. **Banner & Modul E-Voting Simulasi Tahap 2:**
   - Apakah banner *"Simulasi Pemilihan Tahap 2"* di Beranda (`index.html:359–378`) dan 3 calon dummy di `pemilihan.js` langsung dibersihkan menjadi *empty state* (`"Belum ada jadwal/calon pemilihan resmi yang aktif"`), atau apakah jadwal pemilihan resmi sudah memiliki tanggal baru untuk dimasukkan ke `config.js`?
2. **Total Tempat Tidur SK/031103/RSUD/2025 (`749` vs `754` TT):**
   - Di `data.js`, tertulis `totalTempatTidur: 749`, namun penjumlahan `tt` seluruh 37 ruangan di `hospitalRoomsSK` menghasilkan **754 TT** (serta di HTML ada selisih `50` vs `55 TT` dan `51` vs `53 TT`). Angka mana yang paling resmi sesuai naskah SK fisik untuk dijadikan *single source of truth*?
3. **Email Komite & Email Sekretaris yang Identik:**
   - Keduanya saat ini sama-sama `komitekeperawatanrsds2023@gmail.com`. Apakah dijadikan **1 alamat resmi saja** (menghilangkan kartu/penerima ganda), atau ada alamat email terpisah untuk Sekretaris Komite?
4. **Nomor Fax Resmi RSUD dr. Soedarso:**
   - Terdapat dua nomor Fax berbeda: `(0561) 737702` (template SPK) vs `(0561) 736528` (kop surat & `data.js`). Nomor mana yang benar?
5. **Folder `evoting/` (aplikasi Next.js/Prisma terpisah) & `apps-script/SimulasiTahap2.gs`:**
   - Apakah folder `evoting/` dan `apps-script/SimulasiTahap2.gs` masih dipakai sehingga perlu dibersihkan/dipertahankan, atau boleh dihapus/diabaikan dari pembersihan situs GitHub Pages utama?
6. **File Duplikat `Code.gs` vs `google_apps_script_backend.js` & Aset Tak Terpakai (`screenshot_*.png`, `logo_kalbar.svg`):**
   - `Code.gs` (72.251 byte) dan `google_apps_script_backend.js` (72.250 byte) isinya hampir identik, dan ada 7 file `screenshot_*.png` (~2 MB) + `logo_kalbar.svg` yang tidak dipakai situs. Apakah boleh dihapus di branch cleanup?
7. **Link `mailto:` / Gmail Compose & Badge Keamanan (`Proteksi Aktif`):**
   - Apakah tombol `mailto:` / Gmail compose tetap dipertahankan sebagai jalur pengiriman manual, dan apakah badge `Proteksi Aktif` / `Otentikasi & Enkripsi Sesi Aktif` perlu dibuat dinamis mengikuti status login nyata?

