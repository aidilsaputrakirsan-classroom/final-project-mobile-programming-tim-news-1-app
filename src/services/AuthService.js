// src/services/AuthService.js
// bertujuan untuk menampung fungsi login yang berinteraksi dengan supabase

import { supabase } from './supabase';

// --- FUNGSI LOGIN ---
export const signIn = async (email, password) => {
  const { data, error } = await supabase.auth.signInWithPassword({
    email: email,
    password: password,
  });

  if (error) {
    // Memberikan pesan error yang jelas jika login gagal
    throw new Error(error.message);
  }
  // Jika sukses, data akan berisi informasi user dan session
  return data; 
};

// --- FUNGSI BARU: REGISTER/SIGN UP ---
export const signUp = async (email, password, username) => {
  // Supabase Auth hanya menangani email/password.
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
  });

  if (error) {
    throw new Error(error.message);
  }

  // Tambahkan data profil (username dan role default) ke tabel public.users
  const user = data.user;
  const { error: profileError } = await supabase
    .from('users')
    .insert([
      { 
        user_id: user.id, 
        email: email, 
        username: username,
        role: 'reader' // SET DEFAULT ROLE
      }
    ]);

  if (profileError) {
    // Jika gagal buat profil, hapus juga akun auth yang baru dibuat
    await supabase.auth.admin.deleteUser(user.id); 
    throw new Error('Gagal membuat profil: ' + profileError.message);
  }

  return data; 
};

// --- REVISI FUNGSI: LUPA PASSWORD ---
export const resetPassword = async (email) => {
  // Gunakan 'exp://' atau skema aplikasi Anda untuk testing lokal.
  // URL ini harus ditambahkan ke daftar "Redirect URLs" di Supabase Dashboard.
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: 'exp://', 
  });
  
  if (error) {
    // Memberikan pesan error yang jelas dari Supabase
    throw new Error(error.message); 
  }
  // Jika sukses, tidak ada data yang dikembalikan (hanya sinyal true)
  return true; 
};

// --- FUNGSI LOGOUT ---
export const signOut = async () => {
  const { error } = await supabase.auth.signOut();
  if (error) {
    throw new Error(error.message);
  }
};