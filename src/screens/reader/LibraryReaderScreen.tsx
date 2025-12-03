import React, { useState, useContext, useEffect, useRef } from 'react';
import { Animated } from 'react-native';
import {View, Text, StyleSheet, TouchableOpacity, ScrollView, Dimensions, Alert, ActivityIndicator, Image} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { supabase } from '../../services/supabase';
import { ThemeContext } from '../../context/ThemeContext';
import SearchWithHistory from '../../components/SearchWithHistory';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { LibraryStackParamList } from '../../navigation/LibraryStackNavigator';

const { width } = Dimensions.get('window');
const JENIS_CARD_WIDTH = (width - 48) / 2;
const KATEGORI_CARD_WIDTH = (width - 60) / 3;

const JENIS_LIST = [
  { name: 'Novel', color: '#9E335E' },
  { name: 'Cerpen', color: '#6A5ACD' },
  { name: 'Prosa', color: '#FFB5A7' },
  { name: 'Puisi', color: '#81C784' },
  { name: 'Pantun', color: '#FFD700' },
  { name: 'Syair', color: '#008080' },
  { name: 'Umum', color: '#C39BD3' },
];

const KATEGORI_LIST = [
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
  const { theme, COLORS } = useContext(ThemeContext) || {};
  const [selectedJenis, setSelectedJenis] = useState<string>('');
  const [selectedKategori, setSelectedKategori] = useState<string[]>([]);
  const [showFilter, setShowFilter] = useState(false);
  const filterAnim = useRef(new Animated.Value(0)).current;
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [allContent, setAllContent] = useState<any[]>([]);
  const [recommendedContent, setRecommendedContent] = useState<any[]>([]);
  const [topPopularContent, setTopPopularContent] = useState<any[]>([]);
  const [contentByCategory, setContentByCategory] = useState<any>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAllContent();
  }, []);

  const fetchAllContent = async () => {
    setLoading(true);
    try {
      // Fetch all published content
      const { data: allData, error: allError } = await supabase
        .from('content')
        .select(`*, id_author:users (user_id, username, pen_name, profile_image)`)
        .eq('status', 'published')
        .order('created_at', { ascending: false });

      if (!allError && allData) {
        setAllContent(allData);
        
        // Recommended: latest 4 content
        setRecommendedContent(allData.slice(0, 4));
        
        // Top Popular: based on view count or created_at (top 4)
        const popular = [...allData]
          .sort((a, b) => (b.view_count || 0) - (a.view_count || 0))
          .slice(0, 4);
        setTopPopularContent(popular);
        
        // Group by category (first category if multiple)
        const categoryGroups: any = {};
        allData.forEach((content) => {
          const categories = Array.isArray(content.kategori) ? content.kategori : [content.kategori];
          const firstCategory = categories[0];
          if (firstCategory) {
            if (!categoryGroups[firstCategory]) {
              categoryGroups[firstCategory] = [];
            }
            categoryGroups[firstCategory].push(content);
          }
        });
        setContentByCategory(categoryGroups);
      }
    } catch (error) {
      console.error('Error fetching content:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleJenisSelect = (jenisName: string) => {
    setSelectedJenis(jenisName);
  };

  const handleKategoriSelect = (kategoriId: string) => {
    if (selectedKategori.includes(kategoriId)) {
      setSelectedKategori(selectedKategori.filter((g) => g !== kategoriId));
    } else {
      if (selectedKategori.length < 3) {
        setSelectedKategori([...selectedKategori, kategoriId]);
      } else {
        Alert.alert('Maksimal 3 Kategori', 'Anda hanya bisa memilih maksimal 3 kategori');
      }
    }
  };

  const applyFilter = () => {
    if (!selectedJenis) {
      Alert.alert('Pilih Jenis', 'Silakan pilih minimal 1 jenis terlebih dahulu');
      return;
    }
    if (selectedKategori.length === 0) {
      Alert.alert('Pilih Kategori', 'Silakan pilih minimal 1 kategori');
      return;
    }
    setShowFilter(false);
    Animated.timing(filterAnim, {
      toValue: 0,
      duration: 250,
      useNativeDriver: true,
    }).start();
    navigation.navigate('LibrarySearch', {
      jenis: selectedJenis,
      kategori: selectedKategori,
    });
  };

  const SCRIPTO_COLORS = {
    darkest: '#EF88AD',
    dark: '#A53860',
    primary: '#000000ff',
    light: '#3A0519',
  };

  const getKategoriColor = (kategori: string) => {
    const kategoriObj = KATEGORI_LIST.find(k => k.name === kategori);
    return kategoriObj?.color || '#A53860';
  };

  const getJenisColor = (jenis: string) => {
    const jenisObj = JENIS_LIST.find(j => j.name === jenis);
    return jenisObj?.color || '#e8a4c0ff';
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}> 
      {/* Header with Scripto Logo and Saved Icon */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Scripto</Text>
        <TouchableOpacity
          style={styles.savedButton}
          onPress={() => {
            Alert.alert('Daftar Bacaan Tersimpan', 'Fitur ini akan menampilkan karya yang Anda simpan');
          }}
        >
          <Ionicons name="bookmark" size={24} color="#A53860" />
        </TouchableOpacity>
      </View>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Search Bar */}
        <View style={styles.searchSection}>
          <SearchWithHistory
            placeholder="Cari Novel terbaikmu disini.."
            value={searchQuery}
            onChangeText={setSearchQuery}
            storageKey="@library_search_history"
            isDark={theme.background === COLORS.darkest}
          />
        </View>

        {loading ? (
          <ActivityIndicator size="large" color="#A53860" style={{ marginTop: 40 }} />
        ) : (
          <>
            {/* Recommended Section */}
            <View style={styles.contentSection}>
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitleOrange}>Recommended</Text>
                <TouchableOpacity>
                  <Text style={styles.seeAllText}>Lihat semua</Text>
                </TouchableOpacity>
              </View>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.horizontalScroll}>
                {recommendedContent.map((item) => (
                  <TouchableOpacity
                    key={item.id_content}
                    style={styles.bookCard}
                    onPress={() => navigation.navigate('ContentDetailReader', { contentId: item.id_content })}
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

            {/* Buku Terpopuler Section */}
            <View style={styles.contentSection}>
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitleOrange}>Buku Terpopuler</Text>
                <TouchableOpacity>
                  <Text style={styles.seeAllText}>Lihat semua</Text>
                </TouchableOpacity>
              </View>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.horizontalScroll}>
                {topPopularContent.map((item) => (
                  <TouchableOpacity
                    key={item.id_content}
                    style={styles.bookCard}
                    onPress={() => navigation.navigate('ContentDetailReader', { contentId: item.id_content })}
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

            {/* Category Sections */}
            {Object.keys(contentByCategory).slice(0, 3).map((category) => {
              const categoryData = KATEGORI_LIST.find(k => k.id === category);
              const categoryContent = contentByCategory[category].slice(0, 4);
              return (
                <View key={category} style={styles.contentSection}>
                  <View style={styles.sectionHeader}>
                    <Text style={styles.sectionTitleOrange}>Karena kamu suka {category}</Text>
                    <TouchableOpacity>
                      <Text style={styles.seeAllText}>Lihat semua</Text>
                    </TouchableOpacity>
                  </View>
                  <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.horizontalScroll}>
                    {categoryContent.map((item: any) => (
                      <TouchableOpacity
                        key={item.id_content}
                        style={styles.bookCard}
                        onPress={() => navigation.navigate('ContentDetailReader', { contentId: item.id_content })}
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
          </>
        )}

        {/* Floating Filter Button */}
        <TouchableOpacity
          style={styles.floatingFilterButton}
          onPress={() => {
            setShowFilter(true);
            Animated.timing(filterAnim, {
              toValue: 1,
              duration: 250,
              useNativeDriver: true,
            }).start();
          }}
        >
          <Ionicons name="options" size={28} color="#FFF" />
        </TouchableOpacity>

        {/* Filter Modal */}
        {showFilter && (
          <Animated.View style={[styles.filterModal, { opacity: filterAnim }]}>
            <View style={styles.filterModalContent}>
              <View style={styles.filterModalHeader}>
                <Text style={styles.filterModalTitle}>Filter Karya</Text>
                <TouchableOpacity onPress={() => {
                  setShowFilter(false);
                  Animated.timing(filterAnim, {
                    toValue: 0,
                    duration: 250,
                    useNativeDriver: true,
                  }).start();
                }}>
                  <Ionicons name="close" size={28} color="#000" />
                </TouchableOpacity>
              </View>
              
              <ScrollView showsVerticalScrollIndicator={false}>
                {/* Jenis Filter */}
                <Text style={styles.filterLabel}>Pilih Jenis</Text>
                <View style={styles.filterGrid}>
                  {JENIS_LIST.map((jenis) => (
                    <TouchableOpacity
                      key={jenis.name}
                      style={[
                        styles.filterChip,
                        { backgroundColor: jenis.color },
                        selectedJenis === jenis.name && styles.filterChipSelected,
                      ]}
                      onPress={() => handleJenisSelect(jenis.name)}
                    >
                      <Text style={styles.filterChipText}>{jenis.name}</Text>
                      {selectedJenis === jenis.name && (
                        <Ionicons name="checkmark-circle" size={18} color="#FFF" style={{ marginLeft: 4 }} />
                      )}
                    </TouchableOpacity>
                  ))}
                </View>

                {/* Kategori Filter */}
                <Text style={styles.filterLabel}>Pilih Kategori (Max 3)</Text>
                <View style={styles.filterGrid}>
                  {KATEGORI_LIST.map((kategori) => (
                    <TouchableOpacity
                      key={kategori.id}
                      style={[
                        styles.filterChip,
                        { backgroundColor: kategori.color },
                        selectedKategori.includes(kategori.id) && styles.filterChipSelected,
                      ]}
                      onPress={() => handleKategoriSelect(kategori.id)}
                    >
                      <Ionicons name={kategori.icon as any} size={16} color="#FFF" />
                      <Text style={[styles.filterChipText, { marginLeft: 6 }]}>{kategori.name}</Text>
                      {selectedKategori.includes(kategori.id) && (
                        <Ionicons name="checkmark-circle" size={18} color="#FFF" style={{ marginLeft: 4 }} />
                      )}
                    </TouchableOpacity>
                  ))}
                </View>

                {/* Apply Filter Button */}
                <TouchableOpacity
                  style={[
                    styles.applyFilterButton,
                    (!selectedJenis || selectedKategori.length === 0) && styles.applyFilterButtonDisabled,
                  ]}
                  onPress={applyFilter}
                  disabled={!selectedJenis || selectedKategori.length === 0}
                >
                  <Text style={styles.applyFilterButtonText}>Terapkan Filter</Text>
                </TouchableOpacity>
              </ScrollView>
            </View>
          </Animated.View>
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
    paddingHorizontal: 20,
    paddingTop: 50,
    paddingBottom: 15,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(165, 56, 96, 0.1)',
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  headerTitle: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#A53860',
    letterSpacing: 0.5,
  },
  savedButton: {
    padding: 5,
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
    color: '#FF6B35',
  },
  seeAllText: {
    fontSize: 14,
    color: '#A53860',
    fontWeight: '600',
  },
  horizontalScroll: {
    marginRight: -16,
  },
  bookCard: {
    width: 110,
    marginRight: 12,
  },
  bookCover: {
    width: 110,
    height: 160,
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
  floatingFilterButton: {
    position: 'absolute',
    bottom: 80,
    right: 20,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#FF6B35',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
  },
  filterModal: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  filterModalContent: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 40,
    maxHeight: '80%',
  },
  filterModalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  filterModalTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#333',
  },
  filterLabel: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginTop: 16,
    marginBottom: 12,
  },
  filterGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  filterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 20,
    marginBottom: 8,
  },
  filterChipSelected: {
    borderWidth: 2,
    borderColor: '#000',
  },
  filterChipText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#FFF',
  },
  applyFilterButton: {
    backgroundColor: '#FF6B35',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 24,
  },
  applyFilterButtonDisabled: {
    backgroundColor: '#ccc',
  },
  applyFilterButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FFF',
  },
});
export default LibraryReaderScreen;
