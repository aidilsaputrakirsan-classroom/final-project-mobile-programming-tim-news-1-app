import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Image,
  ActivityIndicator,
  RefreshControl,
  Alert,
  SafeAreaView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../context/ThemeContext';
import { supabase } from '../../services/supabase';
import { fetchAllPromotions, toggleLikePromotion, toggleSavePromotion } from '../../services/promotionService';

const BerandaReaderScreen = ({ navigation }: any) => {
  const { theme, COLORS } = useTheme();
  const isDark = theme.background === COLORS.darkest;

  const [promotions, setPromotions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [userId, setUserId] = useState<string | null>(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      // Check if user logged in
      const { data: { session } } = await supabase.auth.getSession();
      const user_id = session?.user?.id || null;
      setUserId(user_id);

      // Load promotions
      const promotionsData = await fetchAllPromotions(user_id);
      setPromotions(promotionsData);
    } catch (error) {
      console.error('Load data error:', error);
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  const handleLike = async (promotionId: string) => {
    if (!userId) {
      Alert.alert(
        'Login Diperlukan',
        'Anda harus login terlebih dahulu untuk menyukai promosi.',
        [
          { text: 'Batal', style: 'cancel' },
          { text: 'Login', onPress: () => navigation.navigate('Login') }
        ]
      );
      return;
    }

    try {
      await toggleLikePromotion(promotionId, userId);
      await loadData();
    } catch (error) {
      console.error('Error liking promotion:', error);
    }
  };

  const handleSave = async (promotionId: string) => {
    if (!userId) {
      Alert.alert(
        'Login Diperlukan',
        'Anda harus login terlebih dahulu untuk menyimpan promosi.',
        [
          { text: 'Batal', style: 'cancel' },
          { text: 'Login', onPress: () => navigation.navigate('Login') }
        ]
      );
      return;
    }

    try {
      await toggleSavePromotion(promotionId, userId);
      await loadData();
    } catch (error) {
      console.error('Error saving promotion:', error);
    }
  };

  const renderPromotionCard = ({ item }: any) => (
    <View style={[styles.card, { backgroundColor: isDark ? COLORS.dark : '#FFF' }]}>
      {/* Cover Image */}
      {item.cover_image_url && (
        <Image source={{ uri: item.cover_image_url }} style={styles.coverImage} />
      )}

      {/* Content */}
      <View style={styles.cardContent}>
        <Text style={[styles.title, { color: theme.text }]} numberOfLines={2}>
          {item.title}
        </Text>
        <Text style={[styles.description, { color: theme.accent }]} numberOfLines={3}>
          {item.description}
        </Text>

        {/* Author Info */}
        <View style={styles.authorRow}>
          <Ionicons name="person-circle-outline" size={16} color={COLORS.primary} />
          <Text style={[styles.authorText, { color: theme.accent }]}>
            {item.author?.username || 'Unknown'}
          </Text>
        </View>

        {/* Actions */}
        <View style={styles.actionsRow}>
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => handleLike(item.id_promotion)}
          >
            <Ionicons
              name={item.userLiked ? 'heart' : 'heart-outline'}
              size={22}
              color={item.userLiked ? '#FF6B6B' : theme.accent}
            />
            <Text style={[styles.actionText, { color: theme.accent }]}>
              {item.likes_count || 0}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => handleSave(item.id_promotion)}
          >
            <Ionicons
              name={item.userSaved ? 'bookmark' : 'bookmark-outline'}
              size={22}
              color={item.userSaved ? COLORS.primary : theme.accent}
            />
            <Text style={[styles.actionText, { color: theme.accent }]}>
              {item.saves_count || 0}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );

  if (loading) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
        <View style={[styles.header, { backgroundColor: COLORS.primary }]}>
          <Text style={styles.headerTitle}>Beranda</Text>
        </View>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={COLORS.primary} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      <View style={[styles.header, { backgroundColor: COLORS.primary }]}>
        <Text style={styles.headerTitle}>Beranda</Text>
      </View>

      <FlatList
        data={promotions}
        renderItem={renderPromotionCard}
        keyExtractor={(item) => item.id_promotion}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[COLORS.primary]} />
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="document-text-outline" size={60} color="#ccc" />
            <Text style={[styles.emptyText, { color: theme.accent }]}>
              Belum ada promosi
            </Text>
          </View>
        }
      />
    </SafeAreaView>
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
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFF',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  listContent: {
    padding: 16,
    paddingBottom: 100,
  },
  card: {
    borderRadius: 12,
    marginBottom: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  coverImage: {
    width: '100%',
    height: 200,
    resizeMode: 'cover',
  },
  cardContent: {
    padding: 16,
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  description: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 12,
  },
  authorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    gap: 6,
  },
  authorText: {
    fontSize: 13,
  },
  actionsRow: {
    flexDirection: 'row',
    gap: 20,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  actionText: {
    fontSize: 14,
  },
  emptyContainer: {
    alignItems: 'center',
    marginTop: 60,
  },
  emptyText: {
    fontSize: 16,
    marginTop: 12,
  },
});

export default BerandaReaderScreen;
