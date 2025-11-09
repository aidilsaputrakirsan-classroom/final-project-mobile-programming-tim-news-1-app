import { supabase } from './supabase';
const SUPER_ADMIN_DOMAIN = '@scriptomin.ac.id';
export const getUserRole = async (userId, userEmail) => {
    if (userEmail.endsWith(SUPER_ADMIN_DOMAIN)) {
        return 'super admin';
    }
    const { data, error } = await supabase
        .from('users')
        .select('role')
        .eq('user_id', userId)
        .single();
    if (error) {
        return 'author'; 
    }
    return data.role;
};
export const signIn = async (email, password) => {
    const { data: authData, error: authError } = await supabase.auth.signInWithPassword({ email, password });
    if (authError) { throw new Error(authError.message); }
    const userId = authData.user.id;
    const userRole = await getUserRole(userId, email); 
    return { role: userRole };
};
export const signUp = async (email, password, username) => {
    const { data, error } = await supabase.auth.signUp({ email, password });
    if (error) { throw new Error(error.message); }
    const user = data.user;
    const initialRole = email.endsWith(SUPER_ADMIN_DOMAIN) ? 'super admin' : 'author';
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
        throw new Error('Gagal membuat profil. Silakan coba login kembali atau hubungi admin.');
    }
    return data; 
};
export const resetPassword = async (email) => {
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: 'exp:
    });
    if (error) {
        throw new Error(error.message); 
    }
    return true; 
};
export const signOut = async () => {
    const { error } = await supabase.auth.signOut();
    if (error) {
        throw new Error(error.message);
    }
};