// src/services/dataService.js

import { supabase } from './supabase';

// --- CREATE: Membuat Konten Baru (Untuk Penulis) ---
export const createContent = async (title, fill, author_id, category) => {
  const { data, error } = await supabase
    .from('content') // Target tabel 'content'
    .insert([
      { 
        title, 
        fill, 
        id_author: author_id, // Foreign Key ke tabel USERS
        category,
        status: 'published' // Default status saat pertama kali dibuat
      }
    ])
    .select();
    
  if (error) throw new Error('Gagal membuat konten baru: ' + error.message);
  return data;
};

// --- READ: Membaca Konten Spesifik Author ---
export const fetchAuthorContent = async (author_id) => {
  const { data, error } = await supabase
    .from('content') 
    .select('id_content, title, status') // Ambil field yang perlu ditampilkan di daftar My Works
    .eq('id_author', author_id); // Filter berdasarkan ID Author yang login
    
  if (error) throw new Error('Gagal mengambil daftar karya: ' + error.message);
  return data;
};

// --- READ: Membaca Detail Satu Konten ---
export const fetchContentDetail = async (content_id) => {
  const { data, error } = await supabase
    .from('content')
    .select('*') // Ambil semua detail
    .eq('id_content', content_id)
    .single();
    
  if (error) throw new Error('Gagal mengambil detail konten: ' + error.message);
  return data;
};

// NOTE: Fungsi UPDATE dan DELETE akan Anda tambahkan di sini nanti
//       saat mengerjakan fitur edit dan hapus.