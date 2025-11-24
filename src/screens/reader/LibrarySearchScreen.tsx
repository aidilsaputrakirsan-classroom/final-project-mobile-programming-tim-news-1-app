import React, { useState, useEffect, useContext } from 'react';
import {View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator, Image, RefreshControl, Alert,} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ThemeContext } from '../../context/ThemeContext';
import { supabase } from '../../services/supabase';
import { globalStyles } from '../../styles/globalStyles';
import SearchWithHistory from '../../components/SearchWithHistory';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RouteProp } from '@react-navigation/native';
import type { LibraryStackParamList } from '../../navigation/LibraryStackNavigator';
interface Content {
  id: string;
  title: string;
  category: string;
  genre: string[];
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
const getCategoryColor = (category: string): string => {
  const CATEGORIES: { [key: string]: string } = {
    'Novel': '#FFE4E1',
    'Cerpen': '#E6F3FF',
    'Prosa': '#F0E6FF',
    'Puisi': '#FFE6F0',
    'Pantun': '#E6FFF5',
    'Syair': '#FFF9E6',
    'Umum': '#F5F0FF',
  };
  return CATEGORIES[category] || '#FFB6C1';
};
const LibrarySearchScreen: React.FC<LibrarySearchScreenProps> = ({ route, navigation }) => {
  const { category, genres } = route.params;
  const { COLORS } = useContext(ThemeContext);
  const [allContents, setAllContents] = useState<Content[]>([]);
  const [filteredContents, setFilteredContents] = useState<Content[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [userId, setUserId] = useState<string | null>(null);
  useEffect(() => {
    loadContents();
  }, [category, genres]);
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
      console.log('[LibrarySearch] Fetching contents...', { category, genres });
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
      if (category !== 'Semua') {
        query = query.eq('category', category);
      }
      const { data: contentData, error } = await query;
      if (error) {
        console.error('[LibrarySearch] Error fetching contents:', error);
        throw error;
      }
      console.log('[LibrarySearch] Raw contents fetched:', contentData?.length || 0);
      let filtered = contentData || [];
      if (!genres.includes('Semua')) {
        filtered = filtered.filter((content) => {
          const contentGenres = content.genre || [];
          return genres.some((selectedGenre) => contentGenres.includes(selectedGenre));
        });
      }
      console.log('[LibrarySearch] After genre filter:', filtered.length);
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
        category: content.category || 'Unknown',
        genre: content.genre || [],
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
        <Text style={{ color: COLORS.text, marginTop: 10, fontSize: 14 }}>
          Memuat karya...
        </Text>
      </View>
    );
  }
  return (
    <View style={[styles.container, { backgroundColor: COLORS.background }]}> 
      <View style={[globalStyles.header, { backgroundColor: COLORS.primary }]}> 
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
        </TouchableOpacity>
        <Text style={globalStyles.headerTitle}>Hasil Pencarian</Text>
        <View style={{ width: 28 }} />
      </View>
      {}
      <View style={[styles.filterInfo, { backgroundColor: COLORS.card, borderBottomColor: COLORS.border }]}> 
        <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 8 }}>
          <Ionicons name="filter" size={18} color={COLORS.primary} />
          <Text style={{ fontWeight: 'bold', fontSize: 15, marginLeft: 6, color: COLORS.text }}>Filter Aktif</Text>
        </View>
        <View style={{ flexDirection: 'column', gap: 8 }}>
          <View style={{ marginBottom: 8 }}>
            <Text style={{ fontWeight: 'bold', color: COLORS.lightText, marginBottom: 4 }}>KATEGORI</Text>
            <View style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: getCategoryColor(category), borderRadius: 12, paddingHorizontal: 8, paddingVertical: 2 }}>
              <Ionicons name="bookmark" size={10} color="#333" />
              <Text style={{ marginLeft: 4, color: '#333', fontSize: 13 }}>{category}</Text>
            </View>
          </View>
          <View style={{ height: 1, backgroundColor: COLORS.border, marginVertical: 8 }} />
          <View style={{ marginBottom: 8 }}>
            <Text style={{ fontWeight: 'bold', color: COLORS.lightText, marginBottom: 4 }}>GENRE</Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
              {genres.map((genre, index) => {
                const genreColors: { [key: string]: string } = {
                  'Semua': '#FFF0F5',
                  'Horor': '#A0522D',
                  'Romansa': '#FFB6C1',
                  'Fiksi': '#DDA0DD',
                  'Fiksi Ilmiah': '#87CEEB',
                  'Misteri': '#7B68EE',
                  'Aksi Petualangan': '#90EE90',
                  'Komedi': '#FFD700',
                  'Biografi': '#BC8F8F',
                };
                const genreColor = genreColors[genre] || '#E0E0E0';
                return (
                  <View key={index} style={{ backgroundColor: genreColor, borderRadius: 12, paddingHorizontal: 8, paddingVertical: 2, marginRight: 6, marginBottom: 4, flexDirection: 'row', alignItems: 'center' }}>
                    <Ionicons name="pricetag" size={10} color="#333" />
                    <Text style={{ color: '#333', fontSize: 13, marginLeft: 4 }}>{genre}</Text>
                  </View>
                );
              })}
            </View>
          </View>
        </View>
      </View>
      {}
      <View style={{ marginVertical: 12 }}>
        <Text style={{ color: COLORS.text, fontSize: 14 }}>
          Silakan cari yang Anda inginkan
        </Text>
      </View>
      {}
      <View style={{ marginBottom: 12 }}>
        <SearchWithHistory
          placeholder="Cari judul karya..."
          value={searchQuery}
          onChangeText={handleChangeText}
          storageKey="library_search_history"
        />
      </View>
      {}
      <ScrollView
        contentContainerStyle={{ paddingBottom: 24 }}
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
          <View style={{ alignItems: 'center', marginTop: 32 }}>
            <Ionicons name="book-outline" size={64} color={COLORS.lightText} />
            <Text style={{ color: COLORS.lightText, fontSize: 15 }}>
              {searchQuery ? 'Tidak ada karya yang cocok dengan pencarian' : 'Belum ada karya untuk filter ini'}
            </Text>
          </View>
        ) : (
          <React.Fragment>
            <Text style={{ color: COLORS.text, fontWeight: 'bold', fontSize: 15 }}>
              {filteredContents.length} karya ditemukan
            </Text>
            {filteredContents.map((content) => {
              const categoryColor = getCategoryColor(content.category);
              return (
                <TouchableOpacity
                  key={content.id}
                  style={{ backgroundColor: COLORS.card, borderRadius: 12, marginBottom: 12, padding: 12, flexDirection: 'row', gap: 12, borderLeftWidth: 4, borderLeftColor: categoryColor }}
                  activeOpacity={0.7}
                  onPress={() => navigation.navigate('ContentDetailReader', { contentId: content.id })}
                >
                  {}
                  <View>
                    {content.cover_image_url ? (
                      <Image
                        source={{ uri: content.cover_image_url }}
                        style={{ width: 60, height: 80, borderRadius: 8, marginRight: 10, resizeMode: 'cover' }}
                        resizeMode="cover"
                      />
                    ) : (
                      <View style={{ width: 60, height: 80, borderRadius: 8, marginRight: 10, backgroundColor: COLORS.border, alignItems: 'center', justifyContent: 'center' }}>
                        <Ionicons name="book-sharp" size={40} color={COLORS.primary} />
                      </View>
                    )}
                  </View>
                  {}
                  <View style={{ flex: 1, flexDirection: 'column', gap: 4 }}>
                    {}
                    <Text style={{ color: COLORS.text, fontWeight: 'bold', fontSize: 16 }} numberOfLines={2}>
                      {content.title}
                    </Text>
                    {}
                    <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 4, gap: 6 }}>
                      {content.author_profile_image ? (
                        <Image
                          source={{ uri: content.author_profile_image }}
                          style={{ width: 22, height: 22, borderRadius: 11, marginRight: 6, resizeMode: 'cover' }}
                        />
                      ) : (
                        <Ionicons name="person-circle" size={16} color={COLORS.primary} />
                      )}
                      <Text style={{ color: COLORS.lightText, fontSize: 13 }} numberOfLines={1}>
                        {content.author_name}
                      </Text>
                    </View>
                    {}
                    <View style={{ backgroundColor: categoryColor, borderRadius: 10, paddingHorizontal: 8, paddingVertical: 2, alignSelf: 'flex-start', marginTop: 4 }}>
                      <Text style={{ color: '#333', fontSize: 12 }}>{content.category}</Text>
                    </View>
                    {}
                    <View style={{ flexDirection: 'row', gap: 12, marginTop: 4 }}>
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                        <Ionicons name="heart" size={14} color="#FF6B6B" />
                        <Text style={{ color: COLORS.lightText, fontSize: 12 }}>{content.likes}</Text>
                      </View>
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                        <Ionicons name="bookmark" size={14} color={COLORS.primary} />
                        <Text style={{ color: COLORS.lightText, fontSize: 12 }}>{content.saves}</Text>
                      </View>
                    </View>
                  </View>
                  {}
                  <View style={{ flexDirection: 'row', gap: 10, marginTop: 8 }}>
                    <TouchableOpacity
                      style={{ padding: 6, borderRadius: 8, backgroundColor: COLORS.background, marginRight: 6 }}
                      onPress={() => handleLike(content.id, content.is_liked || false)}
                    >
                      <Ionicons
                        name={content.is_liked ? 'heart' : 'heart-outline'}
                        size={22}
                        color={content.is_liked ? '#FF6B6B' : COLORS.lightText}
                      />
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={{ padding: 6, borderRadius: 8, backgroundColor: COLORS.background }}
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
export default LibrarySearchScreen;
const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  backButton: {
    width: 28,
  },
  filterInfo: {
    padding: 12,
    borderBottomWidth: 1,
  },
});

