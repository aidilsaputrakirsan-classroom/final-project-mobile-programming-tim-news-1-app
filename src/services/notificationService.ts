import { supabase } from './supabase';

/**
 * Create notification for content/promotion like
 */
export const createLikeNotification = async (
  targetUserId: string,
  actorUserId: string,
  targetType: 'content' | 'promotion',
  targetId: string,
  targetTitle: string
) => {
  try {
    // Don't create notification if user likes their own content
    if (targetUserId === actorUserId) return;

    // ✅ Skip notification creation if RLS blocks it (graceful fallback)
    // Check if notification already exists
    const { data: existing, error: checkError } = await supabase
      .from('notifications')
      .select('id_notification')
      .eq('id_user', targetUserId)
      .eq('id_actor', actorUserId)
      .eq('type', 'like')
      .eq('target_type', targetType)
      .eq('target_id', targetId)
      .maybeSingle();

    // ✅ If RLS blocks read, just skip notification silently
    if (checkError && checkError.code === '42501') {
      console.warn('RLS blocks notification read, skipping notification');
      return null;
    }

    if (existing) return; // Already notified

    const { data, error } = await supabase
      .from('notifications')
      .insert({
        id_user: targetUserId,
        id_actor: actorUserId,
        type: 'like',
        target_type: targetType,
        target_id: targetId,
        message: `menyukai ${targetType === 'content' ? 'karya' : 'promosi'} Anda: "${targetTitle}"`,
        is_read: false,
      })
      .select()
      .maybeSingle();

    // ✅ If RLS blocks insert, just skip notification silently
    if (error && error.code === '42501') {
      console.warn('RLS blocks notification insert, skipping notification');
      return null;
    }

    if (error) throw error;
    return data;
  } catch (error) {
    // ✅ Don't throw error, just log it - prevent breaking like functionality
    console.error('Error creating like notification (non-critical):', error);
    return null;
  }
};

/**
 * Fetch user notifications
 */
export const fetchNotifications = async (userId: string) => {
  try {
    const { data, error } = await supabase
      .from('notifications')
      .select(`
        *,
        actor:users!notifications_id_actor_fkey (
          user_id,
          username,
          pen_name,
          profile_image
        )
      `)
      .eq('id_user', userId)
      .order('created_at', { ascending: false })
      .limit(50);

    if (error) throw error;
    return data || [];
  } catch (error) {
    console.error('Error fetching notifications:', error);
    throw error;
  }
};

/**
 * Mark notification as read
 */
export const markAsRead = async (notificationId: string) => {
  try {
    const { error } = await supabase
      .from('notifications')
      .update({ is_read: true })
      .eq('id_notification', notificationId);

    if (error) throw error;
  } catch (error) {
    console.error('Error marking notification as read:', error);
    throw error;
  }
};

/**
 * Mark all notifications as read
 */
export const markAllAsRead = async (userId: string) => {
  try {
    const { error } = await supabase
      .from('notifications')
      .update({ is_read: true })
      .eq('id_user', userId)
      .eq('is_read', false);

    if (error) throw error;
  } catch (error) {
    console.error('Error marking all as read:', error);
    throw error;
  }
};

/**
 * Get unread notification count
 */
export const getUnreadCount = async (userId: string) => {
  try {
    const { count, error } = await supabase
      .from('notifications')
      .select('*', { count: 'exact', head: true })
      .eq('id_user', userId)
      .eq('is_read', false);

    if (error) throw error;
    return count || 0;
  } catch (error) {
    console.error('Error getting unread count:', error);
    return 0;
  }
};

/**
 * Delete notification
 */
export const deleteNotification = async (notificationId: string) => {
  try {
    const { error } = await supabase
      .from('notifications')
      .delete()
      .eq('id_notification', notificationId);

    if (error) throw error;
  } catch (error) {
    console.error('Error deleting notification:', error);
    throw error;
  }
};
