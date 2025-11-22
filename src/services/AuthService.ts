// Mengatur semua service
import { supabase } from './supabase';

// Domain khusus untuk Super Admin
const SUPER_ADMIN_DOMAIN = '@karsastramin.ac.id';

// FUNGSI: Mengecek role user (super admin / author)
export const getUserRole = async (userId, userEmail) => {
    // Kalau email pakai domain karsastramin.ac.id, langsung jadi super admin
    if (userEmail.endsWith(SUPER_ADMIN_DOMAIN)) {
        return 'super admin';
    }

    // Ambil role dari database
    const { data, error } = await supabase
        .from('users')
        .select('role')
        .eq('user_id', userId)
        .single();

    // Kalau gagal ambil data, default jadi author
    if (error) {
        return 'author'; 
    }

    return data.role;
};

// FUNGSI: Login user
export const signIn = async (email, password) => {
    // Proses login ke Supabase
    const { data: authData, error: authError } = await supabase.auth.signInWithPassword({ 
        email, 
        password 
    });

    // Kalau login gagal, lempar error
    if (authError) { 
        throw new Error(authError.message); 
    }

    // Ambil ID user yang baru login
    const userId = authData.user.id;

    // Cek role user (super admin atau author)
    const userRole = await getUserRole(userId, email); 

    // Kembalikan role ke aplikasi
    return { role: userRole };
};

// FUNGSI: Register user baru
export const signUp = async (email, password, username) => {
    // Buat akun di Supabase Auth
    const { data, error } = await supabase.auth.signUp({ 
        email, 
        password 
    });

    // Kalau gagal register, lempar error
    if (error) { 
        throw new Error(error.message); 
    }

    const user = data.user;

    // Tentukan role awal (super admin atau author)
    const initialRole = email.endsWith(SUPER_ADMIN_DOMAIN) ? 'super admin' : 'author';

    // Simpan data user ke tabel users di database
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

    // Kalau gagal simpan profil, lempar error
    if (profileError) {
        throw new Error('Gagal membuat profil. Silakan coba login kembali atau hubungi admin.');
    }

    return data; 
};

// FUNGSI: Reset password (lupa password)
export const resetPassword = async (email) => {
    // Kirim email reset password ke user
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: 'exp://karsastra-app/reset-password', // Link untuk buka app
    });

    // Kalau gagal kirim email, lempar error
    if (error) {
        throw new Error(error.message); 
    }

    return true; 
};

// FUNGSI: Logout user
export const signOut = async () => {
    // Logout dari Supabase
    const { error } = await supabase.auth.signOut();

    // Kalau gagal logout, lempar error
    if (error) {
        throw new Error(error.message);
    }
};