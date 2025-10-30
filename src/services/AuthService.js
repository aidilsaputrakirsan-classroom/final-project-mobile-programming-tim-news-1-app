// src/services/AuthService.js - KODE REVISI FINAL

import { supabase } from './supabase';

// Domain Admin yang diizinkan
const SUPER_ADMIN_DOMAIN = '@scriptomin.ac.id';

// --- FUNGSI WAJIB: Mendapatkan Peran Pengguna ---
export const getUserRole = async (userId, userEmail) => {
    
    // 1. Logic Admin Domain: Jika email cocok, langsung kembalikan 'admin'.
    if (userEmail.endsWith(SUPER_ADMIN_DOMAIN)) {
        return 'super admin';
    }

    // 2. Jika bukan admin, cek database untuk role biasa.
    const { data, error } = await supabase
        .from('users')
        .select('role')
        .eq('user_id', userId)
        .single();

    if (error) {
        // Jika user tidak ditemukan di tabel users (ini terjadi saat login pertama setelah register
        // yang gagal/belum selesai), berikan role default 'author' sesuai flow Anda.
        return 'author'; 
    }
    
    // 3. Mengembalikan role yang ada di database.
    return data.role;
};

// --- FUNGSI SIGN IN ---
export const signIn = async (email, password) => {
    // Langkah 1: Sign in ke Supabase Auth
    const { data: authData, error: authError } = await supabase.auth.signInWithPassword({ email, password });
    if (authError) { throw new Error(authError.message); }
    
    // Langkah 2: Ambil Role, cek apakah dia Admin (berdasarkan email) atau Author/Reader
    const userId = authData.user.id;
    const userRole = await getUserRole(userId, email); 
    
    return { role: userRole };
};

// --- FUNGSI REGISTER/SIGN UP (PERBAIKAN KRITIS) ---
export const signUp = async (email, password, username) => {
    // 1. Sign up ke Supabase Auth
    const { data, error } = await supabase.auth.signUp({ email, password });
    if (error) { throw new Error(error.message); }

    const user = data.user;
    
    // 2. Tentukan role awal: Admin jika domain cocok, Author jika tidak.
    const initialRole = email.endsWith(SUPER_ADMIN_DOMAIN) ? 'super admin' : 'author';

    // 3. Simpan data profil ke tabel public.users
    const { error: profileError } = await supabase
        .from('users') 
        .insert([
            { 
                user_id: user.id, 
                email: email, 
                username: username,
                role: initialRole 
            }
        ]);

    if (profileError) {
        // PERBAIKAN: Hapus baris admin.deleteUser karena ini client-side code.
        // Cukup lemparkan error untuk memberi tahu user bahwa pendaftaran gagal.
        throw new Error('Gagal membuat profil. Silakan coba login kembali atau hubungi admin.');
    }

    return data; 
};

// --- FUNGSI LUPA PASSWORD ---
export const resetPassword = async (email) => {
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: 'exp://', 
    });
    
    if (error) {
        throw new Error(error.message); 
    }
    return true; 
};

// --- FUNGSI LOGOUT ---
export const signOut = async () => {
    const { error } = await supabase.auth.signOut();
    if (error) {
        throw new Error(error.message);
    }
};