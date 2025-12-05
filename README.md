# SCRIPTO - Platform Menulis dan Berbagi Karya Literasi

![React Native](https://img.shields.io/badge/React_Native-19.1-61DAFB?style=flat&logo=react&logoColor=white)
![Expo](https://img.shields.io/badge/Expo-54.0-000020?style=flat&logo=expo&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6?style=flat&logo=typescript&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-2.78-3ECF8E?style=flat&logo=supabase&logoColor=white)
![License](https://img.shields.io/badge/License-ISC-green.svg)

**Scripto** adalah platform mobile berbasis React Native yang memungkinkan pengarang (author) untuk menulis, mempublikasikan, dan mempromosikan karya kreasi sastra mereka. Selain itu juga memberikan wadah bagi pengarang dalam mendapatkan referensi ide, pengajaran, hingga bersosialisasi dengan sesama pengguna. Platform ini juga memungkinkan pembaca (reader) untuk menemukan, membaca, menyimpan, dan berinteraksi dengan berbagai karya seperti novel, cerpen, puisi, dan syair. Dan pastinya didukung dengan Super Admin yang memiliki tujuan dalam proses pemantauan

## Daftar Isi

- [Fitur Utama](#fitur-utama)
- [Tech Stack](#tech-stack)
- [Persyaratan Sistem](#persyaratan-sistem)
- [Instalasi](#instalasi)
- [Konfigurasi](#konfigurasi)
- [Role & Permissions](#role--permissions)
- [Fitur Berdasarkan Role](#fitur-berdasarkan-role)
- [Struktur Database](#struktur-database)
- [Gamification System](#gamification-system)
- [Notification System](#notification-system)
- [Dark Mode](#dark-mode)
- [Screenshot](#screenshot)
- [Penggunaan](#penggunaan)
- [Deployment](#deployment)
- [Troubleshooting](#troubleshooting)
- [Kontribusi](#kontribusi)
- [Lisensi](#lisensi)

## Fitur Utama

### Manajemen Konten
- ✅ **Menulis Karya** - Author dapat menulis berbagai jenis karya sastra dengan rich text editor
- ✅ **Chapter Management** - Organisasi karya dalam bentuk chapter/bab
- ✅ **Dual Writing Mode** - Mode chapter (bab per bab) dan single (satu halaman)
- ✅ **Draft & Publish** - Simpan sebagai draft atau publish langsung
- ✅ **Edit & Archive** - Edit karya yang sudah dipublikasi atau arsipkan
- ✅ **Cover Image Upload** - Upload gambar cover untuk setiap karya
- ✅ **Genre Categorization** - Kategorisasi karya berdasarkan jenis dan kategori

### Promosi & Marketing
- ✅ **Create Promotion** - Author dapat membuat promosi untuk karya mereka
- ✅ **Promotion Types** - Berbagai jenis promosi untuk jenis dan umum
- ✅ **Rich Text Description** - Deskripsi promosi dengan format HTML
- ✅ **Promotion Analytics** - Tracking likes dan saves
- ✅ **Top Promotions** - Dashboard menampilkan top 3 promosi dengan likes terbanyak per genre dengan BI dashboard

### Interaksi Sosial
- ✅ **Like & Save** - Pembaca dapat like dan save karya/promosi favorit
- ✅ **Follow System** - Follow author favorit untuk update terbaru
- ✅ **Real-time Notifications** - Notifikasi saat ada yang like karya 
- ✅ **Public Profile** - Profil publik author dengan statistik lengkap
- ✅ **View Count** - Tracking jumlah pembaca untuk setiap karya

### Library & Discovery
- ✅ **Homepage Feed** - Discover karya-karya terbaru dari berbagai author
- ✅ **Search & Filter** - Pencarian karya berdasarkan judul, author, atau genre
- ✅ **Search History** - Riwayat pencarian dengan fitur quick access
- ✅ **Library - Liked** - Koleksi karya yang disukai
- ✅ **Library - Saved** - Koleksi karya yang disimpan untuk 
- ✅ **Author's Works** - Lihat semua karya dari author tertentu

### Gamification
- ✅ **Point System** - Dapatkan poin dari 4 aktivitas
- ✅ **Level System** - Level up berdasarkan total poin (50 poin per level)
- ✅ **Achievement Badges** - Badge untuk milestone tertentu
- ✅ **Progress Tracking** - Visualisasi progress menuju level berikutnya

### Edukasi & Referensi
- ✅ **Education Resources** - Artikel dan panduan menulis
- ✅ **News** - Berita terkini dalam penulisan
- ✅ **News Feed** - Berita terkini seputar dunia literasi

### Administrasi (Super Admin)
- ✅ **Analytics Dashboard** - Statistik platform secara keseluruhan
- ✅ **Education Management** - Kelola konten edukasi dan referensi

### Fitur Modern
- ✅ **Dark Mode** - Dukungan tema gelap dan terang dengan auto-switch
- ✅ **Real-time Sync** - Data sinkronisasi real-time dengan Supabase
- ✅ **Responsive Design** - Swipe Reading
- ✅ **Image Optimization** - Kompresi dan lazy loading untuk performa optimal
- ✅ **Pull to Refresh** - Refresh data dengan pull gesture
- ✅ **Smooth Animations** - Animasi smooth menggunakan Reanimated
- ✅ **Rich Text Editor** - WYSIWYG editor untuk konten berkualitas

## Tech Stack

### Frontend (Mobile)
- **React Native 19.1** - Mobile framework
- **Expo 54.0** - Development platform untuk React Native
- **TypeScript 5.9** - Type-safe JavaScript
- **React Navigation 7.x** - Routing dan navigasi
  - Stack Navigator
  - Bottom Tab Navigator
  - Native Stack Navigator
- **Expo Linear Gradient 15.0** - Gradient backgrounds
- **Expo Image Picker 17.0** - Upload foto dari galeri/kamera

### Backend & Database
- **Supabase 2.78** - Backend-as-a-Service
  - PostgreSQL Database
  - Authentication & Authorization
  - Row Level Security (RLS)
  - Storage (untuk cover images)
  - Real-time subscriptions
- **Supabase Storage** - Cloud storage untuk gambar

### UI Components & Styling
- **@expo/vector-icons 15.0** - Icon library (Ionicons, MaterialIcons, etc)
- **React Native Safe Area Context 5.6** - Safe area handling
- **React Native Gesture Handler 2.28** - Touch gestures
- **React Native Reanimated 4.1** - Smooth animations
- **React Native Linear Gradient** - Gradient effects

### Content & Rich Text
- **React Native Pell Rich Editor 1.10** - WYSIWYG rich text editor
- **React Native Render HTML 6.3** - Render HTML content
- **React Native WebView 13.15** - WebView untuk konten HTML

### State Management & Storage
- **AsyncStorage 2.2** - Local data persistence
- **React Context API** - Global state management (Theme, Auth, dll)

### Development Tools
- **TypeScript** - Type checking
- **Jest 29.5** - Unit testing
- **React Test Renderer 19.1** - Component testing
- **Node.js & npm** - Package management

## Persyaratan Sistem

### Development Environment
- **Node.js** >= 18.x
- **npm** >= 9.x atau **Yarn** >= 1.22
- **Expo CLI** (otomatis terinstall dengan Expo)
- **Git** untuk version control

### Mobile Testing
- **Expo Go App** (untuk testing di device fisik)
  - Download dari App Store (iOS)
  - Download dari Google Play (Android)

### Supabase Setup
- **Supabase Account** - Gratis di https://supabase.com
- **PostgreSQL Database** (otomatis disediakan Supabase)
- **Supabase Storage** untuk upload gambar

### Platform Support
- **iOS** >= 13.0
- **Android** >= 6.0 (API level 23)
- **Web** (via Expo Web - experimental)

## Instalasi

### 1. Clone Repository

```bash
git clone https://github.com/aidilsaputrakirsan-classroom/final-project-mobile-programming-tim-news-1-app.git
cd final-project-mobile-programming-tim-news-1-app
```

### 2. Install Dependencies

```bash
# Install semua packages
npm install

# Atau menggunakan Yarn
yarn install
```

### 3. Setup Supabase

#### 3.1 Buat Project Supabase
1. Login ke https://supabase.com
2. Klik `New Project`
3. Isi detail project:
   - **Name**: scripto-app
   - **Database Password**: Buat password yang kuat
4. Tunggu project selesai dibuat (~2 menit)

#### 3.2 Dapatkan API Keys
1. Di dashboard Supabase, klik `Settings` > `API`
2. Copy nilai berikut:
   - **Project URL**: `https://xxxxx.supabase.co`
   - **anon public key**: `key` 

#### 3.3 Setup Database Tables

Buka **SQL Editor** di Supabase Dashboard dan jalankan script berikut:

**1. Table Users:**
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
  points INTEGER DEFAULT 0,
  password TEXT
);

-- Enable RLS
ALTER TABLE users ENABLE ROW LEVEL SECURITY;

-- Policies
CREATE POLICY "Public profiles are viewable by everyone"
  ON users FOR SELECT USING (true);

CREATE POLICY "Users can update own profile"
  ON users FOR UPDATE USING (auth.uid() = user_id);
```

**2. Table Content (Karya):**
```sql
CREATE TABLE content (
  id_content UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  id_author UUID REFERENCES users(user_id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('Novel', 'Cerpen', 'Puisi', 'Syair')),
  genre TEXT,
  synopsis TEXT,
  content_html TEXT,
  cover_image TEXT,
  status TEXT DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'archived')),
  writing_mode TEXT DEFAULT 'chapter' CHECK (writing_mode IN ('chapter', 'single')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  likes_count INTEGER DEFAULT 0,
  saves_count INTEGER DEFAULT 0,
  views_count INTEGER DEFAULT 0
);

-- Enable RLS
ALTER TABLE content ENABLE ROW LEVEL SECURITY;

-- Policies
CREATE POLICY "Published content viewable by everyone"
  ON content FOR SELECT USING (status = 'published' OR auth.uid() = id_author);

CREATE POLICY "Authors can insert own content"
  ON content FOR INSERT WITH CHECK (auth.uid() = id_author);

CREATE POLICY "Authors can update own content"
  ON content FOR UPDATE USING (auth.uid() = id_author);

CREATE POLICY "Authors can delete own content"
  ON content FOR DELETE USING (auth.uid() = id_author);
```

**3. Table Chapters:**
```sql
CREATE TABLE chapters (
  id_chapter UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  id_content UUID REFERENCES content(id_content) ON DELETE CASCADE,
  chapter_number INTEGER NOT NULL,
  title TEXT NOT NULL,
  content_html TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(id_content, chapter_number)
);

-- Enable RLS
ALTER TABLE chapters ENABLE ROW LEVEL SECURITY;

-- Policy
CREATE POLICY "Chapters viewable if content is published"
  ON chapters FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM content 
      WHERE content.id_content = chapters.id_content 
      AND (content.status = 'published' OR content.id_author = auth.uid())
    )
  );
```

**4. Table Promotion:**
```sql
CREATE TABLE promotion (
  id_promotion UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  id_author UUID REFERENCES users(user_id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  jenis TEXT NOT NULL CHECK (jenis IN ('Novel', 'Cerpen', 'Puisi', 'Syair', 'Umum')),
  description TEXT,
  cover_image TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  likes_count INTEGER DEFAULT 0,
  saves_count INTEGER DEFAULT 0,
  views_count INTEGER DEFAULT 0
);

-- Enable RLS
ALTER TABLE promotion ENABLE ROW LEVEL SECURITY;

-- Policies
CREATE POLICY "Promotions viewable by everyone"
  ON promotion FOR SELECT USING (true);

CREATE POLICY "Authors can insert own promotions"
  ON promotion FOR INSERT WITH CHECK (auth.uid() = id_author);

CREATE POLICY "Authors can update own promotions"
  ON promotion FOR UPDATE USING (auth.uid() = id_author);
```

**5. Table Notifications:**
```sql
CREATE TABLE notifications (
  id_notification UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  id_user UUID REFERENCES users(user_id) ON DELETE CASCADE,
  id_actor UUID REFERENCES users(user_id) ON DELETE CASCADE,
  type TEXT NOT NULL CHECK (type IN ('like', 'follow', 'comment')),
  target_type TEXT CHECK (target_type IN ('content', 'promotion')),
  target_id UUID,
  message TEXT NOT NULL,
  is_read BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;

-- Policies
CREATE POLICY "Users can insert notifications"
  ON notifications FOR INSERT TO authenticated WITH CHECK (true);

CREATE POLICY "Users can view own notifications"
  ON notifications FOR SELECT TO authenticated USING (auth.uid() = id_user);

CREATE POLICY "Users can update own notifications"
  ON notifications FOR UPDATE TO authenticated 
  USING (auth.uid() = id_user) WITH CHECK (auth.uid() = id_user);
```

**6. Table Follows:**
```sql
CREATE TABLE follows (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  follower_id UUID REFERENCES users(user_id) ON DELETE CASCADE,
  following_id UUID REFERENCES users(user_id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(follower_id, following_id),
  CHECK (follower_id != following_id)
);

-- Enable RLS
ALTER TABLE follows ENABLE ROW LEVEL SECURITY;

-- Policies
CREATE POLICY "Follows viewable by everyone"
  ON follows FOR SELECT USING (true);

CREATE POLICY "Users can follow others"
  ON follows FOR INSERT WITH CHECK (auth.uid() = follower_id);

CREATE POLICY "Users can unfollow"
  ON follows FOR DELETE USING (auth.uid() = follower_id);
```

**7. Table Content Likes & Saves:**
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

-- Enable RLS
ALTER TABLE content_likes ENABLE ROW LEVEL SECURITY;
ALTER TABLE content_saves ENABLE ROW LEVEL SECURITY;

-- Policies for Likes
CREATE POLICY "Anyone can view likes"
  ON content_likes FOR SELECT USING (true);

CREATE POLICY "Authenticated users can like"
  ON content_likes FOR INSERT WITH CHECK (auth.uid() = id_user);

CREATE POLICY "Users can unlike"
  ON content_likes FOR DELETE USING (auth.uid() = id_user);

-- Policies for Saves (sama seperti likes)
CREATE POLICY "Anyone can view saves"
  ON content_saves FOR SELECT USING (true);

CREATE POLICY "Authenticated users can save"
  ON content_saves FOR INSERT WITH CHECK (auth.uid() = id_user);

CREATE POLICY "Users can unsave"
  ON content_saves FOR DELETE USING (auth.uid() = id_user);
```

**8. Table Promotion Likes & Saves:**
```sql
CREATE TABLE promotion_likes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  id_promotion UUID REFERENCES promotion(id_promotion) ON DELETE CASCADE,
  id_user UUID REFERENCES users(user_id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(id_promotion, id_user)
);

CREATE TABLE promotion_saves (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  id_promotion UUID REFERENCES promotion(id_promotion) ON DELETE CASCADE,
  id_user UUID REFERENCES users(user_id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(id_promotion, id_user)
);

-- Enable RLS
ALTER TABLE promotion_likes ENABLE ROW LEVEL SECURITY;
ALTER TABLE promotion_saves ENABLE ROW LEVEL SECURITY;

-- Policies (sama seperti content_likes/saves)
CREATE POLICY "Anyone can view promotion likes"
  ON promotion_likes FOR SELECT USING (true);

CREATE POLICY "Authenticated users can like promotions"
  ON promotion_likes FOR INSERT WITH CHECK (auth.uid() = id_user);

CREATE POLICY "Users can unlike promotions"
  ON promotion_likes FOR DELETE USING (auth.uid() = id_user);

CREATE POLICY "Anyone can view promotion saves"
  ON promotion_saves FOR SELECT USING (true);

CREATE POLICY "Authenticated users can save promotions"
  ON promotion_saves FOR INSERT WITH CHECK (auth.uid() = id_user);

CREATE POLICY "Users can unsave promotions"
  ON promotion_saves FOR DELETE USING (auth.uid() = id_user);
```

**9. Auto-create User Function:**
```sql
-- Function untuk auto-insert user ke table users saat signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
DECLARE
  user_role TEXT := 'author';
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.users WHERE user_id = NEW.id) THEN
    
    -- Cek email untuk role super admin
    IF NEW.email LIKE '%scriptomin.ac.id%' THEN
      user_role := 'super admin';
    END IF;
    
    -- Insert user baru
    INSERT INTO public.users (user_id, email, role, username)
    VALUES (
      NEW.id,
      NEW.email,
      user_role,
      split_part(NEW.email, '@', 1)
    );
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
```

#### 3.4 Setup Storage Bucket

1. Di Supabase Dashboard, buka **Storage**
2. Klik `Create a new bucket`
3. Bucket name: `content-covers`
4. Public bucket: **Yes** (centang)
5. Klik `Create bucket`
6. Buat folders di dalam bucket:
   - `contents/` (untuk cover karya)
   - `promotions/` (untuk cover promosi)
   - `profiles/` (untuk foto profil)

#### 3.5 Setup Authentication

1. Di Supabase Dashboard, buka **Authentication** > **Providers**
2. Aktifkan **Email** provider
3. Konfigurasi:
   - **Enable Email provider**: ON
   - **Confirm email**: OFF (untuk development, ON untuk production)
   - **Secure email change**: ON
   - **Secure password change**: ON

### 4. Konfigurasi Environment

Buat file `src/services/supabase.ts` dan edit dengan API keys 

```typescript
import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = 'https://xxxxx.supabase.co'; 
const SUPABASE_ANON_KEY = 'key'; 
export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
```

### 5. Jalankan Aplikasi

```bash
# Start Expo development server
npm start

# Atau langsung ke platform tertentu
npm run android  # Untuk Android
npm run ios      # Untuk iOS (Mac only)
npm run web      # Untuk Web browser
```

### 6. Testing di Device

#### Menggunakan Expo Go (Recommended untuk Development)
1. Install **Expo Go** di smartphone:
   - [iOS - App Store](https://apps.apple.com/app/expo-go/id982107779)
   - [Android - Google Play](https://play.google.com/store/apps/details?id=host.exp.exponent)

2. Scan QR code yang muncul di terminal dengan:
   - **iOS**: Buka Camera app, scan QR code
   - **Android**: Buka Expo Go app, tap "Scan QR Code"

3. Tunggu build selesai dan aplikasi akan terbuka otomatis

#### Menggunakan Emulator
- **Android Emulator**: `npm run android`
- **iOS Simulator** (Mac only): `npm run ios`

## Konfigurasi

### Environment Variables

Untuk production, gunakan environment variables dengan expo-constants:

```bash
# Install package
npm install expo-constants
```

Buat file `app.config.js`:
```javascript
export default {
  expo: {
    // ... config lainnya
    extra: {
      supabaseUrl: process.env.SUPABASE_URL,
      supabaseAnonKey: process.env.SUPABASE_ANON_KEY,
    },
  },
};
```

## Role & Permissions

Sistem menggunakan 3 role utama:

| Role | Deskripsi | Database Value |
|------|-----------|----------------|
| **Author** | Penulis yang membuat dan mempublikasi karya | `'author'` |
| **Reader** | Pembaca yang mengonsumsi konten | `'reader'` |
| **Super Admin** | Administrator platform | `'super admin'` |

### Default Role Assignment

- User dengan email `@scriptomin.ac.id` → **Super Admin**
- User autentikasi → **Author** (default)
- User tamu menjadi reader

## Fitur Berdasarkan Role

### 👨‍💼 Author

#### Kreasi Konten
- ✍️ **Menulis Karya Baru**
  - Pilih Mode Bab atau Single
  - Menulis identitas karya
  - Pilih jenis dan kategori karya
  - Rich text editor dengan formatting
  - Upload cover image
  - Draft atau publish langsung
  - Edit atau Arsip Karya
  
- 📚 **Chapter Management**
  - Mode Chapter: Organisasi karya dalam bab-bab
  - Mode Single: Satu halaman penuh
  - Add, edit, delete chapter
  - Reorder chapters

- 📝 **Edit & Update**
  - Edit karya yang sudah dipublikasi melalui arsip
  - Update cover, deskripsi, atau konten
  - Perbarui Karya Rilis

#### Promosi
- 📢 **Create Promotion**
  - Buat promosi untuk karya
  - Pilih jenis promosi
  - Rich description dengan HTML
  - Upload cover promosi
  
- 📊 **Promotion Analytics**
  - Tracking likes, saves, views
  - Top 3 dashboard per jenis promosi
  - Real-time statistics

#### Library & Archive
- 📖 **Karya Rilis** - Semua karya yang dibuat
- 🗃️ **Rancangan** - Karya yang diarsipkan
- 💾 **Arsip** - Karya dalam status draft

#### Gamification
- ⭐ **Earn Points**
  - +5 Unggah Karya Baru
  - +5 Buat Draft
  - +5 Perbaiki Draft
  - +5 Buat Promosi
  
- 🏆 **Level System**
  - Level up setiap 50 poin
  - Badge achievements
  - Progress visualization

#### Profile & Settings
- 👤 **Public Profile**
  - Upload foto profil
  - Set pen name (nama pena)
  - Bio dan social links
  - Statistik: followers, works, points
  
- ⚙️ **Settings**
  - Dark mode toggle
  - Notification preferences
  - Privacy settings
  - Account management

#### Notifications
- 🔔 **Real-time Alerts**
  - Someone likes your work
  - New follower
  - Badge counter on icon


#### Library
- ❤️ **Liked Works** - Karya yang disukai
- 💾 **Saved Works** - Karya disimpan untuk nanti

#### Interaksi
- 👍 **Like & Save** - Like dan save karya favorit
- 👥 **Follow Authors** - Follow author untuk update

=
- ⚙️ **Settings**
  - Reading preferences
  - Dark mode
  - Privacy

### 🛡️ Super Admin

#### User Management & Moderasi Konten

### ERD (Entity Relationship Diagram)

### Database Schema Details

#### Table: users
```sql
user_id         UUID PRIMARY KEY
role            TEXT ('author', 'reader', 'super admin')
username        TEXT UNIQUE NOT NULL
email           TEXT UNIQUE NOT NULL
bio             TEXT
pen_name        TEXT
profile_image   TEXT (URL ke Supabase Storage)
updated_at      TIMESTAMP WITH TIME ZONE
created_at      TIMESTAMP WITH TIME ZONE
points          INTEGER DEFAULT 0
password        TEXT (for testing only)
```

#### Table: content
```sql
id_content      UUID PRIMARY KEY
id_author       UUID REFERENCES users(user_id)
title           TEXT NOT NULL
type            TEXT ('Novel', 'Cerpen', 'Puisi', 'Syair')
genre           TEXT
synopsis        TEXT
content_html    TEXT (untuk single mode)
cover_image     TEXT (URL ke Supabase Storage)
status          TEXT ('draft', 'published', 'archived')
writing_mode    TEXT ('chapter', 'single')
created_at      TIMESTAMP WITH TIME ZONE
updated_at      TIMESTAMP WITH TIME ZONE
likes_count     INTEGER DEFAULT 0
saves_count     INTEGER DEFAULT 0
views_count     INTEGER DEFAULT 0
```

#### Table: chapters
```sql
id_chapter      UUID PRIMARY KEY
id_content      UUID REFERENCES content(id_content)
chapter_number  INTEGER NOT NULL
title           TEXT NOT NULL
content_html    TEXT NOT NULL
created_at      TIMESTAMP WITH TIME ZONE
updated_at      TIMESTAMP WITH TIME ZONE
UNIQUE(id_content, chapter_number)
```

#### Table: promotion
```sql
id_promotion    UUID PRIMARY KEY
id_author       UUID REFERENCES users(user_id)
title           TEXT NOT NULL
jenis           TEXT ('Novel', 'Cerpen', 'Puisi', 'Syair', 'Umum')
description     TEXT (HTML)
cover_image     TEXT (URL)
created_at      TIMESTAMP WITH TIME ZONE
updated_at      TIMESTAMP WITH TIME ZONE
likes_count     INTEGER DEFAULT 0
saves_count     INTEGER DEFAULT 0
views_count     INTEGER DEFAULT 0
```

#### Table: notifications
```sql
id_notification UUID PRIMARY KEY
id_user         UUID REFERENCES users(user_id) -- recipient
id_actor        UUID REFERENCES users(user_id) -- who triggered
type            TEXT ('like', 'follow', 'comment')
target_type     TEXT ('content', 'promotion')
target_id       UUID
message         TEXT NOT NULL
is_read         BOOLEAN DEFAULT false
created_at      TIMESTAMP WITH TIME ZONE
```

#### Table: follows
```sql
id              UUID PRIMARY KEY
follower_id     UUID REFERENCES users(user_id)
following_id    UUID REFERENCES users(user_id)
created_at      TIMESTAMP WITH TIME ZONE
UNIQUE(follower_id, following_id)
CHECK(follower_id != following_id)
```

#### Table: content_likes, content_saves, promotion_likes, promotion_saves
```sql
id              UUID PRIMARY KEY
id_content/id_promotion  UUID REFERENCES content/promotion
id_user         UUID REFERENCES users(user_id)
created_at      TIMESTAMP WITH TIME ZONE
UNIQUE(id_content/id_promotion, id_user)
```

## Dark Mode

### Implementation

Aplikasi menggunakan React Context untuk dark mode management:

```typescript
// ThemeContext.js
const ThemeContext = createContext({
  isDark: false,
  toggleTheme: () => {},
  theme: { background, text, accent, ... }
});
```

### Color Palette

#### Light Mode
```javascript
background: '#F5F5F5'
text: '#333333'
accent: '#A53860'
card: '#FFFFFF'
border: '#E0E0E0'
```

#### Dark Mode
```javascript
background: '#000000'
text: '#FFFFFF'
accent: '#FF6B9D'
card: '#1A1A1A'
border: '#333333'
```

## Penggunaan

### Untuk Author

#### 1. Registrasi & Login
```
1. Buka aplikasi
2. Tap "Daftar" atau "Sign Up"
3. Isi email dan password
4. Tap "Daftar"
5. Login dengan kredensial
```

#### 2. Menulis Karya Baru
```
1. Di Home Author, tap menu "Kreativitas"
2. Tap "Tulis Karya Baru"
3. Pilih mode penulisan
4. Isi judul, synopsis, upload cover
5. Pilih mode: Chapter atau Single
6. Tulis konten dengan rich editor
7. Save as Draft atau Publish
```

#### 3. Membuat Promosi
```
1. Tap menu "Kreativitas"
2. Tap "Buat Promosi"
3. Isi title, pilih jenis promosi
4. Tulis deskripsi menarik
5. Upload cover (optional)
6. Tap "Buat Promosi"
```

#### 4. Monitoring Performance
```
1. Di Home, lihat "Top 3 Dashboard"
2. Tap "Gamifikasi" untuk detail points
3. Check notification untuk engagement
4. Visit profile untuk statistik lengkap
```

### Untuk Reader

#### 1. Menemukan Karya
```
1. Di Homepage, scroll feed
2. Atau tap Search icon
3. Ketik judul/author
4. Tap hasil search
```

#### 2. Membaca Karya
```
1. Tap karya yang ingin dibaca
2. Di detail screen, tap "Baca"
3. Swipe/scroll untuk membaca
4. Tap ❤️ untuk like
5. Tap 💾 untuk save
```

#### 3. Follow Author
```
1. Tap nama author di karya
2. Di public profile, tap "Follow"
3. Dapatkan update karya terbaru
```

### Untuk Super Admin

#### 1. Monitor Platform
```
1. Login dengan email @scriptomin.ac.id
2. Di dashboard, lihat statistik
3. Check total users, works, engagement
```

#### 2. Moderasi Konten
```
1. Tap "All Works" atau "All Promotions"
2. Review konten yang dilaporkan
3. Unpublish atau delete jika melanggar
```

#### 3. Kelola Education
```
1. Tap "Education"
2. Create/edit artikel
3. Upload tutorial
4. Manage featured resources
```

*Happy Writing! 📝✨*
