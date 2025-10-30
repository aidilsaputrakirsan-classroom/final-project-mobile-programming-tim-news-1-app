import { supabase } from './supabase';

// Domain Admin yang diizinkan (ganti jika diperlukan)
const ADMIN_DOMAIN = '@scriptomin.ac.id';

// --- FUNGSI WAJIB: Mendapatkan Peran Pengguna ---
// Role akan ditentukan berdasarkan email atau database.
export const getUserRole = async (userId, userEmail) => {
    
    // 1. Logic Admin Domain: Jika email cocok, langsung kembalikan 'admin'.
    if (userEmail.endsWith(ADMIN_DOMAIN)) {
        return 'admin';
    }

    // 2. Jika bukan admin, cek database untuk role biasa.
    const { data, error } = await supabase
        .from('users')
        .select('role')
        .eq('user_id', userId)
        .single();

    if (error) {
        // Jika user baru login/register dan data belum lengkap,
        // berikan role default 'author' sesuai flow baru Anda (non-admin).
        // CATATAN: Ini hanya logic fallback. User seharusnya dibuat saat signUp.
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
    // Menggunakan email dari input untuk pengecekan domain Admin
    const userRole = await getUserRole(userId, email); 
    
    // Kembalikan peran untuk navigasi
    return { role: userRole };
};

// --- FUNGSI REGISTER/SIGN UP ---
export const signUp = async (email, password, username) => {
    // 1. Sign up ke Supabase Auth
    const { data, error } = await supabase.auth.signUp({ email, password });
    if (error) { throw new Error(error.message); }

    const user = data.user;
    
    // 2. Tentukan role awal: Admin jika domain cocok, Author jika tidak.
    const initialRole = email.endsWith(ADMIN_DOMAIN) ? 'admin' : 'author';

    // 3. Simpan data profil ke tabel public.users
    const { error: profileError } = await supabase
        .from('users') 
        .insert([
            { 
                user_id: user.id, 
                email: email, 
                username: username,
                // Masukkan role yang sudah ditentukan (Admin atau Author)
                role: initialRole 
            }
        ]);

    if (profileError) {
        // Jika gagal buat profil, hapus juga akun auth yang baru dibuat
        await supabase.auth.admin.deleteUser(user.id); 
        throw new Error('Gagal membuat profil: ' + profileError.message);
    }

    return data; 
};

// --- FUNGSI LUPA PASSWORD ---
export const resetPassword = async (email) => {
    // Gunakan 'exp://' untuk testing lokal (Wajib ada di Supabase Redirect URLs).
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