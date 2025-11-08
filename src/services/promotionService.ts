// =============================================
// PROMOTION SERVICE
// Service untuk handle CRUD Promotion
// =============================================

import { supabase } from './supabase';

// --- 1. CREATE: Buat Promosi Baru ---
export const createPromotion = async (title, category, description, author_id, cover_image = null) => {
  console.log("📤 promotionService.createPromotion called with:", { 
    title, 
    category, 
    description: description.substring(0, 50) + "...", 
    author_id, 
    cover_image 
  });
  
  const { data, error } = await supabase
    .from('promotion') 
    .insert([
      { 
        title, 
        category,
        description,
        id_author: author_id,
        cover_image
      }
    ])
    .select();
  
  if (error) {
    console.error("❌ Supabase INSERT promotion error:", error);
    throw new Error('Gagal membuat promosi: ' + error.message);
  }
  
  console.log("✅ Promotion created successfully:", data);
  return data;
};

// --- 2. READ: Ambil Semua Promosi (Feed) ---
export const fetchAllPromotions = async (user_id = null) => {
  try {
    let query = supabase
      .from('promotion')
      .select(`
        *,
        users!promotion_id_author_fkey (
          pen_name,
          profile_image,
          email
        )
      `)
      .order('created_at', { ascending: false });
    
    const { data, error } = await query;
    
    if (error) throw error;
    
    // Flatten data dan cek like/save status jika user_id ada
    const promotions = await Promise.all((data as any[]).map(async (item: any) => {
      let isLiked = false;
      let isSaved = false;
      
      if (user_id) {
        // Cek apakah user sudah like
        const { data: likeData } = await supabase
          .from('promotion_likes')
          .select('id')
          .eq('id_promotion', item.id_promotion)
          .eq('id_user', user_id)
          .single();
        
        isLiked = !!likeData;
        
        // Cek apakah user sudah save
        const { data: saveData } = await supabase
          .from('promotion_saves')
          .select('id')
          .eq('id_promotion', item.id_promotion)
          .eq('id_user', user_id)
          .single();
        
        isSaved = !!saveData;
      }
      
      return {
        ...item,
        pen_name: item.users?.pen_name || 'Anonymous',
        author_profile_image: item.users?.profile_image || null,
        author_email: item.users?.email || '',
        isLiked,
        isSaved,
        users: undefined
      };
    }));
    
    return promotions;
  } catch (error: any) {
    console.error('fetchAllPromotions error:', error);
    throw new Error('Gagal mengambil promosi: ' + error.message);
  }
};

// --- 3. READ: Ambil Promosi Author Sendiri ---
export const fetchAuthorPromotions = async (author_id) => {
  const { data, error } = await supabase
    .from('promotion')
    .select('*')
    .eq('id_author', author_id)
    .order('created_at', { ascending: false });
    
  if (error) throw new Error('Gagal mengambil promosi author: ' + error.message);
  return data;
};

// --- 4. READ: Ambil Detail Satu Promosi ---
export const fetchPromotionDetail = async (promotion_id, user_id = null) => {
  try {
    const { data, error } = await supabase
      .from('promotion')
      .select(`
        *,
        users!promotion_id_author_fkey (
          pen_name,
          profile_image,
          email
        )
      `)
      .eq('id_promotion', promotion_id)
      .single();
      
    if (error) throw error;
    
    const item: any = data;
    
    // Cek like/save status
    let isLiked = false;
    let isSaved = false;
    
    if (user_id) {
      const { data: likeData } = await supabase
        .from('promotion_likes')
        .select('id')
        .eq('id_promotion', promotion_id)
        .eq('id_user', user_id)
        .single();
      
      isLiked = !!likeData;
      
      const { data: saveData } = await supabase
        .from('promotion_saves')
        .select('id')
        .eq('id_promotion', promotion_id)
        .eq('id_user', user_id)
        .single();
      
      isSaved = !!saveData;
    }
    
    return {
      ...item,
      pen_name: item.users?.pen_name || 'Anonymous',
      author_profile_image: item.users?.profile_image || null,
      author_email: item.users?.email || '',
      isLiked,
      isSaved,
      users: undefined
    };
  } catch (error: any) {
    console.error('fetchPromotionDetail error:', error);
    throw new Error('Gagal mengambil detail promosi: ' + error.message);
  }
};

// --- 5. UPDATE: Edit Promosi ---
export const updatePromotion = async (promotion_id, updates) => {
  const { data, error } = await supabase
    .from('promotion')
    .update(updates)
    .eq('id_promotion', promotion_id)
    .select();
    
  if (error) throw new Error('Gagal memperbarui promosi: ' + error.message);
  return data;
};

// --- 6. DELETE: Hapus Promosi ---
export const deletePromotion = async (promotion_id) => {
  const { error } = await supabase
    .from('promotion')
    .delete()
    .eq('id_promotion', promotion_id);
    
  if (error) throw new Error('Gagal menghapus promosi: ' + error.message);
  return true;
};

// --- 7. LIKE: Toggle Like Promosi ---
export const toggleLikePromotion = async (promotion_id, user_id) => {
  try {
    // Cek apakah sudah like
    const { data: existingLike } = await supabase
      .from('promotion_likes')
      .select('id')
      .eq('id_promotion', promotion_id)
      .eq('id_user', user_id)
      .single();
    
    if (existingLike) {
      // Unlike
      const { error } = await supabase
        .from('promotion_likes')
        .delete()
        .eq('id_promotion', promotion_id)
        .eq('id_user', user_id);
      
      if (error) throw error;
      return { isLiked: false };
    } else {
      // Like
      const { error } = await supabase
        .from('promotion_likes')
        .insert({ id_promotion: promotion_id, id_user: user_id });
      
      if (error) throw error;
      return { isLiked: true };
    }
  } catch (error) {
    console.error('toggleLikePromotion error:', error);
    throw new Error('Gagal toggle like: ' + error.message);
  }
};

// --- 8. SAVE: Toggle Save Promosi ---
export const toggleSavePromotion = async (promotion_id, user_id) => {
  try {
    // Cek apakah sudah save
    const { data: existingSave } = await supabase
      .from('promotion_saves')
      .select('id')
      .eq('id_promotion', promotion_id)
      .eq('id_user', user_id)
      .single();
    
    if (existingSave) {
      // Unsave
      const { error } = await supabase
        .from('promotion_saves')
        .delete()
        .eq('id_promotion', promotion_id)
        .eq('id_user', user_id);
      
      if (error) throw error;
      return { isSaved: false };
    } else {
      // Save
      const { error } = await supabase
        .from('promotion_saves')
        .insert({ id_promotion: promotion_id, id_user: user_id });
      
      if (error) throw error;
      return { isSaved: true };
    }
  } catch (error) {
    console.error('toggleSavePromotion error:', error);
    throw new Error('Gagal toggle save: ' + error.message);
  }
};

// --- 9. READ: Ambil Saved Promotions User ---
export const fetchSavedPromotions = async (user_id) => {
  try {
    const { data, error } = await supabase
      .from('promotion_saves')
      .select(`
        created_at,
        promotion (
          *,
          users!promotion_id_author_fkey (
            pen_name,
            profile_image,
            email
          )
        )
      `)
      .eq('id_user', user_id)
      .order('created_at', { ascending: false });
    
    if (error) throw error;
    
    // Flatten data
    return (data as any[]).map((item: any) => ({
      ...item.promotion,
      pen_name: item.promotion.users?.pen_name || 'Anonymous',
      author_profile_image: item.promotion.users?.profile_image || null,
      author_email: item.promotion.users?.email || '',
      isSaved: true,
      users: undefined
    }));
  } catch (error: any) {
    console.error('fetchSavedPromotions error:', error);
    throw new Error('Gagal mengambil saved promotions: ' + error.message);
  }
};

// --- 10. INCREMENT: Views Count ---
export const incrementPromotionViews = async (promotion_id) => {
  try {
    const { error } = await supabase.rpc('increment_promotion_views', {
      promotion_id_param: promotion_id
    });
    
    if (error) {
      // Fallback: Manual increment tanpa raw
      const { data: currentData } = await supabase
        .from('promotion')
        .select('views_count')
        .eq('id_promotion', promotion_id)
        .single();
      
      if (currentData) {
        const { error: updateError } = await supabase
          .from('promotion')
          .update({ views_count: (currentData.views_count || 0) + 1 })
          .eq('id_promotion', promotion_id);
        
        if (updateError) throw updateError;
      }
    }
  } catch (error) {
    console.error('incrementPromotionViews error:', error);
  }
};
