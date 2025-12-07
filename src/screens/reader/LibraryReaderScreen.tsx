import React, { useState, useContext, useEffect, useRef } from 'react';
import { Animated } from 'react-native';
import {View, Text, StyleSheet, TouchableOpacity, ScrollView, Dimensions, Alert, ActivityIndicator, Image} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { supabase } from '../../services/supabase';
import { ThemeContext } from '../../context/ThemeContext';
import SearchWithHistory from '../../components/SearchWithHistory';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { LibraryStackParamList } from '../../navigation/LibraryStackNavigator';

const { width } = Dimensions.get('window');
const JENIS_CARD_WIDTH = (width - 48) / 2;
const KATEGORI_CARD_WIDTH = (width - 60) / 3;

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

type LibraryNavigationProp = NativeStackNavigationProp<LibraryStackParamList, 'LibraryHome'>;
interface LibraryReaderScreenProps {
  navigation: LibraryNavigationProp;
}

const LibraryReaderScreen: React.FC<LibraryReaderScreenProps> = ({ navigation }) => {
  const { theme, COLORS, isDarkMode } = useContext(ThemeContext) || {};
  const [selectedJenis, setSelectedJenis] = useState<string>('Semua');
  const [selectedKategori, setSelectedKategori] = useState<string[]>(['Semua']);
  const [showFilter, setShowFilter] = useState(false);
  const filterAnim = useRef(new Animated.Value(0)).current;
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [filterSearchQuery, setFilterSearchQuery] = useState<string>('');
  const [allContent, setAllContent] = useState<any[]>([]);
  const [filteredContent, setFilteredContent] = useState<any[]>([]);
  const [recommendedContent, setRecommendedContent] = useState<any[]>([]);
  const [topPopularContent, setTopPopularContent] = useState<any[]>([]);
  const [topJenisByCount, setTopJenisByCount] = useState<any[]>([]);
  const [contentByCategory, setContentByCategory] = useState<any>({});
  const [loading, setLoading] = useState(true);
  const [searching, setSearching] = useState(false);
  const [showAllRecommended, setShowAllRecommended] = useState(false);
  const [showAllPopular, setShowAllPopular] = useState(false);
  const [allRecommendedSorted, setAllRecommendedSorted] = useState<any[]>([]);
  const [allPopularSorted, setAllPopularSorted] = useState<any[]>([]);
  const [showFilteredResults, setShowFilteredResults] = useState(false);
  const [expandedJenis, setExpandedJenis] = useState<string | null>(null);
  const [bookmarkCounts, setBookmarkCounts] = useState<{ [key: string]: number }>({});
  const [likeCounts, setLikeCounts] = useState<{ [key: string]: number }>({});
  const [userLikedCount, setUserLikedCount] = useState<number>(0);
  const [userSavedCount, setUserSavedCount] = useState<number>(0);
  const [userId, setUserId] = useState<string | null>(null);
  const [userRole, setUserRole] = useState<string | null>(null);

  useEffect(() => {
    fetchAllContent();
  }, []);

  useEffect(() => {
    applyFilterLogic();
  }, [selectedJenis, selectedKategori, allContent]);

  useEffect(() => {
    handleSearch();
  }, [searchQuery]);

  useEffect(() => {
    handleFilterSearch();
  }, [filterSearchQuery]);

  const fetchAllContent = async () => {
    setLoading(true);
    try {
      // Get current user - tapi JANGAN ambil counts untuk reader screen
      const { data: { user } } = await supabase.auth.getUser();
      
      if (user) {
        setUserId(user.id);
        
        // Get user role
        const { data: userData } = await supabase
          .from('users')
          .select('role')
          .eq('user_id', user.id)
          .single();
        
        setUserRole(userData?.role || null);
        
        // JANGAN fetch counts di reader screen - selalu set 0
        setUserLikedCount(0);
        setUserSavedCount(0);
      } else {
        setUserId(null);
        setUserRole(null);
        setUserLikedCount(0);
        setUserSavedCount(0);
      }
      
      // Fetch all published content with complete fields
      const { data: allData, error: allError } = await supabase
        .from('content')
        .select(`
          id_content,
          title,
          jenis,
          kategori,
          cover_image,
          created_at,
          id_author:users!content_id_author_fkey (user_id, username, pen_name, profile_image)
        `)
        .eq('status', 'published')
        .order('created_at', { ascending: false });

      if (!allError && allData) {
        // Parallel fetch untuk performa lebih baik
        const [saveResult, likeResult] = await Promise.all([
          supabase.from('content_saves').select('id_content'),
          supabase.from('content_likes').select('id_content, id_user')
        ]);
        
        // Count saves per content
        const bookmarkCounts: { [key: string]: number } = {};
        saveResult.data?.forEach((s) => {
          bookmarkCounts[s.id_content] = (bookmarkCounts[s.id_content] || 0) + 1;
        });
        setBookmarkCounts(bookmarkCounts);
        
        // Count likes per content
        const likeCounts: { [key: string]: number } = {};
        likeResult.data?.forEach((l) => {
          likeCounts[l.id_content] = (likeCounts[l.id_content] || 0) + 1;
        });
        setLikeCounts(likeCounts);
        
        // Attach counts to all content
        const contentWithCounts = allData.map(item => ({
          ...item,
          bookmarkCount: bookmarkCounts[item.id_content] || 0,
          likeCount: likeCounts[item.id_content] || 0
        }));
        setAllContent(contentWithCounts);
        
        // Yang Disarankan: Top 4 berdasarkan jumlah bookmark terbanyak
        const recommended = [...contentWithCounts]
          .sort((a, b) => b.bookmarkCount - a.bookmarkCount)
          .slice(0, 4);
        setRecommendedContent(recommended);
        
        // All recommended sorted for "Lihat semua"
        const allRecommended = [...contentWithCounts]
          .sort((a, b) => b.bookmarkCount - a.bookmarkCount);
        setAllRecommendedSorted(allRecommended);
        
        // Karya Terpopuler: Top 4 berdasarkan jumlah like terbanyak
        const popular = [...contentWithCounts]
          .sort((a, b) => b.likeCount - a.likeCount)
          .slice(0, 4);
        setTopPopularContent(popular);
        
        // All popular sorted for "Lihat semua"
        const allPopular = [...contentWithCounts]
          .sort((a, b) => b.likeCount - a.likeCount);
        setAllPopularSorted(allPopular);
        
        // Jenis Karya Terpopuler: Top 5 jenis dengan jumlah karya terbanyak
        const jenisCounts: { [key: string]: number } = {};
        allData.forEach((item: any) => {
          if (item.jenis) {
            jenisCounts[item.jenis] = (jenisCounts[item.jenis] || 0) + 1;
          }
        });
        const topJenis = Object.entries(jenisCounts)
          .map(([jenis, count]) => ({ jenis, count }))
          .sort((a: any, b: any) => b.count - a.count)
          .slice(0, 5);
        setTopJenisByCount(topJenis);
        
        // Karena kamu suka: Berdasarkan kategori yang paling banyak di-like oleh user ini
        // Section 'Karena Anda Menyukai' dihapus sesuai permintaan
      }
    } catch (error) {
      console.error('Error fetching content:', error);
    } finally {
      setLoading(false);
    }
  };

  const applyFilterLogic = () => {
    if (allContent.length === 0) return;
    
    let filtered = [...allContent];
    
    // Filter by Jenis
    if (selectedJenis !== 'Semua') {
      filtered = filtered.filter(item => item.jenis === selectedJenis);
    }
    
    // Filter by Kategori
    if (!selectedKategori.includes('Semua')) {
      filtered = filtered.filter(item => {
        const itemKategori = Array.isArray(item.kategori) ? item.kategori : [item.kategori];
        return selectedKategori.some(kat => itemKategori.includes(kat));
      });
    }
    
    setFilteredContent(filtered);
  };

  // Smart navigation based on user role (not ownership)
  const handleContentPress = (contentId: string, authorId: string) => {
    // If user is author (regardless of whose content it is)
    if (userRole === 'author') {
      navigation.navigate('ContentDetailAuthor1', { contentId });
    } else {
      // Reader viewing any content
      navigation.navigate('ContentDetailReader', { contentId });
    }
  };

  const handleSearch = async () => {
    if (searchQuery.trim() === '') {
      setSearching(false);
      return;
    }
    
    setSearching(true);
    try {
      // Search by title
      const { data: titleResults } = await supabase
        .from('content')
        .select(`
          id_content,
          title,
          jenis,
          kategori,
          cover_image,
          id_author:users (user_id, username, pen_name, profile_image)
        `)
        .eq('status', 'published')
        .ilike('title', `%${searchQuery}%`);
      
      // Search by author pen_name or username
      const { data: authorData } = await supabase
        .from('users')
        .select('user_id')
        .or(`pen_name.ilike.%${searchQuery}%,username.ilike.%${searchQuery}%`);
      
      const authorIds = authorData?.map(a => a.user_id) || [];
      
      let authorResults: any[] = [];
      if (authorIds.length > 0) {
        const { data: authorContent } = await supabase
          .from('content')
          .select(`
            id_content,
            title,
            jenis,
            kategori,
            cover_image,
            id_author:users (user_id, username, pen_name, profile_image)
          `)
          .eq('status', 'published')
          .in('id_author', authorIds);
        
        authorResults = authorContent || [];
      }
      
      // Combine and deduplicate results
      const combinedResults = [...(titleResults || []), ...authorResults];
      const uniqueResults = combinedResults.filter((item, index, self) =>
        index === self.findIndex((t) => t.id_content === item.id_content)
      );
      
      setFilteredContent(uniqueResults);
    } catch (error) {
      console.error('Error searching:', error);
    }
  };

  const handleFilterSearch = async () => {
    if (filterSearchQuery.trim() === '') {
      setSearching(false);
      applyFilterLogic();
      return;
    }
    
    setSearching(true);
    try {
      // Search only in filtered jenis
      let filtered = [...allContent];
      
      // Filter by Jenis first
      if (selectedJenis !== 'Semua') {
        filtered = filtered.filter(item => item.jenis === selectedJenis);
      }
      
      // Filter by Kategori
      if (!selectedKategori.includes('Semua')) {
        filtered = filtered.filter(item => {
          const itemKategori = Array.isArray(item.kategori) ? item.kategori : [item.kategori];
          return selectedKategori.some(kat => itemKategori.includes(kat));
        });
      }
      
      // Then filter by search query
      filtered = filtered.filter(item =>
        item.title.toLowerCase().includes(filterSearchQuery.toLowerCase()) ||
        (item.id_author?.pen_name && item.id_author.pen_name.toLowerCase().includes(filterSearchQuery.toLowerCase())) ||
        (item.id_author?.username && item.id_author.username.toLowerCase().includes(filterSearchQuery.toLowerCase()))
      );
      
      setFilteredContent(filtered);
    } catch (error) {
      console.error('Error searching:', error);
    }
  };

  const handleJenisSelect = (jenisName: string) => {
    setSelectedJenis(jenisName);
  };

  const handleKategoriSelect = (kategoriId: string) => {
    if (kategoriId === 'Semua') {
      setSelectedKategori(['Semua']);
    } else {
      // Remove 'Semua' if specific category is selected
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

  const toggleSidebar = () => {
    if (showFilter) {
      // Apply filter when closing sidebar
      applyFilterLogic();
      // Show filtered results if filter is not default
      if (selectedJenis !== 'Semua' || !selectedKategori.includes('Semua')) {
        setShowFilteredResults(true);
      } else {
        setShowFilteredResults(false);
      }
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

  const SCRIPTO_COLORS = {
    darkest: '#EF88AD',
    dark: '#A53860',
    primary: '#000000ff',
    light: '#3A0519',
  };

  const getJenisColor = (jenis: string): string => {
    const colorMap: { [key: string]: string } = {
      'Novel': '#A53860',
      'Cerpen': '#FF6B35',
      'Prosa': '#F7931E',
      'Puisi': '#FDC830',
      'Pantun': '#37B7C3',
      'Syair': '#088395',
      'Umum': '#71C9CE'
    };
    return colorMap[jenis] || '#888888';
  };

  const navigateToSorted = (sortType: 'bookmarks' | 'likes') => {
    // Navigate dengan semua karya yang sudah di-sort
    const sortedContent = sortType === 'bookmarks' ? recommendedContent : topPopularContent;
    // Untuk sekarang navigate ke LibrarySearch dengan flag untuk sorting
    navigation.navigate('LibrarySearch', { 
      jenis: 'Semua', 
      kategori: ['Semua']
    });
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}> 
      {/* Modern Header with Gradient */}
      <LinearGradient
        colors={isDarkMode ? ['#A53860', '#7A2848'] : ['#A53860', '#C44569']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.header}
      >
        <View style={styles.headerContent}>
          <TouchableOpacity onPress={toggleSidebar} style={styles.hamburgerButton}>
            <Ionicons name="menu" size={28} color="#FFF" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Perpustakaan</Text>
          <View style={styles.headerIcons}>
            <TouchableOpacity
              style={styles.headerIconButton}
              onPress={() => {
                if (userId) {
                  navigation.navigate('LibraryLiked');
                } else {
                  Alert.alert('Login Required', 'Silakan login untuk melihat karya yang disukai');
                }
              }}
            >
              <Ionicons name="heart" size={24} color="#FFF" />
              {userId && userLikedCount > 0 && (
                <View style={styles.badge}>
                  <Text style={styles.badgeText}>{userLikedCount > 99 ? '99+' : userLikedCount}</Text>
                </View>
              )}
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.headerIconButton}
              onPress={() => {
                if (userId) {
                  navigation.navigate('LibrarySaved');
                } else {
                  Alert.alert('Login Required', 'Silakan login untuk melihat karya yang disimpan');
                }
              }}
            >
              <Ionicons name="bookmark" size={24} color="#FFF" />
              {userId && userSavedCount > 0 && (
                <View style={styles.badge}>
                  <Text style={styles.badgeText}>{userSavedCount > 99 ? '99+' : userSavedCount}</Text>
                </View>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </LinearGradient>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Search Bar */}
        <View style={styles.searchSection}>
          {showFilteredResults ? (
            <SearchWithHistory
              placeholder={`Cari ${selectedJenis !== 'Semua' ? selectedJenis : 'Karya'} terbaikmu di sini..`}
              value={filterSearchQuery}
              onChangeText={setFilterSearchQuery}
              storageKey={`@library_search_history_${selectedJenis}`}
              isDark={theme.background === COLORS.darkest}
            />
          ) : (
            <SearchWithHistory
              placeholder="Cari Karya terbaikmu disini.."
              value={searchQuery}
              onChangeText={setSearchQuery}
              storageKey="@library_search_history"
              isDark={theme.background === COLORS.darkest}
            />
          )}
        </View>

        {loading ? (
          <ActivityIndicator size="large" color="#A53860" style={{ marginTop: 40 }} />
        ) : searching && searchQuery.trim() !== '' ? (
          /* Search Results */
          <View style={styles.contentSection}>
            <Text style={styles.sectionTitleOrange}>Hasil Pencarian</Text>
            {filteredContent.length > 0 ? (
              <View style={styles.allContentGrid}>
                {filteredContent.map((item) => (
                  <TouchableOpacity
                    key={item.id_content}
                    style={styles.bookCardGrid}
                    onPress={() => handleContentPress(item.id_content, item.id_author)}
                  >
                    {item.cover_image ? (
                      <Image source={{ uri: item.cover_image }} style={styles.bookCoverGrid} />
                    ) : (
                      <View style={[styles.bookCoverGrid, styles.bookCoverPlaceholder]}>
                        <Ionicons name="book" size={40} color="#999" />
                      </View>
                    )}
                    <Text style={styles.bookTitle} numberOfLines={2}>{item.title}</Text>
                    <Text style={styles.bookAuthor} numberOfLines={1}>
                      {item.id_author?.pen_name || item.id_author?.username || 'Unknown'}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            ) : (
              <Text style={{ textAlign: 'center', marginTop: 20, color: '#666' }}>Tidak ada hasil</Text>
            )}
          </View>
        ) : showFilteredResults ? (
          /* Filtered Results */
          <>
            <View style={styles.contentSection}>
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitleOrange}>
                  Hasil Filter: {selectedJenis !== 'Semua' ? selectedJenis : 'Semua Jenis'}
                  {!selectedKategori.includes('Semua') && ` - ${selectedKategori.join(', ')}`}
                </Text>
                <TouchableOpacity onPress={() => {
                  setSelectedJenis('Semua');
                  setSelectedKategori(['Semua']);
                  setShowFilteredResults(false);
                  applyFilterLogic();
                }}>
                  <Text style={[styles.seeAllText, { color: '#FF6B35' }]}>Reset</Text>
                </TouchableOpacity>
              </View>
              <View style={styles.allContentGrid}>
                {filteredContent.map((item) => (
                  <TouchableOpacity
                    key={item.id_content}
                    style={styles.bookCardGrid}
                    onPress={() => handleContentPress(item.id_content, item.id_author)}
                  >
                    {item.cover_image ? (
                      <Image source={{ uri: item.cover_image }} style={styles.bookCoverGrid} />
                    ) : (
                      <View style={[styles.bookCoverGrid, styles.bookCoverPlaceholder]}>
                        <Ionicons name="book" size={40} color="#999" />
                      </View>
                    )}
                    <Text style={styles.bookTitle} numberOfLines={2}>{item.title}</Text>
                    <Text style={styles.bookAuthor} numberOfLines={1}>
                      {item.id_author?.pen_name || item.id_author?.username || 'Unknown'}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
              {filteredContent.length === 0 && (
                <Text style={{ textAlign: 'center', marginTop: 20, color: '#666' }}>
                  Tidak ada karya yang sesuai dengan filter
                </Text>
              )}
            </View>
          </>
        ) : (
          <>
            {/* Yang Disarankan Section */}
            <View style={styles.contentSection}>
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitleOrange}>Yang Disarankan</Text>
                <TouchableOpacity onPress={() => setShowAllRecommended(!showAllRecommended)}>
                  <Text style={[styles.seeAllText, { color: '#FF6B35' }]}>
                    {showAllRecommended ? 'Tutup' : 'Lihat semua'}
                  </Text>
                </TouchableOpacity>
              </View>
              {showAllRecommended ? (
                <View style={styles.allContentGrid}>
                  {allRecommendedSorted.map((item) => (
                    <TouchableOpacity
                      key={item.id_content}
                      style={styles.bookCardGrid}
                      onPress={() => handleContentPress(item.id_content, item.id_author)}
                    >
                      {item.cover_image ? (
                        <Image source={{ uri: item.cover_image }} style={styles.bookCoverGrid} />
                      ) : (
                        <View style={[styles.bookCoverGrid, styles.bookCoverPlaceholder]}>
                          <Ionicons name="book" size={40} color="#999" />
                        </View>
                      )}
                      <Text style={styles.bookTitle} numberOfLines={2}>{item.title}</Text>
                      <Text style={styles.bookAuthor} numberOfLines={1}>
                        {item.id_author?.pen_name || item.id_author?.username || 'Unknown'}
                      </Text>
                      {userId && (
                        <Text style={styles.bookStats}>📚 {item.bookmarkCount || 0} simpan</Text>
                      )}
                    </TouchableOpacity>
                  ))}
                </View>
              ) : (
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.horizontalScroll}>
                  {recommendedContent.map((item) => (
                    <TouchableOpacity
                      key={item.id_content}
                      style={styles.bookCard}
                      onPress={() => handleContentPress(item.id_content, item.id_author)}
                    >
                      {item.cover_image ? (
                        <Image source={{ uri: item.cover_image }} style={styles.bookCover} />
                      ) : (
                        <View style={[styles.bookCover, styles.bookCoverPlaceholder]}>
                          <Ionicons name="book" size={40} color="#999" />
                        </View>
                      )}
                      <Text style={styles.bookTitle} numberOfLines={2}>{item.title}</Text>
                      <Text style={styles.bookAuthor} numberOfLines={1}>
                        {item.id_author?.pen_name || item.id_author?.username || 'Unknown'}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              )}
            </View>

            {/* Karya Terpopuler Section */}
            <View style={styles.contentSection}>
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitleOrange}>Karya Terpopuler</Text>
                <TouchableOpacity onPress={() => setShowAllPopular(!showAllPopular)}>
                  <Text style={[styles.seeAllText, { color: '#FF6B35' }]}>
                    {showAllPopular ? 'Tutup' : 'Lihat semua'}
                  </Text>
                </TouchableOpacity>
              </View>
              {showAllPopular ? (
                <View style={styles.allContentGrid}>
                  {allPopularSorted.map((item) => (
                    <TouchableOpacity
                      key={item.id_content}
                      style={styles.bookCardGrid}
                      onPress={() => handleContentPress(item.id_content, item.id_author)}
                    >
                      {item.cover_image ? (
                        <Image source={{ uri: item.cover_image }} style={styles.bookCoverGrid} />
                      ) : (
                        <View style={[styles.bookCoverGrid, styles.bookCoverPlaceholder]}>
                          <Ionicons name="book" size={40} color="#999" />
                        </View>
                      )}
                      <Text style={styles.bookTitle} numberOfLines={2}>{item.title}</Text>
                      <Text style={styles.bookAuthor} numberOfLines={1}>
                        {item.id_author?.pen_name || item.id_author?.username || 'Unknown'}
                      </Text>
                      <Text style={styles.bookStats}>❤️ {item.likeCount || 0} suka</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              ) : (
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.horizontalScroll}>
                  {topPopularContent.map((item) => (
                    <TouchableOpacity
                      key={item.id_content}
                      style={styles.bookCard}
                      onPress={() => handleContentPress(item.id_content, item.id_author)}
                    >
                      {item.cover_image ? (
                        <Image source={{ uri: item.cover_image }} style={styles.bookCover} />
                      ) : (
                        <View style={[styles.bookCover, styles.bookCoverPlaceholder]}>
                          <Ionicons name="book" size={40} color="#999" />
                        </View>
                      )}
                      <Text style={styles.bookTitle} numberOfLines={2}>{item.title}</Text>
                      <Text style={styles.bookAuthor} numberOfLines={1}>
                        {item.id_author?.pen_name || item.id_author?.username || 'Unknown'}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              )}
            </View>

            {/* Jenis Karya Terpopuler */}
            <View style={styles.contentSection}>
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitleOrange}>Jenis Karya Terpopuler</Text>
              </View>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.horizontalScroll}>
                {topJenisByCount.map((item, index) => (
                  <TouchableOpacity
                    key={item.jenis}
                    style={[styles.jenisCard, { backgroundColor: getJenisColor(item.jenis) }]}
                    onPress={() => setExpandedJenis(expandedJenis === item.jenis ? null : item.jenis)}
                  >
                    <Text style={styles.jenisCardRank}>{index + 1}</Text>
                    <Text style={styles.jenisCardName}>{item.jenis}</Text>
                    <Text style={styles.jenisCardCount}>{item.count} karya</Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
              {expandedJenis && (
                <View style={styles.expandedJenisContent}>
                  <View style={styles.expandedJenisHeader}>
                    <Text style={styles.expandedJenisTitle}>{expandedJenis}</Text>
                    <TouchableOpacity onPress={() => setExpandedJenis(null)}>
                      <Ionicons name="close-circle" size={24} color="#A53860" />
                    </TouchableOpacity>
                  </View>
                  <View style={styles.allContentGrid}>
                    {allContent
                      .filter(item => item.jenis === expandedJenis)
                      .map((item) => (
                        <TouchableOpacity
                          key={item.id_content}
                          style={styles.bookCardGrid}
                          onPress={() => handleContentPress(item.id_content, item.id_author)}
                        >
                          {item.cover_image ? (
                            <Image source={{ uri: item.cover_image }} style={styles.bookCoverGrid} />
                          ) : (
                            <View style={[styles.bookCoverGrid, styles.bookCoverPlaceholder]}>
                              <Ionicons name="book" size={32} color="#999" />
                            </View>
                          )}
                          <Text style={styles.bookTitle} numberOfLines={2}>{item.title}</Text>
                          <Text style={styles.bookAuthor} numberOfLines={1}>
                            {item.id_author?.pen_name || item.id_author?.username || 'Unknown'}
                          </Text>
                          {userId && (
                            <Text style={styles.bookStats}>
                              📚 {item.bookmarkCount || 0} simpan • ❤️ {item.likeCount || 0} suka
                            </Text>
                          )}
                        </TouchableOpacity>
                      ))}
                  </View>
                </View>
              )}
            </View>

            {/* Category Sections (Karena kamu suka...) */}
            {Object.keys(contentByCategory).length > 0 && Object.keys(contentByCategory).map((category) => {
              const categoryContent = contentByCategory[category].slice(0, 4);
              return (
                <View key={category} style={styles.contentSection}>
                  <View style={styles.sectionHeader}>
                    <Text style={styles.sectionTitleOrange}>Karena kamu suka {category}</Text>
                    <TouchableOpacity onPress={() => navigation.navigate('LibrarySearch', { jenis: 'Semua', kategori: [category] })}>
                      <Text style={[styles.seeAllText, { color: '#FF6B35' }]}>Lihat semua</Text>
                    </TouchableOpacity>
                  </View>
                  <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.horizontalScroll}>
                    {categoryContent.map((item: any) => (
                      <TouchableOpacity
                        key={item.id_content}
                        style={styles.bookCard}
                        onPress={() => handleContentPress(item.id_content, item.id_author)}
                      >
                        {item.cover_image ? (
                          <Image source={{ uri: item.cover_image }} style={styles.bookCover} />
                        ) : (
                          <View style={[styles.bookCover, styles.bookCoverPlaceholder]}>
                            <Ionicons name="book" size={40} color="#999" />
                          </View>
                        )}
                        <Text style={styles.bookTitle} numberOfLines={2}>{item.title}</Text>
                        <Text style={styles.bookAuthor} numberOfLines={1}>
                          {item.id_author?.pen_name || item.id_author?.username || 'Unknown'}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </ScrollView>
                </View>
              );
            })}

            {/* Semua Karya Section */}
            <View style={styles.contentSection}>
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitleOrange}>Semua Karya</Text>
                <TouchableOpacity onPress={() => navigation.navigate('LibrarySearch', { jenis: 'Semua', kategori: ['Semua'] })}>
                  <Text style={[styles.seeAllText, { color: '#FF6B35' }]}>Lihat semua</Text>
                </TouchableOpacity>
              </View>
              <View style={styles.allContentGrid}>
                {allContent.slice(0, 9).map((item) => (
                  <TouchableOpacity
                    key={item.id_content}
                    style={styles.bookCardGrid}
                    onPress={() => handleContentPress(item.id_content, item.id_author)}
                  >
                    {item.cover_image ? (
                      <Image source={{ uri: item.cover_image }} style={styles.bookCoverGrid} />
                    ) : (
                      <View style={[styles.bookCoverGrid, styles.bookCoverPlaceholder]}>
                        <Ionicons name="book" size={40} color="#999" />
                      </View>
                    )}
                    <Text style={styles.bookTitle} numberOfLines={2}>{item.title}</Text>
                    <Text style={styles.bookAuthor} numberOfLines={1}>
                      {item.id_author?.pen_name || item.id_author?.username || 'Unknown'}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          </>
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
                outputRange: [-300, 0]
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

          {/* Apply Filter Button */}
          <TouchableOpacity
            style={styles.applyFilterButton}
            onPress={toggleSidebar}
          >
            <Ionicons name="search" size={20} color="#fff" style={{ marginRight: 8 }} />
            <Text style={styles.applyFilterText}>Jelajah</Text>
          </TouchableOpacity>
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

// Helper function removed since we have getJenisColor in component
const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingTop: 50,
    paddingBottom: 20,
    paddingHorizontal: 20,
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#FFF',
    letterSpacing: 0.5,
  },
  hamburgerButton: {
    padding: 5,
  },
  headerIcons: {
    flexDirection: 'row',
    gap: 12,
  },
  headerIconButton: {
    padding: 5,
    position: 'relative',
  },
  scrollContent: {
    padding: 16,
    paddingTop: 16,
    paddingBottom: 100,
  },
  searchSection: {
    marginBottom: 16,
  },
  contentSection: {
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitleOrange: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#A53860',
  },
  seeAllText: {
    fontSize: 14,
    color: '#A53860',
    fontWeight: '600',
  },
  horizontalScroll: {
    paddingRight: 16,
  },
  bookCard: {
    width: 110,
    marginRight: 12,
  },
  bookCardGrid: {
    width: '31.5%',
    marginBottom: 12,
  },
  bookCover: {
    width: 110,
    height: 160,
    borderRadius: 8,
    backgroundColor: '#f0f0f0',
    marginBottom: 8,
  },
  bookCoverGrid: {
    width: '100%',
    aspectRatio: 2/3,
    borderRadius: 8,
    backgroundColor: '#f0f0f0',
    marginBottom: 8,
  },
  bookCoverPlaceholder: {
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#e0e0e0',
  },
  bookTitle: {
    fontSize: 12,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  bookAuthor: {
    fontSize: 10,
    color: '#666',
  },
  bookStats: {
    fontSize: 10,
    color: '#A53860',
    fontWeight: '600',
    marginTop: 4,
  },
  allContentGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'flex-start',
    marginTop: 8,
    gap: 8,
  },
  jenisCard: {
    width: 140,
    height: 100,
    borderRadius: 12,
    marginRight: 12,
    padding: 12,
    justifyContent: 'space-between',
  },
  jenisCardRank: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#fff',
  },
  jenisCardName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#fff',
  },
  jenisCardCount: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.9)',
  },
  sidebar: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: 280,
    backgroundColor: '#fff',
    shadowColor: '#000',
    shadowOffset: { width: 2, height: 0 },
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
  applyFilterButton: {
    flexDirection: 'row',
    backgroundColor: '#A53860',
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 12,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
  },
  badge: {
    position: 'absolute',
    top: -4,
    right: -4,
    backgroundColor: '#FF3B30',
    borderRadius: 10,
    minWidth: 20,
    height: 20,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 6,
  },
  badgeText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: 'bold',
  },
  applyFilterText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#fff',
  },
  expandedJenisContent: {
    marginTop: 16,
    padding: 12,
    backgroundColor: '#f9f9f9',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(165, 56, 96, 0.2)',
  },
  expandedJenisHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  expandedJenisTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#A53860',
  },
});
export default LibraryReaderScreen;

