import React, { useEffect, useState, useContext } from 'react';
import {View, Text, ScrollView, StyleSheet, Image, TouchableOpacity, RefreshControl, Alert, ActivityIndicator, Dimensions,} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ThemeContext } from '../../context/ThemeContext';
import { supabase } from '../../services/supabase';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
const { width } = Dimensions.get('window');
const CARD_WIDTH = width - 40;
const CATEGORIES = [
  { name: 'Novel', color: '#FFE4E1' }, 
  { name: 'Cerpen', color: '#E6F3FF' }, 
  { name: 'Prosa', color: '#F0E6FF' }, 
  { name: 'Puisi', color: '#FFE6F0' }, 
  { name: 'Pantun', color: '#E6FFF5' }, 
  { name: 'Syair', color: '#FFF9E6' }, 
  { name: 'Umum', color: '#F5F0FF' }, 
];
const getCategoryColor = (category: string): string => {
  const cat = CATEGORIES.find(c => c.name === category);
  return cat ? cat.color : '#FFB6C1'; 
};
interface Promotion {
  id: string;
  title: string;
  genre: string[];
  category: string;
  description: string;
  cover_image_url: string;
  likes: number;
  saves: number;
  author_id: string;
  author_name: string;
  author_profile_image?: string;
  is_liked?: boolean;
  is_saved?: boolean;
  created_at: string;
}
type RootStackParamList = {
  Landing: undefined;
  Login: undefined;
  ReaderTabs: undefined;
};
type HomepageNavigationProp = NativeStackNavigationProp<RootStackParamList>;
interface HomepageReaderScreenProps {
  navigation: HomepageNavigationProp;
}
const HomepageReaderScreen: React.FC<HomepageReaderScreenProps> = ({ navigation }) => {
  const { COLORS } = useContext(ThemeContext);
  const [promotions, setPromotions] = useState<Promotion[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [userId, setUserId] = useState<string | null>(null);
  useEffect(() => {
    loadData();
  }, []);
  const loadData = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      setUserId(user?.id || null);
      console.log('[HomepageReader] Fetching promotions...');
      const { data: promotionData, error: promoError } = await supabase
        .from('promotion')
        .select(`
          *,
          id_author:users (
            user_id,
            username,
            pen_name,
            bio,
            profile_image
          )
        `)
        .order('created_at', { ascending: false });
      if (promoError) {
        console.error('[HomepageReader] Error fetching promotions:', promoError);
        throw promoError;
      }
      console.log('[HomepageReader] Promotions fetched:', promotionData?.length || 0);
      const stripHtmlTags = (html: string): string => {
        if (!html) return '';
        return html
          .replace(/<[^>]*>/g, '') 
          .replace(/&nbsp;/g, ' ') 
          .replace(/&amp;/g, '&')  
          .replace(/&lt;/g, '<')   
          .replace(/&gt;/g, '>')   
          .replace(/&quot;/g, '"') 
          .trim();
      };
      let userLikes: string[] = [];
      let userSaves: string[] = [];
      if (user?.id) {
        const { data: likesData } = await supabase
          .from('promotion_likes')
          .select('id_promotion')
          .eq('id_user', user.id);
        const { data: savesData } = await supabase
          .from('promotion_saves')
          .select('id_promotion')
          .eq('id_user', user.id);
        userLikes = likesData?.map((l) => l.id_promotion) || [];
        userSaves = savesData?.map((s) => s.id_promotion) || [];
      }
      const promotionsFormatted = (promotionData || []).map((promo) => {
        console.log('[HomepageReader] Processing promotion:', {
          id: promo.id_promotion,
          title: promo.title,
          author: promo.id_author?.pen_name || promo.id_author?.username,
          profile_image: promo.id_author?.profile_image || 'NO IMAGE',
          cover: promo.cover_image ? 'EXISTS' : 'MISSING'
        });
        return {
          id: promo.id_promotion,
          title: promo.title || 'Untitled',
          genre: [], 
          category: promo.category || 'Unknown',
          description: stripHtmlTags(promo.description) || 'No description',
          cover_image_url: promo.cover_image || '',
          likes: promo.likes_count || 0,
          saves: promo.saves_count || 0,
          author_id: promo.id_author?.user_id || '',
          author_name: promo.id_author?.pen_name || promo.id_author?.username || 'Anonymous',
          author_profile_image: promo.id_author?.profile_image || '',
          is_liked: userLikes.includes(promo.id_promotion),
          is_saved: userSaves.includes(promo.id_promotion),
          created_at: promo.created_at,
        };
      });
      console.log('[HomepageReader] Final promotions formatted:', promotionsFormatted.length);
      setPromotions(promotionsFormatted);
    } catch (error) {
      console.error('[HomepageReader] Error loading data:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };
  const handleRefresh = () => {
    setRefreshing(true);
    loadData();
  };
  const handleLike = async (promotionId: string, currentlyLiked: boolean) => {
    if (!userId) {
      Alert.alert(
        'Login Required',
        'Anda harus login untuk menyukai konten ini.',
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Login',
            onPress: () => navigation.navigate('Login'),
          },
        ]
      );
      return;
    }
    try {
      if (currentlyLiked) {
        await supabase
          .from('promotion_likes')
          .delete()
          .eq('id_promotion', promotionId)
          .eq('id_user', userId);
      } else {
        await supabase
          .from('promotion_likes')
          .insert({
            id_promotion: promotionId,
            id_user: userId,
          });
      }
      setPromotions((prev) =>
        prev.map((promo) =>
          promo.id === promotionId
            ? {
                ...promo,
                is_liked: !currentlyLiked,
                likes: currentlyLiked ? promo.likes - 1 : promo.likes + 1,
              }
            : promo
        )
      );
    } catch (error) {
      console.error('[HomepageReader] Error toggling like:', error);
      Alert.alert('Error', 'Gagal mengubah status like');
    }
  };
  const handleSave = async (promotionId: string, currentlySaved: boolean) => {
    if (!userId) {
      Alert.alert(
        'Login Required',
        'Anda harus login untuk menyimpan konten ini.',
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Login',
            onPress: () => navigation.navigate('Login'),
          },
        ]
      );
      return;
    }
    try {
      if (currentlySaved) {
        await supabase
          .from('promotion_saves')
          .delete()
          .eq('id_promotion', promotionId)
          .eq('id_user', userId);
      } else {
        await supabase
          .from('promotion_saves')
          .insert({
            id_promotion: promotionId,
            id_user: userId,
          });
      }
      setPromotions((prev) =>
        prev.map((promo) =>
          promo.id === promotionId
            ? { 
                ...promo, 
                is_saved: !currentlySaved,
                saves: currentlySaved ? promo.saves - 1 : promo.saves + 1,
              }
            : promo
        )
      );
    } catch (error) {
      console.error('[HomepageReader] Error toggling save:', error);
      Alert.alert('Error', 'Gagal mengubah status simpan');
    }
  };
  if (loading) {
    return (
      <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
        <ActivityIndicator size="large" color={COLORS.primary} />
        <Text style={[styles.emptyText, { marginTop: 10 }]}>
          Loading promotions...
        </Text>
      </View>
    );
  }
  return (
    <View style={[styles.container, { backgroundColor: COLORS.background }]}>
      {}
      <View style={[styles.header, { backgroundColor: COLORS.primary }]}>
        <View style={{ width: 28 }} />
        <Text style={styles.headerTitle}>Homepage</Text>
        <View style={{ width: 28 }} />
      </View>
      {}
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            colors={[COLORS.primary]}
            tintColor={COLORS.primary}
          />
        }
      >
        {promotions.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons name="megaphone-outline" size={64} color={COLORS.lightText} />
            <Text style={[styles.emptyText, { color: COLORS.lightText }]}>
              Belum ada promosi tersedia
            </Text>
          </View>
        ) : (
          <React.Fragment>
            {promotions.map((promotion) => {
              const categoryColor = getCategoryColor(promotion.category);
              return (
              <TouchableOpacity
                key={promotion.id}
                style={[
                  styles.card, 
                  { 
                    backgroundColor: COLORS.card,
                    borderColor: categoryColor,
                    borderWidth: 1,
                  }
                ]}
                activeOpacity={0.95}
              >
              {}
              {promotion.cover_image_url ? (
                <Image
                  source={{ uri: promotion.cover_image_url }}
                  style={styles.coverImage}
                  resizeMode="cover"
                />
              ) : (
                <View style={[styles.placeholderImage, { backgroundColor: COLORS.lightText + '15' }]}>
                  <Ionicons name="book" size={60} color={COLORS.lightText} />
                </View>
              )}
              {}
              <View style={styles.cardContent}>
                {}
                <Text style={[styles.title, { color: COLORS.text }]} numberOfLines={2}>
                  {promotion.title}
                </Text>
                {/* Author & Category */}
                <View style={styles.metaRow}>
                  <TouchableOpacity 
                    style={styles.authorContainer}
                    onPress={() => {
                      if (promotion.author_id) {
                        navigation.navigate('PublicProfile', { userId: promotion.author_id });
                      }
                    }}
                  >
                    {promotion.author_profile_image ? (
                      <Image
                        source={{ uri: promotion.author_profile_image }}
                        style={styles.authorAvatar}
                      />
                    ) : (
                      <Ionicons name="person-circle" size={24} color={COLORS.primary} />
                    )}
                    <Text style={[styles.authorText, { color: COLORS.text }]}>
                      {promotion.author_name}
                    </Text>
                  </TouchableOpacity>
                  <View style={[styles.categoryBadge, { backgroundColor: categoryColor }]}>
                    <Text style={[styles.categoryText, { color: '#333' }]}>{promotion.category}</Text>
                  </View>
                </View>
                {}
                {promotion.genre && promotion.genre.length > 0 && (
                  <View style={styles.genreContainer}>
                    {promotion.genre.slice(0, 3).map((genre, index) => (
                      <View
                        key={`${promotion.id}-genre-${index}`}
                        style={[styles.genrePill, { borderColor: COLORS.primary }]}
                      >
                        <Text style={[styles.genreText, { color: COLORS.primary }]}>
                          {genre}
                        </Text>
                      </View>
                    ))}
                  </View>
                )}
                {}
                <Text style={[styles.description, { color: COLORS.lightText }]} numberOfLines={3}>
                  {promotion.description}
                </Text>
                {}
                <View style={[styles.footer, { borderTopColor: COLORS.border }]}>
                  {}
                  <View style={styles.stats}>
                    <View style={styles.statItem}>
                      <Ionicons name="heart" size={16} color="#FF6B6B" />
                      <Text style={[styles.statText, { color: COLORS.lightText }]}>{promotion.likes}</Text>
                    </View>
                    <View style={styles.statItem}>
                      <Ionicons name="bookmark" size={16} color={COLORS.primary} />
                      <Text style={[styles.statText, { color: COLORS.lightText }]}>{promotion.saves}</Text>
                    </View>
                  </View>
                  {}
                  <View style={styles.actions}>
                    <TouchableOpacity
                      style={[styles.actionBtn, { backgroundColor: COLORS.card }, !userId && styles.actionBtnDisabled]}
                      onPress={() => handleLike(promotion.id, promotion.is_liked || false)}
                    >
                      <Ionicons
                        name={promotion.is_liked ? 'heart' : 'heart-outline'}
                        size={22}
                        color={promotion.is_liked ? '#FF6B6B' : COLORS.lightText}
                      />
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={[styles.actionBtn, { backgroundColor: COLORS.card }, !userId && styles.actionBtnDisabled]}
                      onPress={() => handleSave(promotion.id, promotion.is_saved || false)}
                    >
                      <Ionicons
                        name={promotion.is_saved ? 'bookmark' : 'bookmark-outline'}
                        size={22}
                        color={promotion.is_saved ? COLORS.primary : COLORS.lightText}
                      />
                    </TouchableOpacity>
                  </View>
                </View>
              </View>
            </TouchableOpacity>
            );
          })}
          </React.Fragment>
        )}
      </ScrollView>
    </View>
  );
};
const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 50,
    paddingBottom: 15,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  scrollContent: {
    padding: 16,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyText: {
    marginTop: 16,
    fontSize: 16,
    fontWeight: '500',
  },
  card: {
    borderRadius: 5,
    marginBottom: 16,
    overflow: 'hidden',
    elevation: 2,
    shadowColor: '#A53860',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.10,
    shadowRadius: 3,
  },
  coverImage: {
    width: '100%',
    height: 200,
  },
  placeholderImage: {
    width: '100%',
    height: 200,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardContent: {
    padding: 16,
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 8,
    lineHeight: 24,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  authorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flex: 1,
  },
  authorAvatar: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#E0E0E0',
  },
  authorText: {
    fontSize: 13,
    fontWeight: '500',
  },
  categoryBadge: {
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 14,
  },
  categoryText: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
  genreContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 12,
  },
  genrePill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    backgroundColor: 'transparent',
    borderWidth: 1,
  },
  genreText: {
    fontSize: 11,
    fontWeight: '500',
  },
  description: {
    fontSize: 13,
    lineHeight: 18,
    marginBottom: 16,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 12,
    borderTopWidth: 1,
  },
  stats: {
    flexDirection: 'row',
    gap: 16,
  },
  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  statText: {
    fontSize: 13,
    fontWeight: '500',
  },
  actions: {
    flexDirection: 'row',
    gap: 12,
  },
  actionBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  actionBtnDisabled: {
    opacity: 0.4,
  },
});
export default HomepageReaderScreen;
