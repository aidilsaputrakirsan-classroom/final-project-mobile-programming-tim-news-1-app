import { supabase } from './supabase';
import { createFollowNotification } from './notificationService';

/**
 * Follow a user
 */
export const followUser = async (followingId: string) => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('Not authenticated');
    
    const { error } = await supabase
        .from('follows')
        .insert({ 
            follower_id: user.id, 
            following_id: followingId 
        });
    
    if (error) throw error;

    // Create notification for the followed user
    await createFollowNotification(followingId, user.id);
};

/**
 * Unfollow a user
 */
export const unfollowUser = async (followingId: string) => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('Not authenticated');
    
    const { error } = await supabase
        .from('follows')
        .delete()
        .eq('follower_id', user.id)
        .eq('following_id', followingId);
    
    if (error) throw error;
};

/**
 * Get count of followers for a user (how many people follow this user)
 */
export const getFollowersCount = async (userId: string): Promise<number> => {
    const { count, error } = await supabase
        .from('follows')
        .select('*', { count: 'exact', head: true })
        .eq('following_id', userId);
    
    if (error) throw error;
    return count || 0;
};

/**
 * Get count of following for a user (how many people this user follows)
 */
export const getFollowingCount = async (userId: string): Promise<number> => {
    const { count, error } = await supabase
        .from('follows')
        .select('*', { count: 'exact', head: true })
        .eq('follower_id', userId);
    
    if (error) throw error;
    return count || 0;
};

/**
 * Get list of followers for a user (people who follow this user)
 */
export const getFollowersList = async (userId: string) => {
    const { data, error } = await supabase
        .from('follows')
        .select(`
            created_at,
            follower:users!follows_follower_id_fkey (
                user_id,
                pen_name,
                profile_image
            )
        `)
        .eq('following_id', userId)
        .order('created_at', { ascending: false });
    
    if (error) throw error;
    
    return data?.map((item: any) => ({
        id: item.follower?.user_id || '',
        pen_name: item.follower?.pen_name || '',
        image_url: item.follower?.profile_image || '',
        created_at: item.created_at
    })) || [];
};

/**
 * Get list of following for a user (people this user follows)
 */
export const getFollowingList = async (userId: string) => {
    const { data, error } = await supabase
        .from('follows')
        .select(`
            created_at,
            following:users!follows_following_id_fkey (
                user_id,
                pen_name,
                profile_image
            )
        `)
        .eq('follower_id', userId)
        .order('created_at', { ascending: false });
    
    if (error) throw error;
    
    return data?.map((item: any) => ({
        id: item.following?.user_id || '',
        pen_name: item.following?.pen_name || '',
        image_url: item.following?.profile_image || '',
        created_at: item.created_at
    })) || [];
};

/**
 * Check if current user is following another user
 */
export const isFollowing = async (followingId: string): Promise<boolean> => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return false;
    
    const { data, error } = await supabase
        .from('follows')
        .select('id')
        .eq('follower_id', user.id)
        .eq('following_id', followingId)
        .maybeSingle();
    
    if (error) throw error;
    return !!data;
};
