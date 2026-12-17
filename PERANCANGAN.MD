# Perancangan Admin Panel Sistem Informasi Akademik Sekolah

> **Nama aplikasi:** EduGlass SIAKAD  
> **Topik:** Sistem Informasi Akademik Sekolah (SMA Negeri 8)  
> **Fokus milestone:** dokumentasi, rancangan antarmuka, dan implementasi client-side dengan data mock.

## 1. Tujuan dan ruang lingkup

EduGlass membantu administrator sekolah melihat ringkasan akademik, mengelola data siswa, mengisi atau memperbarui data, dan membaca laporan. Seluruh data yang dimanipulasi aplikasi ini bersifat demo dan disimpan pada `localStorage` browser; belum ada autentikasi, server, maupun basis data bersama.

## 2. Hirarki menu

```text
EduGlass SIAKAD
├── Dashboard
│   ├── Ringkasan siswa, guru, kelas, kehadiran
│   ├── Grafik tren kehadiran mingguan
│   ├── Jadwal hari ini
│   └── Siswa terbaru
├── Data Siswa
│   ├── Cari berdasarkan nama / NIS
│   ├── Filter berdasarkan kelas
│   ├── Tambah siswa
│   ├── Edit siswa
│   └── Hapus siswa (dialog konfirmasi)
├── Formulir Siswa
│   ├── Informasi pribadi
│   └── Informasi akademik
├── Laporan
│   ├── Ringkasan jumlah siswa dan kehadiran
│   ├── Komposisi siswa per tingkat
│   ├── Ringkasan periode
│   └── Cetak laporan
└── Preferensi
	├── Pengaturan (placeholder demo)
	└── Pusat bantuan (placeholder demo)
```

## 3. User flow

```mermaid
flowchart TD
	A[Admin membuka Dashboard] --> B{Pilih aktivitas}
	B -->|Pantau ringkasan| C[Lihat statistik dan jadwal]
	B -->|Kelola siswa| D[Data Siswa]
	D --> E{Aksi data}
	E -->|Cari atau filter| D
	E -->|Tambah| F[Formulir Siswa kosong]
	E -->|Edit| G[Formulir Siswa terisi]
	E -->|Hapus| H[Dialog konfirmasi]
	F --> I{Validasi formulir}
	G --> I
	I -->|Tidak valid| F
	I -->|Valid| J[Simpan ke localStorage]
	J --> D
	H -->|Batal| D
	H -->|Konfirmasi| J
	B -->|Lihat laporan| K[Laporan Akademik]
	K --> L[Cetak melalui dialog print browser]
```

## 4. Wireframe low-to-mid fidelity

```text
┌──────────── SIDEBAR ────────────┬──────── TOPBAR ─────────────────────────────┐
│ Logo EduGlass                   │ Breadcrumb           Tanggal / notif / akun │
│ Pemilih sekolah                 ├─────────────────────────────────────────────┤
│ Dashboard                       │ Sapaan + judul halaman       [Aksi utama]   │
│ Data Siswa                      │                                             │
│ Formulir Siswa                  │ [Kartu metrik] [Kartu metrik] [Kartu metrik]│
│ Laporan                         │                                             │
│                                 │ [Grafik tren kehadiran] [Jadwal hari ini]   │
│                                 │                                             │
│ Bantuan                         │ [Tabel aktivitas / data siswa]              │
│ Profil admin                    │ Footer                                      │
└─────────────────────────────────┴─────────────────────────────────────────────┘
```

Pada layar sempit, sidebar berubah menjadi drawer yang dapat dibuka melalui tombol menu. Kartu metrik tersusun dua kolom, panel dashboard menjadi satu kolom, dan tabel dapat digulir horizontal.

## 5. Design system — Glassmorphism

### Palet warna

| Token | Nilai | Penggunaan |
| --- | --- | --- |
| Latar utama | `#0C1429` | Kanvas halaman gelap |
| Permukaan kaca | `rgba(24, 37, 67, 0.72)` | Sidebar dan kartu transparan |
| Garis kaca | `rgba(180, 198, 255, 0.12)` | Stroke kartu dan pemisah |
| Teks utama | `#F1F4FF` | Judul dan informasi utama |
| Teks sekunder | `#96A3C1` | Deskripsi dan label |
| Aksen violet | `#A889FF` | Tombol utama, tren, dan highlight |
| Aksen biru | `#79B7FF` | Informasi akademik |
| Aksen hijau | `#72D9BE` | Status sukses / aktif |
| Aksen jingga | `#FFC47B` | Informasi perhatian |

Efek kaca dibuat dari latar transparan, border tipis, blur latar, gradient ambient, serta bayangan lembut. Informasi tetap memiliki kontras dan tidak mengandalkan efek blur saja.

### Tipografi dan komponen

- Judul: Manrope, bobot 600–800; isi: DM Sans, bobot 400–700.
- Skala: judul halaman 24 px desktop / 21 px mobile; judul panel 13–14 px; teks isi 9–14 px sesuai hierarki dashboard.
- Spasi menggunakan kelipatan 4 px; radius kartu 14 px, kontrol 8–10 px.
- Komponen reusable: sidebar aktif, breadcrumb, tombol primer/sekunder, kartu metrik, status pill, search, filter, tabel, field validasi, toast, modal konfirmasi, dan footer.

## 6. Rancangan data dan ERD sederhana

Data demo utama adalah Siswa; jadwal, guru, kehadiran, dan ringkasan laporan pada versi ini berupa mock statis.

```mermaid
erDiagram
	KELAS ||--o{ SISWA : menampung
	KELAS ||--o{ JADWAL : memiliki
	GURU ||--o{ JADWAL : mengajar
	SISWA ||--o{ KEHADIRAN : memiliki
	SISWA {
		string nis PK
		string nama
		string jenis_kelamin
		date tanggal_lahir
		string telepon_wali
		string alamat
		string id_kelas FK
		date tanggal_daftar
		string status
	}
	KELAS {
		string id_kelas PK
		string nama_kelas
		string tingkat
		string tahun_ajaran
	}
	GURU {
		string id_guru PK
		string nama
		string mata_pelajaran
	}
	JADWAL {
		string id_jadwal PK
		string id_kelas FK
		string id_guru FK
		string mata_pelajaran
		string hari
		string jam_mulai
		string jam_selesai
		string ruang
	}
	KEHADIRAN {
		string id_kehadiran PK
		string nis FK
		date tanggal
		string status
	}
```

## 7. Link desain dan prototipe

Tautan publik belum tersedia karena file proyek Figma/Stitch tidak disertakan. Jangan gunakan tautan contoh sebagai tautan final. Setelah rancangan dibuat dan akses publik diaktifkan, ganti nilai berikut:

- **Figma (publik):** `[tempel tautan prototype Figma di sini]`
- **Stitch (publik):** `[tempel tautan project Stitch di sini]`
- **Embed / screenshot:** `[tambahkan URL embed atau gambar hasil rancangan di sini]`

Rancangan antarmuka implementasi saat ini dapat dijalankan dari `index.html`; bagian tautan eksternal tersebut perlu dilengkapi langsung oleh pemilik akun desain.

## 8. Halaman dan interaksi yang diimplementasikan

| Halaman | Fungsi dan interaksi |
| --- | --- |
| `index.html` | Dashboard metrik, grafik kehadiran, jadwal hari ini, siswa terbaru, dan navigasi responsif. |
| `pages/data-siswa.html` | Tabel data, pencarian nama/NIS, filter kelas, aksi edit/hapus, dan dialog konfirmasi. |
| `pages/form-siswa.html` | Tambah/edit siswa, validasi wajib isi, format NIS, duplikasi NIS, dan penyimpanan lokal. |
| `pages/laporan.html` | Ringkasan akademik, distribusi siswa per tingkat, aktivitas terbaru, dan cetak browser. |

## 9. Menjalankan demo

Buka `index.html` di browser atau jalankan melalui ekstensi Live Server. Tidak diperlukan instalasi paket maupun server backend. Google Fonts memerlukan koneksi internet; jika offline, browser menggunakan font sans-serif cadangan. Data siswa demo tersimpan per browser pada `localStorage`.
