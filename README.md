# Portal Terpadu Komite Keperawatan RSUD dr. Soedarso Pontianak

Portal web resmi Komite Keperawatan RSUD dr. Soedarso Provinsi Kalimantan Barat. Satu sistem login (Single Sign-On) ini menyatukan layanan E-Kredensialing & RKK, Mutu Profesi, Etik & Disiplin, Analitik Data, Pusat Regulasi, dan E-Voting Pemilihan Ketua Komite Keperawatan periode 2027–2030.

## Akses Online (GitHub Pages)

- Portal utama: [https://yadhie28.github.io/komite-keperawatan-soedarso/](https://yadhie28.github.io/komite-keperawatan-soedarso/)
- Tautan langsung E-Voting: [https://yadhie28.github.io/komite-keperawatan-soedarso/#evoting](https://yadhie28.github.io/komite-keperawatan-soedarso/#evoting)
- Repositori GitHub: [https://github.com/yadhie28/komite-keperawatan-soedarso](https://github.com/yadhie28/komite-keperawatan-soedarso)

## Struktur Repositori

```text
komite-keperawatan-soedarso/
├── index.html                   # Antarmuka Single Page Application (SPA) utama
├── index.css                    # Desain & tema visual resmi RSUD dr. Soedarso
├── app.js                       # Controller alur kerja, router tab hash, dan state global
├── data.js                      # Master data kewenangan klinis (White Book 2026, 9 rumpun)
├── elogbook.js                  # Modul Buku Catatan Kinerja Klinis Harian (Subkomite Mutu)
├── pemilihan.js                 # Modul E-Voting, bilik suara, bukti memilih, & rekapitulasi
├── supabase_client.js           # Client SDK Supabase, hashing password, & rate limiting
├── supabase_schema.sql          # Skema database PostgreSQL & Security Row-Level Security (RLS)
├── data_pegawai_manifest.js     # Metadata publik 717 tenaga keperawatan & kebidanan (tanpa password)
├── Code.gs                      # Backend Google Apps Script (V8) untuk notifikasi & automasi
├── tests/                       # Pengujian otomatis integritas portal & aset
├── evoting/                     # Kode sumber aplikasi E-Voting (hasil penggabungan repo)
│   ├── src/                     # Source code Next.js 14 App Router, React 18, TypeScript
│   │   ├── app/                 # Routing Next.js (/voting, /hasil, /admin, /api/*)
│   │   ├── components/          # Komponen UI e-voting
│   │   └── lib/                 # Utilitas autentikasi dan database
│   ├── prisma/                  # Skema database Prisma (schema.prisma, seed.ts)
│   ├── public/                  # Aset publik & preview web interaktif (index.html)
│   ├── index.html               # Pengalihan otomatis ke ../#evoting pada GitHub Pages
│   ├── package.json             # Dependensi Next.js, Prisma, NextAuth, Tailwind
│   └── README.md                # Dokumentasi spesifik modul e-voting
├── .gitignore                   # Proteksi data rahasia (.env, *.csv data pegawai, database lokal)
└── README.md                    # Dokumentasi utama proyek
```

## Autentikasi & Keamanan (Single Sign-On)

1. **Satu akun untuk semua layanan**
   Login menggunakan NIP / NIPPPK / NIK dan kata sandi. Unit pelayanan dan hak akses dikenali otomatis tanpa memilih ruangan secara manual.
2. **Privasi & kepatuhan UU PDP No. 27/2022**
   - Kata sandi diverifikasi dengan cryptographic salt dan SHA-256 hash.
   - Tabel partisipasi pemilih dipisahkan dari tabel kotak suara agar prinsip LUBER dan JURDIL (Langsung, Umum, Bebas, Rahasia, Jujur, dan Adil) tetap terjaga.
   - Pengguna dengan kata sandi bawaan wajib mengganti sandi saat login pertama.
   - Akun terkunci sementara setelah 5 kali salah sandi berturut-turut (*rate-limiting*).

## Modul E-Voting Ketua Komite Keperawatan 2027–2030

Modul dapat dibuka lewat menu **E-Voting** atau hash URL `#evoting` (alias `#pemilihan`).

Alur bilik suara:
1. Identifikasi pemilih dan validasi status hak pilih.
2. Masuk bilik suara dan konfirmasi pilihan calon ketua.
3. Penerbitan **Bukti Telah Memilih** bertanda tangan digital dengan kode token unik (tanpa mencantumkan nama calon).
4. Unduh atau cetak bukti memilih.

Panel rekapitulasi menampilkan quick count perolehan suara, persentase partisipasi DPT, dan rincian partisipasi per unit kerja.

## Menjalankan Secara Lokal

### 1. Portal statis (web utama)

```bash
cd komite-keperawatan-soedarso
python3 -m http.server 8080
```

Buka `http://localhost:8080/` di browser.

### 2. Pengujian otomatis integritas portal

```bash
node tests/test_portal_integrity.js
```

### 3. Modul E-Voting Next.js (opsional untuk pengembangan)

```bash
cd evoting
npm install
npx prisma db push
npx prisma db seed
npm run dev
```

Buka `http://localhost:3000/` di browser.

## Publikasi (GitHub Pages)

Branch `main` (folder root `/`) dipublikasikan otomatis ke `https://yadhie28.github.io/komite-keperawatan-soedarso/` melalui GitHub Actions setiap kali ada push ke `main`.

## Hak Cipta

Hak Cipta &copy; 2026 Komite Keperawatan RSUD dr. Soedarso Pontianak, Provinsi Kalimantan Barat. Dilindungi oleh Undang-Undang.
