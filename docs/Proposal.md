##### Debora Intania Subekti (10231029)

# Nama Aplikasi
Nama aplikasi saya untuk tema news/e-reader ini adalah "Scripto", nama ini terinspirasi dari kosakata "script" yang bermakna "naskah" dalam Bahasa Indonesia. Nama ini dipilih karena pada aplikasi Scripto tersedia banyak naskah pendukung kreasi literasi karya sastra, seperti novel, cerita pendek, puisi dan karya sastra lainnya. Namun, tidak hanya sebagai pendukung kreasi literasi, tetapi juga berperan sebagai blog penyedia referensi berita yang aktual dan wadah pengarang untuk mempromosikan karyanya.

## Deskripsi
Sripto: Aplikasi mobile yang berfungsi sebagai platform kreasi literasi. Aplikasi ini memungkinkan pengguna untuk membaca beragam kreasi dari berbagai sumber pengarang, serta memberikan kesempatan kepada mereka untuk mempublikasikan karyanya. Tak hanya berperan sebagai wadah kreasi, Scripto juga berperan sebagai blog dalam memberikan referensi berita aktual dan menjadi wadah bagi pengarang dalam mempromosikan karyanya. Aplikasi ini terinspirasi dari Wattpad, namun diadaptasi dengan konsep yang lebih menarik, yaitu adanya referensi beranda seperti blog yang menyediakan referensi berita pendukung ide dan wadah dalam mempromosikan karyanya. Scripto juga didukung dengan tiga peran pengguna, yaitu Pembaca, Pengarang, dan Super Admin, sehingga mampu menjadi aplikasi yang meningkatkan kreasi literasi karya sastra dengan pengawasan dan manajemen yang terpantau.

## Pengembang
- Debora Intania Subekti (10231029) - Backend & Frontend

## Target User
Target user dalam perencanaan aplikasi Scripto dibagi menjadi 3 dengan klasifikasi 2 kategori, yaitu:
1. Target Utama, yaitu pembaca dan pengarang yang langsung menjadi target pasar.
- Bagi pembaca, Scripto menjadi wadah penyedia beragam bahan bacaan karya sastra, penyedia berita aktual dan menampilkan promosi karya sastra.
- Bagi pengarang, Scripto menjadi wadah dalam mencari dan menyalurkan ragam kreativitas, mempublikasikan karyanya hingga mempromosikan karyanya secara mandiri.

2. Target Khusus, yaitu super admin yang menjadi pengelola dan pengawasan.
Super admin berperan dalam menjaga pengawasan hingga manajerial pengguna dan konten agar lebih terpantau.

## Fitur-Fitur Utama
#### A. Fitur User Pembaca (Reader)
1. Homepage
2. Library
3. Profil
4. Setting

#### B. Fitur User Pengarang (Author)
1. Homepage
2. Writing
3. Profil
4. Setting

#### C. Fitur User Super Admin
1. Dashboard Admin
2. Profil
3. Setting

## User Flow Diagram
User Flow Diagram (UFD) dibuat secara keseluruhan berdasarkan semua user dan semua fitur yang ada dari awal aplikasi berjalan hingga berakhirnya, adapun UFD keseluruhan seperti gambar berikut:

![ufd](./ufd%20scripto.png)
Link Gambar: https://drive.google.com/file/d/17L1A3irQlGS-VwJL8dE9lAkBbVeXkT31/view?usp=sharing

Dalam gambar tersebut terlihat adanya 4 fitur bagi user pembaca, 4 fitur bagi user pengarang dan 3 fitur bagi user super admin. Adapun semua fitur dan user saling terintegrasi dengan adanya autentikasi dengan 3 opsi, yaitu login dan register untuk pengarang dan super admin, serta skip untuk pembaca.

Terkhusus untuk pengarang dan super admin akan memiliki persyaratan khusus dalam passwordnya, dimana menjadi poin pembeda yang telah diatur oleh sistem.

## Low Fidelity (Minimal 5 Screen Utama)
![lowfid](low%20fidelity%20scripto.png)
<br>
Link Gambar: https://drive.google.com/file/d/1Q3wD2IabtEBvXcpuycf0GRKn7I0uN1UQ/view?usp=sharing

Dalam gambar tertera 11 low fidelity aplikasi Scripto, teruntuk 3 user yang ada, yaitu pembaca, pengarang dan super admin.

- Untuk landing page dan setting pada ketiga user akan sama.
- Untuk profile ui dan ux nya sama, hanya hak akses databasenya yang berbeda sesuai info login ataupun skip.
- Homepage untuk pembaca dan pengarang pun terlihat berbeda, dimana pengarang memiliki akses untuk menambah promosi.
- Pada Homepage terdapat fitur berita dari API yang sama pada pembaca dan pengarang.
- Pembeda yang terlihat jelas pada navbar kedua dari kiri untuk user pembaca dan pengarang, dimana jika pembaca akan menunjukkan library yang berisi semua bahan bacaan, sedangkan untuk pengarang adalah writing yang berisi wadah untuk menulis dan memperlihatkan karya apa saja yang sudah di publikasikan, yang masi draft dan kesempatan untuk menulis yang baru.

## Database Schema Design
![erd](./erd%20scripto.png)
Link Gambar: https://drive.google.com/file/d/12AF4WIIF7abmW_q5GU3N3wwLlStUnEIO/view?usp=sharing

---
Tabel yang dibutuhkan pada aplikasi Scripto adalah sebanyak 7 tabel, yang terdiri dengan entitas:
- User
- Content
- Promotion
- Favorite_Content
- Saved_Content
- Favorite_Promotion
- Saved_Promotion
---
Relasi yang dipakai pada setiap tabel entitas adalah sebagai berikut:
- User - Content: 1 to Many (1:N), Satu pengarang dapat membuat banyak konten tulisan, tetapi satu konten tulisan hanya dibuat oleh satu pengarang. Membaca dan mempublikasikan tergantung oleh pilihan (ENUM) pada atribut role.
- User - Promotion: 1 to Many (1:N), Satu Pengarang dapat membuat banyak promosi, tetapi satu promosi hanya dibuat oleh satu pengarang. Membaca dan membuat tergantung pilihan (ENUM) pada atribut role.
- User - Favorite & Saved Content: Many to Many (M:N), kedua tabel ini melacak setiap aksi pemberian favorit dan simpan pada karya.
- User - Favorite & Saved Promotion: Many to Many (M:N), kedua tabel ini melacak setiap aksi pemberian favorit dan simpan pada promosi.
---
Field-field yang ada dikemas dalam atribut yang ada, yaitu:
- User: id_user, email, username, role, bio
- Content: id_content, id_author, title, category, fill, status
- Promotion: id_promotion, id_author, fill
- Favorite_Content: id_user, id_content
- Saved_Content: id_user, id_content
- Favorite_Promotion: id_user, id_promotion
- Saved_Promotion: id_user, id_promotion
---
Adapun, beberapa pendukung fitur tidak termasuk menjadi tabel dikarenakan:
- Autentikasi (login, register, skip), dikarenakan autentikasi adalah layanan yang ditangani oleh layanan pihak ketiga (Supabase Auth) yang akan menyimpan password hash dan mengelolanya. Dari tabel user akan menyimpan data profil dan terhubung ke auth.users via id_user.

- Berita untuk referensi, dikarenakan berita berasal dari API eksternal, mungkin seperti google news API sebagai referensi pengarang, bukan sebagai konten input.

- Dashboard Statistik Super Admin, dikarenakan hanya menampilkan hasil perhitungan (total) bukan data input baru, yang saat ini saya pelajari itu akan masuk dengan perintah COUNT() pada data yang sudah ada dari tabel Content, Promotion dan User untuk menjadi tugas perhitungan backend.

- id_author menjadi FK walaupun belum pernah menajadi PK di tabel yang lain, sebenarnya sudah menjadi PK di tabel user, hanya saja didefinisikan setelah adanya pemilihan pada atribut role.

- Tabel entitas favorite dan saved untuk content dan promotion menjadi tabel relasi atau tabel junction, dimana berperan dari gabungan FK dan menjadi PK Komposit untuk normalisasi data dari redundasia dan sudah otomatis tergolong unik.

## Tech Stack
- React Native
- Expo
- Supabase

## Cara Menjalankan
1. Clone repository
2. `npm install`
3. Setup Supabase (lihat .env.example)
4. `expo start`