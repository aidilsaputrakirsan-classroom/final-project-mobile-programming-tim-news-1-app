import React, { useState, useEffect, useContext } from 'react';
import {View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator, Image, RefreshControl, Alert,} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ThemeContext } from '../../context/ThemeContext';
import { supabase } from '../../services/supabase';
import SearchWithHistory from '../../components/SearchWithHistory';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RouteProp } from '@react-navigation/native';
import type { LibraryStackParamList } from '../../navigation/LibraryStackNavigator';

interface Content {
  id: string;
  title: string;
  jenis: string;
  kategori: string[];
  description: string;
  cover_image_url: string;
  author_name: string;
  author_profile_image?: string;
  likes: number;
  saves: number;
  is_liked?: boolean;
  is_saved?: boolean;
  created_at: string;
}
type LibrarySearchScreenRouteProp = RouteProp<LibraryStackParamList, 'LibrarySearch'>;
type LibrarySearchNavigationProp = NativeStackNavigationProp<LibraryStackParamList, 'LibrarySearch'>;
interface LibrarySearchScreenProps {
  route: LibrarySearchScreenRouteProp;
  navigation: LibrarySearchNavigationProp;
}

const getjenisColor = (jenis: string): string => {
  const JENIS: { [key: string]: string } = {
    'Semua': '#A53860',
    'Novel': '#9E335E',
    'Cerpen': '#6A5ACD',
    'Prosa': '#FFB5A7',
    'Puisi': '#81C784',
    'Pantun': '#FFD700',
    'Syair': '#008080',
    'Umum': '#C39BD3',
  };
  return JENIS[jenis] || '#A53860';
};
const LibrarySearchScreen: React.FC<LibrarySearchScreenProps> = ({ route, navigation }) => {
  const { jenis, kategori } = route.params;
  const { COLORS } = useContext(ThemeContext);
  const [allContents, setAllContents] = useState<Content[]>([]);
  const [filteredContents, setFilteredContents] = useState<Content[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [userId, setUserId] = useState<string | null>(null);
  useEffect(() => {
    loadContents();
  }, [jenis, kategori]);
  useEffect(() => {
    if (searchQuery.trim() === '') {
      setFilteredContents(allContents);
    } else {
      const filtered = allContents.filter((content) =>
        content.title.toLowerCase().includes(searchQuery.toLowerCase())
      );
      setFilteredContents(filtered);
    }
  }, [searchQuery, allContents]);
  const loadContents = async () => {
    try {
      console.log('[LibrarySearch] Fetching contents...', { jenis, kategori });
      const { data: { user } } = await supabase.auth.getUser();
      setUserId(user?.id || null);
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
      let query = supabase
        .from('content')
        .select(`
          *,
          id_author:users (
            user_id,
            username,
            pen_name,
            profile_image
          )
        `)
        .eq('status', 'published')
        .order('created_at', { ascending: false });
      if (jenis !== 'Semua') {
        query = query.eq('jenis', jenis);
      }
      const { data: contentData, error } = await query;
      if (error) {
        console.error('[LibrarySearch] Error fetching contents:', error);
        throw error;
      }
      console.log('[LibrarySearch] Raw contents fetched:', contentData?.length || 0);
      let filtered = contentData || [];
      if (!kategori.includes('Semua')) {
        filtered = filtered.filter((content) => {
          const contentkategori = content.kategori || [];
          return kategori.some((selectedkategori) => contentkategori.includes(selectedkategori));
        });
      }
      console.log('[LibrarySearch] After kategori filter:', filtered.length);
      let userLikes: string[] = [];
      let userSaves: string[] = [];
      if (user?.id) {
        const { data: likesData } = await supabase
          .from('content_likes')
          .select('id_content')
          .eq('id_user', user.id);
        const { data: savesData } = await supabase
          .from('content_saves')
          .select('id_content')
          .eq('id_user', user.id);
        userLikes = likesData?.map((l) => l.id_content) || [];
        userSaves = savesData?.map((s) => s.id_content) || [];
      }
      const contentsFormatted = filtered.map((content) => ({
        id: content.id_content,
        title: content.title || 'Untitled',
        jenis: content.jenis || 'Unknown',
        kategori: content.kategori || [],
        description: stripHtmlTags(content.description) || 'No description',
        cover_image_url: content.cover_image || '',
        author_name: content.id_author?.pen_name || content.id_author?.username || 'Anonymous',
        author_profile_image: content.id_author?.profile_image || '',
        likes: content.likes_count || 0,
        saves: content.saves_count || 0,
        is_liked: userLikes.includes(content.id_content),
        is_saved: userSaves.includes(content.id_content),
        created_at: content.created_at,
      }));
      setAllContents(contentsFormatted);
      setFilteredContents(contentsFormatted);
    } catch (error) {
      console.error('[LibrarySearch] Error loading contents:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };
  const handleRefresh = () => {
    setRefreshing(true);
    loadContents();
  };
  const handleSearch = (query: string) => {
    setSearchQuery(query);
  };
  const handleChangeText = (text: string) => {
    setSearchQuery(text);
  };
  const handleLike = async (contentId: string, currentlyLiked: boolean) => {
    if (!userId) {
      Alert.alert(
        'Login Required',
        'Anda harus login untuk menyukai konten ini.',
        [
          { text: 'Batal', style: 'cancel' },
          { text: 'Login', onPress: () => navigation.navigate('Login' as never) },
        ]
      );
      return;
    }
    try {
      if (currentlyLiked) {
        await supabase
          .from('content_likes')
          .delete()
          .eq('id_content', contentId)
          .eq('id_user', userId);
      } else {
        await supabase
          .from('content_likes')
          .insert({
            id_content: contentId,
            id_user: userId,
          });
      }
      setFilteredContents((prev) =>
        prev.map((content) =>
          content.id === contentId
            ? {
                ...content,
                is_liked: !currentlyLiked,
                likes: currentlyLiked ? content.likes - 1 : content.likes + 1,
              }
            : content
        )
      );
      setAllContents((prev) =>
        prev.map((content) =>
          content.id === contentId
            ? {
                ...content,
                is_liked: !currentlyLiked,
                likes: currentlyLiked ? content.likes - 1 : content.likes + 1,
              }
            : content
        )
      );
    } catch (error) {
      console.error('[LibrarySearch] Error toggling like:', error);
      Alert.alert('Error', 'Gagal mengubah status like');
    }
  };
  const handleSave = async (contentId: string, currentlySaved: boolean) => {
    if (!userId) {
      Alert.alert(
        'Login Required',
        'Anda harus login untuk menyimpan konten ini.',
        [
          { text: 'Batal', style: 'cancel' },
          { text: 'Login', onPress: () => navigation.navigate('Login' as never) },
        ]
      );
      return;
    }
    try {
      if (currentlySaved) {
        await supabase
          .from('content_saves')
          .delete()
          .eq('id_content', contentId)
          .eq('id_user', userId);
      } else {
        await supabase
          .from('content_saves')
          .insert({
            id_content: contentId,
            id_user: userId,
          });
      }
      setFilteredContents((prev) =>
        prev.map((content) =>
          content.id === contentId
            ? {
                ...content,
                is_saved: !currentlySaved,
                saves: currentlySaved ? content.saves - 1 : content.saves + 1,
              }
            : content
        )
      );
      setAllContents((prev) =>
        prev.map((content) =>
          content.id === contentId
            ? {
                ...content,
                is_saved: !currentlySaved,
                saves: currentlySaved ? content.saves - 1 : content.saves + 1,
              }
            : content
        )
      );
    } catch (error) {
      console.error('[LibrarySearch] Error toggling save:', error);
      Alert.alert('Error', 'Gagal mengubah status simpan');
    }
  };
  if (loading) {
    return (
      <View style={[styles.container, { backgroundColor: COLORS.background, justifyContent: 'center', alignItems: 'center' }]}>
        <ActivityIndicator size="large" color={COLORS.primary} />
        <Text style={[styles.loadingText, { color: COLORS.text, marginTop: 10 }]}>
          Memuat karya...
        </Text>
      </View>
    );
  }
  return (
    <View style={[styles.container, { backgroundColor: COLORS.background }]}>
      {}
      <View style={[styles.header, { backgroundColor: COLORS.primary }]}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Hasil Pencarian</Text>
        <View style={{ width: 28 }} />
      </View>
      {}
      <View style={[styles.filterInfo, { backgroundColor: COLORS.card, borderBottomColor: COLORS.border }]}>
        <View style={styles.filterHeader}>
          <Ionicons name="filter" size={18} color={COLORS.primary} />
          <Text style={[styles.filterHeaderText, { color: COLORS.text }]}>Filter Aktif</Text>
        </View>
        <View style={styles.filterContent}>
          {}
          <View style={styles.filterItem}>
            <Text style={[styles.filterItemLabel, { color: COLORS.lightText }]}>KATEGORI</Text>
            <View style={[styles.kategoriTag, { backgroundColor: getjenisColor(jenis) }]}>
              <Ionicons name="bookmark" size={10} color="#333" />
              <Text style={[styles.kategoriTagText, { color: '#333' }]}>{jenis}</Text>
            </View>
          </View>
          {}
          <View style={[styles.filterDivider, { backgroundColor: COLORS.border }]} />
          {}
          <View style={styles.filterItem}>
            <Text style={[styles.filterItemLabel, { color: COLORS.lightText }]}>kategori</Text>
            <View style={styles.kategoriList}>
              {kategori.map((kategori, index) => {
                const kategoriColors: { [key: string]: string } = {
                  'Semua': '#A53860',
                  'Horor': '#fb2727ff',
                  'Romansa': '#ff1db4ff',
                  'Fiksi': '#36fa33ff',
                  'Fiksi Ilmiah': '#1f66ffff',
                  'Misteri': '#7719f1ff',
                  'Aksi Petualangan': '#fb7814ff',
                  'Komedi': '#fffbf13ef',
                  'Biografi': '#32f1f7ff',
                };
                const kategoriColor = kategoriColors[kategori] || '#A53860';
                return (
                  <View key={index} style={[styles.kategoriTag, { backgroundColor: kategoriColor }]}>
                    <Ionicons name="pricetag" size={10} color="#333" />
                    <Text style={[styles.kategoriTagText, { color: '#333' }]}>{kategori}</Text>
                  </View>
                );
              })}
            </View>
          </View>
        </View>
      </View>
      {}
      <View style={styles.instructionSection}>
        <Text style={[styles.instructionText, { color: COLORS.text }]}>
          Silakan cari yang Anda inginkan
        </Text>
      </View>
      {}
      <View style={styles.searchSection}>
        <SearchWithHistory
          placeholder="Cari judul karya..."
          value={searchQuery}
          onChangeText={handleChangeText}
          storageKey="library_search_history"
        />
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
        {filteredContents.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons name="book-outline" size={64} color={COLORS.lightText} />
            <Text style={[styles.emptyText, { color: COLORS.lightText }]}>
              {searchQuery ? 'Tidak ada karya yang cocok dengan pencarian' : 'Belum ada karya untuk filter ini'}
            </Text>
          </View>
        ) : (
          <React.Fragment>
            <Text style={[styles.resultCount, { color: COLORS.text }]}>
              {filteredContents.length} karya ditemukan
            </Text>
            {filteredContents.map((content) => {
              const jenisColor = getjenisColor(content.jenis);
              return (
                <TouchableOpacity
                  key={content.id}
                  style={[
                    styles.contentCard,
                    {
                      backgroundColor: COLORS.card,
                      borderLeftColor: jenisColor, 
                    },
                  ]}
                  activeOpacity={0.7}
                  onPress={() => navigation.navigate('ContentDetailReader', { contentId: content.id })}
                >
                  {}
                  <View>
                    {content.cover_image_url ? (
                      <Image
                        source={{ uri: content.cover_image_url }}
                        style={styles.thumbnail}
                        resizeMode="cover"
                      />
                    ) : (
                      <View style={[styles.thumbnail, styles.thumbnailPlaceholder]}>
                        <Ionicons name="book-sharp" size={40} color={COLORS.primary} />
                      </View>
                    )}
                  </View>
                  {}
                  <View style={styles.contentInfo}>
                    {}
                    <Text style={[styles.title, { color: COLORS.text }]} numberOfLines={2}>
                      {content.title}
                    </Text>
                    {}
                    <View style={styles.authorRow}>
                      {content.author_profile_image ? (
                        <Image
                          source={{ uri: content.author_profile_image }}
                          style={styles.authorAvatar}
                        />
                      ) : (
                        <Ionicons name="person-circle" size={16} color={COLORS.primary} />
                      )}
                      <Text style={[styles.authorText, { color: COLORS.lightText }]} numberOfLines={1}>
                        {content.author_name}
                      </Text>
                    </View>
                    {}
                    <View style={[styles.jenisBadge, { backgroundColor: jenisColor }]}>
                      <Text style={styles.jenisText}>{content.jenis}</Text>
                    </View>
                    {}
                    <View style={styles.statsRow}>
                      <View style={styles.statItem}>
                        <Ionicons name="heart" size={14} color="#FF6B6B" />
                        <Text style={[styles.statText, { color: COLORS.lightText }]}>{content.likes}</Text>
                      </View>
                      <View style={styles.statItem}>
                        <Ionicons name="bookmark" size={14} color={COLORS.primary} />
                        <Text style={[styles.statText, { color: COLORS.lightText }]}>{content.saves}</Text>
                      </View>
                    </View>
                  </View>
                  {}
                  <View style={styles.actionButtons}>
                    <TouchableOpacity
                      style={styles.actionBtn}
                      onPress={() => handleLike(content.id, content.is_liked || false)}
                    >
                      <Ionicons
                        name={content.is_liked ? 'heart' : 'heart-outline'}
                        size={22}
                        color={content.is_liked ? '#FF6B6B' : COLORS.lightText}
                      />
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={styles.actionBtn}
                      onPress={() => handleSave(content.id, content.is_saved || false)}
                    >
                      <Ionicons
                        name={content.is_saved ? 'bookmark' : 'bookmark-outline'}
                        size={22}
                        color={content.is_saved ? COLORS.primary : COLORS.lightText}
                      />
                    </TouchableOpacity>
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
    paddingHorizontal: 16,
  },
  backButton: {
    width: 28,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  filterInfo: {
    padding: 12,
    borderBottomWidth: 1,
  },
  filterHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center', 
    gap: 8,
    marginBottom: 10,
  },
  filterHeaderText: {
    fontSize: 13,
    fontWeight: 'bold',
  },
  filterContent: {
    flexDirection: 'row',
    alignItems: 'stretch', 
    gap: 12,
  },
  filterItem: {
    flex: 1, 
    gap: 6,
    alignItems: 'center',
    justifyContent: 'flex-start',
  },
  filterDivider: {
    width: 2, 
    alignSelf: 'stretch',
    opacity: 0.3,
  },
  filterItemLabel: {
    fontSize: 10,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.3,
    textAlign: 'center',
    marginBottom: 4, 
  },
  filterBadgeContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    width: '100%',
  },
  filterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
    flexWrap: 'wrap',
  },
  filterLabel: {
    fontSize: 13,
    fontWeight: '600',
    marginRight: 8,
  },
  filterBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4, 
    paddingHorizontal: 10, 
    paddingVertical: 5, 
    borderRadius: 14, 
  },
  filterBadgeText: {
    fontSize: 12, 
    fontWeight: 'bold',
  },
  kategoriListContainer: {
    width: '100%',
    alignItems: 'center',
  },
  kategoriList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 4, 
    justifyContent: 'center',
    alignItems: 'center',
  },
  kategoriTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2, 
    paddingHorizontal: 6, 
    paddingVertical: 3, 
    borderRadius: 10,
    borderWidth: 1.5,
  },
  kategoriTagText: {
    fontSize: 9, 
    fontWeight: '700',
  },
  instructionSection: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 8,
  },
  instructionText: {
    fontSize: 14,
    fontWeight: '500',
    letterSpacing: 0.3,
  },
  searchSection: {
    paddingHorizontal: 16,
    paddingBottom: 12,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 100,
  },
  resultCount: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 16,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyText: {
    marginTop: 16,
    fontSize: 16,
    textAlign: 'center',
    fontWeight: '500',
  },
  loadingText: {
    fontSize: 14,
  },
  contentCard: {
    flexDirection: 'row', 
    borderRadius: 12,
    marginBottom: 12,
    padding: 12,
    borderLeftWidth: 5, 
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 3,
    elevation: 2,
  },
  thumbnail: {
    width: 60,
    height: 80,
    borderRadius: 6,
    backgroundColor: '#f0f0f0',
  },
  thumbnailPlaceholder: {
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#e0e0e0',
  },
  contentInfo: {
    flex: 1,
    marginLeft: 12,
    justifyContent: 'space-between',
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
    lineHeight: 20,
  },
  authorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginBottom: 6,
  },
  authorAvatar: {
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: '#E0E0E0',
  },
  authorText: {
    fontSize: 12,
    fontStyle: 'italic',
  },
  jenisBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
    marginBottom: 6,
  },
  jenisText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#333',
  },
  statsRow: {
    flexDirection: 'row',
    gap: 12,
  },
  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  statText: {
    fontSize: 12,
    fontWeight: '500',
  },
  actionButtons: {
    flexDirection: 'column', 
    gap: 8,
    marginLeft: 8,
    justifyContent: 'center',
  },
  actionBtn: {
    padding: 8,
    borderRadius: 6,
    backgroundColor: 'rgba(0,0,0,0.05)',
  },
});
export default LibrarySearchScreen;
