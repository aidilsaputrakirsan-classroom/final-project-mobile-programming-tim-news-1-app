import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Image,
  TextInput,
  SafeAreaView,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../context/ThemeContext';
import { supabase } from '../../services/supabase';

// Genre dengan warna pastel selaras color palette
const GENRES = [
  { id: 'Horor', name: 'Horor', color: '#A0522D' },
  { id: 'Romansa', name: 'Romansa', color: '#FFB6C1' },
  { id: 'Fiksi', name: 'Fiksi', color: '#DDA0DD' },
  { id: 'Fiksi Ilmiah', name: 'Fiksi Ilmiah', color: '#87CEEB' },
  { id: 'Misteri', name: 'Misteri', color: '#7B68EE' },
  { id: 'Aksi Petualangan', name: 'Aksi Petualangan', color: '#90EE90' },
  { id: 'Komedi', name: 'Komedi', color: '#FFD700' },
  { id: 'Biografi', name: 'Biografi', color: '#BC8F8F' },
];

const CATEGORIES = [
  { id: 'Umum', name: 'Umum', color: '#A53860' },
  { id: 'Novel', name: 'Novel', color: '#B19CD9' },
  { id: 'Cerpen', name: 'Cerpen', color: '#87CEEB' },
  { id: 'Prosa', name: 'Prosa', color: '#90EE90' },
  { id: 'Puisi', name: 'Puisi', color: '#FFB6C1' },
  { id: 'Pantun', name: 'Pantun', color: '#FFD700' },
  { id: 'Syair', name: 'Syair', color: '#DDA0DD' },
];

const PerpustakaanReaderScreen = ({ navigation }: any) => {
  const { theme, COLORS } = useTheme();
  const isDark = theme.background === COLORS.darkest;

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedGenre, setSelectedGenre] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [contents, setContents] = useState<any[]>([]);
  const [filteredContents, setFilteredContents] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [userId, setUserId] = useState<string | null>(null);

  useEffect(() => {
    checkUser();
  }, []);

  useEffect(() => {
    if (selectedGenre && selectedCategory) {
      fetchContents();
    }
  }, [selectedGenre, selectedCategory]);

  useEffect(() => {
    filterContents();
  }, [contents, searchQuery]);

  const checkUser = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    setUserId(session?.user?.id || null);
  };

  const fetchContents = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('content')
        .select(`
          *,
          users:author_id (username)
        `)
        .eq('status', 'published')
        .eq('category', selectedCategory)
        .ilike('genre', `%${selectedGenre}%`)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setContents(data || []);
    } catch (error) {
      console.error('Error fetching contents:', error);
    } finally {
      setLoading(false);
    }
  };

  const filterContents = () => {
    if (!searchQuery.trim()) {
      setFilteredContents(contents);
      return;
    }

    const filtered = contents.filter((content) =>
      content.title.toLowerCase().includes(searchQuery.toLowerCase())
    );
    setFilteredContents(filtered);
  };

  const handleLikeOrSave = () => {
    if (!userId) {
      Alert.alert(
        'Login Diperlukan',
        'Anda harus login terlebih dahulu untuk like/save konten.',
        [
          { text: 'Batal', style: 'cancel' },
          { text: 'Login', onPress: () => navigation.navigate('Login') }
        ]
      );
    }
  };

  const renderGenreCard = ({ item }: any) => (
    <TouchableOpacity
      style={[styles.genreCard, { backgroundColor: item.color }]}
      onPress={() => {
        setSelectedGenre(item.id);
        setSelectedCategory(null);
        setContents([]);
      }}
    >
      <Text style={styles.genreCardText}>{item.name}</Text>
    </TouchableOpacity>
  );

  const renderCategoryCard = ({ item }: any) => (
    <TouchableOpacity
      style={[styles.categoryCard, { backgroundColor: item.color }]}
      onPress={() => setSelectedCategory(item.id)}
    >
      <Text style={styles.categoryCardText}>{item.name}</Text>
    </TouchableOpacity>
  );

  const renderContentItem = ({ item }: any) => (
    <TouchableOpacity style={[styles.contentCard, { backgroundColor: isDark ? COLORS.dark : '#FFF' }]}>
      {item.cover_image_url && (
        <Image source={{ uri: item.cover_image_url }} style={styles.contentCover} />
      )}
      <View style={styles.contentInfo}>
        <Text style={[styles.contentTitle, { color: theme.text }]} numberOfLines={2}>
          {item.title}
        </Text>
        <Text style={[styles.contentAuthor, { color: theme.accent }]}>
          {item.users?.username || 'Unknown'}
        </Text>
        <View style={styles.contentMeta}>
          <View style={[styles.badge, { backgroundColor: COLORS.primary + '20' }]}>
            <Text style={[styles.badgeText, { color: COLORS.primary }]}>{item.category}</Text>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );

  // Main Genre Selection View
  if (!selectedGenre) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
        <View style={[styles.header, { backgroundColor: COLORS.primary }]}>
          <Text style={styles.headerTitle}>Perpustakaan</Text>
        </View>

        {/* Search Bar */}
        <View style={styles.searchSection}>
          <View style={[styles.searchBar, { backgroundColor: isDark ? COLORS.dark : '#F0F0F0' }]}>
            <Ionicons name="search" size={20} color={theme.accent} />
            <TextInput
              style={[styles.searchInput, { color: theme.text }]}
              placeholder="Cari judul karya rilis..."
              placeholderTextColor={theme.accent}
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
          </View>
        </View>

        {/* Genre Grid */}
        <Text style={[styles.sectionTitle, { color: theme.text }]}>Pilih Genre</Text>
        <FlatList
          data={GENRES}
          renderItem={renderGenreCard}
          keyExtractor={(item) => item.id}
          numColumns={2}
          contentContainerStyle={styles.genreGrid}
          columnWrapperStyle={styles.genreRow}
        />
      </SafeAreaView>
    );
  }

  // Category Selection View (after genre selected)
  if (selectedGenre && !selectedCategory) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
        <View style={[styles.header, { backgroundColor: COLORS.primary }]}>
          <TouchableOpacity onPress={() => setSelectedGenre(null)} style={styles.backButton}>
            <Ionicons name="arrow-back" size={24} color="#FFF" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>{selectedGenre}</Text>
          <View style={{ width: 24 }} />
        </View>

        {/* Search Bar */}
        <View style={styles.searchSection}>
          <View style={[styles.searchBar, { backgroundColor: isDark ? COLORS.dark : '#F0F0F0' }]}>
            <Ionicons name="search" size={20} color={theme.accent} />
            <TextInput
              style={[styles.searchInput, { color: theme.text }]}
              placeholder="Cari judul karya rilis..."
              placeholderTextColor={theme.accent}
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
          </View>
        </View>

        <Text style={[styles.sectionTitle, { color: theme.text }]}>Pilih Kategori Sastra</Text>
        <FlatList
          data={CATEGORIES}
          renderItem={renderCategoryCard}
          keyExtractor={(item) => item.id}
          numColumns={2}
          contentContainerStyle={styles.genreGrid}
          columnWrapperStyle={styles.genreRow}
        />
      </SafeAreaView>
    );
  }

  // Content List View (after category selected)
  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      <View style={[styles.header, { backgroundColor: COLORS.primary }]}>
        <TouchableOpacity
          onPress={() => setSelectedCategory(null)}
          style={styles.backButton}
        >
          <Ionicons name="arrow-back" size={24} color="#FFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{selectedCategory}</Text>
        <View style={{ width: 24 }} />
      </View>

      {/* Search Bar */}
      <View style={styles.searchSection}>
        <View style={[styles.searchBar, { backgroundColor: isDark ? COLORS.dark : '#F0F0F0' }]}>
          <Ionicons name="search" size={20} color={theme.accent} />
          <TextInput
            style={[styles.searchInput, { color: theme.text }]}
            placeholder="Cari judul karya rilis..."
            placeholderTextColor={theme.accent}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>
      </View>

      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={COLORS.primary} />
        </View>
      ) : (
        <FlatList
          data={filteredContents}
          renderItem={renderContentItem}
          keyExtractor={(item) => item.id_content}
          contentContainerStyle={styles.contentList}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Ionicons name="book-outline" size={60} color="#ccc" />
              <Text style={[styles.emptyText, { color: theme.accent }]}>
                Belum ada karya di kategori ini
              </Text>
            </View>
          }
        />
      )}
    </SafeAreaView>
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
    paddingHorizontal: 20,
  },
  backButton: {
    padding: 4,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFF',
  },
  searchSection: {
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    paddingHorizontal: 16,
    marginBottom: 12,
  },
  genreGrid: {
    paddingHorizontal: 12,
    paddingBottom: 100,
  },
  genreRow: {
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  genreCard: {
    flex: 1,
    height: 100,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginHorizontal: 4,
    padding: 16,
  },
  genreCardText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FFF',
    textAlign: 'center',
  },
  categoryCard: {
    flex: 1,
    height: 90,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginHorizontal: 4,
    padding: 12,
  },
  categoryCardText: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#FFF',
    textAlign: 'center',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  contentList: {
    padding: 16,
    paddingBottom: 100,
  },
  contentCard: {
    flexDirection: 'row',
    borderRadius: 12,
    marginBottom: 12,
    padding: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  contentCover: {
    width: 80,
    height: 120,
    borderRadius: 8,
  },
  contentInfo: {
    flex: 1,
    marginLeft: 12,
    justifyContent: 'center',
  },
  contentTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  contentAuthor: {
    fontSize: 13,
    marginBottom: 8,
  },
  contentMeta: {
    flexDirection: 'row',
    gap: 8,
  },
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '600',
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

export default PerpustakaanReaderScreen;
