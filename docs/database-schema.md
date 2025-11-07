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

supaya data akun di auth otomatis masuk di public/users untuk semua eail yg gaada di kecualiin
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

ini untuk tambah kolom untuk penyimpanan bucket foto gambar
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
```sql
-- 1. ENABLE RLS untuk tabel users (jika belum)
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

-- 5. Verify Update (opsional)
SELECT user_id, email, pen_name, bio, profile_image 
FROM users 
WHERE user_id = 'YOUR_USER_ID';
```