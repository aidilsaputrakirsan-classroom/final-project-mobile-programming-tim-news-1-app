# 📱 MONITORING PROGRESS 1 - SCRIPTO APP
**Platform Literasi & Kreasi Konten Sastra**

---

## 📋 DAFTAR ISI
1. [Ringkasan Project](#ringkasan-project)
2. [Teknologi yang Digunakan](#teknologi-yang-digunakan)
3. [Arsitektur Aplikasi](#arsitektur-aplikasi)
4. [Struktur Database](#struktur-database)
5. [Penjelasan Setiap Screen](#penjelasan-setiap-screen)
6. [Alur Kerja Aplikasi](#alur-kerja-aplikasi)
7. [Fitur yang Sudah Diimplementasikan](#fitur-yang-sudah-diimplementasikan)
8. [Kesimpulan](#kesimpulan)

---

## 🎯 RINGKASAN PROJECT

**Scripto** adalah aplikasi mobile berbasis React Native yang memungkinkan pengguna untuk:
- ✍️ Menulis dan mempublikasikan karya sastra (cerpen, puisi, novel, dll)
- 📖 Membaca karya dari penulis lain
- ❤️ Memberikan like dan menyimpan karya favorit
- 📊 Mengelola konten (draft, published, archived)
- 🎨 Membuat promosi untuk karya mereka

**Target Pengguna:**
- **Author (Pengarang)**: Menulis dan mengelola karya sastra
- **Reader (Pembaca)**: Membaca dan berinteraksi dengan karya
- **Super Admin**: Mengelola platform secara keseluruhan

---

## 🛠️ TEKNOLOGI YANG DIGUNAKAN

### Frontend
- **React Native** - Framework untuk membuat aplikasi mobile
- **Expo** - Tool untuk mempercepat development React Native
- **TypeScript** - Bahasa pemrograman untuk type safety
- **React Navigation** - Navigasi antar screen

### Backend & Database
- **Supabase** - Backend as a Service (Database + Authentication + Storage)
  - PostgreSQL Database
  - Authentication & Authorization
  - File Storage untuk gambar

### Library Penting
- **react-native-pell-rich-editor** - Editor teks dengan formatting
- **react-native-webview** - Menampilkan konten HTML
- **expo-image-picker** - Upload gambar
- **@react-native-picker/picker** - Dropdown selector

---

## 🏗️ ARSITEKTUR APLIKASI

```
┌─────────────────────────────────────────────────────┐
│                  SCRIPTO APP                        │
├─────────────────────────────────────────────────────┤
│                                                     │
│  ┌──────────────┐        ┌──────────────┐         │
│  │   LANDING    │───────▶│    LOGIN     │         │
│  │   SCREEN     │        │   SCREEN     │         │
│  └──────────────┘        └──────┬───────┘         │
│                                  │                  │
│                     ┌────────────┴────────────┐    │
│                     │                         │    │
│              ┌──────▼──────┐         ┌───────▼────┐│
│              │   AUTHOR    │         │   READER   ││
│              │    TABS     │         │    TABS    ││
│              └──────┬──────┘         └────────────┘│
│                     │                              │
│        ┌────────────┼────────────┐                │
│        │            │            │                │
│   ┌────▼───┐  ┌────▼───┐  ┌────▼───┐            │
│   │  HOME  │  │CREATIVE│  │PROFILE │            │
│   │ AUTHOR │  │ SCREEN │  │ SCREEN │            │
│   └────────┘  └────┬───┘  └────────┘            │
│                    │                              │
│          ┌─────────┼─────────┐                   │
│          │         │         │                   │
│     ┌────▼───┐┌───▼────┐┌──▼────┐              │
│     │WRITING ││  EDIT  ││ARCHIVE│              │
│     │ SCREEN ││ SCREEN ││SCREEN │              │
│     └────────┘└────────┘└───────┘              │
│                                                  │
└─────────────────────────────────────────────────┘
                     │
                     ▼
         ┌───────────────────────┐
         │   SUPABASE BACKEND    │
         │  ┌─────────────────┐  │
         │  │   PostgreSQL    │  │
         │  │    Database     │  │
         │  └─────────────────┘  │
         │  ┌─────────────────┐  │
         │  │ Authentication  │  │
         │  └─────────────────┘  │
         │  ┌─────────────────┐  │
         │  │  File Storage   │  │
         │  └─────────────────┘  │
         └───────────────────────┘
```

---

## 🗄️ STRUKTUR DATABASE

### Tabel-tabel di Supabase PostgreSQL:

#### 1. **users** - Data Pengguna
```
┌─────────────┬──────────────┬─────────────────────┐
│ Kolom       │ Tipe         │ Keterangan          │
├─────────────┼──────────────┼─────────────────────┤
│ user_id     │ UUID (PK)    │ ID unik user        │
│ email       │ TEXT         │ Email user          │
│ username    │ TEXT         │ Nama user           │
│ role        │ TEXT         │ author/reader/admin │
│ pen_name    │ TEXT         │ Nama pena (author)  │
│ bio         │ TEXT         │ Biografi            │
│ profile_img │ TEXT         │ URL foto profil     │
│ created_at  │ TIMESTAMP    │ Tanggal daftar      │
└─────────────┴──────────────┴─────────────────────┘
```

#### 2. **content** - Karya Sastra
```
┌──────────────┬──────────────┬──────────────────────┐
│ Kolom        │ Tipe         │ Keterangan           │
├──────────────┼──────────────┼──────────────────────┤
│ id_content   │ UUID (PK)    │ ID unik konten       │
│ title        │ TEXT         │ Judul karya          │
│ fill         │ TEXT         │ Isi karya (HTML)     │
│ category     │ TEXT         │ Jenis sastra         │
│ id_author    │ UUID (FK)    │ Ref ke users         │
│ status       │ TEXT         │ draft/published/arch │
│ cover_image  │ TEXT         │ URL gambar sampul    │
│ likes_count  │ INTEGER      │ Jumlah like          │
│ saves_count  │ INTEGER      │ Jumlah save          │
│ created_at   │ TIMESTAMP    │ Tanggal buat         │
│ updated_at   │ TIMESTAMP    │ Tanggal update       │
└──────────────┴──────────────┴──────────────────────┘
```

#### 3. **content_likes** - Data Like Konten
```
┌─────────────┬──────────────┬─────────────────────┐
│ Kolom       │ Tipe         │ Keterangan          │
├─────────────┼──────────────┼─────────────────────┤
│ id          │ UUID (PK)    │ ID unik like        │
│ id_content  │ UUID (FK)    │ Ref ke content      │
│ id_user     │ UUID (FK)    │ Ref ke users        │
│ created_at  │ TIMESTAMP    │ Tanggal like        │
└─────────────┴──────────────┴─────────────────────┘
```

#### 4. **content_saves** - Data Save Konten
```
┌─────────────┬──────────────┬─────────────────────┐
│ Kolom       │ Tipe         │ Keterangan          │
├─────────────┼──────────────┼─────────────────────┤
│ id          │ UUID (PK)    │ ID unik save        │
│ id_content  │ UUID (FK)    │ Ref ke content      │
│ id_user     │ UUID (FK)    │ Ref ke users        │
│ created_at  │ TIMESTAMP    │ Tanggal save        │
└─────────────┴──────────────┴─────────────────────┘
```

#### 5. **promotion** - Promosi Karya
```
┌──────────────┬──────────────┬──────────────────────┐
│ Kolom        │ Tipe         │ Keterangan           │
├──────────────┼──────────────┼──────────────────────┤
│ id_promotion │ UUID (PK)    │ ID unik promosi      │
│ title        │ TEXT         │ Judul promosi        │
│ description  │ TEXT         │ Deskripsi promosi    │
│ category     │ TEXT         │ Kategori promosi     │
│ id_author    │ UUID (FK)    │ Ref ke users         │
│ cover_image  │ TEXT         │ URL gambar           │
│ likes_count  │ INTEGER      │ Jumlah like          │
│ saves_count  │ INTEGER      │ Jumlah save          │
│ views_count  │ INTEGER      │ Jumlah view          │
│ created_at   │ TIMESTAMP    │ Tanggal buat         │
└──────────────┴──────────────┴──────────────────────┘
```

#### 6. **promotion_likes** & **promotion_saves**
- Mirip dengan content_likes & content_saves
- Untuk tracking like/save promosi

### 🔗 Relasi Antar Tabel:
```
users (1) ──────< (N) content
                      ↓
                 content_likes (N)
                      ↓
                 content_saves (N)

users (1) ──────< (N) promotion
                      ↓
                 promotion_likes (N)
                      ↓
                 promotion_saves (N)
```

---

## 📱 PENJELASAN SETIAP SCREEN

### 🔐 **AUTH SECTION**

#### 1. **LandingScreen.tsx**
**Fungsi:** Halaman pertama yang dilihat user
- Menampilkan logo dan tagline Scripto
- 3 tombol: "Masuk sebagai Author", "Masuk sebagai Reader", "Masuk sebagai Tamu"
- Navigasi ke LoginScreen atau langsung ke ReaderTabs

**Logika & Fungsi:**
- `navigation.navigate()` → Navigasi antar screen
- Conditional rendering berdasarkan pilihan user

**Koneksi Database:** ❌ Tidak ada (hanya navigasi)

---

#### 2. **LoginScreen.tsx**
**Fungsi:** Halaman login dan registrasi
- Form login (email + password)
- Form register (username + email + password)
- Fitur "Lupa Password"
- Checkbox "Ingat Saya" (menyimpan kredensial di AsyncStorage)
- Tombol "Masuk Sebagai Tamu"

**Logika & Fungsi:**
- `useState()` → Simpan state email, password, rememberMe
- `loadSavedCredentials()` → Load kredensial dari AsyncStorage saat buka app
- `handleLogin()` → Validasi input → Panggil AuthService.signIn()
- `handleSignUp()` → Validasi input → Panggil AuthService.signUp()
- `handleForgotPassword()` → Kirim email reset password
- `saveCredentials()` → Simpan ke AsyncStorage jika "Ingat Saya" dicentang
- Conditional rendering: Toggle antara form login & register

**Koneksi Database:** 
```typescript
// AuthService.ts
signIn(email, password) 
  ↓
  supabase.auth.signInWithPassword()
  ↓
  getUserRole(user_id) → SELECT role FROM users
  ↓
  Navigate ke AuthorTabs atau ReaderTabs
```

**Flow:**
1. User input email & password
2. Panggil `signIn()` dari AuthService
3. Supabase verifikasi kredensial
4. Ambil role user dari tabel `users`
5. Redirect sesuai role (author/reader)

---

### ✍️ **AUTHOR SECTION**

#### 3. **HomeAuthorScreen.tsx**
**Fungsi:** Dashboard utama author
- Menampilkan daftar karya yang sudah dipublikasikan
- Filter berdasarkan kategori (Cerpen, Puisi, Novel, dll)
- Search bar untuk cari karya
- Card yang menampilkan: cover, judul, kategori, likes, saves

**Logika & Fungsi:**
- `useState()` → Simpan state: contents, filteredContents, selectedCategory, searchQuery
- `useFocusEffect()` → Load data setiap kali screen difocus
- `loadContents()` → Fetch data dari database → Filter yang status='published'
- `handleCategoryFilter()` → Filter array berdasarkan kategori dipilih
- `handleSearch()` → Filter array berdasarkan query (search by title)
- `FlatList` → Render list dengan pagination/scroll
- `onPress` → Navigate ke ContentDetailScreen

**Koneksi Database:**
```typescript
// dataService.ts
fetchAuthorContent(author_id)
  ↓
  SELECT * FROM content 
  WHERE id_author = author_id 
  AND status = 'published'
  ↓
  Tampilkan di FlatList
```

---

#### 4. **CreativeScreen.tsx**
**Fungsi:** Hub untuk menulis dan mengelola konten
- Tab "Karya" → Daftar semua karya (draft + published)
- Tab "Promosi" → Daftar promosi yang dibuat
- Tombol FAB (+) untuk buat karya/promosi baru
- Navigasi ke WritingScreen atau CreatePromotionScreen

**Logika & Fungsi:**
- `useState()` → State: activeTab ('karya'/'promosi'), contents, promotions
- `useFocusEffect()` → Reload data setiap focus (refresh after create/edit)
- `loadContents()` → Fetch karya dari database
- `loadPromotions()` → Fetch promosi dari database
- `handleTabSwitch()` → Toggle antara tab Karya & Promosi
- `handleFABPress()` → Navigate ke WritingScreen atau CreatePromotionScreen
- Conditional rendering: Render karya/promosi sesuai activeTab

**Koneksi Database:**
```typescript
fetchAuthorContent(author_id) → Karya
fetchAuthorPromotions(author_id) → Promosi
  ↓
  SELECT * FROM content WHERE id_author = ?
  SELECT * FROM promotion WHERE id_author = ?
```

---

#### 5. **WritingScreen.tsx** ⭐
**Fungsi:** Menulis karya baru dengan rich text editor
- Input judul (max 20 kata)
- Upload gambar sampul (optional)
- Pilih kategori sastra
- Pilih genre (1-3 genre)
- 2 mode menulis:
  - **Tulis Sekali Jadi**: Rich text editor langsung
  - **Tulis Per Bab**: Bagi jadi beberapa bab
- Tombol "Simpan Draft" atau "Publikasikan"

**Logika & Fungsi:**
- `useState()` → State: title, category, genres, coverImage, content, writingMode, wordCount
- `useRef()` → Ref untuk RichEditor (akses fungsi editor)
- `toggleGenre()` → Add/remove genre (validasi min 1, max 3)
- `pickImage()` → Buka image picker → Set coverImage
- `uploadImage()` → Upload ke Supabase Storage → Return URL
- `countWordsFromHTML()` → Hitung jumlah kata dari HTML (strip tags dulu)
- `richText.current.setContentHTML()` → Set isi editor
- `richText.current.getContentHtml()` → Ambil HTML dari editor
- `handlePublish()` → Validasi (judul, kategori, genre, content) → Upload image → Insert DB → Navigate back
- `handleSaveDraft()` → Sama seperti publish tapi status='draft'
- Conditional lock: Category terkunci jika sudah mulai nulis

**Koneksi Database:**
```typescript
// Saat klik Publikasikan:
handlePublish()
  ↓
  uploadImage(cover) → Supabase Storage
  ↓
  createContent(title, content, author_id, category, 'published', coverUrl)
  ↓
  INSERT INTO content (...)
  VALUES (title, fill, category, id_author, status, cover_image)
  ↓
  Navigate back → RefreshList
```

**Fitur Penting:**
- **Rich Text Editor**: Bold, Italic, List, Alignment
- **Word Counter**: Maksimal 5000 kata (realtime)
- **Image Upload**: Ke Supabase Storage bucket `content-covers`
- **Validation**: Cek semua field sebelum submit

---

#### 6. **EditScreen.tsx**
**Fungsi:** Edit karya yang sudah ada
- Load konten existing ke editor
- Edit judul, cover, kategori, isi
- Tombol "Simpan Perubahan"
- Tombol "Simpan & Publikasikan" (untuk draft)

**Logika & Fungsi:**
- `useState()` → State: title, category, coverImage, content, isPublished
- `useRef()` → Ref untuk RichEditor
- `useEffect()` → Load data saat mount → fetchContentDetail() → Set semua state
- `richText.current.setContentHTML()` → Populate editor dengan konten existing
- `pickImage()` → Ganti cover image
- `uploadImage()` → Upload image baru (jika ada)
- `handleUpdate()` → Validasi → Upload image → UPDATE database → Navigate back
- `handlePublish()` → Update + Ubah status jadi 'published'
- Conditional button: Tampil "Publikasikan" hanya jika status='draft'

**Koneksi Database:**
```typescript
// Load konten
useEffect()
  ↓
  fetchContentDetail(id_content)
  ↓
  SELECT * FROM content WHERE id_content = ?
  ↓
  richText.setContentHTML(content.fill)

// Update konten
handleUpdate()
  ↓
  updateContent(id_content, updates)
  ↓
  UPDATE content 
  SET title = ?, fill = ?, category = ?, cover_image = ?
  WHERE id_content = ?
```

---

#### 7. **ContentDetailScreen.tsx** ⭐
**Fungsi:** Melihat detail karya lengkap
- Cover image (full width)
- Judul + Nama Pena + Foto Author
- Badge kategori
- **Statistik realtime**: Likes count, Saves count
- Tombol Like & Save (interaktif)
- Isi karya (rendered di WebView)
- Metadata: Tanggal publish, tanggal update

**Logika & Fungsi:**
- `useState()` → State: content, isLiked, isSaved, likesCount, savesCount, loading
- `useEffect()` → Load data saat mount
- `fetchContentDetail()` → Ambil detail + JOIN dengan users (pen_name, profile_image)
- `checkUserLikedContent()` → Cek apakah user sudah like → setIsLiked()
- `checkUserSavedContent()` → Cek apakah user sudah save → setIsSaved()
- `handleLike()` → Toggle like:
  - If liked → unlikeContent() + setLikesCount(prev - 1) + setIsLiked(false)
  - If not → likeContent() + setLikesCount(prev + 1) + setIsLiked(true)
- `handleSave()` → Toggle save (logika sama dengan like)
- `getCategoryColor()` → Return warna sesuai kategori
- `formatDate()` → Format timestamp jadi "12 Januari 2025"
- `handleShare()` → Share content via Share API
- `WebView` → Render HTML dengan custom CSS

**Koneksi Database:**
```typescript
// Load detail + status like/save
useEffect()
  ↓
  fetchContentDetail(id_content, user_id)
  ↓
  SELECT content.*, users.pen_name, users.profile_image
  FROM content
  JOIN users ON content.id_author = users.user_id
  WHERE id_content = ?
  ↓
  checkUserLikedContent(id_content, user_id)
  checkUserSavedContent(id_content, user_id)
  ↓
  setIsLiked(true/false)
  setIsSaved(true/false)

// Klik tombol Like
handleLike()
  ↓
  if (isLiked):
    unlikeContent() → DELETE FROM content_likes
    setLikesCount(prev - 1)
  else:
    likeContent() → INSERT INTO content_likes
    setLikesCount(prev + 1)
  ↓
  Database Trigger auto-update content.likes_count
```

**Fitur Realtime Like/Save:**
```sql
-- Database Trigger (auto-increment)
CREATE TRIGGER increment_likes_count
AFTER INSERT ON content_likes
FOR EACH ROW
EXECUTE FUNCTION increment_content_likes();

-- Fungsi akan menjalankan:
UPDATE content 
SET likes_count = likes_count + 1 
WHERE id_content = NEW.id_content;
```

---

#### 8. **ArchiveScreen.tsx**
**Fungsi:** Kelola konten yang diarsipkan
- Daftar karya dengan status = 'archived'
- Search & filter
- Tombol per item:
  - **Pulihkan**: Ubah status jadi 'draft'
  - **Edit**: Navigasi ke EditScreen
  - **Hapus Permanen**: DELETE dari database

**Logika & Fungsi:**
- `useState()` → State: archivedContents, filteredContents, searchQuery
- `useFocusEffect()` → Load archived content setiap focus
- `loadArchived()` → Fetch data → Filter yang status='archived'
- `handleSearch()` → Filter array berdasarkan searchQuery (search by title)
- `handleUnarchive(id)` → UPDATE status → Reload data → Alert sukses
- `handleEdit(id)` → Navigate ke EditScreen dengan params id_content
- `handleDelete(id)` → Alert konfirmasi → DELETE → Reload data
- `FlatList` → Render list dengan refresh control
- `Alert.alert()` → Konfirmasi sebelum delete

**Koneksi Database:**
```typescript
loadArchivedContent()
  ↓
  SELECT * FROM content 
  WHERE id_author = ? AND status = 'archived'

handleUnarchive(id)
  ↓
  UPDATE content SET status = 'draft' WHERE id_content = ?

handleDelete(id)
  ↓
  DELETE FROM content WHERE id_content = ?
```

---

#### 9. **ProfileScreen.tsx**
**Fungsi:** Profil author dengan statistik lengkap
- Foto profil, email, role badge
- Nama pena + bio
- **Statistik Karya:**
  - Karya Rilis (published)
  - Rancangan (draft)
  - Arsip (archived)
- **Statistik Likes & Saves:**
  - Total likes promosi
  - Total saves promosi
  - Total likes karya
  - Total saves karya
- Member sejak (tanggal join)
- Tombol "Edit Profil"

**Logika & Fungsi:**
- `useState()` → State: profile, stats (published/draft/archived), likesSavesStats, loading
- `useFocusEffect()` → Reload setiap focus (update after edit profile)
- `fetchProfile()` → SELECT dari users → Set state profile
- `fetchAuthorContent()` → Ambil semua karya → Filter & count per status:
  - `filter(c => c.status === 'published').length`
  - `filter(c => c.status === 'draft').length`
  - `filter(c => c.status === 'archived').length`
- `fetchLikesSavesStats()` → Agregasi dari 4 junction tables:
  - COUNT promotion_likes
  - COUNT promotion_saves
  - COUNT content_likes
  - COUNT content_saves
- `formatJoinDate()` → Format created_at jadi "Member sejak Januari 2025"
- `handleEditProfile()` → Navigate ke EditProfileScreen

**Koneksi Database:**
```typescript
fetchProfile()
  ↓
  SELECT * FROM users WHERE user_id = ?
  ↓
  fetchAuthorContent() → Hitung jumlah per status

fetchLikesSavesStats()
  ↓
  // Hitung total likes promosi
  SELECT COUNT(*) FROM promotion_likes
  WHERE id_promotion IN (
    SELECT id_promotion FROM promotion WHERE id_author = ?
  )
  ↓
  // Hitung total saves promosi
  SELECT COUNT(*) FROM promotion_saves ...
  ↓
  // Hitung total likes karya
  SELECT COUNT(*) FROM content_likes
  WHERE id_content IN (
    SELECT id_content FROM content WHERE id_author = ?
  )
  ↓
  // Hitung total saves karya
  SELECT COUNT(*) FROM content_saves ...
```

---

#### 10. **SettingScreen.tsx**
**Fungsi:** Pengaturan aplikasi
- Status akun (email, role)
- Toggle Dark Mode
- Ubah kata sandi
- Laporkan kendala (buka email)
- Kebijakan privasi (buka browser)
- Info versi aplikasi
- Hapus akun permanen
- Logout

**Logika & Fungsi:**
- `useState()` → State: email, role, isDarkMode
- `useContext(ThemeContext)` → Ambil & toggle theme global
- `useEffect()` → fetchSession() → Ambil data user saat mount
- `fetchSession()` → supabase.auth.getSession() → Set email & role
- `toggleDarkMode()` → Update ThemeContext → Simpan ke AsyncStorage
- `performLogout()` → signOut() → Clear AsyncStorage → Navigate to Landing
- `handleReportBug()` → Linking.openURL('mailto:...') → Buka email client
- `handleDeleteAccount()` → Alert konfirmasi → DELETE user → signOut()
- `Linking.openURL()` → Buka browser untuk privacy policy

**Koneksi Database:**
```typescript
performLogout()
  ↓
  supabase.auth.signOut()
  ↓
  AsyncStorage.removeItem('credentials')
  ↓
  Navigate to Landing
```

---

## 🔄 ALUR KERJA APLIKASI

### 📝 **Alur Menulis Karya Baru**

```
1. Author login
   ↓
2. Masuk ke CreativeScreen
   ↓
3. Klik tombol FAB (+) → "Tulis Karya Baru"
   ↓
4. Masuk WritingScreen
   ↓
5. Isi form:
   - Judul (validasi max 20 kata)
   - Upload cover image
   - Pilih kategori (Cerpen/Puisi/dll)
   - Pilih 1-3 genre
   ↓
6. Pilih mode menulis:
   - Mode Tulis Sekali → Rich Text Editor muncul
   - Mode Per Bab → Navigasi ke ChapterManagementScreen
   ↓
7. Tulis konten (max 5000 kata)
   ↓
8. Klik "Publikasikan":
   ↓
   a. Validasi semua field terisi
   ↓
   b. Upload cover ke Supabase Storage
   ↓
   c. INSERT data ke tabel content:
      {
        title: "...",
        fill: "<p>konten HTML...</p>",
        category: "Cerpen",
        id_author: "uuid-author",
        status: "published",
        cover_image: "https://..."
      }
   ↓
   d. Alert sukses
   ↓
   e. Navigate back ke CreativeScreen
   ↓
9. Karya muncul di HomeAuthorScreen
```

---

### ❤️ **Alur Like/Save Konten (Realtime)**

```
1. User buka ContentDetailScreen
   ↓
2. useEffect load data:
   ↓
   a. fetchContentDetail(id_content, user_id)
      SELECT content.*, users.pen_name
      FROM content JOIN users
      WHERE id_content = ?
   ↓
   b. checkUserLikedContent(id_content, user_id)
      SELECT * FROM content_likes 
      WHERE id_content = ? AND id_user = ?
      → setIsLiked(true/false)
   ↓
   c. checkUserSavedContent(id_content, user_id)
      SELECT * FROM content_saves
      WHERE id_content = ? AND id_user = ?
      → setIsSaved(true/false)
   ↓
3. Tampilkan UI:
   - Likes: 25 ❤️ (warna merah jika isLiked = true)
   - Saves: 12 🔖 (warna biru jika isSaved = true)
   ↓
4. User klik tombol Like:
   ↓
   handleLike() {
     if (isLiked) {
       // Unlike
       unlikeContent(id_content, user_id)
       DELETE FROM content_likes 
       WHERE id_content = ? AND id_user = ?
       ↓
       Trigger otomatis:
       UPDATE content 
       SET likes_count = likes_count - 1
       WHERE id_content = ?
       ↓
       setLikesCount(prev => prev - 1)  // Update UI langsung
       setIsLiked(false)
     } else {
       // Like
       likeContent(id_content, user_id)
       INSERT INTO content_likes 
       VALUES (uuid, id_content, user_id, now())
       ↓
       Trigger otomatis:
       UPDATE content 
       SET likes_count = likes_count + 1
       WHERE id_content = ?
       ↓
       setLikesCount(prev => prev + 1)  // Update UI langsung
       setIsLiked(true)
     }
   }
   ↓
5. UI update INSTANTLY (realtime) tanpa reload:
   - Angka berubah: 25 → 26
   - Icon berubah: outline → filled
   - Warna berubah: gray → red
```

**Keunggulan Pendekatan Ini:**
- ✅ Update UI langsung (optimistic update)
- ✅ Database trigger auto-update counter
- ✅ Sinkron antara UI dan database
- ✅ Tidak perlu reload halaman

---

### 📊 **Alur Statistik Profile**

```
1. Author masuk ProfileScreen
   ↓
2. useFocusEffect → fetchProfile()
   ↓
3. Ambil data user:
   SELECT username, pen_name, bio, profile_image, created_at
   FROM users WHERE user_id = ?
   ↓
4. Hitung statistik karya:
   fetchAuthorContent(author_id)
   ↓
   SELECT * FROM content WHERE id_author = ?
   ↓
   Filter di JavaScript:
   - published = filter(status === 'published').length
   - draft = filter(status === 'draft').length
   - archived = filter(status === 'archived').length
   ↓
5. Hitung statistik likes/saves:
   fetchLikesSavesStats()
   ↓
   a. Hitung likes promosi:
      SELECT COUNT(*) FROM promotion_likes
      WHERE id_promotion IN (
        SELECT id_promotion FROM promotion 
        WHERE id_author = ?
      )
   ↓
   b. Hitung saves promosi:
      SELECT COUNT(*) FROM promotion_saves
      WHERE id_promotion IN (...)
   ↓
   c. Hitung likes karya:
      SELECT COUNT(*) FROM content_likes
      WHERE id_content IN (
        SELECT id_content FROM content
        WHERE id_author = ?
      )
   ↓
   d. Hitung saves karya:
      SELECT COUNT(*) FROM content_saves
      WHERE id_content IN (...)
   ↓
6. Tampilkan di UI:
   ┌─────────────────────────────────┐
   │  📸 [Foto Profil]               │
   │  📧 email@example.com           │
   │  ✍️ Pengarang                   │
   │  🖊️ Nama Pena Author            │
   │  📝 Bio singkat...              │
   ├─────────────────────────────────┤
   │  Statistik Karya:               │
   │  ✅ Published: 15               │
   │  📄 Draft: 3                    │
   │  📦 Archived: 2                 │
   ├─────────────────────────────────┤
   │  Likes & Saves:                 │
   │  Promosi: ❤️ 45  🔖 23         │
   │  Karya:   ❤️ 120 🔖 67         │
   ├─────────────────────────────────┤
   │  Member sejak Januari 2025 📚   │
   └─────────────────────────────────┘
```

---

## ✨ FITUR YANG SUDAH DIIMPLEMENTASIKAN

### 🔐 **Authentication & Authorization**
- [x] Login dengan email & password
- [x] Register user baru
- [x] Lupa password (reset via email)
- [x] Remember Me (simpan kredensial)
- [x] Role-based navigation (Author/Reader/Admin)
- [x] Logout & clear session

### ✍️ **Content Management (CRUD)**
- [x] **Create**: Buat karya baru dengan rich text editor
  - Upload cover image
  - Pilih kategori & genre
  - 2 mode: Tulis langsung / Per Bab
  - Word counter (max 5000 kata)
  - Simpan sebagai draft atau langsung publish
- [x] **Read**: Lihat daftar karya
  - Filter berdasarkan kategori
  - Search by title
  - Pagination/Infinite scroll
- [x] **Update**: Edit karya existing
  - Load konten ke editor
  - Update title, cover, kategori, isi
  - Publikasikan draft
- [x] **Delete**: Hapus karya
  - Archive (soft delete)
  - Delete permanen (hard delete)
  - Unarchive (restore)

### ❤️ **Interaksi Sosial**
- [x] **Like System**
  - Like/Unlike konten
  - Realtime counter update
  - Cek status sudah like atau belum
  - Database trigger auto-increment
- [x] **Save System**
  - Save/Unsave konten (bookmark)
  - Realtime counter update
  - Cek status sudah save atau belum
  - Library tersimpan
- [x] **Share**
  - Share konten via platform lain

### 📊 **Dashboard & Analytics**
- [x] Statistik karya (published, draft, archived)
- [x] Statistik likes & saves (promosi + konten)
- [x] Profile lengkap dengan bio & foto
- [x] Activity tracking

### 🎨 **UI/UX**
- [x] Dark Mode toggle
- [x] Responsive design
- [x] Loading states
- [x] Error handling dengan Alert
- [x] Smooth navigation
- [x] Icon & color coding

### 💾 **Database Integration**
- [x] Supabase PostgreSQL
- [x] Foreign key relationships
- [x] Database triggers untuk auto-increment
- [x] Transaction safety
- [x] Image storage (Supabase Storage)

### 🔧 **Technical Features**
- [x] TypeScript untuk type safety
- [x] Modular service layer (AuthService, dataService, promotionService)
- [x] Context API untuk theme
- [x] AsyncStorage untuk local data
- [x] Rich Text Editor dengan formatting
- [x] WebView untuk render HTML
- [x] Image picker & upload

---

## 📈 STRUKTUR SERVICE LAYER

### **AuthService.ts** - Mengelola Autentikasi
```typescript
// Fungsi utama:
signIn(email, password)        // Login user
signUp(email, password, data)  // Register user baru
getUserRole(user_id)            // Ambil role dari database
resetPassword(email)            // Reset password via email
signOut()                       // Logout
```

### **dataService.ts** - Mengelola Content
```typescript
// CRUD Content:
createContent(...)              // Buat karya baru
fetchAuthorContent(author_id)   // Ambil semua karya author
fetchContentDetail(id, user_id) // Detail 1 karya
updateContent(id, updates)      // Update karya
deleteContent(id)               // Hapus karya

// Like System:
checkUserLikedContent(id, uid)  // Cek sudah like?
likeContent(id, uid)            // Like karya
unlikeContent(id, uid)          // Unlike karya

// Save System:
checkUserSavedContent(id, uid)  // Cek sudah save?
saveContent(id, uid)            // Save karya
unsaveContent(id, uid)          // Unsave karya
```

### **promotionService.ts** - Mengelola Promosi
```typescript
// CRUD Promotion:
createPromotion(...)            // Buat promosi
fetchAllPromotions(user_id)     // Ambil semua promosi
fetchAuthorPromotions(author)   // Promosi milik author
fetchPromotionDetail(id, uid)   // Detail promosi
updatePromotion(id, updates)    // Update promosi
deletePromotion(id)             // Hapus promosi

// Like/Save Promotion:
toggleLikePromotion(id, uid)    // Like/unlike
toggleSavePromotion(id, uid)    // Save/unsave
fetchSavedPromotions(uid)       // Promosi tersimpan
incrementPromotionViews(id)     // Tambah view count
```

---

## 🎯 KESIMPULAN

### ✅ **Yang Sudah Dicapai:**
1. **Arsitektur Solid**
   - Struktur folder terorganisir
   - Service layer modular
   - Type-safe dengan TypeScript

2. **Database Terintegrasi Penuh**
   - 6 tabel dengan relasi yang jelas
   - Triggers untuk auto-update counter
   - Storage untuk file upload

3. **Fitur Core Lengkap**
   - Authentication & authorization
   - CRUD content dengan rich editor
   - Like/Save system realtime
   - Profile & analytics
   - Dark mode

4. **Code Quality**
   - Komentar lengkap di setiap file
   - Error handling yang baik
   - Loading states
   - Konsisten naming convention

### 🚀 **Teknologi Modern:**
- React Native + Expo (Fast development)
- TypeScript (Type safety)
- Supabase (Backend as a Service)
- Rich Text Editor (Professional writing experience)

### 📱 **User Experience:**
- UI/UX intuitif
- Feedback langsung (realtime updates)
- Dark mode support
- Responsive layout

---

## � MASALAH & SOLUSI YANG PERNAH DIALAMI

### 1. **Image Upload Tidak Jalan (Blob Error)** 🖼️

**Masalah:**
- Saat upload gambar ke Supabase Storage, muncul error
- Gambar tidak tersimpan atau URL tidak valid
- Error: "Blob is not defined" atau "Unable to resolve module 'blob'"

**Penyebab:**
- React Native tidak support `Blob` secara native
- Expo SDK perlu polyfill untuk handle file upload
- Format data gambar dari `expo-image-picker` tidak kompatibel langsung

**Solusi:**
```typescript
// ✅ SOLUSI 1: Gunakan FormData dengan file URI
const uploadImage = async (imageUri: string) => {
  try {
    // Ambil file extension dari URI
    const fileExt = imageUri.split('.').pop();
    const fileName = `${Date.now()}.${fileExt}`;
    const filePath = `content-covers/${fileName}`;

    // Buat FormData
    const formData = new FormData();
    formData.append('file', {
      uri: imageUri,
      name: fileName,
      type: `image/${fileExt}`,
    } as any);

    // Upload ke Supabase Storage
    const { data, error } = await supabase.storage
      .from('content-covers')
      .upload(filePath, formData);

    if (error) throw error;

    // Dapatkan public URL
    const { data: urlData } = supabase.storage
      .from('content-covers')
      .getPublicUrl(filePath);

    return urlData.publicUrl;
  } catch (error) {
    console.error('Upload error:', error);
    throw error;
  }
};
```

```typescript
// ✅ SOLUSI 2: Convert ke Base64 (alternatif)
import * as FileSystem from 'expo-file-system';

const uploadImageBase64 = async (imageUri: string) => {
  // Baca file sebagai base64
  const base64 = await FileSystem.readAsStringAsync(imageUri, {
    encoding: FileSystem.EncodingType.Base64,
  });

  const fileExt = imageUri.split('.').pop();
  const fileName = `${Date.now()}.${fileExt}`;
  const filePath = `content-covers/${fileName}`;

  // Upload base64 ke Supabase
  const { data, error } = await supabase.storage
    .from('content-covers')
    .upload(filePath, decode(base64), {
      contentType: `image/${fileExt}`,
    });

  if (error) throw error;

  const { data: urlData } = supabase.storage
    .from('content-covers')
    .getPublicUrl(filePath);

  return urlData.publicUrl;
};
```

**Install Package yang Dibutuhkan:**
```bash
npx expo install expo-file-system
```

---

### 2. **Like/Save Counter Tidak Update Realtime** ❤️

**Masalah:**
- Klik tombol Like/Save tapi angka tidak berubah
- Harus reload page dulu baru counter update
- Database sudah insert tapi UI tidak refresh

**Penyebab:**
- State management tidak update setelah API call
- Tidak ada optimistic update
- Lupa set state setelah berhasil like/save

**Solusi:**
```typescript
// ❌ SALAH - Tidak update state
const handleLike = async () => {
  await likeContent(contentId, userId);
  // UI tidak update karena tidak set state
};

// ✅ BENAR - Update state langsung (optimistic)
const handleLike = async () => {
  if (isLiked) {
    // Unlike
    setIsLiked(false);
    setLikesCount(prev => prev - 1);  // Update UI dulu
    await unlikeContent(contentId, userId);
  } else {
    // Like
    setIsLiked(true);
    setLikesCount(prev => prev + 1);  // Update UI dulu
    await likeContent(contentId, userId);
  }
};
```

**Tambahan: Database Trigger untuk Auto-Increment**
```sql
-- Buat function untuk increment counter
CREATE OR REPLACE FUNCTION increment_content_likes()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE content
  SET likes_count = likes_count + 1
  WHERE id_content = NEW.id_content;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Buat trigger saat INSERT di content_likes
CREATE TRIGGER trigger_increment_likes
AFTER INSERT ON content_likes
FOR EACH ROW
EXECUTE FUNCTION increment_content_likes();

-- Buat trigger saat DELETE di content_likes
CREATE TRIGGER trigger_decrement_likes
AFTER DELETE ON content_likes
FOR EACH ROW
EXECUTE FUNCTION decrement_content_likes();
```

---

### 3. **Rich Text Editor Konten Hilang** 📝

**Masalah:**
- Ketik di RichEditor tapi konten hilang saat save
- `getContentHtml()` return kosong atau undefined
- Content tidak tersimpan ke database

**Penyebab:**
- Lupa pakai `useRef()` untuk RichEditor
- Salah panggil method `getContentHtml()`
- Timing issue - ambil content sebelum editor ready

**Solusi:**
```typescript
// ✅ Setup RichEditor dengan benar
import { useRef } from 'react';
import { RichEditor, RichToolbar } from 'react-native-pell-rich-editor';

const WritingScreen = () => {
  const richText = useRef<RichEditor>(null);  // ✅ Harus pakai useRef
  const [content, setContent] = useState('');

  const handlePublish = async () => {
    // ✅ Ambil content dari editor pakai .current
    const htmlContent = await richText.current?.getContentHtml();
    
    if (!htmlContent || htmlContent.trim() === '') {
      Alert.alert('Error', 'Konten tidak boleh kosong!');
      return;
    }

    // Save ke database
    await createContent({ fill: htmlContent, ... });
  };

  return (
    <>
      <RichToolbar editor={richText} />  {/* ✅ Link toolbar ke editor */}
      <RichEditor
        ref={richText}  {/* ✅ Attach ref */}
        onChange={(text) => setContent(text)}  {/* ✅ Track changes */}
        placeholder="Mulai menulis..."
      />
    </>
  );
};
```

---

### 4. **Word Counter Tidak Akurat** 🔢

**Masalah:**
- Word counter salah hitung kata
- Tag HTML ikut kehitung sebagai kata
- Counter tidak update realtime

**Penyebab:**
- Langsung count HTML string tanpa strip tags
- Tidak handle special characters & line breaks

**Solusi:**
```typescript
// ✅ Function untuk count kata dari HTML
const countWordsFromHTML = (html: string): number => {
  if (!html) return 0;
  
  // 1. Strip semua HTML tags
  const plainText = html
    .replace(/<[^>]*>/g, ' ')  // Hapus semua tags
    .replace(/&nbsp;/g, ' ')   // Ganti &nbsp; jadi spasi
    .replace(/\s+/g, ' ')      // Ganti multiple spaces jadi 1 spasi
    .trim();                    // Hapus spasi di awal/akhir
  
  // 2. Split by space dan filter yang kosong
  const words = plainText
    .split(' ')
    .filter(word => word.length > 0);
  
  return words.length;
};

// ✅ Pakai di onChange handler
<RichEditor
  ref={richText}
  onChange={(html) => {
    const wordCount = countWordsFromHTML(html);
    setWordCount(wordCount);
    
    // Validasi max words
    if (wordCount > 5000) {
      Alert.alert('Peringatan', 'Maksimal 5000 kata!');
    }
  }}
/>
```

---

### 5. **Navigation Tidak Refresh Data** 🔄

**Masalah:**
- Setelah create/edit content, balik ke list tapi data tidak update
- Harus manually pull to refresh
- Data baru tidak muncul

**Penyebab:**
- Pakai `useEffect()` yang hanya run sekali saat mount
- Tidak ada listener untuk screen focus
- Navigation tidak trigger reload

**Solusi:**
```typescript
import { useFocusEffect } from '@react-navigation/native';
import { useCallback } from 'react';

// ❌ SALAH - Hanya load sekali
useEffect(() => {
  loadContents();
}, []);  // Empty dependency, hanya run saat mount

// ✅ BENAR - Load setiap kali screen difocus
useFocusEffect(
  useCallback(() => {
    loadContents();  // ✅ Reload data setiap focus
    return () => {
      // Cleanup jika perlu
    };
  }, [])
);
```

**Atau pakai navigation listener:**
```typescript
useEffect(() => {
  const unsubscribe = navigation.addListener('focus', () => {
    loadContents();  // ✅ Reload saat screen focus
  });

  return unsubscribe;  // Cleanup listener
}, [navigation]);
```

---

### 6. **Supabase Auth Session Expired** 🔐

**Masalah:**
- User tiba-tiba logout otomatis
- Error "Session expired" saat fetch data
- Auth token invalid

**Penyebab:**
- Supabase session expire setelah beberapa waktu
- Tidak ada auto-refresh token
- Tidak handle session expiry

**Solusi:**
```typescript
// ✅ Setup auto refresh session
import { useEffect } from 'react';
import { supabase } from './services/supabase';

const App = () => {
  useEffect(() => {
    // Listen auth state changes
    const { data: authListener } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        if (event === 'SIGNED_OUT') {
          // Handle logout
          navigation.navigate('Landing');
        } else if (event === 'TOKEN_REFRESHED') {
          // Token berhasil di-refresh
          console.log('Token refreshed');
        }
      }
    );

    return () => {
      authListener?.subscription.unsubscribe();
    };
  }, []);
};

// ✅ Check session sebelum API call
const fetchData = async () => {
  const { data: { session }, error } = await supabase.auth.getSession();
  
  if (!session) {
    Alert.alert('Session expired', 'Silakan login kembali');
    navigation.navigate('Login');
    return;
  }
  
  // Lanjutkan fetch data
  const { data } = await supabase.from('content').select('*');
};
```

---

### 7. **Database Query JOIN Tidak Bekerja** 🗄️

**Masalah:**
- Data dari tabel lain tidak muncul (misal: pen_name, profile_image)
- Error "column does not exist"
- Relasi foreign key tidak jalan

**Penyebab:**
- Salah syntax JOIN di Supabase
- Nama kolom foreign key tidak sesuai
- Tidak pakai `.select()` dengan nested query yang benar

**Solusi:**
```typescript
// ❌ SALAH - JOIN syntax SQL tidak work di Supabase
const { data } = await supabase
  .from('content')
  .select('*, users.pen_name')  // ❌ Salah
  .join('users', 'content.id_author = users.user_id');  // ❌ Tidak ada .join()

// ✅ BENAR - Pakai nested select syntax Supabase
const { data } = await supabase
  .from('content')
  .select(`
    *,
    users (
      pen_name,
      profile_image
    )
  `)
  .eq('id_content', contentId)
  .single();

// ✅ Flatten data setelah fetch
const flattenedData = {
  ...data,
  pen_name: data.users?.pen_name,
  profile_image: data.users?.profile_image,
};
```

**Setup Foreign Key di Database:**
```sql
-- Pastikan foreign key relationship ada
ALTER TABLE content
ADD CONSTRAINT fk_author
FOREIGN KEY (id_author)
REFERENCES users(user_id)
ON DELETE CASCADE;
```

---

### 8. **TypeScript Error "Type Mismatch"** 📘

**Masalah:**
- Error: "Type 'X' is not assignable to type 'Y'"
- Red underlines di VS Code
- Build gagal karena type error

**Penyebab:**
- Interface/Type tidak match dengan data dari database
- Missing properties di type definition
- Any type overuse

**Solusi:**
```typescript
// ✅ Buat interface yang match dengan database
interface Content {
  id_content: string;
  title: string;
  fill: string;
  category: string;
  id_author: string;
  status: 'draft' | 'published' | 'archived';  // ✅ Union type
  cover_image?: string;  // ✅ Optional dengan ?
  likes_count: number;
  saves_count: number;
  created_at: string;
  updated_at: string;
  // Dari JOIN
  pen_name?: string;
  profile_image?: string;
}

// ✅ Pakai interface di state
const [content, setContent] = useState<Content | null>(null);

// ✅ Type guard untuk safety
if (content?.pen_name) {
  // TypeScript tahu pen_name exist
  console.log(content.pen_name);
}
```

---

### 9. **Format Tanggal Invalid / Timestamp Error** 📅

**Masalah:**
- Tanggal tampil "Invalid Date" atau "NaN"
- Error: "toLocaleDateString is not a function"
- Format tanggal tidak sesuai (tampil format English, bukan Indonesia)
- Timestamp dari database tidak terbaca

**Penyebab:**
- Format timestamp dari Supabase berbeda dengan JavaScript Date
- Timezone mismatch antara server dan client
- String date tidak valid untuk constructor `new Date()`
- Missing null check untuk field timestamp

**Contoh Error:**
```typescript
// ❌ SALAH - Langsung parse tanpa validasi
const formatDate = (dateString) => {
  const date = new Date(dateString);  // Bisa jadi Invalid Date
  return date.toLocaleDateString('id-ID');  // Error jika date invalid
};

// Hasil: "Invalid Date" atau crash
```

**Solusi Lengkap:**
```typescript
// ✅ BENAR - Dengan validasi & error handling
const formatDate = (dateString) => {
  // 1️⃣ Check jika dateString kosong/null/undefined
  if (!dateString) return 'N/A';

  try {
    // 2️⃣ Buat Date object
    const date = new Date(dateString);
    
    // 3️⃣ Validasi apakah date valid (cek NaN)
    if (isNaN(date.getTime())) {
      console.warn('Invalid date:', dateString);
      return 'N/A';
    }

    // 4️⃣ Format dengan locale Indonesia
    return date.toLocaleDateString('id-ID', {
      day: 'numeric',       // 12
      month: 'long',        // Januari
      year: 'numeric'       // 2025
    });
    // Output: "12 Januari 2025"
    
  } catch (error) {
    console.error('Format date error:', error);
    return 'N/A';
  }
};
```

**Variasi Format Tanggal:**

```typescript
// Format 1: Tanggal lengkap (12 Januari 2025)
date.toLocaleDateString('id-ID', {
  day: 'numeric',
  month: 'long',
  year: 'numeric'
});

// Format 2: Tanggal pendek (12 Jan 2025)
date.toLocaleDateString('id-ID', {
  day: 'numeric',
  month: 'short',
  year: 'numeric'
});

// Format 3: Hanya bulan & tahun (Januari 2025)
date.toLocaleDateString('id-ID', {
  month: 'long',
  year: 'numeric'
});

// Format 4: Dengan hari (Senin, 12 Januari 2025)
date.toLocaleDateString('id-ID', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
  year: 'numeric'
});
```

**Setup Database untuk Auto Timestamp:**

```sql
-- Di Supabase, pastikan kolom timestamp punya default value
CREATE TABLE content (
  id_content UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT NOT NULL,
  fill TEXT,
  
  -- ✅ Auto-fill created_at saat INSERT
  created_at TIMESTAMPTZ DEFAULT NOW(),
  
  -- ✅ Auto-update updated_at saat UPDATE
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Buat trigger untuk auto-update updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER set_updated_at
BEFORE UPDATE ON content
FOR EACH ROW
EXECUTE FUNCTION update_updated_at_column();
```

**Handle di React Native:**

```typescript
// ✅ Pastikan field ada sebelum render
{content.created_at && (
  <Text>
    Dibuat: {formatDate(content.created_at)}
  </Text>
)}

// ✅ Fallback jika updated_at tidak ada
{content.updated_at && content.updated_at !== content.created_at && (
  <Text>
    Diperbarui: {formatDate(content.updated_at)}
  </Text>
)}

// ✅ Fallback ke created_at jika published_at kosong
<Text>
  Dipublikasikan: {formatDate(content.published_at || content.created_at)}
</Text>
```

**Format Member Since:**
```typescript
// Format untuk "Member sejak Januari 2025"
const formatJoinDate = (dateString) => {
  if (!dateString) return '';
  
  try {
    return new Date(dateString).toLocaleDateString('id-ID', {
      year: 'numeric',
      month: 'long'
    });
  } catch (error) {
    return '';
  }
};

// Usage:
<Text>Member Scripto sejak {formatJoinDate(userData.created_at)} 📚</Text>
```

**Debugging Tips:**

```typescript
// 1️⃣ Log raw timestamp dari database
console.log('Raw timestamp:', content.created_at);
// Output: "2025-01-12T08:30:00.000Z"

// 2️⃣ Log setelah convert ke Date
const date = new Date(content.created_at);
console.log('Date object:', date);
console.log('Is valid?', !isNaN(date.getTime()));

// 3️⃣ Log formatted result
console.log('Formatted:', formatDate(content.created_at));
// Output: "12 Januari 2025"
```

**Common Timezone Issues:**

```typescript
// Problem: Tanggal selisih 1 hari
// Cause: Timezone UTC vs Local

// ✅ Solution 1: Gunakan TIMESTAMPTZ di database (bukan TIMESTAMP)
// Supabase otomatis handle timezone dengan TIMESTAMPTZ

// ✅ Solution 2: Force ke timezone tertentu
const formatDateWithTimezone = (dateString) => {
  const date = new Date(dateString);
  
  // Format dengan timezone Jakarta (WIB = UTC+7)
  return date.toLocaleString('id-ID', {
    timeZone: 'Asia/Jakarta',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
};
// Output: "12 Januari 2025, 15.30"
```

---

### 10. **Gradient Background & Animasi Expand/Collapse** 🎨

Berikut adalah penjelasan tentang 2 fitur UI/UX yang Anda implementasikan:

---

## 🌈 **1. GRADIENT BACKGROUND (Linear Gradient)**

**Dipakai di:** LandingScreen.tsx

**Fungsi/Library:** `LinearGradient` dari `expo-linear-gradient`

**Code yang Anda Pakai:**
```typescript
// 📍 Lokasi: LandingScreen.tsx

import { LinearGradient } from 'expo-linear-gradient';

<LinearGradient
    colors={['#A53860', '#670D2F', '#3A0519']}
    style={styles.gradient}
>
    {/* Content di sini */}
</LinearGradient>
```

**Penjelasan:**
- `colors={[...]}` → Array warna dari atas ke bawah
  - `#A53860` → Pink tua (atas)
  - `#670D2F` → Merah maroon (tengah)
  - `#3A0519` → Merah sangat gelap (bawah)
- **Hasil**: Background gradasi dari pink ke merah gelap (smooth transition)

**Cara Kerja:**
```typescript
// 1️⃣ Install package
npx expo install expo-linear-gradient

// 2️⃣ Import
import { LinearGradient } from 'expo-linear-gradient';

// 3️⃣ Gunakan sebagai wrapper
<LinearGradient
    colors={['#warna1', '#warna2', '#warna3']}  // Min 2 warna
    start={{ x: 0, y: 0 }}      // Optional: Start point (default top-left)
    end={{ x: 0, y: 1 }}        // Optional: End point (default bottom-right)
    style={styles.gradient}
>
    <Text>Content</Text>
</LinearGradient>
```

**Variasi Gradient:**
```typescript
// Horizontal gradient (kiri → kanan)
<LinearGradient
    colors={['#FF6B6B', '#4ECDC4']}
    start={{ x: 0, y: 0 }}
    end={{ x: 1, y: 0 }}
/>

// Diagonal gradient
<LinearGradient
    colors={['#667EEA', '#764BA2']}
    start={{ x: 0, y: 0 }}
    end={{ x: 1, y: 1 }}
/>

// Multi-color gradient
<LinearGradient
    colors={['#FF0080', '#FF8C00', '#40E0D0', '#00C9FF']}
/>
```

**Styling:**
```typescript
const styles = StyleSheet.create({
  gradient: {
    flex: 1,                    // Full screen
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 80,
    paddingHorizontal: 30,
  }
});
```

---

## 🎬 **2. ANIMASI EXPAND/COLLAPSE (Spring Animation)**

**Dipakai di:** HomeAuthorScreen.tsx (Sidebar berita)

**Fungsi/Library:** `Animated` dari React Native

**Nama Animasi:** **Spring Animation** (dengan interpolate untuk width)

**Code yang Anda Pakai:**
```typescript
// 📍 Lokasi: HomeAuthorScreen.tsx, line 21 & 166-171

import { Animated } from 'react-native';

// 1️⃣ Setup Animated Value
const newsWidth = useRef(new Animated.Value(0)).current;
const [newsExpanded, setNewsExpanded] = useState(false);

// 2️⃣ Toggle Function dengan Spring Animation
const toggleNews = () => {
    const toValue = newsExpanded ? 0 : 1;
    setNewsExpanded(!newsExpanded);
    
    Animated.spring(newsWidth, {
      toValue,                   // Target value (0 atau 1)
      useNativeDriver: false,    // Harus false untuk width/height
      tension: 50,               // Kekencangan spring (makin tinggi makin cepat)
      friction: 7                // Gesekan (makin tinggi makin smooth)
    }).start();
};

// 3️⃣ Interpolate Value → Width
const sidebarWidthInterpolate = newsWidth.interpolate({
    inputRange: [0, 1],              // Range input (dari Animated.Value)
    outputRange: [60, width * 0.5]   // Range output (60px → 50% layar)
});

// 4️⃣ Apply ke Component
<Animated.View 
    style={[
      styles.sidebar,
      { 
        width: sidebarWidthInterpolate,  // Animated width
        backgroundColor: isDark ? COLORS.dark : '#F9F9F9'
      }
    ]}
>
    <ScrollView>
      {/* Content berita */}
    </ScrollView>
</Animated.View>

// 5️⃣ Trigger Button
<TouchableOpacity onPress={toggleNews}>
    <Ionicons name={newsExpanded ? "close" : "menu"} size={28} />
</TouchableOpacity>
```

**Penjelasan Step-by-Step:**

### **Step 1: Setup Animated Value**
```typescript
const newsWidth = useRef(new Animated.Value(0)).current;
```
- `useRef()` → Simpan value yang persisten (tidak reset saat re-render)
- `new Animated.Value(0)` → Initial value = 0 (collapsed)
- `.current` → Ambil value dari ref

### **Step 2: Spring Animation**
```typescript
Animated.spring(newsWidth, {
  toValue: newsExpanded ? 0 : 1,
  useNativeDriver: false,
  tension: 50,
  friction: 7
}).start();
```
- `Animated.spring()` → Animasi dengan efek "bouncy" (seperti per)
- `toValue` → Target akhir (0 = collapsed, 1 = expanded)
- `useNativeDriver: false` → Wajib false untuk animasi width/height
- `tension` → Kecepatan animasi (default: 40)
- `friction` → Smoothness (default: 7)

### **Step 3: Interpolate (Mapping Value)**
```typescript
const sidebarWidthInterpolate = newsWidth.interpolate({
    inputRange: [0, 1],
    outputRange: [60, width * 0.5]
});
```
**Cara Kerja Interpolate:**
- Input 0 → Output 60 (width = 60px, collapsed)
- Input 0.5 → Output (60 + 50%) (tengah-tengah animasi)
- Input 1 → Output 50% screen width (expanded)

**Contoh Mapping:**
```
newsWidth = 0   → width = 60px
newsWidth = 0.3 → width = 156px
newsWidth = 0.7 → width = 252px
newsWidth = 1   → width = 50% screen
```

### **Step 4: Animated Component**
```typescript
<Animated.View style={{ width: sidebarWidthInterpolate }}>
```
- **Harus pakai `Animated.View`**, bukan `View` biasa
- Width otomatis berubah smooth sesuai animasi

---

## 🎯 **Jenis Animasi di React Native**

### **1. Spring Animation** (yang Anda pakai)
```typescript
Animated.spring(value, {
  toValue: 1,
  tension: 50,      // Kekencangan
  friction: 7,      // Gesekan
  useNativeDriver: false
}).start();
```
**Karakteristik:** Bouncy, seperti pegas
**Use Case:** Toggle expand/collapse, bounce effect

### **2. Timing Animation**
```typescript
Animated.timing(value, {
  toValue: 1,
  duration: 300,    // Durasi dalam ms
  easing: Easing.ease,
  useNativeDriver: true
}).start();
```
**Karakteristik:** Linear/smooth, sesuai waktu
**Use Case:** Fade in/out, slide transition

### **3. Decay Animation**
```typescript
Animated.decay(value, {
  velocity: 0.5,    // Kecepatan awal
  deceleration: 0.997,
  useNativeDriver: true
}).start();
```
**Karakteristik:** Perlambatan natural
**Use Case:** Scroll momentum

---

## 📊 **Property yang Bisa Dianimasikan**

**✅ Dengan `useNativeDriver: true` (Fast):**
- `opacity`
- `transform` (translateX, translateY, rotate, scale)

**❌ Harus `useNativeDriver: false` (Slower):**
- `width`, `height`
- `backgroundColor`
- `borderRadius`
- `top`, `left`, `right`, `bottom`

**Contoh:**
```typescript
// ✅ FAST - Pakai native driver
Animated.timing(opacity, {
  toValue: 1,
  useNativeDriver: true  // ✅
}).start();

<Animated.View style={{ opacity }}>

// ❌ SLOW - Tidak bisa native driver
Animated.timing(width, {
  toValue: 200,
  useNativeDriver: false  // ❌ Harus false
}).start();

<Animated.View style={{ width }}>
```

---

## 🎨 **Kombinasi Animasi + Conditional Rendering**

```typescript
// Yang Anda pakai di sidebar:
{newsExpanded && (
  <Text style={styles.sidebarTitle}>
    📰 Berita Terkini
  </Text>
)}

{!newsExpanded && (
  <View style={styles.collapsedNewsIcons}>
    <Ionicons name="newspaper-outline" size={24} />
    <Text>{news.length}</Text>
  </View>
)}
```

**Efek:**
- Collapsed (60px): Hanya tampil icon & angka
- Expanded (50% screen): Tampil judul & list berita
- Animasi width smooth dengan spring effect

---

## 🔧 **Troubleshooting Animasi**

### **Problem: Animasi tidak smooth/patah-patah**
```typescript
// ✅ Solution: Gunakan useNativeDriver: true jika memungkinkan
Animated.timing(opacity, {
  toValue: 1,
  useNativeDriver: true  // Run on native thread
}).start();
```

### **Problem: Warning "useNativeDriver was not specified"**
```typescript
// ✅ Solution: Selalu specify useNativeDriver
Animated.spring(value, {
  toValue: 1,
  useNativeDriver: false  // Wajib specify
}).start();
```

### **Problem: Animasi terlalu cepat/lambat**
```typescript
// ✅ Adjust tension & friction
Animated.spring(value, {
  toValue: 1,
  tension: 100,    // Makin tinggi = makin cepat
  friction: 10,    // Makin tinggi = makin smooth
  useNativeDriver: false
}).start();
```

---

### 11. **Register User Gagal / Tidak Mempan** 👤

**Masalah:**
- Klik tombol "Daftar" tapi tidak terjadi apa-apa
- Tidak muncul pesan sukses atau error
- User tidak berhasil terdaftar di database
- Form register tidak memberikan feedback

**Penyebab:**
- **Validasi email tidak ada** di function `handleSignUp()`
- Email kosong/invalid tidak terdeteksi sebelum kirim ke Supabase
- Supabase reject request tapi error tidak ter-catch dengan benar

**Error di Console:**
```
InteractionManager warning...
(tapi error sebenarnya: email validation failed di Supabase)
```

**Solusi:**

```typescript
// ❌ SALAH - Tidak validasi email
const handleSignUp = async () => {
    try {
        if (!username.trim()) {
            throw new Error("Username wajib diisi.");
        }
        if (password.length < 6) {
            throw new Error("Password minimal 6 karakter.");
        }
        // ❌ Langsung register tanpa cek email!
        await signUp(email.trim(), password.trim(), username.trim());
    } catch (error) {
        displayMessage("Gagal: " + error.message, true);
    }
};
```

```typescript
// ✅ BENAR - Dengan validasi email lengkap
const handleSignUp = async () => {
    setLoading(true);
    displayMessage(null);

    try {
        // 1️⃣ Validasi username
        if (!username.trim()) {
            throw new Error("Nama pengguna (Username) wajib diisi.");
        }

        // 2️⃣ Validasi email tidak kosong
        if (!email.trim()) {
            throw new Error("Email wajib diisi.");
        }

        // 3️⃣ Validasi format email
        if (!email.includes('@') || !email.includes('.')) {
            throw new Error("Format email tidak valid.");
        }

        // 4️⃣ Validasi password minimal 6 karakter
        if (password.length < 6) {
            throw new Error("Kata sandi minimal 6 karakter.");
        }

        // 5️⃣ Proses register (semua validasi sudah pass)
        await signUp(email.trim(), password.trim(), username.trim());

        // 6️⃣ Sukses - reset form & switch ke login
        displayMessage("Pendaftaran Sukses! Silakan login dengan akun Anda.");
        setIsLoginMode(true);
        setUsername('');
        setEmail('');
        setPassword('');
        
    } catch (error) {
        // 7️⃣ Tampilkan error ke user
        displayMessage("Pendaftaran Gagal. " + error.message, true);
    } finally {
        setLoading(false);
    }
};
```

**Validasi Email yang Lebih Ketat (Optional):**

```typescript
// Function validasi email dengan Regex
const isValidEmail = (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
};

// Pakai di handleSignUp
if (!isValidEmail(email.trim())) {
    throw new Error("Format email tidak valid. Contoh: user@example.com");
}
```

**Flow Register yang Benar:**

```
1. User isi form (username, email, password)
   ↓
2. Klik tombol "Daftar"
   ↓
3. Validasi client-side:
   ✅ Username tidak kosong?
   ✅ Email tidak kosong?
   ✅ Email format valid (@, .)?
   ✅ Password minimal 6 karakter?
   ↓
4. Kalau semua validasi pass:
   → Call signUp(email, password, username)
   ↓
5. AuthService.signUp():
   a. supabase.auth.signUp() → Buat akun
   b. Insert ke tabel users → Simpan profil
   ↓
6. Kalau sukses:
   → Tampil "Pendaftaran Sukses!"
   → Auto switch ke form Login
   → Reset semua input field
   ↓
7. Kalau gagal:
   → Tampil error message ke user
   → Form tetap terisi (tidak reset)
```

**Troubleshooting Register:**

### **Problem 1: "Email already registered"**
```typescript
// Error dari Supabase
catch (error) {
    if (error.message.includes('already registered')) {
        displayMessage("Email sudah terdaftar! Silakan login.", true);
    } else {
        displayMessage("Gagal: " + error.message, true);
    }
}
```

### **Problem 2: Email confirmation required**
```typescript
// MASALAH: User harus konfirmasi email dulu sebelum bisa login
// Email dari Supabase: "Confirm Your Signup"
// User harus klik link → baru bisa login

// ✅ SOLUSI 1: Matikan email confirmation di Supabase Dashboard
// 1. Buka Supabase Dashboard → Project → Authentication
// 2. Klik "Email Auth" di sidebar
// 3. Scroll ke "Email Confirmations"
// 4. Toggle OFF "Enable email confirmations"
// 5. Save changes

// ✅ SOLUSI 2: Update code untuk skip confirmation (optional)
const { data, error } = await supabase.auth.signUp({ 
    email, 
    password,
    options: {
        emailRedirectTo: undefined,  // Skip email redirect
    }
});

// ✅ SOLUSI 3: Auto-confirm user setelah register (jika punya admin access)
// Di Supabase Dashboard → Authentication → Users
// Klik user → Confirm User manually
```

**Catatan Penting:**
- Untuk **development/testing**: Matikan email confirmation
- Untuk **production**: Aktifkan email confirmation untuk security
- User yang belum konfirmasi email **tidak bisa login** sampai klik link di email

### **Problem 3: Password terlalu lemah**
```typescript
// Supabase minimal 6 karakter
// Bisa ditambah validasi lebih ketat:
if (password.length < 8) {
    throw new Error("Password minimal 8 karakter untuk keamanan.");
}

// Cek ada huruf + angka
const hasLetter = /[a-zA-Z]/.test(password);
const hasNumber = /[0-9]/.test(password);

if (!hasLetter || !hasNumber) {
    throw new Error("Password harus kombinasi huruf dan angka.");
}
```

### **Problem 4: Supabase Auth settings**
```sql
-- Cek di Supabase Dashboard → Settings → Auth
-- Pastikan:
✅ Enable Email Signup
✅ Site URL sesuai (http://localhost:8081 untuk Expo)
✅ Redirect URLs include expo://
```

**Testing Register:**

```typescript
// Test case 1: Email kosong
Email: ""
Username: "John"
Password: "123456"
Expected: ❌ Error "Email wajib diisi."

// Test case 2: Email invalid
Email: "invalid-email"
Username: "John"
Password: "123456"
Expected: ❌ Error "Format email tidak valid."

// Test case 3: Password kurang dari 6
Email: "john@example.com"
Username: "John"
Password: "12345"
Expected: ❌ Error "Kata sandi minimal 6 karakter."

// Test case 4: Semua valid
Email: "john@example.com"
Username: "John Doe"
Password: "password123"
Expected: ✅ "Pendaftaran Sukses!"
```

**Debug Console Log:**

```typescript
const handleSignUp = async () => {
    console.log('🔵 Register attempt:', { username, email, password: '***' });
    
    try {
        // Validasi...
        console.log('✅ Validation passed');
        
        await signUp(email.trim(), password.trim(), username.trim());
        console.log('✅ Register success');
        
    } catch (error) {
        console.error('❌ Register failed:', error.message);
        displayMessage("Gagal: " + error.message, true);
    }
};
```

---

### 12. **Email Confirmation Required (User Harus Konfirmasi Email)** 📧

**Masalah:**
- Setelah register, muncul pesan "Pendaftaran Sukses"
- Tapi user **tidak bisa login**
- Email dari Supabase: "Confirm Your Signup"
- Harus klik link "Confirm your mail" di email dulu
- Ribet untuk development/testing

**Screenshot Masalah:**
```
App: "Pendaftaran Sukses! Silakan login..."
↓
User coba login
↓
Error: "Email not confirmed" atau "Invalid login credentials"
↓
Cek email → Ada "Confirm Your Signup" dari Supabase
```

**Penyebab:**
- Supabase secara default **enable email confirmation**
- Ini untuk security, tapi ribet saat development
- User harus buka email → klik link → baru bisa login

---

## 🔧 **SOLUSI (Pilih Salah Satu):**

### **✅ Solusi 1: Matikan Email Confirmation (Recommended untuk Development)**

**Step-by-step di Supabase Dashboard:**

```
1. Buka https://app.supabase.com
   ↓
2. Pilih Project Anda (final-project-mobile...)
   ↓
3. Sidebar kiri → Authentication
   ↓
4. Klik "Email Auth" atau "Providers"
   ↓
5. Scroll ke bawah → Cari "Email Confirmations"
   ↓
6. Toggle OFF "Enable email confirmations"
   ↓
7. Klik "Save" di kanan atas
   ↓
8. ✅ Done! User bisa langsung login tanpa konfirmasi
```

**Visual Guide:**
```
┌─────────────────────────────────────────┐
│ Authentication > Providers > Email Auth │
├─────────────────────────────────────────┤
│                                         │
│ Email Confirmations                     │
│ ┌───────────────────────────────────┐   │
│ │ ○ Enable email confirmations      │   │  ← Toggle ini OFF
│ └───────────────────────────────────┘   │
│                                         │
│ Require users to confirm their email    │
│ address before signing in.              │
│                                         │
│                    [Save]               │
└─────────────────────────────────────────┘
```

---

### **✅ Solusi 2: Confirm User Secara Manual (One-time)**

Jika sudah terlanjur register dan tidak bisa login:

```
1. Buka Supabase Dashboard → Authentication → Users
   ↓
2. Cari email user yang baru register (intaniasubekti20@gmail.com)
   ↓
3. Klik email user tersebut
   ↓
4. Di detail user, cari bagian "Email Confirmed"
   ↓
5. Klik "Confirm User" atau ubah status jadi confirmed
   ↓
6. ✅ User sekarang bisa login!
```

---

### **✅ Solusi 3: Update Code (Auto-skip Confirmation)**

Tambahkan options di code signup:

```typescript
// 📍 File: AuthService.ts

export const signUp = async (email, password, username) => {
    // Buat akun dengan options skip confirmation
    const { data, error } = await supabase.auth.signUp({ 
        email, 
        password,
        options: {
            emailRedirectTo: undefined,  // Skip email redirect
            data: {
                username: username  // Bisa simpan metadata tambahan
            }
        }
    });

    if (error) { 
        throw new Error(error.message); 
    }

    const user = data.user;
    
    // Cek apakah user berhasil dibuat
    if (!user) {
        throw new Error('Pendaftaran gagal. Silakan coba lagi.');
    }

    // Rest of code...
};
```

**Note:** Solusi 3 tetap butuh Solusi 1 (matikan di dashboard)

---

## 🎯 **CARA TEST SETELAH FIX:**

### **Test 1: Register User Baru**
```
1. Buka app → Form Register
2. Isi data:
   - Nama: "Test User"
   - Email: "testuser@gmail.com"
   - Password: "password123"
3. Klik "Daftar"
4. ✅ Expected: "Pendaftaran Sukses!"
5. ❌ TIDAK perlu buka email
6. ❌ TIDAK perlu klik link konfirmasi
```

### **Test 2: Login Langsung**
```
1. Setelah register, otomatis pindah ke form Login
2. Login dengan email & password yang sama
3. ✅ Expected: Langsung masuk ke app (Author/Reader tabs)
4. ❌ TIDAK ada error "Email not confirmed"
```

---

## 📊 **COMPARISON:**

| Kondisi | Sebelum (Email Confirmation ON) | Sesudah (Email Confirmation OFF) |
|---------|--------------------------------|----------------------------------|
| Setelah Register | Harus buka email | ✅ Langsung bisa login |
| Email dari Supabase | "Confirm Your Signup" | ❌ Tidak ada email |
| Flow | Register → Email → Klik Link → Login | Register → Login ✅ |
| Development | ❌ Ribet | ✅ Cepat & mudah |
| Production | ✅ Aman (verify email) | ⚠️ Kurang aman |

---

## ⚠️ **IMPORTANT NOTES:**

### **Untuk Development (Sekarang):**
```
✅ Matikan email confirmation
✅ Fokus testing fitur app
✅ Tidak perlu buka-buka email
```

### **Untuk Production (Nanti):**
```
⚠️ Aktifkan lagi email confirmation
⚠️ Handle email confirmation flow di app
⚠️ Tambah handling untuk "email not confirmed" error
```

---

## 🔐 **Handle Email Confirmation di Production (Future):**

Jika ingin tetap pakai email confirmation (production):

```typescript
// 1. Update LoginScreen untuk handle unconfirmed email
const handleLogin = async () => {
    try {
        const { role } = await signIn(email, password);
        navigateByRole(role);
    } catch (error) {
        // Check jika error karena email belum dikonfirmasi
        if (error.message.includes('Email not confirmed')) {
            Alert.alert(
                'Email Belum Dikonfirmasi',
                'Silakan cek email Anda dan klik link konfirmasi.\n\nBelum dapat email?',
                [
                    { text: 'Kirim Ulang', onPress: () => resendConfirmation(email) },
                    { text: 'OK', style: 'cancel' }
                ]
            );
        } else {
            displayMessage("Login Gagal. " + error.message, true);
        }
    }
};

// 2. Function kirim ulang email konfirmasi
const resendConfirmation = async (email) => {
    try {
        const { error } = await supabase.auth.resend({
            type: 'signup',
            email: email,
        });
        
        if (error) throw error;
        
        Alert.alert('Sukses', 'Email konfirmasi berhasil dikirim ulang!');
    } catch (error) {
        Alert.alert('Error', 'Gagal mengirim email: ' + error.message);
    }
};

// 3. Handle deep link dari email confirmation
// Di App.tsx atau navigation setup
Linking.addEventListener('url', (event) => {
    const url = event.url;
    if (url.includes('confirm')) {
        // Handle email confirmation success
        Alert.alert('Sukses', 'Email berhasil dikonfirmasi! Silakan login.');
    }
});
```

---

### 13. **Reader Bisa Like/Save (Bug Permission)** 🔒

**Masalah:**
- User dengan role **Reader** bisa klik tombol Like & Save
- Reader bisa insert data ke tabel `content_likes` dan `content_saves`
- Seharusnya Reader **hanya bisa lihat/baca**, tidak bisa interaksi like/save
- Melanggar business logic: Reader = read-only mode

**Penyebab:**
- Function `handleLike()` dan `handleSave()` di Reader screens **masih aktif**
- Tidak ada check role sebelum execute like/save
- Copy-paste code dari Author screens tanpa modifikasi permission

**Lokasi Bug:**
1. `ContentDetailReaderScreen.tsx` → handleLike, handleSave
2. `HomepageReaderScreen.tsx` → handleLike, handleSave
3. `LibrarySearchScreen.tsx` → handleLike, handleSave

---

## ✅ **SOLUSI:**

### **Before (BUG - Reader bisa like/save):**
```typescript
// ❌ SALAH - Reader bisa like/save ke database
const handleLike = async (contentId: string, currentlyLiked: boolean) => {
    if (!userId) {
      Alert.alert('Login Required', 'Anda harus login...');
      return;
    }
    
    try {
      // ❌ Reader bisa insert/delete ke database!
      if (currentlyLiked) {
        await supabase
          .from('content_likes')
          .delete()
          .eq('id_content', contentId)
          .eq('id_user', userId);
      } else {
        await supabase
          .from('content_likes')
          .insert({ id_content: contentId, id_user: userId });
      }
      
      // Update UI
      setContent({...content, is_liked: !currentlyLiked});
    } catch (error) {
      Alert.alert('Error', 'Gagal like');
    }
};
```

### **After (FIXED - Reader tidak bisa like/save):**
```typescript
// ✅ BENAR - Reader hanya dapat alert, tidak bisa like/save
const handleLike = async () => {
    // Blokir aksi like untuk Reader
    Alert.alert(
      'Fitur Khusus Author',
      'Maaf, fitur Like hanya tersedia untuk Author. Reader hanya bisa melihat dan membaca konten.',
      [{ text: 'OK' }]
    );
};

const handleSave = async () => {
    // Blokir aksi save untuk Reader
    Alert.alert(
      'Fitur Khusus Author',
      'Maaf, fitur Simpan hanya tersedia untuk Author. Reader hanya bisa melihat dan membaca konten.',
      [{ text: 'OK' }]
    );
};
```

---

## 📊 **COMPARISON:**

| Aspek | Sebelum Fix (BUG) | Setelah Fix (BENAR) |
|-------|-------------------|---------------------|
| **Reader klik Like** | ✅ Bisa like/unlike | ❌ Alert "Fitur Khusus Author" |
| **Reader klik Save** | ✅ Bisa save/unsave | ❌ Alert "Fitur Khusus Author" |
| **Database Write** | ✅ Insert/delete data | ❌ Tidak ada write |
| **UI Update** | ✅ Counter berubah | ❌ Tidak berubah |
| **Permission** | ❌ Salah (Reader = Author) | ✅ Benar (Reader read-only) |

---

## 🎯 **BUSINESS LOGIC YANG BENAR:**

```
┌─────────────────────────────────────────────┐
│              SCRIPTO APP ROLES              │
├─────────────────────────────────────────────┤
│                                             │
│  👤 READER (Read-Only)                      │
│  ✅ Bisa: Lihat promosi, baca konten        │
│  ❌ Tidak Bisa: Like, Save, Comment         │
│                                             │
│  ✍️ AUTHOR (Full Access)                    │
│  ✅ Bisa: Lihat, Baca, Like, Save           │
│  ✅ Bisa: Buat konten, Edit, Delete         │
│  ✅ Bisa: Buat promosi                      │
│                                             │
│  🔐 SUPER ADMIN                             │
│  ✅ Bisa: Semua (manage users, content)     │
│                                             │
└─────────────────────────────────────────────┘
```

---

## 🧪 **TESTING:**

### **Test 1: Reader Coba Like**
```
1. Login sebagai Reader (role = 'reader')
2. Buka ContentDetailReaderScreen
3. Klik tombol ❤️ Like
4. ✅ Expected: Alert "Fitur Khusus Author"
5. ❌ Tidak ada insert ke content_likes
6. ❌ Counter likes tidak berubah
```

### **Test 2: Reader Coba Save**
```
1. Login sebagai Reader
2. Buka HomepageReaderScreen
3. Klik tombol 🔖 Save
4. ✅ Expected: Alert "Fitur Khusus Author"
5. ❌ Tidak ada insert ke content_saves
6. ❌ Counter saves tidak berubah
```

### **Test 3: Author Tetap Bisa Like/Save**
```
1. Login sebagai Author (role = 'author')
2. Buka ContentDetailScreen (Author version)
3. Klik tombol ❤️ Like
4. ✅ Expected: Like berhasil, counter +1
5. ✅ Data masuk ke content_likes
6. ✅ UI update realtime
```

---

## 🔍 **CARA CEK BUG DI DATABASE:**

Sebelum fix, cek apakah ada data dari Reader:

```sql
-- Cek content_likes dari user Reader
SELECT 
  cl.*,
  u.role,
  u.email
FROM content_likes cl
JOIN users u ON cl.id_user = u.user_id
WHERE u.role = 'reader';

-- Kalau ada data → BUG! Reader seharusnya tidak bisa like
-- Kalau kosong → Aman
```

**Cleanup data salah (optional):**
```sql
-- Hapus semua likes/saves dari Reader (kalau ada)
DELETE FROM content_likes
WHERE id_user IN (
  SELECT user_id FROM users WHERE role = 'reader'
);

DELETE FROM content_saves
WHERE id_user IN (
  SELECT user_id FROM users WHERE role = 'reader'
);
```

---

## 💡 **ALTERNATIVE SOLUTION (Lebih Robust):**

Jika ingin lebih strict, bisa tambah **Row Level Security (RLS)** di Supabase:

```sql
-- Enable RLS untuk tabel content_likes
ALTER TABLE content_likes ENABLE ROW LEVEL SECURITY;

-- Policy: Hanya Author yang bisa insert/delete
CREATE POLICY "Only authors can like content"
ON content_likes
FOR ALL
USING (
  EXISTS (
    SELECT 1 FROM users
    WHERE users.user_id = auth.uid()
    AND users.role = 'author'
  )
);

-- Ulangi untuk content_saves, promotion_likes, promotion_saves
```

**Keuntungan RLS:**
- ✅ Security di level database (tidak bisa bypass dari code)
- ✅ Otomatis block semua insert/delete dari Reader
- ✅ Error langsung dari Supabase jika Reader coba like/save

**Kerugian RLS:**
- ⚠️ Butuh setup di Supabase Dashboard
- ⚠️ Error message kurang user-friendly
- ⚠️ Harus handle error di frontend

---

## 📝 **FILES YANG SUDAH DIPERBAIKI:**

| File | Line | Perubahan |
|------|------|-----------|
| ContentDetailReaderScreen.tsx | ~159 | handleLike() → Alert only |
| ContentDetailReaderScreen.tsx | ~194 | handleSave() → Alert only |
| HomepageReaderScreen.tsx | ~140 | handleLike() → Alert only |
| HomepageReaderScreen.tsx | ~186 | handleSave() → Alert only |
| LibrarySearchScreen.tsx | ~159 | handleLike() → Alert only |
| LibrarySearchScreen.tsx | ~213 | handleSave() → Alert only |

---

## 💡 TIPS DEBUGGING

1. **Console.log adalah Teman Terbaik**
   ```typescript
   console.log('Data:', data);
   console.log('Error:', error);
   ```

2. **Check Network Tab di Expo**
   - Buka Expo DevTools
   - Lihat request/response dari Supabase
   - Cek apakah data yang dikirim/diterima benar

3. **Test di Supabase Dashboard**
   - Jalankan query langsung di SQL Editor
   - Cek data di Table Editor
   - Pastikan trigger/function jalan

4. **Gunakan Try-Catch**
   ```typescript
   try {
     const data = await fetchData();
   } catch (error) {
     console.error('Error:', error);
     Alert.alert('Error', error.message);
   }
   ```

5. **Clear Cache Expo**
   ```bash
   npx expo start -c
   ```

---

## �📞 KONTAK

**Tim Pengembang:**
- GitHub: [aidilsaputrakirsan-classroom/final-project-mobile-programming-tim-news-1-app]

**Teknologi:**
- Frontend: React Native (Expo)
- Backend: Supabase
- Database: PostgreSQL
- Storage: Supabase Storage

---

**Terima kasih! 🙏**

*Dokumentasi ini dibuat untuk monitoring progress 1 project Scripto App.*
