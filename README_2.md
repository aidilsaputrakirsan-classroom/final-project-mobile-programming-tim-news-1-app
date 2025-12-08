# SCRIPTO - Platform Menulis dan Berbagi Karya Literasi

![React Native](https://img.shields.io/badge/React_Native-0.76-61DAFB?style=flat&logo=react&logoColor=white)
![Expo](https://img.shields.io/badge/Expo-52.0-000020?style=flat&logo=expo&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5.3-3178C6?style=flat&logo=typescript&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-2.39-3ECF8E?style=flat&logo=supabase&logoColor=white)

## Deskripsi Proyek

**Scripto** adalah platform mobile berbasis React Native yang dirancang untuk:
- **Author**: Menulis, mempublikasikan, dan mempromosikan karya sastra
- **Reader**: Menemukan dan membaca berbagai karya literasi
- **Super Admin**: Monitoring dan moderasi konten platform

Platform ini mendukung berbagai jenis karya seperti Novel, Cerpen, Puisi, Pantun, Syair, dan Prosa dengan fitur gamification, notifikasi real-time, dan sistem follow.

---

## Fitur Utama (Yang Benar-Benar Ada)

### Untuk Author

#### Manajemen Konten
- **Menulis Karya** dengan rich text editor (HTML)
- **Dual Writing Mode**: 
  - **Chapter Mode**: Karya dibagi per bab (untuk Novel, Cerpen panjang)
  - **Single Mode**: Satu halaman penuh (untuk Puisi, Pantun, Syair)
- **Draft & Publish**: Simpan draft atau publish langsung
- **Edit & Archive**: Edit karya melalui arsip
- **Cover Upload**: Upload gambar cover dari galeri/kamera
- **Kategori & Genre**: Pilih jenis (Novel/Cerpen/dll) dan kategori (Horor, Romansa, dll)

#### Promosi
- **Create Promotion**: Buat promosi untuk karya dengan cover dan deskripsi HTML
- **Promotion Dashboard**: Lihat promosi dengan likes dan saves terbanyak per jenis

#### Library Author
- **Perpustakaan**: Lihat semua karya published dengan filter jenis dan kategori
- **Stats Count**: Badge ❤️ (liked) dan 📚 (saved) di header menampilkan jumlah karya yang user like/save

#### Gamification
- **Point System**:
  - +5 poin untuk Unggah Karya Baru
  - +5 poin untuk Buat Draft
  - +5 poin untuk Perbaiki Draft (edit)
  - +5 poin untuk Buat Promosi
- **Level System**: Level up setiap 50 poin
- **Progress Bar**: Visualisasi progress menuju level berikutnya

#### Interaksi Sosial
- **Follow System**: Follow author lain
- **Follower/Following List**: Lihat daftar followers dan following
- **Public Profile**: Profile author dengan statistik dan karya
- **Notifications**: Notifikasi saat ada yang follow dengan badge counter

#### Profile & Settings
- **Edit Profile**: Ubah username, pen name, bio, foto profil
- **Dark Mode**: Toggle tema gelap/terang
- **Change Password**: Ubah password
- **Logout**: Keluar dari akun

---

### Untuk Reader (Guest/Tanpa Login)

#### Homepage
- **Promotion Feed**: Lihat semua promosi karya terbaru
- **Like & Save Stats**: Hanya melihat jumlah, tidak bisa like/save
- **Author Profile**: Klik nama author untuk lihat profil (tanpa bisa follow)

#### Library
- **Perpustakaan**: Browse karya dengan filter jenis dan kategori
- **Search**: Cari karya berdasarkan keyword
- **Recommended & Popular**: Lihat karya berdasarkan saves dan likes
- **Icon ❤️ dan 📚**: Ada di header tapi tanpa badge count

#### Content Detail
- **View Content**: Lihat detail karya dan deskripsi
- **Stats Display**: Melihat jumlah likes dan saves (tanpa tombol aksi)
- **Read Restriction**: Alert "Login Required" saat coba baca

#### Profile & Settings
- **Profile Screen**: Menampilkan icon lock dan tombol "Login Sekarang"
- **Settings**: Dark mode, laporkan kendala, versi app, logout

---

### Untuk Super Admin

#### Dashboard & Analytics
- **Super Admin Dashboard**: Overview statistik platform
- **All Works**: Monitoring semua karya published
- **All Promotions**: Monitoring semua promosi
- **All Authors**: Daftar semua author dengan statistik

#### Education Management
- **Education Screen**: Kelola konten edukasi dan artikel
- **Create/Edit Education**: Buat atau edit materi pembelajaran

---

## Tech Stack

### Frontend
- **React Native 0.76** - Framework mobile
- **Expo 54.0** - Development platform
- **TypeScript 5.3** - Type safety
- **React Navigation 7.x** - Navigation (Stack, Tab, Native Stack)

### Backend & Database
- **Supabase** - Backend as a Service
  - PostgreSQL Database
  - Authentication (Email/Password)
  - Row Level Security (RLS)
  - Storage (untuk gambar)
  - Real-time (untuk notifikasi)

### UI & Styling
- **@expo/vector-icons** - Ionicons untuk semua icon
- **expo-linear-gradient** - Gradient backgrounds
- **react-native-render-html** - Render HTML content
- **@react-native-community/datetimepicker** - Date picker
- **expo-image-picker** - Upload foto

### State Management
- **React Context API** - ThemeContext untuk dark mode
- **AsyncStorage** - Local storage untuk search history

---

## Instalasi & Setup

### 1. Clone Repository
```bash
git clone https://github.com/aidilsaputrakirsan-classroom/final-project-mobile-programming-tim-news-1-app.git
cd final-project-mobile-programming-tim-news-1-app
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Setup Supabase

#### a. Buat Project di Supabase
1. Login ke https://supabase.com
2. Create New Project
3. Copy **Project URL** dan **anon public key**

#### b. Update Konfigurasi
Edit file `src/services/supabase.ts`:
```typescript
const SUPABASE_URL = 'https://your-project.supabase.co';
const SUPABASE_ANON_KEY = 'your-anon-key';
```

#### c. Setup Database Tables

Jalankan SQL berikut di Supabase SQL Editor:

**1. Table Users**
```sql
CREATE TABLE users (
  user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  role TEXT NOT NULL DEFAULT 'author' CHECK (role IN ('author', 'reader', 'super admin')),
  username TEXT UNIQUE NOT NULL,
  email TEXT UNIQUE NOT NULL,
  bio TEXT,
  pen_name TEXT,
  profile_image TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  points INTEGER DEFAULT 0,
  password TEXT
);

ALTER TABLE users ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public profiles viewable" ON users FOR SELECT USING (true);
CREATE POLICY "Users update own profile" ON users FOR UPDATE USING (auth.uid() = user_id);
```

**2. Table Content**
```sql
CREATE TABLE content (
  id_content UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  id_author UUID REFERENCES users(user_id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  jenis TEXT NOT NULL,
  kategori TEXT[],
  description TEXT,
  fill TEXT,
  cover_image TEXT,
  status TEXT DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'archived')),
  writing_mode TEXT DEFAULT 'chapters' CHECK (writing_mode IN ('chapters', 'single')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

ALTER TABLE content ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Published content viewable" ON content FOR SELECT 
  USING (status = 'published' OR auth.uid() = id_author);
CREATE POLICY "Authors insert own content" ON content FOR INSERT 
  WITH CHECK (auth.uid() = id_author);
CREATE POLICY "Authors update own content" ON content FOR UPDATE 
  USING (auth.uid() = id_author);
CREATE POLICY "Authors delete own content" ON content FOR DELETE 
  USING (auth.uid() = id_author);
```

**3. Table Promotion**
```sql
CREATE TABLE promotion (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  id_author UUID REFERENCES users(user_id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  jenis TEXT NOT NULL,
  genre TEXT[],
  category TEXT,
  description TEXT,
  cover_image_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

ALTER TABLE promotion ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Promotions viewable by all" ON promotion FOR SELECT USING (true);
CREATE POLICY "Authors insert promotions" ON promotion FOR INSERT 
  WITH CHECK (auth.uid() = id_author);
CREATE POLICY "Authors update promotions" ON promotion FOR UPDATE 
  USING (auth.uid() = id_author);
```

**4. Table Notifications**
```sql
CREATE TABLE notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  id_user UUID REFERENCES users(user_id) ON DELETE CASCADE,
  id_author UUID REFERENCES users(user_id) ON DELETE CASCADE,
  type TEXT NOT NULL,
  message TEXT NOT NULL,
  is_read BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Insert notifications" ON notifications FOR INSERT WITH CHECK (true);
CREATE POLICY "Users view own notifications" ON notifications FOR SELECT 
  USING (auth.uid() = id_user);
CREATE POLICY "Users update own notifications" ON notifications FOR UPDATE 
  USING (auth.uid() = id_user) WITH CHECK (auth.uid() = id_user);
```

**5. Table Follows**
```sql
CREATE TABLE follows (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  id_follower UUID REFERENCES users(user_id) ON DELETE CASCADE,
  id_following UUID REFERENCES users(user_id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(id_follower, id_following),
  CHECK (id_follower != id_following)
);

ALTER TABLE follows ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Follows viewable" ON follows FOR SELECT USING (true);
CREATE POLICY "Users can follow" ON follows FOR INSERT 
  WITH CHECK (auth.uid() = id_follower);
CREATE POLICY "Users can unfollow" ON follows FOR DELETE 
  USING (auth.uid() = id_follower);
```

**6. Table Content Likes & Saves**
```sql
CREATE TABLE content_likes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  id_content UUID REFERENCES content(id_content) ON DELETE CASCADE,
  id_user UUID REFERENCES users(user_id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(id_content, id_user)
);

CREATE TABLE content_saves (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  id_content UUID REFERENCES content(id_content) ON DELETE CASCADE,
  id_user UUID REFERENCES users(user_id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(id_content, id_user)
);

ALTER TABLE content_likes ENABLE ROW LEVEL SECURITY;
ALTER TABLE content_saves ENABLE ROW LEVEL SECURITY;

CREATE POLICY "View likes" ON content_likes FOR SELECT USING (true);
CREATE POLICY "Users like" ON content_likes FOR INSERT WITH CHECK (auth.uid() = id_user);
CREATE POLICY "Users unlike" ON content_likes FOR DELETE USING (auth.uid() = id_user);

CREATE POLICY "View saves" ON content_saves FOR SELECT USING (true);
CREATE POLICY "Users save" ON content_saves FOR INSERT WITH CHECK (auth.uid() = id_user);
CREATE POLICY "Users unsave" ON content_saves FOR DELETE USING (auth.uid() = id_user);
```

**7. Table Promotion Likes & Saves**
```sql
CREATE TABLE promotion_likes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  id_promotion UUID REFERENCES promotion(id) ON DELETE CASCADE,
  id_user UUID REFERENCES users(user_id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(id_promotion, id_user)
);

CREATE TABLE promotion_saves (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  id_promotion UUID REFERENCES promotion(id) ON DELETE CASCADE,
  id_user UUID REFERENCES users(user_id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(id_promotion, id_user)
);

ALTER TABLE promotion_likes ENABLE ROW LEVEL SECURITY;
ALTER TABLE promotion_saves ENABLE ROW LEVEL SECURITY;

CREATE POLICY "View promo likes" ON promotion_likes FOR SELECT USING (true);
CREATE POLICY "Users like promos" ON promotion_likes FOR INSERT WITH CHECK (auth.uid() = id_user);
CREATE POLICY "Users unlike promos" ON promotion_likes FOR DELETE USING (auth.uid() = id_user);

CREATE POLICY "View promo saves" ON promotion_saves FOR SELECT USING (true);
CREATE POLICY "Users save promos" ON promotion_saves FOR INSERT WITH CHECK (auth.uid() = id_user);
CREATE POLICY "Users unsave promos" ON promotion_saves FOR DELETE USING (auth.uid() = id_user);
```

**8. Auto-create User Function**
```sql
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
DECLARE
  user_role TEXT := 'author';
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.users WHERE user_id = NEW.id) THEN
    IF NEW.email LIKE '%scriptomin.ac.id%' THEN
      user_role := 'super admin';
    END IF;
    
    INSERT INTO public.users (user_id, email, role, username)
    VALUES (NEW.id, NEW.email, user_role, split_part(NEW.email, '@', 1));
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
```

#### d. Setup Storage Bucket
1. Buka **Storage** di Supabase Dashboard
2. Create bucket: `content-images` (public)
3. Create folders:
   - `covers/` - untuk cover karya
   - `promotions/` - untuk cover promosi
   - `profiles/` - untuk foto profil

### 4. Jalankan Aplikasi
```bash
npm start atau npx expo start
# Atau
npx expo start
```

Scan QR code dengan Expo Go app di smartphone Anda.

---

## 🎭 Role & Permissions

| Role | Akses | Fitur Khusus |
|------|-------|--------------|
| **Author** | Full access untuk kreasi konten | Menulis, promosi, gamification, notifikasi |
| **Reader** | Read-only, tanpa login | Browse karya, lihat stats (tidak bisa like/save) |
| **Super Admin** | Monitoring & moderasi | Dashboard, manage users, education |

---

## Struktur Navigasi

### Author Tab Navigator
```
Beranda (HomeAuthorScreen)
Perpustakaan (AuthorLibraryScreen)
Karya (CreativeScreen) - Floating button
Akun (ProfileScreen)
Pengaturan (SettingScreen)
```

### Reader Tab Navigator
```
Homepage (HomepageReaderScreen)
Library (LibraryReaderScreen via LibraryStackNavigator)
Profile (ProfileReaderScreen)
Settings (SettingsReaderScreen)
```

### Super Admin Tab Navigator
```
Dashboard (SuperAdminScreen)
Works (SuperAdminAllWorksScreen)
Promotions (SuperAdminAllPromotionsScreen)
Authors (SuperAdminAllAuthorsScreen)
Education (SuperAdminEducationScreen)
Profile (SuperAdminProfileScreen)
```

---

## Troubleshooting Umum

### 1. Notification tidak masuk ke database
**Penyebab**: RLS policy untuk INSERT notifications salah
**Solusi**: 
```sql
-- Policy yang BENAR
CREATE POLICY "ins_notif" ON notifications FOR INSERT WITH CHECK (true);

-- Bukan USING (auth.uid() = id_user) karena user yang insert bukan recipient
```

### 2. Reader bisa like/save (seharusnya tidak)
**Penyebab**: Conditional rendering berdasarkan `userId` salah
**Solusi**: 
- Reader screen tidak boleh fetch userId
- Set `userId = null` dan counts = 0
- Badge hanya muncul jika `userId && count > 0`

### 3. Dark mode tidak persist setelah reload
**Penyebab**: Theme state tidak disimpan ke AsyncStorage
**Solusi**: Simpan theme preference saat toggle

### 4. Follow action berhasil tapi notifikasi tidak dibuat
**Penyebab**: 
1. RLS policy notification salah
2. Error handling di followService tidak proper
**Solusi**:
- Gunakan `WITH CHECK (true)` untuk INSERT
- Tambahkan try-catch dan console.log
- Check apakah `id_author` dan `id_follower` valid

### 5. Header library menampilkan stats untuk reader
**Penyebab**: Fetching likes/saves count meskipun user adalah reader
**Solusi**: 
- Jangan fetch counts di `fetchAllContent()` untuk reader screen
- Set `userLikedCount` dan `userSavedCount` selalu 0
- Conditional: `{userId && count > 0 && <Badge />}`

---

## Database Schema ERD

```
users (author/reader/super admin)
  |
  ├─ content (karya)
  |    ├─ content_likes
  |    └─ content_saves
  |
  ├─ promotion
  |    ├─ promotion_likes
  |    └─ promotion_saves
  |
  ├─ notifications (recipient & actor)
  |
  └─ follows (follower & following)
```

## Best Practices

---

## Testing Checklist

### Author Flow
- [ ] Register & Login
- [ ] Create content (chapter & single mode)
- [ ] Edit publish content via archive
- [ ] Draft dan Archieve Content
- [ ] Create promotion
- [ ] Like & save content/promotion
- [ ] Follow other author
- [ ] Receive follow notification
- [ ] Check gamification points
- [ ] ViewBI Dashboard
- [ ] View public profile
- [ ] Dark mode toggle

### Reader Flow
- [ ] Browse homepage (promotions)
- [ ] Browse library (content)
- [ ] Search content
- [ ] View content detail
- [ ] See stats without like/save buttons
- [ ] Alert when try to read
- [ ] No badge count in library header
- [ ] Dark mode toggle
- [ ] Logout to login screen

### Super Admin Flow
- [ ] Login dengan email @scriptomin.ac.id
- [ ] View dashboard stats
- [ ] Browse all works
- [ ] Browse all promotions
- [ ] Browse all authors
- [ ] Manage education content

---

## Lampiran Screenshot

### Autentikasi & Landing
<img src="./LandingScreen.png" width="200" alt="Landing Screen">

<img src="./AutentikasiScreen.png" width="200" alt="Autentikasi">

---

### Home & Dashboard

<img src="./HomeAuthorScreen.jpg" width="200" alt="Home Author">

<img src="./Gamifikasi.jpg" width="200" alt="Gamifikasi">

<img src="./BIDashboard.jpg" width="200" alt="BI Dashboard">

<img src="./HomeReaderScreen.jpg" width="200" alt="Home Reader">

---

### Library & Perpustakaan

<img src="./LibraryAuthorScreen.jpg" width="200" alt="Library Author">

<img src="./AllContentScreen.jpg" width="200" alt="All Content">

<img src="./FilteringLikeSaveScreen.jpg" width="200" alt="Filtering Like/Save">

<img src="./FilterringAuthorScreen.jpg" width="200" alt="Filtering Author">

---

### Writing & Creative

<img src="./CreativeScreen.jpg" width="200" alt="Creative Screen">

<img src="./WritingScreen.jpg" width="200" alt="Writing Screen">

<img src="./WritingModePopUp.jpg" width="200" alt="Writing Mode PopUp">

---

### Content Management

<img src="./DraftScreen.jpg" width="200" alt="Draft Screen">

<img src="./ArchiveScreen.jpg" width="200" alt="Archive Screen">

---

###  Profile & Settings

<img src="./ProfileScreen.jpg" width="200" alt="Profile Screen">

<img src="./SettingScreen.jpg" width="200" alt="Setting Screen">

<img src="./DarkMode.jpg" width="200" alt="Dark Mode">

## Screenshots Role Reader

### Homepage Reader
<img src="./HomeReaderScreen.jpg" width="200" alt="Homepage Reader">


### Perpustakaan Reader
<img src="./Perpustakaan Reader.jpg" width="200" alt="Perpustakaan Reader">
*

### Filter Perpustakaan
<img src="./Filter Perpustakaan Reader.jpg" width="200" alt="Filter Perpustakaan Reader">


### Profil Reader
<img src="./Profil Reader.jpg" width="200" alt="Profil Reader">


### Pengaturan Reader
<img src="./Pengaturan Reader.jpg" width="200" alt="Pengaturan Reader">

---

## Screenshots Role Super Admin

### Dashboard Super Admin (Light Mode)
<img src="./Dashboard Super Admin.jpg" width="200" alt="Dashboard Super Admin">

### Dashboard Super Admin (Dark Mode)
<img src="./Mode Gelap Super Admin.jpg" width="200" alt="Mode Gelap Super Admin">

### All Authors Management
<img src="./All Authors.jpg" width="200" alt="All Authors">

### All Works Management
<img src="./All Works.jpg" width="200" alt="All Works">

### All Promotions Management
<img src="./All Promotions.jpg" width="200" alt="All Promotions">

### Education Management
<img src="./Edukasi Admin.jpg" width="200" alt="Edukasi Admin">


### Profil Super Admin
<img src="./Profil Admin.jpg" width="200" alt="Profil Admin">

---

### Database Schema

![Database Schema](./Database.png)

---

---

## 📄 Lisensi
---

**Dibuat oleh Tim News 1 - Final Project Mobile Programming** 🎓
