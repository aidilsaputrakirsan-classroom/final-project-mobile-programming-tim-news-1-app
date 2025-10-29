// src/services/supabase.js - KODE REVISI UTUH

import 'react-native-url-polyfill/auto' // Wajib untuk React Native environment
import AsyncStorage from '@react-native-async-storage/async-storage'
import { createClient } from '@supabase/supabase-js'

// Ambil kunci dari environment variables (WAJIB diawali EXPO_PUBLIC_)
const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY

// --- Logic DEBUGGING & VERIFIKASI KUNCI ---
if (!supabaseUrl || !supabaseAnonKey || supabaseUrl === 'undefined') {
  // Ini akan mencegah client dibuat dengan nilai 'undefined'
  console.error(
    "FATAL ERROR: Kunci SUPABASE tidak ditemukan di environment variables." + 
    "Pastikan file .env ada dan diisi dengan benar (EXPO_PUBLIC_...). URL: " + supabaseUrl
  );
  // Hentikan eksekusi jika kunci tidak ada
  throw new Error("Supabase keys not loaded. Please check your .env file.");
}
// ------------------------------------------

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    // Menggunakan AsyncStorage untuk menyimpan sesi di React Native
    storage: AsyncStorage, 
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false, // Penting untuk mobile
  },
})