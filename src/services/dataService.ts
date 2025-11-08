// Backend untuk CRUD inti peran author
import { supabase } from './supabase';

// --- 1. CREATE: Membuat Konten Baru ---
export const createContent = async (title, fill, author_id, category, status = 'published', cover_image = null) => {
  console.log("📤 dataService.createContent called with:", { title, fill: fill.substring(0, 50) + "...", author_id, category, status, cover_image });
  
  const { data, error } = await supabase
    .from('content') 
    .insert([
      { 
        title, 
        fill, 
        id_author: author_id, // Foreign Key ke tabel USERS
        category,
        status, // Status: 'published', 'draft', atau 'archived'
        cover_image // URL gambar sampul
      }
    ])
    .select();
  
  if (error) {
    console.error("❌ Supabase INSERT error:", error);
    throw new Error('Gagal membuat konten baru: ' + error.message);
  }
  
  console.log("✅ Supabase INSERT success:", data);
  return data;
};

// --- 2. READ: Membaca Daftar Konten Spesifik Author (My Works) dengan Pen Name ---
export const fetchAuthorContent = async (author_id) => {
  const { data, error } = await supabase
    .from('content') 
    // Ambil field content + join dengan users untuk pen_name
    .select(`
      id_content, 
      title, 
      fill,
      status, 
      category, 
      cover_image, 
      created_at,
      updated_at,
      likes_count,
      saves_count,
      views_count,
      users (pen_name)
    `)
    .eq('id_author', author_id)
    .order('created_at', { ascending: false }); // Urutkan dari yang terbaru
    
  if (error) {
    console.error('fetchAuthorContent error:', error);
    throw new Error('Gagal mengambil daftar karya: ' + error.message);
  }
  
  // Transform data untuk flatten pen_name dengan safety check
  return data.map((item: any) => ({
    ...item,
    pen_name: (Array.isArray(item.users) ? item.users[0]?.pen_name : item.users?.pen_name) || null,
    users: undefined // Hapus nested object
  }));
};

// --- 3. READ: Membaca Detail Satu Konten ---
export const fetchContentDetail = async (content_id) => {
  const { data, error } = await supabase
    .from('content')
    .select('*') // Ambil semua detail
    .eq('id_content', content_id)
    .single(); // Pastikan hanya mengembalikan satu hasil
    
  if (error) throw new Error('Gagal mengambil detail konten: ' + error.message);
  return data;
};

// --- 4. UPDATE: Mengedit Konten (Untuk Penulis) ---
export const updateContent = async (content_id, updates) => {
  const { data, error } = await supabase
    .from('content')
    // Gunakan updates object ({title: 'new title', fill: 'new content'})
    .update(updates) 
    .eq('id_content', content_id)
    .select();
    
  if (error) throw new Error('Gagal memperbarui konten: ' + error.message);
  return data;
};

// --- 5. DELETE: Menghapus Konten (Untuk Penulis/Admin) ---
export const deleteContent = async (content_id) => {
  const { error } = await supabase
    .from('content')
    .delete()
    .eq('id_content', content_id);
    
  if (error) throw new Error('Gagal menghapus konten: ' + error.message);
  return true;
};