import React, { useState, useEffect, useContext, useRef } from 'react';
import {View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator, Image, RefreshControl, Alert, Animated, Dimensions,} from 'react-native';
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

const JENIS_LIST = [
  { name: 'Semua', color: '#A53860' },
  { name: 'Novel', color: '#A53860' },
  { name: 'Cerpen', color: '#FF6B35' },
  { name: 'Prosa', color: '#F7931E' },
  { name: 'Puisi', color: '#FDC830' },
  { name: 'Pantun', color: '#37B7C3' },
  { name: 'Syair', color: '#088395' },
  { name: 'Umum', color: '#71C9CE' },
];

const KATEGORI_LIST = [
  { id: 'Semua', name: 'Semua', color: '#A53860', icon: 'apps' },
  { id: 'Horor', name: 'Horor', color: '#fb2727ff', icon: 'skull' },
  { id: 'Romansa', name: 'Romansa', color: '#ff1db4ff', icon: 'heart' },
  { id: 'Fiksi', name: 'Fiksi', color: '#36fa33ff', icon: 'planet' },
  { id: 'Fiksi Ilmiah', name: 'Fiksi Ilmiah', color: '#1f66ffff', icon: 'rocket' },
  { id: 'Misteri', name: 'Misteri', color: '#7719f1ff', icon: 'search' },
  { id: 'Aksi Petualangan', name: 'Aksi Petualangan', color: '#fb7814ff', icon: 'bicycle' },
  { id: 'Komedi', name: 'Komedi', color: '#fffb13ef', icon: 'happy' },
  { id: 'Biografi', name: 'Biografi', color: '#32f1f7ff', icon: 'person' },
];

const getjenisColor = (jenis: string): string => {
  const found = JENIS_LIST.find(j => j.name === jenis);
  return found?.color || '#A53860';
};

const LibrarySearchScreen: React.FC<LibrarySearchScreenProps> = ({ route, navigation }) => {
  const initialJenis = route.params?.jenis || 'Semua';
  const initialKategori = route.params?.kategori || ['Semua'];
  
  const { COLORS } = useContext(ThemeContext);
  const [selectedJenis, setSelectedJenis] = useState<string>(initialJenis);
  const [selectedKategori, setSelectedKategori] = useState<string[]>(initialKategori);
  const [showFilter, setShowFilter] = useState(false);
  const filterAnim = useRef(new Animated.Value(0)).current;
  const [allContents, setAllContents] = useState<Content[]>([]);
  const [filteredContents, setFilteredContents] = useState<Content[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [userId, setUserId] = useState<string | null>(null);
  
  const toggleSidebar = () => {
    if (showFilter) {
      Animated.timing(filterAnim, {
        toValue: 0,
        duration: 250,
        useNativeDriver: true,
      }).start(() => setShowFilter(false));
    } else {
      setShowFilter(true);
      Animated.timing(filterAnim, {
        toValue: 1,
        duration: 250,
        useNativeDriver: true,
      }).start();
    }
  };

  const handleJenisSelect = (jenisName: string) => {
    setSelectedJenis(jenisName);
  };

  const handleKategoriSelect = (kategoriId: string) => {
    if (kategoriId === 'Semua') {
      setSelectedKategori(['Semua']);
    } else {
      const newKategori = selectedKategori.filter(k => k !== 'Semua');
      if (newKategori.includes(kategoriId)) {
        const filtered = newKategori.filter((g) => g !== kategoriId);
        setSelectedKategori(filtered.length === 0 ? ['Semua'] : filtered);
      } else {
        if (newKategori.length < 3) {
          setSelectedKategori([...newKategori, kategoriId]);
        } else {
          Alert.alert('Maksimal 3 Kategori', 'Anda hanya bisa memilih maksimal 3 kategori');
        }
      }
    }
  };

  useEffect(() => {
    loadContents();
  }, [selectedJenis, selectedKategori]);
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
      console.log('[LibrarySearch] Fetching contents...', { selectedJenis, selectedKategori });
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
      if (selectedJenis !== 'Semua') {
        query = query.eq('jenis', selectedJenis);
      }
      const { data: contentData, error } = await query;
      if (error) {
        console.error('[LibrarySearch] Error fetching contents:', error);
        throw error;
      }
      console.log('[LibrarySearch] Raw contents fetched:', contentData?.length || 0);
      let filtered = contentData || [];
      if (!selectedKategori.includes('Semua')) {
        filtered = filtered.filter((content) => {
          const contentkategori = content.kategori || [];
          return selectedKategori.some((selectedkat) => contentkategori.includes(selectedkat));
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
      {/* Header Simple */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={28} color="#A53860" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Hasil Pencarian</Text>
        <TouchableOpacity onPress={toggleSidebar} style={styles.filterButton}>
          <Ionicons name="options" size={28} color="#A53860" />
        </TouchableOpacity>
      </View>
      
      {/* Filter Active Indicator */}
      {(selectedJenis !== 'Semua' || !selectedKategori.includes('Semua')) && (
        <View style={styles.filterIndicator}>
          <Text style={styles.filterIndicatorText}>
            Filter Aktif: {selectedJenis !== 'Semua' ? selectedJenis : 'Semua Jenis'}
            {!selectedKategori.includes('Semua') && ` - ${selectedKategori.join(', ')}`}
          </Text>
          <TouchableOpacity onPress={() => {
            setSelectedJenis('Semua');
            setSelectedKategori(['Semua']);
          }}>
            <Text style={styles.resetText}>Reset</Text>
          </TouchableOpacity>
        </View>
      )}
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

      {/* Sidebar Filter */}
      <Animated.View
        style={[
          styles.sidebar,
          {
            transform: [{
              translateX: filterAnim.interpolate({
                inputRange: [0, 1],
                outputRange: [300, 0]
              })
            }]
          }
        ]}
      >
        <View style={styles.sidebarHeader}>
          <Text style={styles.sidebarTitle}>Filter Karya</Text>
          <TouchableOpacity onPress={toggleSidebar}>
            <Ionicons name="close" size={28} color="#A53860" />
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.sidebarContent} showsVerticalScrollIndicator={false}>
          {/* Jenis Filter */}
          <View style={styles.filterGroup}>
            <Text style={styles.filterGroupTitle}>Jenis Karya</Text>
            <View style={styles.filterOptions}>
              {JENIS_LIST.map((jenis) => (
                <TouchableOpacity
                  key={jenis.name}
                  style={[
                    styles.filterChip,
                    {
                      backgroundColor: selectedJenis === jenis.name ? jenis.color : '#fff',
                      borderColor: selectedJenis === jenis.name ? jenis.color : '#ddd'
                    }
                  ]}
                  onPress={() => handleJenisSelect(jenis.name)}
                >
                  <Text style={[
                    styles.filterChipText,
                    selectedJenis === jenis.name && { color: '#fff' }
                  ]}>
                    {jenis.name}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Kategori Filter */}
          <View style={styles.filterGroup}>
            <Text style={styles.filterGroupTitle}>Kategori</Text>
            <Text style={styles.filterGroupSubtitle}>Maksimal 3 kategori</Text>
            <View style={styles.filterOptions}>
              {KATEGORI_LIST.map((kategori) => {
                const isSelected = selectedKategori.includes(kategori.name);
                return (
                  <TouchableOpacity
                    key={kategori.id}
                    style={[
                      styles.filterChip,
                      {
                        backgroundColor: isSelected ? kategori.color : '#fff',
                        borderColor: isSelected ? kategori.color : '#ddd'
                      }
                    ]}
                    onPress={() => handleKategoriSelect(kategori.name)}
                  >
                    <Text style={[
                      styles.filterChipText,
                      isSelected && { color: '#fff' }
                    ]}>
                      {kategori.name}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        </ScrollView>
      </Animated.View>

      {/* Sidebar Overlay */}
      {showFilter && (
        <TouchableOpacity
          style={styles.sidebarOverlay}
          activeOpacity={1}
          onPress={toggleSidebar}
        />
      )}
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
    paddingHorizontal: 20,
    paddingTop: 50,
    paddingBottom: 15,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(165, 56, 96, 0.1)',
  },
  backButton: {
    padding: 5,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#A53860',
    letterSpacing: 0.5,
  },
  filterButton: {
    padding: 5,
  },
  filterIndicator: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#FFF3E0',
    padding: 12,
    marginHorizontal: 16,
    marginTop: 12,
    borderRadius: 8,
  },
  filterIndicatorText: {
    flex: 1,
    fontSize: 14,
    color: '#E65100',
    fontWeight: '600',
  },
  resetText: {
    fontSize: 14,
    color: '#A53860',
    fontWeight: 'bold',
  },
  searchSection: {
    paddingHorizontal: 16,
    paddingBottom: 12,
    paddingTop: 12,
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
  sidebar: {
    position: 'absolute',
    right: 0,
    top: 0,
    bottom: 0,
    width: 280,
    backgroundColor: '#fff',
    shadowColor: '#000',
    shadowOffset: { width: -2, height: 0 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 10,
    zIndex: 1000,
  },
  sidebarHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(165, 56, 96, 0.1)',
  },
  sidebarTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#A53860',
  },
  sidebarContent: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  filterGroup: {
    marginBottom: 24,
  },
  filterGroupTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  filterGroupSubtitle: {
    fontSize: 12,
    color: '#666',
    marginBottom: 12,
  },
  filterOptions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  filterChip: {
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: '#ddd',
    backgroundColor: '#fff',
    marginBottom: 8,
  },
  filterChipText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#333',
  },
  sidebarOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.5)',
    zIndex: 999,
  },
});
export default LibrarySearchScreen;
