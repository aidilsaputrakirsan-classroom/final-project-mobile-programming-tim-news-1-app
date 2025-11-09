
import { supabase } from './supabase';
export const createContent = async (title, fill, author_id, category, status = 'published', cover_image = null) => {
  console.log("📤 dataService.createContent called with:", { title, fill: fill.substring(0, 50) + "...", author_id, category, status, cover_image });
  const { data, error } = await supabase
    .from('content') 
    .insert([
      { 
        title, 
        fill, 
        id_author: author_id, 
        category,
        status, 
        cover_image 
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
export const fetchAuthorContent = async (author_id) => {
  const { data, error } = await supabase
    .from('content') 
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
    .order('created_at', { ascending: false }); 
  if (error) {
    console.error('fetchAuthorContent error:', error);
    throw new Error('Gagal mengambil daftar karya: ' + error.message);
  }
  return data.map((item: any) => ({
    ...item,
    pen_name: (Array.isArray(item.users) ? item.users[0]?.pen_name : item.users?.pen_name) || null,
    users: undefined 
  }));
};
export const fetchContentDetail = async (content_id) => {
  const { data, error } = await supabase
    .from('content')
    .select('*') 
    .eq('id_content', content_id)
    .single(); 
  if (error) throw new Error('Gagal mengambil detail konten: ' + error.message);
  return data;
};
export const updateContent = async (content_id, updates) => {
  const { data, error } = await supabase
    .from('content')
    .update(updates) 
    .eq('id_content', content_id)
    .select();
  if (error) throw new Error('Gagal memperbarui konten: ' + error.message);
  return data;
};
export const deleteContent = async (content_id) => {
  const { error } = await supabase
    .from('content')
    .delete()
    .eq('id_content', content_id);
  if (error) throw new Error('Gagal menghapus konten: ' + error.message);
  return true;
};