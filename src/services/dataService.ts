// FUNGSI: Mengatur semua operasi data konten
import { supabase } from './supabase';
import { createLikeNotification } from './notificationService';

// FUNGSI: Buat konten baru
export const createContent = async (title, fill, author_id, jenis, status = 'published', cover_image = null, mode = 'sekali_jadi') => {
  console.log("📤 dataService.createContent called with:", { 
    title, 
    fill: fill.substring(0, 50) + "...", 
    author_id, 
      jenis, 
    status, 
    cover_image,
    mode
  });

  // Insert konten baru ke database
  const { data, error } = await supabase
    .from('content') 
    .insert([
      { 
        title,           // Judul konten
        fill,            // Isi konten (HTML)
        id_author: author_id,  // ID penulis
          jenis,          // Jenis (Novel, Cerpen, dll)
        status,          // Status (published, draft, archived)
        cover_image,     // URL gambar cover
        mode             // Mode penulisan (sekali_jadi/bab)
      }
    ])
    .select();

  // Kalau gagal insert, lempar error
  if (error) {
    console.error("❌ Supabase INSERT error:", error);
    throw new Error('Gagal membuat konten baru: ' + error.message);
  }

  console.log("✅ Supabase INSERT success:", data);
  return data;
};

// FUNGSI: Ambil semua konten milik author
export const fetchAuthorContent = async (author_id) => {
  // Ambil konten dari database + data penulis (pen_name, profile_image)
  const { data, error } = await supabase
    .from('content') 
    .select(`
      id_content, 
      title, 
      fill,
      status, 
        jenis, 
      cover_image, 
      created_at,
      updated_at,
      likes_count,
      saves_count,
      views_count,
      users (pen_name, profile_image)
    `)
    .eq('id_author', author_id)  // Filter hanya konten milik author ini
    .order('created_at', { ascending: false });  // Urutkan dari terbaru
  
  // Kalau gagal ambil data, lempar error
  if (error) {
    console.error('fetchAuthorContent error:', error);
    throw new Error('Gagal mengambil daftar karya: ' + error.message);
  }
  
  // Ubah struktur data agar lebih mudah dipakai
  return data.map((item: any) => ({
    ...item,
    pen_name: (Array.isArray(item.users) ? item.users[0]?.pen_name : item.users?.pen_name) || null,
    author_profile_image: (Array.isArray(item.users) ? item.users[0]?.profile_image : item.users?.profile_image) || null,
    users: undefined  // Hapus field users yang tidak perlu
  }));
};

// FUNGSI: Ambil detail 1 konten
export const fetchContentDetail = async (content_id) => {
  // Ambil 1 konten berdasarkan ID + data penulis
  const { data, error } = await supabase
    .from('content')
    .select(`
      *,
      users (pen_name, profile_image)
    `) 
    .eq('id_content', content_id)
    .single();  // Ambil hanya 1 data
  
  // Kalau gagal ambil data, lempar error
  if (error) throw new Error('Gagal mengambil detail konten: ' + error.message);
  
  // Ubah struktur data agar lebih sederhana
  const flattenedData = {
    ...data,
    pen_name: data.users?.pen_name || null,
    author_profile_image: data.users?.profile_image || null,
    users: undefined
  };
  
  return flattenedData;
};

// FUNGSI: Update konten yang sudah ada
export const updateContent = async (content_id, updates) => {
  // Update data konten di database
  const { data, error } = await supabase
    .from('content')
    .update(updates)  // Data yang mau diubah
    .eq('id_content', content_id)  // ID konten yang mau diubah
    .select();

  // Kalau gagal update, lempar error
  if (error) throw new Error('Gagal memperbarui konten: ' + error.message);
  
  return data;
};

// FUNGSI: Hapus konten
export const deleteContent = async (content_id) => {
  // Hapus konten dari database
  const { error } = await supabase
    .from('content')
    .delete()
    .eq('id_content', content_id);

  // Kalau gagal hapus, lempar error
  if (error) throw new Error('Gagal menghapus konten: ' + error.message);
  
  return true;
};

// LIKE & SAVE FUNCTIONS
// Cek apakah user sudah like content
export const checkUserLikedContent = async (content_id, user_id) => {
  // Cari di tabel content_likes
  const { data, error } = await supabase
    .from('content_likes')
    .select('id')
    .eq('id_content', content_id)
    .eq('id_user', user_id)
    .single();
  
  // PGRST116 = tidak ada data (belum like)
  if (error && error.code !== 'PGRST116') {
    console.error('checkUserLikedContent error:', error);
  }
  
  return !!data; // true jika sudah like, false jika belum
};


// Like content (tambah ke tabel content_likes)
export const likeContent = async (content_id, user_id) => {
  const { data, error } = await supabase
    .from('content_likes')
    .insert({ id_content: content_id, id_user: user_id })
    .select();
  
  if (error) throw new Error('Gagal menyukai konten: ' + error.message);

  // Get content details to create notification
  const { data: content } = await supabase
    .from('content')
    .select('id_author, title')
    .eq('id_content', content_id)
    .single();

  if (content) {
    // Create notification for content owner
    await createLikeNotification(
      content.id_author,
      user_id,
      'content',
      content_id,
      content.title
    );
  }

  return data;
};


// Unlike content (hapus dari tabel content_likes)
export const unlikeContent = async (content_id, user_id) => {
  const { error } = await supabase
    .from('content_likes')
    .delete()
    .eq('id_content', content_id)
    .eq('id_user', user_id);
  
  if (error) throw new Error('Gagal membatalkan suka: ' + error.message);
  return true;
};


// Cek apakah user sudah save content
export const checkUserSavedContent = async (content_id, user_id) => {
  // Cari di tabel content_saves
  const { data, error } = await supabase
    .from('content_saves')
    .select('id')
    .eq('id_content', content_id)
    .eq('id_user', user_id)
    .single();
  
  if (error && error.code !== 'PGRST116') {
    console.error('checkUserSavedContent error:', error);
  }
  
  return !!data; // true jika sudah save, false jika belum
};


// Save content (tambah ke tabel content_saves)
export const saveContent = async (content_id, user_id) => {
  const { data, error } = await supabase
    .from('content_saves')
    .insert({ id_content: content_id, id_user: user_id })
    .select();
  
  if (error) throw new Error('Gagal menyimpan konten: ' + error.message);
  return data;
};


// Unsave content (hapus dari tabel content_saves)
export const unsaveContent = async (content_id, user_id) => {
  const { error } = await supabase
    .from('content_saves')
    .delete()
    .eq('id_content', content_id)
    .eq('id_user', user_id);
  
  if (error) throw new Error('Gagal membatalkan simpan: ' + error.message);
  return true;
};