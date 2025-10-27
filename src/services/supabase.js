// kode inisialisasi untuk membuat client Supabase, memastikan session login telah disimpan dengan aman menggunakan AsyncStorage
import 'react-native-url-polyfill/auto' // Wajib untuk React Native
import AsyncStorage from '@react-native-async-storage/async-storage'
import { createClient } from '@supabase/supabase-js'

// Ambil kunci dari environment variables
const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    storage: AsyncStorage, // Menggunakan AsyncStorage untuk menyimpan sesi
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false, // Penting untuk mobile
  },
})