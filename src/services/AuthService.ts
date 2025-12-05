// Mengatur semua service
import { supabase } from './supabase';

// Domain khusus untuk Super Admin
const SUPER_ADMIN_DOMAIN = '@scriptomin.ac.id';

// FUNGSI: Mengecek role user (super admin / author)
export const getUserRole = async (userId, userEmail) => {
    // Kalau email pakai domain scriptomin.ac.id, langsung jadi super admin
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
    const userEmail = authData.user.email;

    // ✅ VALIDASI: Cek apakah user ada di tabel users
    const { data: userData, error: userError } = await supabase
        .from('users')
        .select('user_id, role, username')
        .eq('user_id', userId)
        .maybeSingle(); // ✅ Gunakan maybeSingle untuk handle 0 rows

    // ✅ Jika user sudah verify email tapi belum ada di tabel users, auto-insert
    if (userError || !userData) {
        // Tentukan role berdasarkan email domain
        const initialRole = userEmail.endsWith(SUPER_ADMIN_DOMAIN) ? 'super admin' : 'author';
        
        // Coba ambil username dari metadata user (jika ada dari registrasi)
        const savedUsername = authData.user.user_metadata?.username;
        const defaultUsername = savedUsername || userEmail.split('@')[0];

        // Auto-insert user ke tabel users
        const { error: insertError } = await supabase
            .from('users')
            .insert([{
                user_id: userId,
                email: userEmail,
                username: defaultUsername,
                role: initialRole,
                password: password // Simpan password juga
            }]);

        // Kalau gagal insert, berarti memang ada masalah
        if (insertError) {
            console.error('Insert error:', insertError);
            await supabase.auth.signOut();
            throw new Error('Gagal membuat profil pengguna. Silakan hubungi admin.');
        }

        // Return role yang baru dibuat
        return { role: initialRole };
    }

    // Cek role user (super admin atau author)
    const userRole = await getUserRole(userId, userEmail); 

    // Kembalikan role ke aplikasi
    return { role: userRole };
};

// FUNGSI: Register user baru
export const signUp = async (email, password, username) => {
    // Buat akun di Supabase Auth DENGAN email verifikasi
    const { data, error } = await supabase.auth.signUp({ 
        email, 
        password,
        options: {
            // ✅ AKTIFKAN email verifikasi - kirim email confirmation
            data: {
                username: username,
                // Simpan username di metadata untuk dipakai nanti saat login
            }
        }
    });

    // Kalau gagal register, lempar error
    if (error) { 
        throw new Error(error.message); 
    }

    const user = data.user;

    // ✅ JANGAN insert ke tabel users di sini
    // Biarkan auto-insert saat login pertama kali setelah verify email
    // Karena kalau user belum verify email, mereka tidak bisa login
    
    return data; 
};

// FUNGSI: Reset password (lupa password)
export const resetPassword = async (email) => {
    // Kirim email reset password ke user
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: 'exp://scripto-app/reset-password', // Link untuk buka app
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