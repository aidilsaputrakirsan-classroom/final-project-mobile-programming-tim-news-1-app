# 📢 SISTEM PROMOSI SCRIPTO - Panduan Lengkap

## 🎯 Overview
Sistem promosi memungkinkan penulis untuk mempromosikan karya mereka dalam feed Instagram-style dengan fitur like, save, dan sidebar news.

---

## 📁 File Structure

```
src/
├── services/
│   └── promotionService.ts       # Service layer (CRUD, like, save)
├── screens/author/
│   ├── HomeAuthorScreen.tsx      # Feed dengan sidebar news
│   └── CreatePromotionScreen.tsx # Form buat promosi baru
└── navigation/
    └── AppNavigator.tsx          # Routes (sudah diupdate)

docs/
└── promotion-schema.sql          # Database schema lengkap
```

---

## 🗄️ STEP 1: Database Migration

### Jalankan SQL di Supabase Dashboard:

1. **Buka Supabase Dashboard** → Pilih project Anda
2. **Klik "SQL Editor"** di sidebar kiri
3. **Klik "New query"**
4. **Copy semua isi file** `docs/promotion-schema.sql`
5. **Paste** di SQL Editor
6. **Klik "Run"** (atau tekan `Ctrl+Enter`)

### Yang Akan Dibuat:

✅ **3 Tabel:**
- `promotion` - Data promosi (title, category, description, cover, counts)
- `promotion_likes` - Many-to-many likes
- `promotion_saves` - Many-to-many saves

✅ **5 Indexes** untuk performa query

✅ **6 RLS Policies:**
- Anyone view promotions
- Author CRUD own promotions
- Users like/save promotions

✅ **3 Trigger Functions:**
- Auto-update `likes_count` saat INSERT/DELETE like
- Auto-update `saves_count` saat INSERT/DELETE save
- Auto-update `updated_at` saat UPDATE promotion

✅ **1 RPC Function:**
- `increment_promotion_views(promotion_id)` untuk tracking views

✅ **2 Helper Functions:**
- `user_liked_promotion(promotion_id, user_id)` 
- `user_saved_promotion(promotion_id, user_id)`

✅ **1 View:**
- `promotion_with_author` untuk JOIN dengan users table

---

## 📦 STEP 2: Supabase Storage Setup

### Buat Bucket untuk Cover Images:

1. **Buka Supabase Dashboard** → Pilih project
2. **Klik "Storage"** di sidebar
3. **Klik "Create new bucket"**
4. **Nama:** `content-covers`
5. **Public:** ✅ **Centang** (agar gambar bisa diakses publik)
6. **Klik "Create bucket"**

### Set Storage Policy (Public Read):

```sql
-- Jalankan di SQL Editor
CREATE POLICY "Public Access"
ON storage.objects FOR SELECT
USING ( bucket_id = 'content-covers' );

CREATE POLICY "Authenticated users can upload"
ON storage.objects FOR INSERT
WITH CHECK ( bucket_id = 'content-covers' AND auth.role() = 'authenticated' );
```

---

## 🚀 STEP 3: Install Dependencies (Jika Belum Ada)

```bash
npm install react-native-pell-rich-editor
npm install expo-image-picker
npm install @react-native-picker/picker
```

---

## 🔑 STEP 4: News API Setup (OPSIONAL)

### Cara Mendapatkan API Key:

1. **Daftar gratis** di https://newsapi.org
2. **Verifikasi email** Anda
3. **Copy API Key** dari dashboard
4. **Ganti API key** di `HomeAuthorScreen.tsx` baris **67**:

```typescript
// Baris 67
const API_KEY = 'GANTI_DENGAN_API_KEY_ANDA_DI_SINI';
```

### Alternatif: Gunakan Dummy Data

Jika tidak mau pakai News API, **uncomment dummy data** di baris 72-81 (sudah ada fallback).

---

## ✅ STEP 5: Testing Checklist

### 5.1 Test Database:
```sql
-- Di Supabase SQL Editor, test query berikut:
SELECT * FROM promotion;
SELECT * FROM promotion_with_author;
SELECT * FROM promotion_likes;
SELECT * FROM promotion_saves;
```

### 5.2 Test Create Promotion:
1. **Login** sebagai author
2. **Tap FAB button** (tombol + merah di kanan bawah)
3. **Upload cover image** (16:9 landscape)
4. **Isi judul** (contoh: "Novel Fantasi Terbaru")
5. **Pilih kategori** (Novel/Cerpen/Puisi/dll)
6. **Tulis deskripsi** dengan rich editor
7. **Tap "Publikasikan Promosi"**
8. **Verifikasi:** Promosi muncul di feed

### 5.3 Test Like/Save:
1. **Scroll feed** di HomeAuthorScreen
2. **Tap icon ❤️** untuk like
3. **Verifikasi:** Counter bertambah, icon berubah merah
4. **Tap icon 💾** untuk save
5. **Verifikasi:** Counter bertambah, icon berubah solid

### 5.4 Test Pull-to-Refresh:
1. **Tarik ke bawah** di feed
2. **Lepas** untuk refresh
3. **Verifikasi:** Data ter-refresh

---

## 🐛 Troubleshooting

### Error: "relation promotion does not exist"
❌ **Masalah:** SQL migration belum dijalankan  
✅ **Solusi:** Jalankan `docs/promotion-schema.sql` di Supabase SQL Editor

### Error: "Failed to upload image"
❌ **Masalah:** Bucket `content-covers` belum dibuat atau tidak public  
✅ **Solusi:** 
1. Buat bucket di Supabase Storage
2. Set bucket ke **Public**
3. Tambahkan storage policy (lihat Step 2)

### Error: "Permission denied for table promotion"
❌ **Masalah:** RLS policies belum aktif  
✅ **Solusi:** Pastikan SQL migration sudah dijalankan lengkap (policies ada di bawah)

### News sidebar kosong
❌ **Masalah:** News API key belum di-set  
✅ **Solusi:** 
- **Opsi 1:** Set API key dari newsapi.org (Step 4)
- **Opsi 2:** Biarkan kosong (fallback ke dummy data)

### Like/Save tidak update
❌ **Masalah:** Trigger functions tidak jalan  
✅ **Solusi:** 
1. Cek trigger ada: `SELECT * FROM pg_trigger WHERE tgname LIKE 'trigger_update%';`
2. Re-run SQL section 6 (Trigger Functions)

---

## 📊 Database Schema Diagram

```
┌─────────────────┐
│     users       │
│─────────────────│
│ user_id (PK)    │◄──┐
│ pen_name        │   │
│ profile_image   │   │
└─────────────────┘   │
                      │
                      │
┌─────────────────────┼───────────────────┐
│    promotion        │                   │
│─────────────────────│                   │
│ id_promotion (PK)   │                   │
│ id_author (FK)      │───────────────────┘
│ title               │
│ category            │
│ description         │
│ cover_image         │
│ likes_count         │◄──────────┐
│ saves_count         │◄────┐     │
│ views_count         │     │     │
│ created_at          │     │     │
│ updated_at          │     │     │
└─────────────────────┘     │     │
         ▲                  │     │
         │                  │     │
         │                  │     │
┌────────┴──────────────┐   │     │
│  promotion_saves      │   │     │
│───────────────────────│   │     │
│ id (PK)               │   │     │
│ id_promotion (FK)     │───┘     │
│ id_user (FK)          │◄──┐     │
│ created_at            │   │     │
└───────────────────────┘   │     │
                            │     │
┌───────────────────────┐   │     │
│  promotion_likes      │   │     │
│───────────────────────│   │     │
│ id (PK)               │   │     │
│ id_promotion (FK)     │───┘     │
│ id_user (FK)          │◄────────┘
│ created_at            │
└───────────────────────┘
```

---

## 🎨 Fitur yang Sudah Diimplementasi

| Fitur | Status | File |
|-------|--------|------|
| Database schema | ✅ | `docs/promotion-schema.sql` |
| Service layer | ✅ | `src/services/promotionService.ts` |
| Home feed layout | ✅ | `src/screens/author/HomeAuthorScreen.tsx` |
| Create promotion form | ✅ | `src/screens/author/CreatePromotionScreen.tsx` |
| Like functionality | ✅ | Service + UI + Trigger |
| Save functionality | ✅ | Service + UI + Trigger |
| Views tracking | ✅ | RPC function + Service |
| News API sidebar | ✅ | With fallback dummy data |
| Image upload | ✅ | Supabase Storage |
| Pull-to-refresh | ✅ | RefreshControl |
| RLS Policies | ✅ | Author CRUD, Users like/save |
| Auto-update counts | ✅ | PostgreSQL Triggers |

---

## 🔮 Fitur Future (Belum Diimplementasi)

- 💬 **Comment System** - Tabel `promotion_comments`
- 🔔 **Notifications** - Real-time notif saat dapat like
- 📈 **Analytics** - Dashboard views/likes per hari
- 🔍 **Search & Filter** - Search by title/category
- 🏆 **Trending** - Sort by likes_count DESC
- 📱 **Share to Social Media** - Share ke Instagram/Twitter

---

## 📞 Contact & Support

Jika ada error atau butuh bantuan:
1. **Cek error di VS Code "PROBLEMS" tab**
2. **Cek console log di terminal** (`expo start`)
3. **Cek Supabase logs** di dashboard

---

## ✨ Selamat! Sistem Promosi Siap Digunakan! 🎉

-- Error Expo Go
# 🚨 CARA MENGATASI WHITESCREEN DI HP

## ❌ Masalah:
- Whitescreen + loading biru terus di HP
- Asset icon.png tidak ditemukan
- Port 8081 sudah dipakai

---

## ✅ SOLUSI LENGKAP (Step by Step):

### **STEP 1: Stop Expo yang Sedang Jalan**

Di terminal yang sedang jalan Expo, tekan:
```
Ctrl + C
```

Tunggu sampai proses berhenti (muncul PS prompt lagi).

---

### **STEP 2: Clear Cache & Restart**

Copy paste command ini di terminal PowerShell:

```powershell
cd "D:\KULIAH\SEMESTER 5\final-project-mobile-programming-tim-news-1-app"
npx expo start -c --tunnel
```

**Penjelasan flag:**
- `-c` atau `--clear` → Clear cache (hapus file temporary)
- `--tunnel` → Pakai ngrok tunnel (bisa akses dari HP tanpa WiFi sama)

---

### **STEP 3: Tunggu Setup Selesai**

Terminal akan menampilkan:
```
Starting Metro Bundler
› Metro waiting on exp://...
› Scan the QR code above with Expo Go (Android) or the Camera app (iOS)
```

**Jika muncul pertanyaan:**
```
? It is recommended to log in with your Expo account
```
**Pilih:** `Proceed anonymously` (pakai arrow keys + Enter)

---

### **STEP 4: Scan QR Code di HP**

1. **Buka Expo Go** di HP
2. **Tap "Scan QR Code"** 
3. **Scan QR code** yang muncul di terminal
4. **Tunggu build** (pertama kali bisa 1-3 menit)

---

## 🔍 TROUBLESHOOTING:

### **1. Masih Whitescreen?**

**Cek Error di Terminal:**
Setelah scan QR code, lihat terminal. Apakah ada error merah?

**Error Umum:**

#### **A. Module Not Found**
```
Error: Unable to resolve module @react-navigation/native
```

**Solusi:**
```powershell
npm install
```

#### **B. Supabase Error**
```
Error: Invalid Supabase URL
```

**Solusi:** Cek file `.env` ada dan isi benar:
```
EXPO_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

#### **C. Database Error**
```
Error: column 'created_at' does not exist
```

**Solusi:** Jalankan SQL migration di Supabase (file `docs/promotion-schema.sql`)

---

### **2. QR Code Tidak Muncul?**

**Solusi 1:** Pakai URL manual
```powershell
npx expo start --tunnel
```

Setelah muncul URL (contoh: `exp://abc-xyz.tunnel.com`), buka **Expo Go** → **Enter URL manually** → Paste URL.

**Solusi 2:** Pakai LAN mode (harus WiFi sama)
```powershell
npx expo start --lan
```

---

### **3. Stuck di Loading Biru?**

**Penyebab:** Database belum dibuat atau RLS policies error

**Solusi:**

1. **Buka Supabase Dashboard**
2. **SQL Editor** → New Query
3. **Copy paste isi file:** `docs/promotion-schema.sql`
4. **Run** (Ctrl+Enter)
5. **Restart app** di HP (shake → reload)

---

### **4. Port 8081 Sudah Dipakai?**

**Pilih Y** untuk pakai port lain (8082, 8083, dll)

Atau **kill process** yang pakai port 8081:
```powershell
# Cari process ID
netstat -ano | findstr :8081

# Kill process (ganti PID dengan angka yang muncul)
taskkill /PID 12345 /F
```

---

### **5. Tunnel Tidak Work?**

**Gejala:**
```
Could not connect to ngrok
Tunnel connection failed
```

**Solusi:**

#### **Opsi A: Pakai LAN Mode**
```powershell
npx expo start --lan
```
- Harus WiFi yang sama antara laptop & HP
- Lebih cepat tapi tidak fleksibel

#### **Opsi B: Pakai Hotspot**
1. Aktifkan **Mobile Hotspot** di laptop
2. Hubungkan HP ke hotspot laptop
3. Jalankan:
```powershell
npx expo start --lan
```

---

## 📱 CARA TEST APLIKASI:

Setelah berhasil buka di HP:

### **1. Test Login**
- Username: (sesuai database Anda)
- Password: (sesuai database Anda)

### **2. Test HomeAuthorScreen**
- Lihat apakah promosi muncul
- Tap hamburger menu (☰) kiri atas
- Lihat sidebar news expand/collapse

### **3. Cek Console Log**
Di terminal laptop, akan muncul log dari HP:
```
✅ News API berhasil, loaded: 8 articles
ℹ️ Loaded promotions: 5 items
```

---

## 🎯 QUICK FIX (Copy Paste):

Jika **semua langkah di atas sudah dicoba** tapi masih error:

```powershell
# 1. Stop Expo (Ctrl+C di terminal yang jalan Expo)

# 2. Reinstall dependencies
cd "D:\KULIAH\SEMESTER 5\final-project-mobile-programming-tim-news-1-app"
rm -rf node_modules
npm install

# 3. Clear Expo cache
npx expo start -c --tunnel

# 4. Scan QR code di HP
```

---

## ✅ CHECKLIST:

Sebelum test di HP, pastikan:
- [ ] File `app.json` sudah tidak ada error icon.png
- [ ] Expo sudah di-stop (Ctrl+C)
- [ ] Clear cache (`-c` flag)
- [ ] Tunnel mode aktif (`--tunnel` flag)
- [ ] **Expo Go** terinstall di HP
- [ ] HP punya koneksi internet stabil

---

## 📞 MASIH ERROR?

**Screenshot error di:**
1. Terminal laptop (pesan error merah)
2. HP (screen yang muncul)

Lalu tunjukkan error tersebut untuk analisis lebih lanjut.

---

**Selamat mencoba!** 🚀
