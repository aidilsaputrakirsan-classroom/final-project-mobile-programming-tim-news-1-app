import React, { useEffect, useState, useContext } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  Image,
  TouchableOpacity,
  RefreshControl,
  Alert,
  ActivityIndicator,
  Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ThemeContext } from '../../context/ThemeContext';
import { supabase } from '../../services/supabase';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

const { width } = Dimensions.get('window');
const CARD_WIDTH = width - 40;

// Define types
interface Promotion {
  id: string;
  content_id: string;
  title: string;
  genre: string[];
  category: string;
  description: string;
  cover_image_url: string;
  views: number;
  likes: number;
  author_name: string;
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
      // Check if user is logged in
      const { data: { user } } = await supabase.auth.getUser();
      setUserId(user?.id || null);

      // Fetch promotions with content and author details
      const { data: promotionData, error } = await supabase
        .from('promotion')
        .select(`
          *,
          content:content_id (
            id,
            title,
            description,
            category,
            genre,
            cover_image_url,
            author_id,
            created_at,
            users:author_id (
              id,
              username,
              full_name
            )
          )
        `)
        .order('created_at', { ascending: false });

      if (error) throw error;

      // Map promotion data to include content details
      const mappedPromotions = (promotionData || []).map((promo: any) => ({
        id: promo.id,
        content_id: promo.content_id,
        title: promo.content?.title || 'Untitled',
        genre: promo.content?.genre || [],
        category: promo.content?.category || 'Unknown',
        description: promo.content?.description || '',
        cover_image_url: promo.content?.cover_image_url || '',
        views: promo.views || 0,
        likes: promo.likes_count || 0,
        author_name: promo.content?.users?.full_name || promo.content?.users?.username || 'Anonymous',
        is_liked: false,
        is_saved: false,
        created_at: promo.created_at,
      }));

      setPromotions(mappedPromotions);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleRefresh = () => {
    setRefreshing(true);
    loadData();
  };

  const handleLike = (promotionId: string, currentlyLiked: boolean) => {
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

    // Update like status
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
  };

  const handleSave = (promotionId: string, currentlySaved: boolean) => {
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

    // Update save status
    setPromotions((prev) =>
      prev.map((promo) =>
        promo.id === promotionId
          ? { ...promo, is_saved: !currentlySaved }
          : promo
      )
    );
  };

  if (loading) {
    return (
      <View style={[styles.loadingContainer, { backgroundColor: COLORS.background }]}>
        <ActivityIndicator size="large" color={COLORS.primary} />
        <Text style={[styles.loadingText, { color: COLORS.text }]}>
          Loading promotions...
        </Text>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: COLORS.background }]}>
      {/* Header */}
      <View style={[styles.header, { backgroundColor: COLORS.primary }]}>
        <Text style={styles.headerTitle}>Beranda</Text>
      </View>

      {/* Content */}
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            colors={[COLORS.primary]}
          />
        }
      >
        {promotions.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons name="megaphone-outline" size={80} color={COLORS.lightText} />
            <Text style={[styles.emptyText, { color: COLORS.lightText }]}>
              Belum ada promosi tersedia
            </Text>
          </View>
        ) : (
          promotions.map((promotion) => (
            <View
              key={promotion.id}
              style={[styles.card, { backgroundColor: COLORS.card }]}
            >
              {/* Cover Image */}
              {promotion.cover_image_url && (
                <Image
                  source={{ uri: promotion.cover_image_url }}
                  style={styles.coverImage}
                  resizeMode="cover"
                />
              )}

              {/* Content */}
              <View style={styles.cardContent}>
                <Text style={[styles.title, { color: COLORS.text }]}>
                  {promotion.title}
                </Text>

                {/* Author Name */}
                <View style={styles.authorContainer}>
                  <Ionicons name="person-outline" size={14} color={COLORS.lightText} />
                  <Text style={[styles.authorText, { color: COLORS.lightText }]}>
                    {promotion.author_name}
                  </Text>
                </View>

                {/* Genre Tags */}
                <View style={styles.genreContainer}>
                  {promotion.genre?.map((genre, index) => (
                    <View
                      key={index}
                      style={[styles.genreTag, { backgroundColor: COLORS.primary + '20' }]}
                    >
                      <Text style={[styles.genreText, { color: COLORS.primary }]}>
                        {genre}
                      </Text>
                    </View>
                  ))}
                  <View
                    style={[styles.categoryTag, { backgroundColor: COLORS.secondary + '20' }]}
                  >
                    <Text style={[styles.categoryText, { color: COLORS.secondary }]}>
                      {promotion.category}
                    </Text>
                  </View>
                </View>

                {/* Description */}
                <Text
                  style={[styles.description, { color: COLORS.lightText }]}
                  numberOfLines={3}
                >
                  {promotion.description}
                </Text>

                {/* Stats */}
                <View style={styles.statsContainer}>
                  <View style={styles.statItem}>
                    <Ionicons name="eye-outline" size={18} color={COLORS.lightText} />
                    <Text style={[styles.statText, { color: COLORS.lightText }]}>
                      {promotion.views || 0}
                    </Text>
                  </View>
                  <View style={styles.statItem}>
                    <Ionicons name="heart-outline" size={18} color={COLORS.lightText} />
                    <Text style={[styles.statText, { color: COLORS.lightText }]}>
                      {promotion.likes || 0}
                    </Text>
                  </View>
                </View>

                {/* Actions */}
                <View style={styles.actionsContainer}>
                  <TouchableOpacity
                    style={[
                      styles.actionButton,
                      !userId && { opacity: 0.6 }
                    ]}
                    onPress={() => handleLike(promotion.id, promotion.is_liked || false)}
                  >
                    <Ionicons
                      name={promotion.is_liked ? 'heart' : 'heart-outline'}
                      size={22}
                      color={promotion.is_liked ? '#FF6B6B' : COLORS.lightText}
                    />
                    <Text
                      style={[
                        styles.actionText,
                        { color: promotion.is_liked ? '#FF6B6B' : COLORS.lightText },
                      ]}
                    >
                      {userId ? 'Like' : 'Login untuk Like'}
                    </Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[
                      styles.actionButton,
                      !userId && { opacity: 0.6 }
                    ]}
                    onPress={() => handleSave(promotion.id, promotion.is_saved || false)}
                  >
                    <Ionicons
                      name={promotion.is_saved ? 'bookmark' : 'bookmark-outline'}
                      size={22}
                      color={promotion.is_saved ? COLORS.primary : COLORS.lightText}
                    />
                    <Text
                      style={[
                        styles.actionText,
                        { color: promotion.is_saved ? COLORS.primary : COLORS.lightText },
                      ]}
                    >
                      {userId ? 'Save' : 'Login untuk Save'}
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          ))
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
    paddingTop: 50,
    paddingBottom: 15,
    paddingHorizontal: 20,
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFF',
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 40,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 100,
  },
  emptyText: {
    marginTop: 16,
    fontSize: 16,
  },
  card: {
    borderRadius: 16,
    marginBottom: 24,
    overflow: 'hidden',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
  },
  coverImage: {
    width: '100%',
    height: 220,
    backgroundColor: '#E0E0E0',
  },
  cardContent: {
    padding: 20,
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 8,
    lineHeight: 28,
  },
  authorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  authorText: {
    fontSize: 14,
    marginLeft: 6,
    fontStyle: 'italic',
  },
  genreContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 14,
  },
  genreTag: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 18,
    marginRight: 8,
    marginBottom: 8,
  },
  genreText: {
    fontSize: 13,
    fontWeight: '600',
  },
  categoryTag: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 18,
    marginBottom: 8,
  },
  categoryText: {
    fontSize: 13,
    fontWeight: '600',
  },
  description: {
    fontSize: 15,
    lineHeight: 22,
    marginBottom: 16,
  },
  statsContainer: {
    flexDirection: 'row',
    marginBottom: 18,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E5E5',
  },
  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 24,
  },
  statText: {
    marginLeft: 8,
    fontSize: 15,
    fontWeight: '500',
  },
  actionsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingTop: 4,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 20,
    borderRadius: 20,
    backgroundColor: '#F5F5F5',
  },
  actionText: {
    marginLeft: 8,
    fontSize: 15,
    fontWeight: '600',
  },
});

export default HomepageReaderScreen;
