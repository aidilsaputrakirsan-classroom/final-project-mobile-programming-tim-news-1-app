# 📚 Panduan Fitur Edukasi Kepenulisan

## 🎯 Overview
Fitur ini memungkinkan Super Admin membuat konten edukasi kepenulisan yang dikelompokkan berdasarkan **jenis karya sastra**. Author dapat melihat materi edukasi dengan UI yang menarik seperti Ruangguru.

---

## 🗄️ Setup Database (Supabase)

### 1. Jalankan Migration SQL
Buka **Supabase SQL Editor** dan jalankan script berikut:

```sql
-- Tambahkan kolom 'jenis' ke tabel education
ALTER TABLE education ADD COLUMN IF NOT EXISTS jenis TEXT DEFAULT 'Umum';

-- Update data yang sudah ada
UPDATE education SET jenis = 'Umum' WHERE jenis IS NULL;

-- Buat index untuk performa
CREATE INDEX IF NOT EXISTS idx_education_jenis ON education(jenis);
```

### 2. Verifikasi Struktur Tabel
Pastikan tabel `education` memiliki kolom:
- `id` (uuid, primary key)
- `title` (text)
- `content` (text)
- `jenis` (text) ← **KOLOM BARU**
- `created_at` (timestamp)

---

## 🎨 Jenis Karya Sastra & Warna

Sistem menggunakan 7 jenis dengan color palette yang konsisten:

| Jenis | Warna | Hex Code |
|-------|-------|----------|
| Novel | Pink | `#e95094` |
| Cerpen | Biru | `#426cb7` |
| Prosa | Ungu | `#8e5dbf` |
| Puisi | Hijau | `#48ae4e` |
| Pantun | Kuning | `#d9bd3e` |
| Syair | Cyan | `#3c9acb` |
| Umum | Pink Muda | `#e8a4c0ff` |

---

## 👨‍💼 Cara Penggunaan (Super Admin)

### Membuat Konten Edukasi

1. Buka **Super Admin Dashboard** → **Konten Edukasi**
2. Isi form:
   - **Judul**: Judul materi edukasi
   - **Jenis**: Pilih salah satu jenis (Novel, Cerpen, Puisi, dll)
   - **Konten**: Tulis materi menggunakan Rich Text Editor
3. Klik **Tambah Edukasi**

### Fitur Rich Text Editor
- **Bold**, *Italic*, Underline, ~~Strikethrough~~
- Bullet lists & Numbered lists
- Insert links
- Undo/Redo

---

## 👨‍🎨 Cara Melihat (Author)

### UI Seperti Ruangguru

Di **Home Author Screen**, klik tombol menu (☰) untuk membuka sidebar. Anda akan melihat:

#### 1. **Grouping by Jenis**
Setiap jenis ditampilkan dengan:
- **Header card berwarna** sesuai jenis
- **Icon** buku
- **Badge jumlah** materi (contoh: "5 materi")

#### 2. **Card Materi**
Setiap materi ditampilkan dengan:
- **Nomor urut** dalam lingkaran berwarna
- **Judul** dengan warna sesuai jenis
- **Preview konten** (3 baris)
- **Border kiri** berwarna sesuai jenis

#### 3. **Visual Example**
```
┌─────────────────────────────────┐
│ 📖 Puisi          [5 materi]    │ ← Header (hijau)
├─────────────────────────────────┤
│ ① Pengenalan Puisi              │ ← Card 1
│   Puisi adalah karya sastra...  │
├─────────────────────────────────┤
│ ② Struktur Puisi Modern         │ ← Card 2
│   Struktur puisi terdiri...     │
└─────────────────────────────────┘

┌─────────────────────────────────┐
│ 📖 Novel          [3 materi]    │ ← Header (pink)
├─────────────────────────────────┤
│ ① Menulis Novel Remaja          │ ← Card 1
│   Tips menulis novel yang...    │
└─────────────────────────────────┘
```

---

## 🔍 Fitur yang Ditambahkan

### 1. **Database**
- ✅ Kolom `jenis` di tabel `education`
- ✅ Index untuk performa query
- ✅ Default value `'Umum'`

### 2. **Super Admin**
- ✅ Dropdown pemilihan jenis
- ✅ Color palette konsisten
- ✅ Rich text editor
- ✅ Preview dengan badge jenis

### 3. **Author UI**
- ✅ Grouping otomatis by jenis
- ✅ Card header dengan jumlah materi
- ✅ Nomor urut per jenis
- ✅ Color coding konsisten
- ✅ Border & badge berwarna
- ✅ Elevation & shadow (modern)

---

## 🚀 Keunggulan UI

### Seperti Ruangguru:
1. **Visual Hierarchy** - Header jelas dengan badge jumlah
2. **Color Psychology** - Warna konsisten per kategori
3. **Easy Scanning** - Nomor urut memudahkan navigasi
4. **Modern Design** - Elevation, shadow, rounded corners
5. **Information Density** - Preview singkat tanpa overload

---

## 📝 Troubleshooting

### Kolom `jenis` tidak ditemukan
**Solusi**: Jalankan migration SQL di Supabase SQL Editor

### Data lama tidak punya jenis
**Solusi**: Otomatis ter-assign ke "Umum" saat migration

### Warna tidak muncul
**Solusi**: Pastikan nilai `jenis` sesuai dengan: Novel, Cerpen, Prosa, Puisi, Pantun, Syair, atau Umum (case-sensitive)

---

## 🎓 Best Practices

1. **Konsistensi**: Gunakan jenis yang sama untuk topik serupa
2. **Judul Deskriptif**: Buat judul yang jelas dan menarik
3. **Preview Friendly**: Tulis paragraf pembuka yang menarik
4. **Grouping**: Buat minimal 2-3 materi per jenis agar terlihat rapi

---

**Happy Teaching! 🎉**
