import React, { useState, useEffect, useContext } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ThemeContext } from '../../context/ThemeContext';
import { supabase } from '../../services/supabase';

const COLORS = {
  primary: '#A53860',
  white: '#FFFFFF',
  dark: '#1a1a1a',
  light: '#f5f5f5',
};

interface ContentDetailAuthor1Props {
  route: any;
  navigation: any;
}

interface ContentData {
  id: string;
  title: string;
  description: string;
  jenis: string;
  genre: string[];
  cover_image_url: string;
  created_at: string;
  updated_at: string;
  author_id: string;
  author_name: string;
  author_profile_image: string;
  likes: number;
  saves: number;
  is_liked: boolean;
  is_saved: boolean;
  mode: string;
}

const ContentDetailAuthor1Screen: React.FC<ContentDetailAuthor1Props> = ({
  route,
  navigation,
}) => {
  const { contentId } = route.params;
  const { theme, isDark } = useContext(ThemeContext);
  const [content, setContent] = useState<ContentData | null>(null);
  const [loading, setLoading] = useState(true);
  const [userId, setUserId] = useState<string | null>(null);

  const COLORS_THEME = {
    background: isDark ? COLORS.dark : COLORS.light,
    card: isDark ? '#2a2a2a' : COLORS.white,
    text: theme.text,
    lightText: theme.accent,
    border: isDark ? '#444' : '#e0e0e0',
    primary: COLORS.primary,
  };

  useEffect(() => {
    loadContent();
  }, []);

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

  const loadContent = async () => {
    try {
      setLoading(true);
      const { data: { user } } = await supabase.auth.getUser();
      setUserId(user?.id || null);

      const { data: contentData, error } = await supabase
        .from('content')
        .select(`
          *,
          id_author:users!content_id_author_fkey(user_id, pen_name, username, profile_image)
        `)
        .eq('id_content', contentId)
        .single();

      if (error) throw error;

      const { count: likesCount } = await supabase
        .from('content_likes')
        .select('*', { count: 'exact', head: true })
        .eq('id_content', contentId);

      const { count: savesCount } = await supabase
        .from('content_saves')
        .select('*', { count: 'exact', head: true })
        .eq('id_content', contentId);

      let isLiked = false;
      let isSaved = false;

      if (user?.id) {
        const { data: likeData } = await supabase
          .from('content_likes')
          .select('id')
          .eq('id_content', contentId)
          .eq('id_user', user.id)
          .single();

        const { data: saveData } = await supabase
          .from('content_saves')
          .select('id')
          .eq('id_content', contentId)
          .eq('id_user', user.id)
          .single();

        isLiked = !!likeData;
        isSaved = !!saveData;
      }

      setContent({
        id: contentData.id_content,
        title: contentData.title,
        description: stripHtmlTags(contentData.description || ''),
        jenis: contentData.jenis,
        genre: contentData.genre || [],
        cover_image_url: contentData.cover_image || '',
        created_at: contentData.created_at,
        updated_at: contentData.updated_at,
        author_id: contentData.id_author?.user_id || '',
        author_name: contentData.id_author?.pen_name || contentData.id_author?.username || 'Anonymous',
        author_profile_image: contentData.id_author?.profile_image || '',
        likes: likesCount || 0,
        saves: savesCount || 0,
        is_liked: isLiked,
        is_saved: isSaved,
        mode: contentData.mode || 'sekali_jadi',
      });
    } catch (error) {
      console.error('[ContentDetailAuthor1] Error loading content:', error);
      Alert.alert('Error', 'Gagal memuat detail karya');
    } finally {
      setLoading(false);
    }
  };

  const getCategoryColor = (category: string): string => {
    const colors: { [key: string]: string } = {
      Novel: '#FFE4E1',
      Cerpen: '#E6F3FF',
      Prosa: '#F0E6FF',
      Puisi: '#FFE6F0',
      Pantun: '#E6FFF5',
      Syair: '#FFF9E6',
      Umum: '#F5F0FF',
    };
    return colors[category] || '#F0F0F0';
  };

  const handleLike = async () => {
    if (!userId || !content) return;

    try {
      if (content.is_liked) {
        await supabase
          .from('content_likes')
          .delete()
          .eq('id_content', contentId)
          .eq('id_user', userId);
      } else {
        await supabase
          .from('content_likes')
          .insert({ id_content: contentId, id_user: userId });
      }

      setContent({
        ...content,
        is_liked: !content.is_liked,
        likes: content.is_liked ? content.likes - 1 : content.likes + 1,
      });
    } catch (error) {
      console.error('[ContentDetailAuthor1] Error toggling like:', error);
      Alert.alert('Error', 'Gagal mengubah status like');
    }
  };

  const handleSave = async () => {
    if (!userId || !content) return;

    try {
      if (content.is_saved) {
        await supabase
          .from('content_saves')
          .delete()
          .eq('id_content', contentId)
          .eq('id_user', userId);
      } else {
        await supabase
          .from('content_saves')
          .insert({ id_content: contentId, id_user: userId });
      }

      setContent({
        ...content,
        is_saved: !content.is_saved,
        saves: content.is_saved ? content.saves - 1 : content.saves + 1,
      });
    } catch (error) {
      console.error('[ContentDetailAuthor1] Error toggling save:', error);
      Alert.alert('Error', 'Gagal mengubah status simpan');
    }
  };

  const handleRead = () => {
    if (!content) return;
    navigation.navigate('ContentDetailAuthor2', {
      contentId: content.id,
      mode: content.mode,
    });
  };

  if (loading) {
    return (
      <View style={[styles.container, { backgroundColor: COLORS_THEME.background }]}>
        <View style={[styles.header, { backgroundColor: COLORS.primary }]}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
            <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Detail Karya</Text>
          <View style={{ width: 24 }} />
        </View>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={COLORS.primary} />
        </View>
      </View>
    );
  }

  if (!content) {
    return (
      <View style={[styles.container, { backgroundColor: COLORS_THEME.background }]}>
        <View style={[styles.header, { backgroundColor: COLORS.primary }]}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
            <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Detail Karya</Text>
          <View style={{ width: 24 }} />
        </View>
        <View style={styles.emptyContainer}>
          <Text style={[styles.emptyText, { color: COLORS_THEME.text }]}>
            Karya tidak ditemukan
          </Text>
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: COLORS_THEME.background }]}>
      {/* Header */}
      <View style={[styles.header, { backgroundColor: COLORS.primary }]}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Detail Karya</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Cover Image */}
        {content.cover_image_url ? (
          <Image
            source={{ uri: content.cover_image_url }}
            style={styles.coverImage}
            resizeMode="cover"
          />
        ) : (
          <View style={[styles.coverImage, styles.coverPlaceholder]}>
            <Ionicons name="book-sharp" size={80} color={COLORS.primary} />
          </View>
        )}

        {/* Content Card */}
        <View style={[styles.contentCard, { backgroundColor: COLORS_THEME.card }]}>
          {/* Title */}
          <Text style={[styles.title, { color: COLORS_THEME.text }]}>{content.title}</Text>

          {/* Author */}
          <View style={styles.authorRow}>
            {content.author_profile_image ? (
              <Image
                source={{ uri: content.author_profile_image }}
                style={styles.authorAvatar}
              />
            ) : (
              <Ionicons name="person-circle" size={24} color={COLORS.primary} />
            )}
            <Text style={[styles.authorText, { color: COLORS_THEME.lightText }]}>
              {content.author_name}
            </Text>
          </View>

          {/* Jenis & Kategori */}
          <View style={styles.metaRow}>
            <View
              style={[
                styles.categoryBadge,
                { backgroundColor: getCategoryColor(content.jenis) },
              ]}
            >
              <Text style={styles.categoryText}>{content.jenis}</Text>
            </View>
          </View>

          {content.genre && content.genre.length > 0 && (
            <View style={styles.genreRow}>
              {content.genre.map((genre, index) => (
                <View
                  key={index}
                  style={[styles.genrePill, { borderColor: COLORS.primary }]}
                >
                  <Text style={[styles.genreText, { color: COLORS.primary }]}>{genre}</Text>
                </View>
              ))}
            </View>
          )}

          {/* Stats */}
          <View style={styles.statsRow}>
            <View style={styles.statItem}>
              <Ionicons name="heart" size={20} color="#FF6B6B" />
              <Text style={[styles.statText, { color: COLORS_THEME.text }]}>
                {content.likes}
              </Text>
            </View>
            <View style={styles.statItem}>
              <Ionicons name="bookmark" size={20} color={COLORS.primary} />
              <Text style={[styles.statText, { color: COLORS_THEME.text }]}>
                {content.saves}
              </Text>
            </View>
          </View>

          {/* Dates */}
          <View style={styles.dateSection}>
            <View style={styles.dateItem}>
              <Ionicons name="calendar-outline" size={16} color={COLORS_THEME.lightText} />
              <Text style={[styles.dateLabel, { color: COLORS_THEME.lightText }]}>
                Dirilis:
              </Text>
              <Text style={[styles.dateText, { color: COLORS_THEME.text }]}>
                {new Date(content.created_at).toLocaleDateString('id-ID', {
                  day: 'numeric',
                  month: 'long',
                  year: 'numeric',
                })}
              </Text>
            </View>
            <View style={styles.dateItem}>
              <Ionicons name="create-outline" size={16} color={COLORS_THEME.lightText} />
              <Text style={[styles.dateLabel, { color: COLORS_THEME.lightText }]}>
                Terakhir diedit:
              </Text>
              <Text style={[styles.dateText, { color: COLORS_THEME.text }]}>
                {new Date(content.updated_at).toLocaleDateString('id-ID', {
                  day: 'numeric',
                  month: 'long',
                  year: 'numeric',
                })}
              </Text>
            </View>
          </View>

          {/* Description */}
          {content.description && (
            <View style={styles.descriptionSection}>
              <Text style={[styles.sectionTitle, { color: COLORS_THEME.text }]}>Deskripsi</Text>
              <Text style={[styles.description, { color: COLORS_THEME.lightText }]}>
                {content.description}
              </Text>
            </View>
          )}

          {/* Action Buttons */}
          <View style={styles.actionRow}>
            <TouchableOpacity
              style={[
                styles.actionButton,
                content.is_liked && styles.actionButtonActive,
                { borderColor: COLORS.primary },
              ]}
              onPress={handleLike}
            >
              <Ionicons
                name={content.is_liked ? 'heart' : 'heart-outline'}
                size={24}
                color={content.is_liked ? '#FF6B6B' : COLORS_THEME.text}
              />
              <Text
                style={[
                  styles.actionButtonText,
                  { color: content.is_liked ? '#FF6B6B' : COLORS_THEME.text },
                ]}
              >
                {content.is_liked ? 'Disukai' : 'Suka'}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.actionButton,
                content.is_saved && styles.actionButtonActive,
                { borderColor: COLORS.primary },
              ]}
              onPress={handleSave}
            >
              <Ionicons
                name={content.is_saved ? 'bookmark' : 'bookmark-outline'}
                size={24}
                color={content.is_saved ? COLORS.primary : COLORS_THEME.text}
              />
              <Text
                style={[
                  styles.actionButtonText,
                  { color: content.is_saved ? COLORS.primary : COLORS_THEME.text },
                ]}
              >
                {content.is_saved ? 'Tersimpan' : 'Simpan'}
              </Text>
            </TouchableOpacity>
          </View>

          {/* Read Button */}
          <TouchableOpacity
            style={[styles.readButton, { backgroundColor: COLORS.primary }]}
            onPress={handleRead}
          >
            <Ionicons name="book-outline" size={24} color="#FFFFFF" />
            <Text style={styles.readButtonText}>Baca</Text>
          </TouchableOpacity>
        </View>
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
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 16,
    paddingHorizontal: 16,
    paddingTop: 48,
  },
  backButton: {
    padding: 4,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 16,
    fontWeight: '500',
  },
  scrollView: {
    flex: 1,
  },
  coverImage: {
    width: '100%',
    height: 300,
    backgroundColor: '#f0f0f0',
  },
  coverPlaceholder: {
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FFE8F0',
  },
  contentCard: {
    padding: 20,
    marginTop: -20,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 12,
    lineHeight: 32,
  },
  authorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 16,
  },
  authorAvatar: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#E0E0E0',
  },
  authorText: {
    fontSize: 14,
    fontWeight: '500',
  },
  metaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 12,
  },
  categoryBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  categoryText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#333',
  },
  genreRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 16,
  },
  genrePill: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 14,
    borderWidth: 1.5,
  },
  genreText: {
    fontSize: 12,
    fontWeight: '500',
  },
  statsRow: {
    flexDirection: 'row',
    gap: 20,
    paddingVertical: 12,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: '#E0E0E0',
    marginBottom: 16,
  },
  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  statText: {
    fontSize: 14,
    fontWeight: '600',
  },
  dateSection: {
    marginBottom: 20,
    gap: 8,
  },
  dateItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  dateLabel: {
    fontSize: 13,
    fontWeight: '500',
  },
  dateText: {
    fontSize: 13,
    fontWeight: '600',
  },
  descriptionSection: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  description: {
    fontSize: 14,
    lineHeight: 22,
  },
  actionRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 2,
  },
  actionButtonActive: {
    backgroundColor: 'rgba(165, 56, 96, 0.1)',
  },
  actionButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  readButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    paddingVertical: 16,
    borderRadius: 12,
    marginTop: 8,
  },
  readButtonText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
});

export default ContentDetailAuthor1Screen;
