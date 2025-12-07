cadangan render di App.js
```
import React from 'react';
import { View, Text } from 'react-native';

console.log('App.js rendered');

export default function App() {
    return (
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
            <Text style={{ fontSize: 20 }}>TEST APP — harus terlihat di browser</Text>
        </View>
    );
}
```

--supaya data akun di auth otomatis masuk di public/users untuk semua email yg gaada di kecualiin
```
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
DECLARE
  user_role TEXT := 'author';  -- Default role
BEGIN
  -- Cek apakah user sudah ada
  IF NOT EXISTS (SELECT 1 FROM public.users WHERE user_id = NEW.id) THEN
    
    -- Kalau email mengandung 'scriptomin.ac.id', jadikan super admin
    IF NEW.email LIKE '%scriptomin.ac.id%' THEN
      user_role := 'super admin';
    END IF;
    
    -- Insert user baru dengan role yang sesuai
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
```

--ini untuk tambah kolom untuk penyimpanan bucket foto gambar
```
-- Tambah kolom cover_image di tabel content
ALTER TABLE content 
ADD COLUMN IF NOT EXISTS cover_image TEXT;

-- Tambah kolom pen_name dan profile_image di tabel users
ALTER TABLE users
ADD COLUMN IF NOT EXISTS pen_name TEXT,
ADD COLUMN IF NOT EXISTS profile_image TEXT;

-- Update constraint untuk status (tambah 'archived')
-- (Jika Anda punya constraint untuk status, update dulu)
```

-- Untuk bisa update pen_name dan bio
```
sql
-- 1. ENABLE RLS untuk tabel users 
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;

-- 2. Policy agar user bisa UPDATE profile sendiri
CREATE POLICY "Users can update own profile"
ON public.users
FOR UPDATE
TO authenticated
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

-- 3. Policy agar user bisa SELECT profile sendiri
CREATE POLICY "Users can view own profile"
ON public.users
FOR SELECT
TO authenticated
USING (auth.uid() = user_id);

-- 4. Test UPDATE pen_name dan bio
-- Ganti 'YOUR_USER_ID' dengan user_id Anda dari tabel Authentication
-- Cara cari user_id: Buka Authentication > Users > Copy UUID user Anda
UPDATE users 
SET 
    pen_name = 'Penulis Hebat',
    bio = 'Saya adalah penulis yang gemar menulis cerita pendek dan puisi'
WHERE user_id = 'YOUR_USER_ID'
RETURNING *;

-- 5. Verify Update 
SELECT user_id, email, pen_name, bio, profile_image 
FROM users 
WHERE user_id = 'YOUR_USER_ID';
```

-- Tabel Promotion
```
CREATE TABLE IF NOT EXISTS public.promotion (
    id_promotion UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    id_author UUID NOT NULL REFERENCES public.users(user_id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    category TEXT NOT NULL, -- Novel, Cerpen, Puisi, dll
    description TEXT NOT NULL, -- Rich text content dari editor
    cover_image TEXT, -- URL gambar cover
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    -- Metadata
    likes_count INTEGER DEFAULT 0,
    saves_count INTEGER DEFAULT 0,
    views_count INTEGER DEFAULT 0
);

-- 2. Buat tabel promotion_likes (many-to-many)
CREATE TABLE IF NOT EXISTS public.promotion_likes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    id_promotion UUID NOT NULL REFERENCES public.promotion(id_promotion) ON DELETE CASCADE,
    id_user UUID NOT NULL REFERENCES public.users(user_id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    -- Constraint: user hanya bisa like 1x per promotion
    UNIQUE(id_promotion, id_user)
);

-- 3. Buat tabel promotion_saves (many-to-many)
CREATE TABLE IF NOT EXISTS public.promotion_saves (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    id_promotion UUID NOT NULL REFERENCES public.promotion(id_promotion) ON DELETE CASCADE,
    id_user UUID NOT NULL REFERENCES public.users(user_id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    -- Constraint: user hanya bisa save 1x per promotion
    UNIQUE(id_promotion, id_user)
);

-- =============================================
-- INDEX untuk performa query
-- =============================================

CREATE INDEX idx_promotion_author ON public.promotion(id_author);
CREATE INDEX idx_promotion_created ON public.promotion(created_at DESC);
CREATE INDEX idx_promotion_category ON public.promotion(category);
CREATE INDEX idx_promotion_likes_user ON public.promotion_likes(id_user);
CREATE INDEX idx_promotion_saves_user ON public.promotion_saves(id_user);

-- =============================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- =============================================

-- Enable RLS
ALTER TABLE public.promotion ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.promotion_likes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.promotion_saves ENABLE ROW LEVEL SECURITY;

-- Policy: Semua user bisa baca promotion
CREATE POLICY "Anyone can view promotions"
ON public.promotion
FOR SELECT
TO authenticated
USING (true);

-- Policy: Author bisa insert promotion sendiri
CREATE POLICY "Authors can create promotions"
ON public.promotion
FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = id_author);

-- Policy: Author bisa update promotion sendiri
CREATE POLICY "Authors can update own promotions"
ON public.promotion
FOR UPDATE
TO authenticated
USING (auth.uid() = id_author)
WITH CHECK (auth.uid() = id_author);

-- Policy: Author bisa delete promotion sendiri
CREATE POLICY "Authors can delete own promotions"
ON public.promotion
FOR DELETE
TO authenticated
USING (auth.uid() = id_author);

-- Policy: User bisa like
CREATE POLICY "Users can like promotions"
ON public.promotion_likes
FOR ALL
TO authenticated
USING (auth.uid() = id_user)
WITH CHECK (auth.uid() = id_user);

-- Policy: User bisa save
CREATE POLICY "Users can save promotions"
ON public.promotion_saves
FOR ALL
TO authenticated
USING (auth.uid() = id_user)
WITH CHECK (auth.uid() = id_user);

-- =============================================
-- FUNCTION: Update likes_count otomatis
-- =============================================

CREATE OR REPLACE FUNCTION update_promotion_likes_count()
RETURNS TRIGGER AS $$
BEGIN
    IF TG_OP = 'INSERT' THEN
        UPDATE promotion 
        SET likes_count = likes_count + 1 
        WHERE id_promotion = NEW.id_promotion;
    ELSIF TG_OP = 'DELETE' THEN
        UPDATE promotion 
        SET likes_count = likes_count - 1 
        WHERE id_promotion = OLD.id_promotion;
    END IF;
    RETURN NULL;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_update_likes_count
AFTER INSERT OR DELETE ON promotion_likes
FOR EACH ROW EXECUTE FUNCTION update_promotion_likes_count();

-- =============================================
-- FUNCTION: Update saves_count otomatis
-- =============================================

CREATE OR REPLACE FUNCTION update_promotion_saves_count()
RETURNS TRIGGER AS $$
BEGIN
    IF TG_OP = 'INSERT' THEN
        UPDATE promotion 
        SET saves_count = saves_count + 1 
        WHERE id_promotion = NEW.id_promotion;
    ELSIF TG_OP = 'DELETE' THEN
        UPDATE promotion 
        SET saves_count = saves_count - 1 
        WHERE id_promotion = OLD.id_promotion;
    END IF;
    RETURN NULL;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_update_saves_count
AFTER INSERT OR DELETE ON promotion_saves
FOR EACH ROW EXECUTE FUNCTION update_promotion_saves_count();

-- =============================================
-- FUNCTION: Update updated_at otomatis
-- =============================================

CREATE OR REPLACE FUNCTION update_promotion_timestamp()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_update_promotion_timestamp
BEFORE UPDATE ON promotion
FOR EACH ROW EXECUTE FUNCTION update_promotion_timestamp();

-- =============================================
-- TEST DATA (opsional, untuk testing)
-- =============================================

-- Insert sample promotion (ganti user_id dengan user_id Anda)
-- INSERT INTO promotion (id_author, title, category, description, cover_image)
-- VALUES (
--     'YOUR_USER_ID_HERE',
--     'Novel Fantasi: Petualangan di Dunia Lain',
--     'Novel',
--     '<p>Sebuah novel fantasi yang mengisahkan...</p>',
--     'https://example.com/cover.jpg'
-- );

-- =============================================
-- QUERY HELPER
-- =============================================

-- View: Promotion dengan data author (pen_name)
CREATE OR REPLACE VIEW promotion_with_author AS
SELECT 
    p.*,
    u.pen_name,
    u.profile_image as author_profile_image,
    u.email as author_email
FROM promotion p
LEFT JOIN users u ON p.id_author = u.user_id
ORDER BY p.created_at DESC;

-- Function: Cek apakah user sudah like
CREATE OR REPLACE FUNCTION user_liked_promotion(promotion_id UUID, user_id UUID)
RETURNS BOOLEAN AS $$
BEGIN
    RETURN EXISTS (
        SELECT 1 FROM promotion_likes 
        WHERE id_promotion = promotion_id AND id_user = user_id
    );
END;
$$ LANGUAGE plpgsql;

-- Function: Cek apakah user sudah save
CREATE OR REPLACE FUNCTION user_saved_promotion(promotion_id UUID, user_id UUID)
RETURNS BOOLEAN AS $$
BEGIN
    RETURN EXISTS (
        SELECT 1 FROM promotion_saves 
        WHERE id_promotion = promotion_id AND id_user = user_id
    );
END;
$$ LANGUAGE plpgsql;
```

--Atasi Perizinan
```
-- ========================================
-- SUPABASE STORAGE RLS POLICIES
-- ========================================
-- File ini berisi semua SQL untuk membuat
-- bucket storage dan RLS policies untuk
-- upload gambar di aplikasi Scripto.
--
-- CARA PAKAI:
-- 1. Copy SEMUA isi file ini
-- 2. Buka Supabase Dashboard → SQL Editor
-- 3. Paste di editor
-- 4. Klik RUN
-- 5. Tunggu sampai selesai (± 10 detik)
-- ========================================

-- ========================================
-- BUCKET 1: profile-images
-- ========================================
-- Untuk menyimpan foto profil user

-- Buat bucket jika belum ada
INSERT INTO storage.buckets (id, name, public)
VALUES ('profile-images', 'profile-images', true)
ON CONFLICT (id) DO NOTHING;

-- Policy 1: Upload gambar (authenticated users saja)
CREATE POLICY "Allow authenticated users to upload"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'profile-images' 
  AND auth.uid() IS NOT NULL
);

-- Policy 2: Baca gambar di akses publik
CREATE POLICY "Allow public to read profile images"
ON storage.objects
FOR SELECT
TO public
USING (bucket_id = 'profile-images');

-- Policy 3: Update gambar sendiri saja
CREATE POLICY "Allow users to update own images"
ON storage.objects
FOR UPDATE
TO authenticated
USING (
  bucket_id = 'profile-images' 
  AND (storage.foldername(name))[1] = auth.uid()::text
)
WITH CHECK (
  bucket_id = 'profile-images' 
  AND (storage.foldername(name))[1] = auth.uid()::text
);

-- Policy 4: Delete gambar sendiri saja
CREATE POLICY "Allow users to delete own images"
ON storage.objects
FOR DELETE
TO authenticated
USING (
  bucket_id = 'profile-images' 
  AND (storage.foldername(name))[1] = auth.uid()::text
);

-- ========================================
-- BUCKET 2: content-covers
-- ========================================
-- Untuk menyimpan cover konten/promosi

-- Buat bucket jika belum ada
INSERT INTO storage.buckets (id, name, public)
VALUES ('content-covers', 'content-covers', true)
ON CONFLICT (id) DO NOTHING;

-- Policy 1: Upload cover (authenticated users saja)
CREATE POLICY "Allow authenticated users to upload covers"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'content-covers' 
  AND auth.uid() IS NOT NULL
);

-- Policy 2: Baca cover (semua orang bisa lihat)
CREATE POLICY "Allow public to read covers"
ON storage.objects
FOR SELECT
TO public
USING (bucket_id = 'content-covers');

-- Policy 3: Update cover sendiri saja
CREATE POLICY "Allow users to update own covers"
ON storage.objects
FOR UPDATE
TO authenticated
USING (
  bucket_id = 'content-covers' 
  AND (storage.foldername(name))[1] = auth.uid()::text
)
WITH CHECK (
  bucket_id = 'content-covers' 
  AND (storage.foldername(name))[1] = auth.uid()::text
);

-- Policy 4: Delete cover sendiri saja
CREATE POLICY "Allow users to delete own covers"
ON storage.objects
FOR DELETE
TO authenticated
USING (
  bucket_id = 'content-covers' 
  AND (storage.foldername(name))[1] = auth.uid()::text
);
```

--Baikin Input Images
```
-- ========================================
-- SUPABASE STORAGE RLS POLICIES
-- ========================================
-- File ini berisi semua SQL untuk membuat
-- bucket storage dan RLS policies untuk
-- upload gambar di aplikasi Scripto.
--
-- CARA PAKAI:
-- 1. Copy SEMUA isi file ini
-- 2. Buka Supabase Dashboard → SQL Editor
-- 3. Paste di editor
-- 4. Klik RUN
-- 5. Tunggu sampai selesai (± 10 detik)
-- ========================================

-- ========================================
-- BUCKET 1: profile-images
-- ========================================
-- Untuk menyimpan foto profil user

-- Buat bucket jika belum ada
INSERT INTO storage.buckets (id, name, public)
VALUES ('profile-images', 'profile-images', true)
ON CONFLICT (id) DO NOTHING;

-- Policy 1: Upload gambar (authenticated users saja)
CREATE POLICY "Allow authenticated users to upload"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'profile-images' 
  AND auth.uid() IS NOT NULL
);

-- Policy 2: Baca gambar (semua orang bisa lihat)
CREATE POLICY "Allow public to read profile images"
ON storage.objects
FOR SELECT
TO public
USING (bucket_id = 'profile-images');

-- Policy 3: Update gambar sendiri saja
CREATE POLICY "Allow users to update own images"
ON storage.objects
FOR UPDATE
TO authenticated
USING (
  bucket_id = 'profile-images' 
  AND (storage.foldername(name))[1] = auth.uid()::text
)
WITH CHECK (
  bucket_id = 'profile-images' 
  AND (storage.foldername(name))[1] = auth.uid()::text
);

-- Policy Images
```
-- Hapus policy lama jika ada (agar tidak conflict)
DROP POLICY IF EXISTS "Allow authenticated users to upload" ON storage.objects;
DROP POLICY IF EXISTS "Allow public to read profile images" ON storage.objects;
DROP POLICY IF EXISTS "Allow users to update own images" ON storage.objects;
DROP POLICY IF EXISTS "Allow users to delete own images" ON storage.objects;

-- Policy 1: Upload gambar profil
CREATE POLICY "Allow authenticated users to upload"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'profile-images' 
  AND auth.uid() IS NOT NULL
);

-- Policy 2: Baca gambar profil (public)
CREATE POLICY "Allow public to read profile images"
ON storage.objects
FOR SELECT
TO public
USING (bucket_id = 'profile-images');

-- Policy 3: Update gambar sendiri
CREATE POLICY "Allow users to update own images"
ON storage.objects
FOR UPDATE
TO authenticated
USING (
  bucket_id = 'profile-images' 
  AND (storage.foldername(name))[1] = auth.uid()::text
)
WITH CHECK (
  bucket_id = 'profile-images' 
  AND (storage.foldername(name))[1] = auth.uid()::text
);

-- Policy 4: Delete gambar sendiri
CREATE POLICY "Allow users to delete own images"
ON storage.objects
FOR DELETE
TO authenticated
USING (
  bucket_id = 'profile-images' 
  AND (storage.foldername(name))[1] = auth.uid()::text
);

-- ========================================
-- BUCKET 2: content-covers
-- ========================================

-- Buat bucket jika belum ada
INSERT INTO storage.buckets (id, name, public)
VALUES ('content-covers', 'content-covers', true)
ON CONFLICT (id) DO NOTHING;

-- Hapus policy lama jika ada (agar tidak conflict)
DROP POLICY IF EXISTS "Allow authenticated users to upload covers" ON storage.objects;
DROP POLICY IF EXISTS "Allow public to read covers" ON storage.objects;
DROP POLICY IF EXISTS "Allow users to update own covers" ON storage.objects;
DROP POLICY IF EXISTS "Allow users to delete own covers" ON storage.objects;

-- Policy 1: Upload cover konten
CREATE POLICY "Allow authenticated users to upload covers"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'content-covers' 
  AND auth.uid() IS NOT NULL
);

-- Policy 2: Baca cover (public)
CREATE POLICY "Allow public to read covers"
ON storage.objects
FOR SELECT
TO public
USING (bucket_id = 'content-covers');

-- Policy 3: Update cover sendiri
CREATE POLICY "Allow users to update own covers"
ON storage.objects
FOR UPDATE
TO authenticated
USING (
  bucket_id = 'content-covers' 
  AND (storage.foldername(name))[1] = auth.uid()::text
)
WITH CHECK (
  bucket_id = 'content-covers' 
  AND (storage.foldername(name))[1] = auth.uid()::text
);

-- Policy 4: Delete cover sendiri
CREATE POLICY "Allow users to delete own covers"
ON storage.objects
FOR DELETE
TO authenticated
USING (
  bucket_id = 'content-covers' 
  AND (storage.foldername(name))[1] = auth.uid()::text
);

-- ========================================
-- SELESAI!
-- ========================================![alt text](image.png)
```

-- Policy Update Supabase Untuk EditScreen
```
-- ========================================
-- FIX: Content UPDATE RLS Policy
-- ========================================

-- Enable RLS untuk tabel content
ALTER TABLE public.content ENABLE ROW LEVEL SECURITY;

-- Hapus policy lama jika ada
DROP POLICY IF EXISTS "Users can view all published content" ON public.content;
DROP POLICY IF EXISTS "Users can view own content" ON public.content;
DROP POLICY IF EXISTS "Authors can insert own content" ON public.content;
DROP POLICY IF EXISTS "Authors can update own content" ON public.content;
DROP POLICY IF EXISTS "Authors can delete own content" ON public.content;

-- POLICY 1: SELECT (Read)
CREATE POLICY "Users can view all published content"
ON public.content FOR SELECT TO authenticated
USING (status = 'published' OR status = 'archived');

CREATE POLICY "Authors can view own content"
ON public.content FOR SELECT TO authenticated
USING (auth.uid() = id_author);

-- POLICY 2: INSERT (Create)
CREATE POLICY "Authors can insert own content"
ON public.content FOR INSERT TO authenticated
WITH CHECK (auth.uid() = id_author);

-- POLICY 3: UPDATE (Edit) - INI YANG PENTING!
CREATE POLICY "Authors can update own content"
ON public.content FOR UPDATE TO authenticated
USING (auth.uid() = id_author)
WITH CHECK (auth.uid() = id_author);

-- POLICY 4: DELETE
```
CREATE POLICY "Authors can delete own content"
ON public.content FOR DELETE TO authenticated
USING (auth.uid() = id_author);

-- Verifikasi policy
SELECT tablename, policyname, cmd 
FROM pg_policies 
WHERE tablename = 'content'
ORDER BY policyname;
```

--Like Save Content
```
-- =============================================
-- 1. Tambah Kolom Metadata di Tabel Content
-- =============================================

ALTER TABLE public.content 
ADD COLUMN IF NOT EXISTS likes_count INTEGER DEFAULT 0,
ADD COLUMN IF NOT EXISTS saves_count INTEGER DEFAULT 0,
ADD COLUMN IF NOT EXISTS views_count INTEGER DEFAULT 0;

-- =============================================
-- 2. Buat Tabel content_likes (many-to-many)
-- =============================================

CREATE TABLE IF NOT EXISTS public.content_likes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    id_content UUID NOT NULL REFERENCES public.content(id_content) ON DELETE CASCADE,
    id_user UUID NOT NULL REFERENCES public.users(user_id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    -- Constraint: user hanya bisa like 1x per content
    UNIQUE(id_content, id_user)
);

-- =============================================
-- 3. Buat Tabel content_saves (many-to-many)
-- =============================================

CREATE TABLE IF NOT EXISTS public.content_saves (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    id_content UUID NOT NULL REFERENCES public.content(id_content) ON DELETE CASCADE,
    id_user UUID NOT NULL REFERENCES public.users(user_id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    -- Constraint: user hanya bisa save 1x per content
    UNIQUE(id_content, id_user)
);

-- =============================================
-- INDEX untuk performa query
-- =============================================

CREATE INDEX IF NOT EXISTS idx_content_likes_content ON public.content_likes(id_content);
CREATE INDEX IF NOT EXISTS idx_content_likes_user ON public.content_likes(id_user);
CREATE INDEX IF NOT EXISTS idx_content_saves_content ON public.content_saves(id_content);
CREATE INDEX IF NOT EXISTS idx_content_saves_user ON public.content_saves(id_user);

-- =============================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- =============================================

-- Enable RLS
ALTER TABLE public.content_likes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.content_saves ENABLE ROW LEVEL SECURITY;

-- Hapus policy lama jika ada
DROP POLICY IF EXISTS "Users can view all likes" ON public.content_likes;
DROP POLICY IF EXISTS "Users can like content" ON public.content_likes;
DROP POLICY IF EXISTS "Users can unlike content" ON public.content_likes;
DROP POLICY IF EXISTS "Users can view all saves" ON public.content_saves;
DROP POLICY IF EXISTS "Users can save content" ON public.content_saves;
DROP POLICY IF EXISTS "Users can unsave content" ON public.content_saves;

-- Policy: Semua user bisa lihat likes
CREATE POLICY "Users can view all likes"
ON public.content_likes
FOR SELECT
TO authenticated
USING (true);

-- Policy: User bisa like content
CREATE POLICY "Users can like content"
ON public.content_likes
FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = id_user);

-- Policy: User bisa unlike content sendiri
CREATE POLICY "Users can unlike content"
ON public.content_likes
FOR DELETE
TO authenticated
USING (auth.uid() = id_user);

-- Policy: Semua user bisa lihat saves
CREATE POLICY "Users can view all saves"
ON public.content_saves
FOR SELECT
TO authenticated
USING (true);

-- Policy: User bisa save content
CREATE POLICY "Users can save content"
ON public.content_saves
FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = id_user);

-- Policy: User bisa unsave content sendiri
CREATE POLICY "Users can unsave content"
ON public.content_saves
FOR DELETE
TO authenticated
USING (auth.uid() = id_user);

-- FUNCTION: Update likes_count otomatis

CREATE OR REPLACE FUNCTION update_content_likes_count()
RETURNS TRIGGER AS $$
BEGIN
    IF TG_OP = 'INSERT' THEN
        UPDATE content 
        SET likes_count = likes_count + 1 
        WHERE id_content = NEW.id_content;
    ELSIF TG_OP = 'DELETE' THEN
        UPDATE content 
        SET likes_count = GREATEST(likes_count - 1, 0)
        WHERE id_content = OLD.id_content;
    END IF;
    RETURN NULL;
END;
$$ LANGUAGE plpgsql;

-- Hapus trigger lama jika ada
DROP TRIGGER IF EXISTS trigger_update_content_likes_count ON content_likes;

-- Buat trigger baru
CREATE TRIGGER trigger_update_content_likes_count
AFTER INSERT OR DELETE ON content_likes
FOR EACH ROW EXECUTE FUNCTION update_content_likes_count();

-- =============================================
-- FUNCTION: Update saves_count otomatis
-- =============================================

CREATE OR REPLACE FUNCTION update_content_saves_count()
RETURNS TRIGGER AS $$
BEGIN
    IF TG_OP = 'INSERT' THEN
        UPDATE content 
        SET saves_count = saves_count + 1 
        WHERE id_content = NEW.id_content;
    ELSIF TG_OP = 'DELETE' THEN
        UPDATE content 
        SET saves_count = GREATEST(saves_count - 1, 0)
        WHERE id_content = OLD.id_content;
    END IF;
    RETURN NULL;
END;
$$ LANGUAGE plpgsql;

-- Hapus trigger lama jika ada
DROP TRIGGER IF EXISTS trigger_update_content_saves_count ON content_saves;

-- Buat trigger baru
CREATE TRIGGER trigger_update_content_saves_count
AFTER INSERT OR DELETE ON content_saves
FOR EACH ROW EXECUTE FUNCTION update_content_saves_count();

-- =============================================
-- QUERY HELPER FUNCTIONS
-- =============================================

-- Function: Cek apakah user sudah like content
CREATE OR REPLACE FUNCTION user_liked_content(content_id UUID, user_id UUID)
RETURNS BOOLEAN AS $$
BEGIN
    RETURN EXISTS (
        SELECT 1 FROM content_likes 
        WHERE id_content = content_id AND id_user = user_id
    );
END;
$$ LANGUAGE plpgsql;

-- Function: Cek apakah user sudah save content
CREATE OR REPLACE FUNCTION user_saved_content(content_id UUID, user_id UUID)
RETURNS BOOLEAN AS $$
BEGIN
    RETURN EXISTS (
        SELECT 1 FROM content_saves 
        WHERE id_content = content_id AND id_user = user_id
    );
END;
$$ LANGUAGE plpgsql;

-- =============================================
-- VERIFIKASI
-- =============================================

-- Cek tabel sudah ada
SELECT 
    'content_likes' as table_name,
    COUNT(*) as row_count
FROM content_likes
UNION ALL
SELECT 
    'content_saves' as table_name,
    COUNT(*) as row_count
FROM content_saves;

-- Cek kolom di tabel content
SELECT column_name, data_type, column_default
FROM information_schema.columns
WHERE table_name = 'content' 
AND column_name IN ('likes_count', 'saves_count', 'views_count')
ORDER BY column_name;

-- Cek RLS policies
SELECT schemaname, tablename, policyname, cmd
FROM pg_policies
WHERE tablename IN ('content_likes', 'content_saves')
ORDER BY tablename, policyname;
```

--likesave
```
-- =============================================
-- 1. Tambah Kolom Metadata di Tabel Content
-- =============================================

ALTER TABLE public.content 
ADD COLUMN IF NOT EXISTS likes_count INTEGER DEFAULT 0,
ADD COLUMN IF NOT EXISTS saves_count INTEGER DEFAULT 0,
ADD COLUMN IF NOT EXISTS views_count INTEGER DEFAULT 0;

-- =============================================
-- 2. Buat Tabel content_likes (many-to-many)
-- =============================================

CREATE TABLE IF NOT EXISTS public.content_likes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    id_content UUID NOT NULL REFERENCES public.content(id_content) ON DELETE CASCADE,
    id_user UUID NOT NULL REFERENCES public.users(user_id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    -- Constraint: user hanya bisa like 1x per content
    UNIQUE(id_content, id_user)
);

-- =============================================
-- 3. Buat Tabel content_saves (many-to-many)
-- =============================================

CREATE TABLE IF NOT EXISTS public.content_saves (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    id_content UUID NOT NULL REFERENCES public.content(id_content) ON DELETE CASCADE,
    id_user UUID NOT NULL REFERENCES public.users(user_id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    -- Constraint: user hanya bisa save 1x per content
    UNIQUE(id_content, id_user)
);

-- =============================================
-- INDEX untuk performa query
-- =============================================

CREATE INDEX IF NOT EXISTS idx_content_likes_content ON public.content_likes(id_content);
CREATE INDEX IF NOT EXISTS idx_content_likes_user ON public.content_likes(id_user);
CREATE INDEX IF NOT EXISTS idx_content_saves_content ON public.content_saves(id_content);
CREATE INDEX IF NOT EXISTS idx_content_saves_user ON public.content_saves(id_user);

-- =============================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- =============================================

-- Enable RLS
ALTER TABLE public.content_likes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.content_saves ENABLE ROW LEVEL SECURITY;

-- Hapus policy lama jika ada
DROP POLICY IF EXISTS "Users can view all likes" ON public.content_likes;
DROP POLICY IF EXISTS "Users can like content" ON public.content_likes;
DROP POLICY IF EXISTS "Users can unlike content" ON public.content_likes;
DROP POLICY IF EXISTS "Users can view all saves" ON public.content_saves;
DROP POLICY IF EXISTS "Users can save content" ON public.content_saves;
DROP POLICY IF EXISTS "Users can unsave content" ON public.content_saves;

-- Policy: Semua user bisa lihat likes
CREATE POLICY "Users can view all likes"
ON public.content_likes
FOR SELECT
TO authenticated
USING (true);

-- Policy: User bisa like content
CREATE POLICY "Users can like content"
ON public.content_likes
FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = id_user);

-- Policy: User bisa unlike content sendiri
CREATE POLICY "Users can unlike content"
ON public.content_likes
FOR DELETE
TO authenticated
USING (auth.uid() = id_user);

-- Policy: Semua user bisa lihat saves
CREATE POLICY "Users can view all saves"
ON public.content_saves
FOR SELECT
TO authenticated
USING (true);

-- Policy: User bisa save content
CREATE POLICY "Users can save content"
ON public.content_saves
FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = id_user);

-- Policy: User bisa unsave content sendiri
CREATE POLICY "Users can unsave content"
ON public.content_saves
FOR DELETE
TO authenticated
USING (auth.uid() = id_user);

-- =============================================
-- FUNCTION: Update likes_count otomatis
-- =============================================

CREATE OR REPLACE FUNCTION update_content_likes_count()
RETURNS TRIGGER AS $$
BEGIN
    IF TG_OP = 'INSERT' THEN
        UPDATE content 
        SET likes_count = likes_count + 1 
        WHERE id_content = NEW.id_content;
    ELSIF TG_OP = 'DELETE' THEN
        UPDATE content 
        SET likes_count = GREATEST(likes_count - 1, 0)
        WHERE id_content = OLD.id_content;
    END IF;
    RETURN NULL;
END;
$$ LANGUAGE plpgsql;

-- Hapus trigger lama jika ada
DROP TRIGGER IF EXISTS trigger_update_content_likes_count ON content_likes;

-- Buat trigger baru
CREATE TRIGGER trigger_update_content_likes_count
AFTER INSERT OR DELETE ON content_likes
FOR EACH ROW EXECUTE FUNCTION update_content_likes_count();

-- =============================================
-- FUNCTION: Update saves_count otomatis
-- =============================================

CREATE OR REPLACE FUNCTION update_content_saves_count()
RETURNS TRIGGER AS $$
BEGIN
    IF TG_OP = 'INSERT' THEN
        UPDATE content 
        SET saves_count = saves_count + 1 
        WHERE id_content = NEW.id_content;
    ELSIF TG_OP = 'DELETE' THEN
        UPDATE content 
        SET saves_count = GREATEST(saves_count - 1, 0)
        WHERE id_content = OLD.id_content;
    END IF;
    RETURN NULL;
END;
$$ LANGUAGE plpgsql;

-- Hapus trigger lama jika ada
DROP TRIGGER IF EXISTS trigger_update_content_saves_count ON content_saves;

-- Buat trigger baru
CREATE TRIGGER trigger_update_content_saves_count
AFTER INSERT OR DELETE ON content_saves
FOR EACH ROW EXECUTE FUNCTION update_content_saves_count();
```

--Timestamp
```
-- =============================================
-- 1. Tambah created_at ke tabel USERS
-- =============================================

ALTER TABLE public.users 
ADD COLUMN IF NOT EXISTS created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW();

-- Set created_at dari auth.users untuk existing users
UPDATE public.users u
SET created_at = au.created_at
FROM auth.users au
WHERE u.user_id = au.id
AND u.created_at IS NULL;

-- =============================================
-- 2. Tambah updated_at ke tabel CONTENT
-- =============================================

ALTER TABLE public.content 
ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW();

-- Set updated_at sama dengan created_at untuk existing content
UPDATE public.content
SET updated_at = created_at
WHERE updated_at IS NULL;

-- =============================================
-- 3. Pastikan promotion punya created_at
-- =============================================

ALTER TABLE public.promotion 
ADD COLUMN IF NOT EXISTS created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW();

-- Jika promotion belum punya created_at, set ke NOW()
UPDATE public.promotion
SET created_at = NOW()
WHERE created_at IS NULL;

-- =============================================
-- 4. TRIGGER: Auto-update updated_at saat UPDATE
-- =============================================

-- Function untuk auto-update updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Drop trigger lama jika ada
DROP TRIGGER IF EXISTS update_content_updated_at ON public.content;
DROP TRIGGER IF EXISTS update_promotion_updated_at ON public.promotion;

-- Trigger untuk tabel CONTENT
CREATE TRIGGER update_content_updated_at
BEFORE UPDATE ON public.content
FOR EACH ROW
EXECUTE FUNCTION update_updated_at_column();

-- Trigger untuk tabel PROMOTION
CREATE TRIGGER update_promotion_updated_at
BEFORE UPDATE ON public.promotion
FOR EACH ROW
EXECUTE FUNCTION update_updated_at_column();
```

--Verifikasi Content
```
SELECT 
    'content_likes' as table_name,
    COUNT(*) as row_count
FROM content_likes
UNION ALL
SELECT 
    'content_saves' as table_name,
    COUNT(*) as row_count
FROM content_saves;
```

--Cek KOlom Tabel Content
```
SELECT column_name, data_type, column_default
FROM information_schema.columns
WHERE table_name = 'content' 
AND column_name IN ('likes_count', 'saves_count', 'views_count', 'updated_at')
ORDER BY column_name;
```

--Cek RLS Policies
```
SELECT tablename, policyname, cmd
FROM pg_policies
WHERE tablename IN ('content_likes', 'content_saves')
ORDER BY tablename, policyname;
```

-- Hubungkan Promotion sama Users
```
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 
        FROM information_schema.columns 
        WHERE table_schema = 'public' 
        AND table_name = 'promotion' 
        AND column_name = 'id_author'
    ) THEN
        -- Jika belum ada, tambah kolom id_author
        ALTER TABLE public.promotion 
        ADD COLUMN id_author UUID;
        
        RAISE NOTICE 'Kolom id_author berhasil ditambahkan ke tabel promotion';
    ELSE
        RAISE NOTICE 'Kolom id_author sudah ada di tabel promotion';
    END IF;
END $$;

-- STEP 2: Hapus FK constraint lama jika ada (untuk avoid conflict)
DO $$
BEGIN
    IF EXISTS (
        SELECT 1 
        FROM pg_constraint 
        WHERE conname = 'promotion_id_author_fkey'
    ) THEN
        ALTER TABLE public.promotion 
        DROP CONSTRAINT promotion_id_author_fkey;
        
        RAISE NOTICE 'FK constraint lama berhasil dihapus';
    END IF;
END $$;

-- STEP 3: Tambah Foreign Key Constraint
-- Menghubungkan promotion.id_author → users.user_id
ALTER TABLE public.promotion
ADD CONSTRAINT promotion_id_author_fkey
FOREIGN KEY (id_author)
REFERENCES public.users (user_id)
ON DELETE CASCADE;

-- STEP 4: Buat index untuk performa query
CREATE INDEX IF NOT EXISTS idx_promotion_id_author 
ON public.promotion(id_author);

-- =============================================
-- VERIFIKASI
-- =============================================

-- Cek FK constraint berhasil dibuat
SELECT
    tc.constraint_name,
    tc.table_name,
    kcu.column_name,
    ccu.table_name AS foreign_table_name,
    ccu.column_name AS foreign_column_name
FROM information_schema.table_constraints AS tc
JOIN information_schema.key_column_usage AS kcu
    ON tc.constraint_name = kcu.constraint_name
    AND tc.table_schema = kcu.table_schema
JOIN information_schema.constraint_column_usage AS ccu
    ON ccu.constraint_name = tc.constraint_name
    AND ccu.table_schema = tc.table_schema
WHERE tc.constraint_type = 'FOREIGN KEY'
AND tc.table_name = 'promotion'
AND tc.constraint_name = 'promotion_id_author_fkey';
```

-- Membuat Tabel Edukasi
create table public.education (
  id bigint generated always as identity primary key,
  title text not null,
  content text not null,
  created_at timestamp with time zone default now()
);

<!-- Tabel Notifikasi -->
```
CREATE TABLE notifications (
  id_notification UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  id_user UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
  id_actor UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
  type TEXT NOT NULL,
  target_type TEXT,
  target_id UUID,
  message TEXT NOT NULL,
  is_read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for performance
CREATE INDEX idx_notifications_user ON notifications(id_user);
CREATE INDEX idx_notifications_read ON notifications(is_read);
CREATE INDEX idx_notifications_created ON notifications(created_at DESC);

-- Enable RLS
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

-- RLS Policies untuk Notifications
-- Policy: User bisa melihat notifikasi mereka sendiri
CREATE POLICY "Users can view own notifications"
ON public.notifications
FOR SELECT
TO authenticated
USING (auth.uid() = id_user);

-- Policy: Semua authenticated user bisa membuat notifikasi (untuk follow/like)
CREATE POLICY "Users can create notifications"
ON public.notifications
FOR INSERT
TO authenticated
WITH CHECK (true);

-- Policy: User bisa update notifikasi mereka sendiri (mark as read)
CREATE POLICY "Users can update own notifications"
ON public.notifications
FOR UPDATE
TO authenticated
USING (auth.uid() = id_user)
WITH CHECK (auth.uid() = id_user);

-- Policy: User bisa delete notifikasi mereka sendiri
CREATE POLICY "Users can delete own notifications"
ON public.notifications
FOR DELETE
TO authenticated
USING (auth.uid() = id_user);
```

<!-- Buat Follow dan Following -->
```
-- Migration: Create follows table for followers/following system
-- Date: 2025-12-05

-- Create follows table
CREATE TABLE IF NOT EXISTS public.follows (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    follower_id UUID NOT NULL REFERENCES public.users(user_id) ON DELETE CASCADE,
    following_id UUID NOT NULL REFERENCES public.users(user_id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    -- Constraints
    UNIQUE(follower_id, following_id),
    CHECK (follower_id != following_id)
);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_follows_follower ON public.follows(follower_id);
CREATE INDEX IF NOT EXISTS idx_follows_following ON public.follows(following_id);

-- Enable Row Level Security (RLS)
ALTER TABLE public.follows ENABLE ROW LEVEL SECURITY;

-- RLS Policies

-- Policy: Users can view all follows relationships
CREATE POLICY "Anyone can view follows" 
ON public.follows 
FOR SELECT 
USING (true);

-- Policy: Authenticated users can follow others
CREATE POLICY "Users can follow others" 
ON public.follows 
FOR INSERT 
WITH CHECK (
    auth.uid() = follower_id 
    AND follower_id != following_id
);

-- Policy: Users can unfollow (delete their own follows)
CREATE POLICY "Users can unfollow" 
ON public.follows 
FOR DELETE 
USING (auth.uid() = follower_id);

-- Comments for documentation
COMMENT ON TABLE public.follows IS 'Stores follower/following relationships between users';
COMMENT ON COLUMN public.follows.follower_id IS 'User who is following (references users.user_id)';
COMMENT ON COLUMN public.follows.following_id IS 'User being followed (references users.user_id)';
```

<!-- Kolom Mode -->
```
ALTER TABLE content
ADD COLUMN IF NOT EXISTS mode VARCHAR(20) NOT NULL DEFAULT 'sekali_jadi';

-- Add check constraint to ensure only valid modes
ALTER TABLE content
ADD CONSTRAINT check_content_mode 
CHECK (mode IN ('sekali_jadi', 'bab'));

-- Create index for better query performance
CREATE INDEX IF NOT EXISTS idx_content_mode ON content(mode);

-- Update existing records based on fill column structure
-- If fill is a JSON array with multiple items, set mode to 'bab'
-- Otherwise, set to 'sekali_jadi'
UPDATE content
SET mode = CASE
    WHEN fill::text LIKE '[%' AND fill::text LIKE '%]%' THEN 'bab'
    ELSE 'sekali_jadi'
END
WHERE mode = 'sekali_jadi'; -- Only update default values

-- Comment
COMMENT ON COLUMN content.mode IS 'Writing mode: sekali_jadi (single content) or bab (chapter-based)';
```