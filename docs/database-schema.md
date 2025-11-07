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

-- Update constraint untuk status (tambah 'archived')
-- (Jika Anda punya constraint untuk status, update dulu)
```