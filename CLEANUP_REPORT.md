# CLEANUP REPORT — PEMBERSIHAN DATA DUMMY, PLACEHOLDER & SISA UJI COBA

**Proyek:** Portal Terpadu Komite Keperawatan RSUD dr. Soedarso Pontianak  
**Branch:** `cleanup/remove-dummy-data` (TIDAK di-push ke `main` sesuai Aturan Keras #3)  
**Tanggal:** 2 Desember 2026  

---

## 1. Daftar Commit per Kategori

| No | Commit | Kategori | Ringkasan Perubahan |
|---:|---|---|---|
| 1 | `b3b1761` | Audit | Menambahkan laporan audit read-only `AUDIT_DUMMY_DATA.md` |
| 2 | `9df81ea` | **A & B** | Menghapus nilai default tertanam (`Kakap`, `PK III`, `KMB - Bedah`, `D.0077`, checkbox/radio pre-checked) & data contoh di template SPK/RKK, CV, Surat, PSV, dan panel verifikasi (termasuk kalimat bolong `"dinyatakan ."`) |
| 3 | `347945e` | **C & E** | Menghapus label/modal simulasi, 3 calon dummy (`CANDIDATES_SIMULASI` -> `CANDIDATES_RESMI = []` dengan empty state), menyembunyikan tombol uji coba publik, dan menyatukan jadwal pemilihan ke satu konstanta `KOMKEP_CONFIG` (`config.js`) |
| 4 | `adfcd5f` | **D & F** | Menghitung angka dinamis dari sumber tunggal (`syncDynamicPortalCounts`), menyelaraskan seluruh dropdown ruangan ke `KOMITE_DATA.hospitalRoomsSK` (`SK/031103/RSUD/2025`: 749 TT), menyatukan Fax ke `(0561) 736528` (kop surat), dan menduplikasi-hapus alamat email ganda |
| 5 | `ef5baa2` | **G, H & I** | Mengosongkan `returnedRkk`, `sampleCv`, `adminNotifications`, dan `sampleLogs` dummy; menambahkan migrasi `localStorage` sekali jalan non-destruktif (`komite_storage_schema_ver`); memperbaiki klaim status hardcoded (`TERKONEKSI`/`AKTIF`); menghapus 7 `screenshot_*.png`, `logo_kalbar.svg`, dan duplikat `google_apps_script_backend.js` |
| 6 | `cf3ce5a` | Verifikasi | Membersihkan sisa temuan re-grep (`Ns. Bambang Prasetyo`, `Ns. Contoh Perawat`, `582 Tindakan`, pemanggilan modal mati) |
| 7 | `1f51c1b` | Verifikasi UI | Menghapus auto-select `D.0077` di `elogbook.js` saat load serta nilai default `cvSipp`/`cvSippBerlaku` dan menambah placeholder netral pada `#logSdkiSelect`, `#formRkkAreaFilter`, `#selectRumpunWhiteBook` |

---

## 2. Daftar Perubahan per File

| File | Perubahan Utama |
|---|---|
| `index.html` | Menghapus atribut `selected`/`checked` default, menghapus `value` contoh (`Pontianak, 15 April 1992`, `140152119-2849103`, `15 April 2028`, `17 Agustus 2028`, `0812-5678-9012`, `hendra.kurniawan@...`, `503/0842/SIPP/...`), memperbaiki kalimat bolong verifikator, menghapus `#modalNotifikasiSimulasi`, menyembunyikan tombol uji coba, memperbarui angka statis (`> 700`, `582`, `30 Entri Resmi`) ke `data-dynamic-count`, menyelaraskan dropdown ruangan & Fax `(0561) 736528`, mengubah badge `TERKONEKSI`/`AKTIF` menjadi `TUJUAN RESMI`/`TERDAFTAR` |
| `app.js` | Menghapus fallback `'Kakap'`, `'PK III'`, `'Ns. Contoh Perawat, S.Kep'`, tanggal contoh SPK/PSV/CV, dan `fillGoogleFormPreset` dummy; menghapus seeding `adminNotifications`, `sampleLogs`, dan workflow mock; menyatukan `populateAllRoomDropdowns()` tanpa default `Kakap`; menambahkan `syncDynamicPortalCounts()` & `runLocalStorageSchemaMigration()`; menduplikasi-hapus email ganda; mengganti status `'Terkoneksi'` -> `'Tercatat Lokal'` |
| `data.js` | Mengosongkan `returnedRkk: []`, `credentialApplications: []`, serta mengosongkan nilai pribadi/STR/SIPP/RM contoh pada `sampleCv`; menduplikasi-hapus penerima email ganda |
| `elogbook.js` | Menghapus inisialisasi otomatis `selectedSdkiCode: 'D.0077'` saat halaman dimuat sehingga preview berawal kosong sampai pengguna memilih diagnosis |
| `config.js` | Menjadikan satu sumber kebenaran jadwal pemilihan (`PEMILIHAN_AKTIF: false`, `WAKTU_BUKA_DEFAULT: ''`, `WAKTU_TUTUP_DEFAULT: ''`, `JADWAL_LABEL`) |
| `pemilihan.js` | Mengosongkan `CANDIDATES_SIMULASI` -> `CANDIDATES_RESMI = []`, menambahkan *empty state* `"Belum ada data calon resmi"`, menghapus label simulasi & tanggal hardcoded |
| `supabase_client.js` | Membaca status & jadwal pemilihan dari `KOMKEP_CONFIG` dengan dukungan status `isUnscheduled` (`Belum Dijadwalkan`) tanpa tanggal hardcoded |
| `google_apps_script_surat_kredensial.js` | Mengganti fallback `getResp(...)` contoh menjadi `'-'` dan menghapus duplikasi `ADMIN_EMAILS` |
| Dihapus (`git rm`) | `google_apps_script_backend.js` (duplikat `Code.gs`), `logo_kalbar.svg`, dan 7 file `screenshot_*.png` (~2,0 MB) |

---

## 3. Hal yang Sengaja Tidak Diubah & Alasannya

1. **Data Resmi yang Dilindungi (Aturan Keras #1):**
   - Struktur organisasi & 24 pengurus sesuai **SK Direktur No. SK/280801/RSUD/2026** (`structureSK`, `adminUsers`).
   - Manifest 717 tenaga perawat & bidan (`data_pegawai_manifest.js`) dan 558 data SPK/RKK (`KOMITE_DATA.nurses`).
   - Master ruangan resmi **SK Direktur No. SK/031103/RSUD/2025** (749 TT) di `KOMITE_DATA.hospitalRoomsSK`.
   - Katalog 147 diagnosis SDKI/SIKI/SLKI PPNI, daftar tindakan White Book (377 + 6 wajib = 383), regulasi, dan teks Kebijakan Privasi UU PDP.
2. **Folder `evoting/` & `apps-script/SimulasiTahap2.gs`:** Sengaja dibiarkan tidak diubah sesuai konfirmasi pemilik (#5).
3. **Kredensial/Password Default di `Code.gs` & `apps-script/Code.gs`:** Tidak diubah nilainya atau dicetak di laporan (Aturan Keras #2); direkomendasikan pemilik memindahkan ke `PropertiesService.getScriptProperties()` secara manual di konsol Google Apps Script.
4. **Filter Deteksi di `runLocalStorageSchemaMigration()` (`app.js`):** String pola lama (`ns. contoh perawat`, `hendra.kurniawan`, `140152119-2849103`, `simulasi-tahap2-2026`, `bambang prasetyo`) sengaja ada hanya sebagai filter sekali jalan untuk membersihkan sisa cache browser lama tanpa menghapus data asli pengguna.

---

## 4. Hasil Verifikasi (Tahap 4)

- **Syntax check (`node --check`):** Lulus 100% pada `config.js`, `data.js`, `app.js`, `elogbook.js`, `pemilihan.js`, `supabase_client.js`.
- **Re-grep Kategori A–I:** 0 sisa data dummy aktif di produksi (hanya 3 string matcher migrasi di `runLocalStorageSchemaMigration()`).
- **Verifikasi Browser Lokal (`http://localhost:8765/`):**
  - **Console Errors:** 0 JS error / uncaught exception di seluruh halaman.
  - **Hygiene Check (`undefined` / `NaN` / `null`):** 0 temuan di seluruh tab.
  - **Beranda:** Angka dinamis `717`, `3`, `24` tampil akurat; banner menampilkan `"INFO PEMILIHAN RESMI"` / `"Belum Dijadwalkan"`; tanpa `"SIMULASI TAHAP 2"` maupun `"> 700"`.
  - **E-Kredensialing & RKK:** Dropdown ruangan menggunakan SK 749 TT 2026 dengan placeholder netral; tanpa tanggal contoh `10 Februari 2024` / `15 April 2028`.
  - **E-Logbook:** Tidak lagi pre-select `D.0077` setelah perbaikan commit `1f51c1b`; dropdown dinamis berfungsi penuh.
  - **Mutu Profesi, Etik & Disiplin, Pusat Regulasi, Pencarian Perawat/Bidan:** Semua memuat normal tanpa error.
  - **E-Voting:** Menampilkan *empty state* `"Belum ada data calon resmi"` dan status `"Belum Dijadwalkan"`.
