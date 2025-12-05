import { supabase } from './supabase';
import { Alert } from 'react-native';

// Konstanta poin untuk setiap aksi
export const POINTS = {
  PUBLISH_WORK: 5,      
  CREATE_DRAFT: 5,      
  UPDATE_DRAFT: 5,      
  CREATE_PROMOTION: 5,  
};

// Konstanta level
const POINTS_PER_LEVEL = 50;

/**
// Fungsi untuk menghitung level berdasarkan total poin
 */
export const calculateLevel = (totalPoints: number): number => {
  return Math.floor(totalPoints / POINTS_PER_LEVEL) + 1;
};

/**
// Fungsi untuk mendapatkan poin user saat ini
 */
export const getUserPoints = async (userId: string): Promise<{ points: number; level: number } | null> => {
  try {
    const { data, error } = await supabase
      .from('users')
      .select('points')
      .eq('user_id', userId)
      .maybeSingle(); // ✅ Ganti .single() dengan .maybeSingle() untuk handle 0 rows

    if (error) {
      console.error('Error fetching user points:', error);
      return null;
    }

    // ✅ Jika user tidak ditemukan, return default 0 points
    if (!data) {
      console.warn('User not found in gamification, returning default points');
      return { points: 0, level: 1 };
    }

    const points = data?.points || 0;
    const level = calculateLevel(points);

    return { points, level };
  } catch (error) {
    console.error('Error in getUserPoints:', error);
    return null;
  }
};

/**
 * Fungsi untuk menambah poin user dan cek level up
 * @param userId 
 * @param pointsToAdd 
 * @param activityName 
 * @returns 
 */
export const addUserPoints = async (
  userId: string,
  pointsToAdd: number,
  activityName: string
): Promise<{
  success: boolean;
  newPoints: number;
  newLevel: number;
  leveledUp: boolean;
  previousLevel: number;
} | null> => {
  try {
    // 1. Get current points
    const currentData = await getUserPoints(userId);
    if (!currentData) {
      return null;
    }

    const { points: currentPoints, level: currentLevel } = currentData;

    // 2. Calculate new points and level
    const newPoints = currentPoints + pointsToAdd;
    const newLevel = calculateLevel(newPoints);
    const leveledUp = newLevel > currentLevel;

    // 3. Update points in database
    const { error } = await supabase
      .from('users')
      .update({ points: newPoints })
      .eq('user_id', userId);

    if (error) {
      console.error('Error updating user points:', error);
      return null;
    }

    // 4. Show notification
    showPointsNotification(pointsToAdd, activityName, newLevel, leveledUp, currentLevel);

    // 5. Return result
    return {
      success: true,
      newPoints,
      newLevel,
      leveledUp,
      previousLevel: currentLevel,
    };
  } catch (error) {
    console.error('Error in addUserPoints:', error);
    return null;
  }
};

/**
 * Fungsi untuk menampilkan notifikasi saat poin bertambah
 */
const showPointsNotification = (
  points: number,
  activity: string,
  newLevel: number,
  leveledUp: boolean,
  previousLevel: number
) => {
  if (leveledUp) {
    // Level naik - notifikasi spesial
    Alert.alert(
      '🎉 SELAMAT! LEVEL NAIK! 🎉',
      `+${points} Poin - ${activity}\n\nLevel ${previousLevel} ➜ Level ${newLevel}\n\nTerus berkarya untuk naik level!`,
      [{ text: 'Mantap!', style: 'default' }]
    );
  } else {
    // Poin biasa bertambah
    Alert.alert(
      '✨ Poin Bertambah!',
      `+${points} Poin - ${activity}\n\nTotal Poin: ${points}\nLevel: ${newLevel}`,
      [{ text: 'OK', style: 'default' }]
    );
  }
};

/**
 * Fungsi helper untuk menambah poin saat publish karya
 */
export const addPointsForPublish = async (userId: string) => {
  return await addUserPoints(userId, POINTS.PUBLISH_WORK, 'Posting Karya Baru');
};

/**
 * Fungsi helper untuk menambah poin saat buat draft
 */
export const addPointsForDraft = async (userId: string) => {
  return await addUserPoints(userId, POINTS.CREATE_DRAFT, 'Membuat Draft');
};

/**
 * Fungsi helper untuk menambah poin saat update draft
 */
export const addPointsForUpdate = async (userId: string) => {
  return await addUserPoints(userId, POINTS.UPDATE_DRAFT, 'Memperbaiki Draft');
};

/**
 * Fungsi helper untuk menambah poin saat buat promosi
 */
export const addPointsForPromotion = async (userId: string) => {
  return await addUserPoints(userId, POINTS.CREATE_PROMOTION, 'Membuat Promosi');
};

/**
 * Fungsi untuk mendapatkan riwayat poin user
 */
export const getUserPointsHistory = async (userId: string): Promise<any[]> => {
  try {
    // Fetch semua aktivitas yang menghasilkan poin
    const activities = [];

    // 1. Publish karya
    const { data: publishedWorks } = await supabase
      .from('content')
      .select('title, jenis, created_at')
      .eq('author_id', userId)
      .eq('status', 'published')
      .order('created_at', { ascending: false });

    if (publishedWorks) {
      publishedWorks.forEach(work => {
        activities.push({
          date: new Date(work.created_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }),
          activity: 'Unggah Karya Baru',
          points: POINTS.PUBLISH_WORK,
          type: work.jenis || 'Umum',
          timestamp: new Date(work.created_at).getTime()
        });
      });
    }

    // 2. Draft karya
    const { data: draftWorks } = await supabase
      .from('content')
      .select('title, jenis, created_at')
      .eq('author_id', userId)
      .eq('status', 'draft')
      .order('created_at', { ascending: false });

    if (draftWorks) {
      draftWorks.forEach(work => {
        activities.push({
          date: new Date(work.created_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }),
          activity: 'Buat Draft',
          points: POINTS.CREATE_DRAFT,
          type: work.jenis || 'Umum',
          timestamp: new Date(work.created_at).getTime()
        });
      });
    }

    // 3. Promosi
    const { data: promotions } = await supabase
      .from('promotion')
      .select('title, jenis, created_at')
      .eq('id_author', userId)
      .order('created_at', { ascending: false });

    if (promotions) {
      promotions.forEach(promo => {
        activities.push({
          date: new Date(promo.created_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }),
          activity: 'Buat Promosi',
          points: POINTS.CREATE_PROMOTION,
          type: promo.jenis || 'Umum',
          timestamp: new Date(promo.created_at).getTime()
        });
      });
    }

    // Sort by timestamp descending (newest first)
    activities.sort((a, b) => b.timestamp - a.timestamp);

    return activities;
  } catch (error) {
    console.error('Error fetching points history:', error);
    return [];
  }
};
