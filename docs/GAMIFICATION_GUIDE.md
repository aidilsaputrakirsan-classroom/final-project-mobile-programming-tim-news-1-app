# 🎮 Panduan Lengkap Fitur Gamifikasi & BI Dashboard

## ✅ Yang Sudah Dibuat

### 1. **HomeAuthorScreen** (Beranda Author - UI Baru)
**Fitur Utama:**
- ✅ **Gamifikasi Card** dengan level & poin (seperti gambar Anda)
- ✅ **Progress bar** menuju level berikutnya
- ✅ **Notifikasi** di kanan atas (badge merah)
- ✅ **Menu Grid** (3 cards):
  - Berita Terkini → navigasi ke `EducationList`
  - Ragam Ufuk Literasi → buka https://ufukliterasi.com
  - Edukasi → navigasi ke `EducationList`
- ✅ **BI Dashboard** - Top 3 Kategori Promosi berdasarkan jumlah LIKE
- ✅ **Filter chips** (Semua, Novel, Cerpen, dll)
- ✅ **FAB** untuk create promotion

**TANPA Header** - diganti dengan top bar minimalis + notifikasi

---

### 2. **GamificationScreen** (Screen Level & Poin)
**Fitur:**
- ✅ **Candy Crush style** level display
- ✅ **Animasi gradient** per level (10 level total)
- ✅ **Progress bar** dengan persentase
- ✅ **Cara Mendapat Poin:**
  - Posting Karya Baru: +5 poin
  - Membuat Draft: +5 poin
  - Memperbaiki Draft: +5 poin
  - Membuat Promosi: +5 poin
- ✅ **Daftar semua level** dengan warna berbeda
- ✅ **Badge "AKTIF"** untuk level saat ini
- ✅ **Lock icon** untuk level yang belum terbuka

**Navigasi:** Tekan gamification card di Home → masuk ke screen ini

---

### 3. **EducationListScreen** (Perpustakaan Materi Edukasi)
**Fitur:**
- ✅ **Grouping by Jenis** (Novel, Cerpen, Puisi, dll)
- ✅ **Header card berwarna** per jenis dengan badge jumlah materi
- ✅ **Card materi** dengan border kiri berwarna sesuai jenis
- ✅ **Preview konten** (3 baris)
- ✅ **"Baca Selengkapnya"** button

**Navigasi:** Tekan "Edukasi" di menu grid Home → masuk ke screen ini

---

### 4. **EducationDetailScreen** (Detail Materi Edukasi)
**Fitur:**
- ✅ **Header berwarna** sesuai jenis
- ✅ **WebView** untuk render HTML konten
- ✅ **Jenis badge** dengan icon buku
- ✅ **Responsive** HTML content

**Navigasi:** Tekan card materi di EducationList → masuk ke screen ini

---

### 5. **SuperAdminEducationScreen** (Sudah ada, diperbaiki)
**Perbaikan:**
- ✅ **Button "Tambah Edukasi"** sudah berfungsi
- ✅ **Navigasi** dari SuperAdminScreen berfungsi
- ✅ **Insert ke database** berjalan normal
- ✅ **Kolom jenis** tersimpan dengan benar

---

## 🗺️ Alur Navigasi

```
HomeAuthorScreen (Beranda)
├─ Tekan Gamification Card → GamificationScreen
├─ Tekan Menu "Edukasi" → EducationListScreen
│   └─ Tekan Card Materi → EducationDetailScreen
├─ Tekan Menu "Berita Terkini" → EducationListScreen (sama)
├─ Tekan Menu "Ragam Ufuk Literasi" → Browser (ufukliterasi.com)
└─ Tekan FAB → CreatePromotionScreen

SuperAdminScreen
└─ Tekan "Moderasi Konten Edukasi" → SuperAdminEducationScreen
    └─ Tekan "Tambah Edukasi" → Insert ke database
```

---

## 📊 BI Dashboard - Top 3 Promosi

**Cara Kerja:**
1. Fetch semua promosi dari Supabase
2. Sort berdasarkan `likes_count` (descending)
3. Ambil 3 teratas
4. Tampilkan dengan:
   - Badge ranking (#1, #2, #3) dengan warna emas/silver/perunggu
   - Nama author
   - Jenis (dengan color tag)
   - Jumlah like (dengan icon heart)

**Warna Jenis:**
- Syair: Biru (#4285F4)
- Umum: Merah (#EA4335)
- Cerpen: Hijau (#34A853)
- dll (bisa disesuaikan)

---

## 🎯 Sistem Poin & Level

### Perhitungan Poin
| Aktivitas | Poin |
|-----------|------|
| Posting Karya Baru | +5 |
| Membuat Draft | +5 |
| Memperbaiki Draft | +5 |
| Membuat Promosi | +5 |

### Level & Range Poin
| Level | Min Poin | Max Poin | Warna |
|-------|----------|----------|-------|
| 1 | 0 | 50 | Pink |
| 2 | 50 | 150 | Orange |
| 3 | 150 | 300 | Yellow |
| 4 | 300 | 500 | Green |
| 5 | 500 | 800 | Blue |
| 6 | 800 | 1200 | Purple |
| 7 | 1200 | 1700 | Orange |
| 8 | 1700 | 2300 | Red |
| 9 | 2300 | 3000 | Purple |
| 10 | 3000 | ∞ | Gold |

---

## 🔔 Notifikasi

**Lokasi:** Kanan atas HomeAuthorScreen (no header)

**Badge Merah** menampilkan jumlah notifikasi (currently dummy = 2)

**TODO untuk implementasi penuh:**
1. Buat tabel `notifications` di Supabase
2. Insert notifikasi saat:
   - Ada yang like karya/promosi
   - Ada komentar baru
   - Level naik
3. Fetch count notifikasi yang belum dibaca
4. Update badge real-time

---

## 🎨 Color Palette Konsisten

### Jenis Karya Sastra
```javascript
{
  'Novel': '#e95094',
  'Cerpen': '#426cb7',
  'Prosa': '#8e5dbf',
  'Puisi': '#48ae4e',
  'Pantun': '#d9bd3e',
  'Syair': '#3c9acb',
  'Umum': '#e8a4c0ff',
}
```

### Level Gamifikasi
```javascript
Level 1-2: Pink-Red gradient
Level 3: Yellow-Orange gradient  
Level 10: Gold-Orange gradient
```

---

## 📝 TODO - Implementasi Database

### 1. Tabel `user_points` (untuk tracking poin user)
```sql
CREATE TABLE user_points (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(user_id),
  points INT DEFAULT 0,
  level INT DEFAULT 1,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);
```

### 2. Function untuk auto-increment poin
```sql
-- Trigger saat posting karya baru
CREATE OR REPLACE FUNCTION increment_points_on_publish()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE user_points 
  SET points = points + 5,
      level = CASE 
        WHEN points + 5 >= 50 AND points + 5 < 150 THEN 2
        WHEN points + 5 >= 150 AND points + 5 < 300 THEN 3
        -- dst...
        ELSE level
      END,
      updated_at = NOW()
  WHERE user_id = NEW.id_author;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_increment_points_publish
AFTER INSERT ON content
FOR EACH ROW
WHEN (NEW.status = 'published')
EXECUTE FUNCTION increment_points_on_publish();
```

---

## 🚀 Cara Testing

### 1. Test Gamifikasi
1. Buka app sebagai Author
2. Lihat HomeAuthorScreen → ada gamification card dengan Level 1, 60 Poin
3. Tekan card → masuk GamificationScreen
4. Lihat progress bar, cara dapat poin, dan semua level

### 2. Test Edukasi
1. Login sebagai Super Admin
2. SuperAdminScreen → Moderasi Konten Edukasi
3. Tambah beberapa materi dengan jenis berbeda (Novel, Puisi, dll)
4. Logout, login sebagai Author
5. HomeAuthorScreen → Tekan "Edukasi"
6. Lihat materi digroup per jenis dengan card cantik
7. Tekan card materi → lihat detail dengan WebView

### 3. Test BI Dashboard
1. Pastikan ada beberapa promosi di database dengan `likes_count` berbeda
2. Buka HomeAuthorScreen
3. Scroll ke "Top 3 Kategori Promosi"
4. Lihat ranking #1, #2, #3 dengan badge emas/silver/perunggu

### 4. Test Navigasi
1. HomeAuthorScreen → Tekan "Ragam Ufuk Literasi" → buka browser ufukliterasi.com
2. HomeAuthorScreen → Tekan "Berita Terkini" → masuk EducationList
3. HomeAuthorScreen → Notifikasi (badge 2) → TODO: buat screen notifikasi

---

## 🎉 Hasil Akhir

**HomeAuthorScreen sekarang:**
- ✅ TANPA header
- ✅ Notifikasi di kanan atas
- ✅ Gamifikasi card (level & poin) - Candy Crush style
- ✅ Menu grid 3 cards (Berita, Ragam Ufuk, Edukasi)
- ✅ BI Dashboard (Top 3 promosi by likes)
- ✅ Filter chips
- ✅ Sample promotion card
- ✅ FAB untuk create

**Experience seperti:**
- Ruangguru (untuk edukasi)
- Candy Crush (untuk gamifikasi)
- Instagram/Facebook (untuk BI dashboard likes)

---

**Ready to use!** 🚀
