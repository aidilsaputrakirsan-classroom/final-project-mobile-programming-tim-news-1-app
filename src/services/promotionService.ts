// FUNGSI: Mengatur semua operasi data promosi
import { supabase } from './supabase';
import { createLikeNotification } from './notificationService';

// FUNGSI: Buat promosi baru
export const createPromotion = async (title, jenis, description, author_id, cover_image = null) => {
  console.log("📤 promotionService.createPromotion called with:", { 
    title,
    jenis,
    description: description.substring(0, 50) + "...", 
    author_id, 
    cover_image 
  });

  // Validasi jenis tidak boleh null
  if (!jenis) {
    throw new Error('Jenis karya wajib dipilih');
  }

  // Insert promosi baru ke database
  const { data, error } = await supabase
    .from('promotion') 
    .insert([
      { 
        title,
        jenis,
        description,
        id_author: author_id,
        cover_image
      }
    ])
    .select();

  // Kalau gagal insert, lempar error
  if (error) {
    console.error("❌ Supabase INSERT promotion error:", error);
    throw new Error('Gagal membuat promosi: ' + error.message);
  }

  console.log("✅ Promotion created successfully:", data);
  return data;
};

// FUNGSI: Ambil semua promosi (untuk reader)
export const fetchAllPromotions = async (user_id = null) => {
  try {
    // Query promosi + data author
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

    // Cek status like dan save untuk setiap promosi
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

      // Return data yang sudah dirapikan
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

// FUNGSI: Ambil promosi milik author
export const fetchAuthorPromotions = async (author_id) => {
  const { data, error } = await supabase
    .from('promotion')
    .select('*')
    .eq('id_author', author_id)
    .order('created_at', { ascending: false });

  if (error) throw new Error('Gagal mengambil promosi author: ' + error.message);
  return data;
};

// FUNGSI: Ambil detail 1 promosi
export const fetchPromotionDetail = async (promotion_id, user_id = null) => {
  try {
    // Ambil promosi + data author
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
    let isLiked = false;
    let isSaved = false;

    if (user_id) {
      // Cek status like
      const { data: likeData } = await supabase
        .from('promotion_likes')
        .select('id')
        .eq('id_promotion', promotion_id)
        .eq('id_user', user_id)
        .single();
      isLiked = !!likeData;

      // Cek status save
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

// FUNGSI: Update promosi
export const updatePromotion = async (promotion_id, updates) => {
  const { data, error } = await supabase
    .from('promotion')
    .update(updates)
    .eq('id_promotion', promotion_id)
    .select();

  if (error) throw new Error('Gagal memperbarui promosi: ' + error.message);
  return data;
};

// FUNGSI: Hapus promosi
export const deletePromotion = async (promotion_id) => {
  const { error } = await supabase
    .from('promotion')
    .delete()
    .eq('id_promotion', promotion_id);

  if (error) throw new Error('Gagal menghapus promosi: ' + error.message);
  return true;
};

// FUNGSI: Toggle like promosi (like/unlike)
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
      // Kalau sudah like, unlike (hapus)
      const { error } = await supabase
        .from('promotion_likes')
        .delete()
        .eq('id_promotion', promotion_id)
        .eq('id_user', user_id);

      if (error) throw error;
      return { isLiked: false };
    } else {
      // Kalau belum like, tambah like
      const { error } = await supabase
        .from('promotion_likes')
        .insert({ id_promotion: promotion_id, id_user: user_id });

      if (error) throw error;

      // Get promotion details to create notification
      const { data: promotion } = await supabase
        .from('promotion')
        .select('id_author, title')
        .eq('id_promotion', promotion_id)
        .single();

      if (promotion) {
        // Create notification for promotion owner
        await createLikeNotification(
          promotion.id_author,
          user_id,
          'promotion',
          promotion_id,
          promotion.title
        );
      }

      return { isLiked: true };
    }
  } catch (error) {
    console.error('toggleLikePromotion error:', error);
    throw new Error('Gagal toggle like: ' + error.message);
  }
};

// FUNGSI: Toggle save promosi (save/unsave)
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
      // Kalau sudah save, unsave (hapus)
      const { error } = await supabase
        .from('promotion_saves')
        .delete()
        .eq('id_promotion', promotion_id)
        .eq('id_user', user_id);

      if (error) throw error;
      return { isSaved: false };
    } else {
      // Kalau belum save, tambah save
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

// FUNGSI: Ambil promosi yang disimpan user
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

    // Rapikan data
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

// FUNGSI: Tambah views count promosi
export const incrementPromotionViews = async (promotion_id) => {
  try {
    // Coba pakai RPC function dulu
    const { error } = await supabase.rpc('increment_promotion_views', {
      promotion_id_param: promotion_id
    });

    // Kalau RPC gagal, update manual
    if (error) {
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
