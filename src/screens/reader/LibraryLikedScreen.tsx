import React, { useState, useContext, useEffect, useRef } from 'react';
import { Animated, View, Text, StyleSheet, TouchableOpacity, ScrollView, Dimensions, ActivityIndicator, Image, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { supabase } from '../../services/supabase';
import { ThemeContext } from '../../context/ThemeContext';
import SearchWithHistory from '../../components/SearchWithHistory';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { LibraryStackParamList } from '../../navigation/LibraryStackNavigator';

const { width } = Dimensions.get('window');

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

type Navigation = NativeStackNavigationProp<LibraryStackParamList, 'LibraryHome'>;

interface LibraryLikedScreenProps {
  navigation: Navigation;
}

const LibraryLikedScreen: React.FC<LibraryLikedScreenProps> = ({ navigation }) => {
  const { theme, isDarkMode } = useContext(ThemeContext) || {};
  const isDark = isDarkMode || false;
  const [selectedJenis, setSelectedJenis] = useState<string>('Semua');
  const [selectedKategori, setSelectedKategori] = useState<string[]>(['Semua']);
  const [showFilter, setShowFilter] = useState(false);
  const filterAnim = useRef(new Animated.Value(0)).current;
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [likedContent, setLikedContent] = useState<any[]>([]);
  const [filteredContent, setFilteredContent] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchLikedContent();
  }, []);

  useEffect(() => {
    applyFilter();
  }, [selectedJenis, selectedKategori, likedContent]);

  useEffect(() => {
    handleSearch();
  }, [searchQuery]);

  const fetchLikedContent = async () => {
    setLoading(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      // Get user's liked content
      const { data: likes } = await supabase
        .from('content_likes')
        .select('id_content')
        .eq('id_user', user.id);

      if (!likes || likes.length === 0) {
        setLikedContent([]);
        setFilteredContent([]);
        setLoading(false);
        return;
      }

      const likedIds = likes.map(l => l.id_content);

      // Fetch content details
      const { data: content } = await supabase
        .from('content')
        .select(`
          id_content,
          title,
          jenis,
          kategori,
          cover_image,
          id_author:users (user_id, username, pen_name, profile_image)
        `)
        .in('id_content', likedIds)
        .eq('status', 'published');

      // Get likes and saves count
      const { data: saveData } = await supabase
        .from('content_saves')
        .select('id_content');

      const { data: likeData } = await supabase
        .from('content_likes')
        .select('id_content');

      const saveCounts: { [key: string]: number } = {};
      saveData?.forEach((s) => {
        saveCounts[s.id_content] = (saveCounts[s.id_content] || 0) + 1;
      });

      const likeCounts: { [key: string]: number } = {};
      likeData?.forEach((l) => {
        likeCounts[l.id_content] = (likeCounts[l.id_content] || 0) + 1;
      });

      const contentWithCounts = (content || []).map(item => ({
        ...item,
        bookmarkCount: saveCounts[item.id_content] || 0,
        likeCount: likeCounts[item.id_content] || 0
      }));

      setLikedContent(contentWithCounts);
      setFilteredContent(contentWithCounts);
    } catch (error) {
      console.error('Error fetching liked content:', error);
    } finally {
      setLoading(false);
    }
  };

  const applyFilter = () => {
    if (likedContent.length === 0) return;

    let filtered = [...likedContent];

    if (selectedJenis !== 'Semua') {
      filtered = filtered.filter(item => item.jenis === selectedJenis);
    }

    if (!selectedKategori.includes('Semua')) {
      filtered = filtered.filter(item => {
        const itemKategori = Array.isArray(item.kategori) ? item.kategori : [item.kategori];
        return selectedKategori.some(kat => itemKategori.includes(kat));
      });
    }

    setFilteredContent(filtered);
  };

  const handleSearch = () => {
    if (searchQuery.trim() === '') {
      applyFilter();
      return;
    }

    let filtered = [...likedContent];

    if (selectedJenis !== 'Semua') {
      filtered = filtered.filter(item => item.jenis === selectedJenis);
    }

    if (!selectedKategori.includes('Semua')) {
      filtered = filtered.filter(item => {
        const itemKategori = Array.isArray(item.kategori) ? item.kategori : [item.kategori];
        return selectedKategori.some(kat => itemKategori.includes(kat));
      });
    }

    filtered = filtered.filter(item =>
      item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (item.id_author?.pen_name && item.id_author.pen_name.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (item.id_author?.username && item.id_author.username.toLowerCase().includes(searchQuery.toLowerCase()))
    );

    setFilteredContent(filtered);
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

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      {/* Header Simple */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={28} color="#A53860" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Karya Disukai</Text>
        <TouchableOpacity onPress={toggleSidebar} style={styles.filterButton}>
          <Ionicons name="options" size={28} color="#A53860" />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Search Bar */}
        <View style={styles.searchSection}>
          <SearchWithHistory
            placeholder={`Cari ${selectedJenis !== 'Semua' ? selectedJenis : 'karya'} yang disukai...`}
            value={searchQuery}
            onChangeText={setSearchQuery}
            storageKey="@library_liked_search"
            isDark={false}
          />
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

        {loading ? (
          <ActivityIndicator size="large" color="#A53860" style={{ marginTop: 40 }} />
        ) : filteredContent.length > 0 ? (
          <View style={styles.allContentGrid}>
            {filteredContent.map((item) => (
              <TouchableOpacity
                key={item.id_content}
                style={styles.bookCardGrid}
                onPress={() => navigation.navigate('ContentDetailReader', { contentId: item.id_content })}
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
                <Text style={styles.bookStats}>
                  📚 {item.bookmarkCount || 0} simpan • ❤️ {item.likeCount || 0} suka
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        ) : (
          <View style={styles.emptyState}>
            <Ionicons name="heart-outline" size={80} color="#ccc" />
            <Text style={styles.emptyText}>
              {searchQuery.trim() !== '' || selectedJenis !== 'Semua' || !selectedKategori.includes('Semua')
                ? 'Tidak ada karya yang sesuai'
                : 'Belum ada karya yang disukai'}
            </Text>
          </View>
        )}
      </ScrollView>

      {/* Sidebar Filter */}
      <Animated.View
        style={[
          styles.sidebar,
          {
            backgroundColor: isDark ? '#000' : '#fff',
            transform: [{
              translateX: filterAnim.interpolate({
                inputRange: [0, 1],
                outputRange: [300, 0]
              })
            }]
          }
        ]}
      >
        <View style={[styles.sidebarHeader, { backgroundColor: isDark ? '#000' : '#fff', borderBottomColor: isDark ? '#333' : '#e0e0e0' }]}>
          <Text style={[styles.sidebarTitle, { color: isDark ? theme.text : '#333' }]}>Filter Karya</Text>
          <TouchableOpacity onPress={toggleSidebar}>
            <Ionicons name="close" size={28} color={isDark ? theme.accent : '#A53860'} />
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.sidebarContent} showsVerticalScrollIndicator={false}>
          {/* Jenis Filter */}
          <View style={styles.filterGroup}>
            <Text style={[styles.filterGroupTitle, { color: isDark ? theme.text : '#333' }]}>Jenis Karya</Text>
            <View style={styles.filterOptions}>
              {JENIS_LIST.map((jenis) => (
                <TouchableOpacity
                  key={jenis.name}
                  style={[
                    styles.filterChip,
                    {
                      backgroundColor: selectedJenis === jenis.name ? jenis.color : (isDark ? '#222' : '#fff'),
                      borderColor: selectedJenis === jenis.name ? jenis.color : (isDark ? '#444' : '#ddd')
                    }
                  ]}
                  onPress={() => handleJenisSelect(jenis.name)}
                >
                  <Text style={[
                    styles.filterChipText,
                    { color: selectedJenis === jenis.name ? '#fff' : (isDark ? theme.text : '#333') }
                  ]}>
                    {jenis.name}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Kategori Filter */}
          <View style={styles.filterGroup}>
            <Text style={[styles.filterGroupTitle, { color: isDark ? theme.text : '#333' }]}>Kategori</Text>
            <Text style={[styles.filterGroupSubtitle, { color: isDark ? theme.accent : '#666' }]}>Maksimal 3 kategori</Text>
            <View style={styles.filterOptions}>
              {KATEGORI_LIST.map((kategori) => {
                const isSelected = selectedKategori.includes(kategori.name);
                return (
                  <TouchableOpacity
                    key={kategori.id}
                    style={[
                      styles.filterChip,
                      {
                        backgroundColor: isSelected ? kategori.color : (isDark ? '#222' : '#fff'),
                        borderColor: isSelected ? kategori.color : (isDark ? '#444' : '#ddd')
                      }
                    ]}
                    onPress={() => handleKategoriSelect(kategori.name)}
                  >
                    <Text style={[
                      styles.filterChipText,
                      { color: isSelected ? '#fff' : (isDark ? theme.text : '#333') }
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
    backgroundColor: '#fff',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 50,
    paddingBottom: 20,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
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
  scrollContent: {
    padding: 16,
    paddingBottom: 100,
  },
  searchSection: {
    marginBottom: 16,
  },
  filterIndicator: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#FFF3E0',
    padding: 12,
    borderRadius: 8,
    marginBottom: 16,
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
  allContentGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'flex-start',
    gap: 8,
  },
  bookCardGrid: {
    width: '31.5%',
    marginBottom: 12,
  },
  bookCoverGrid: {
    width: '100%',
    aspectRatio: 2 / 3,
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
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 100,
  },
  emptyText: {
    fontSize: 16,
    color: '#999',
    marginTop: 16,
    textAlign: 'center',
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

export default LibraryLikedScreen;
