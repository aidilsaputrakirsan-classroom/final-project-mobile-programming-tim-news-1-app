import React, { useState, useContext } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Dimensions,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ThemeContext } from '../../context/ThemeContext';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

const { width } = Dimensions.get('window');
const GENRE_CARD_SIZE = (width - 60) / 2;

// 8 Genres dengan warna pastel Scripto
const GENRES = [
  { id: 'Horor', name: 'Horor', color: '#A0522D', icon: 'skull' },
  { id: 'Romansa', name: 'Romansa', color: '#FFB6C1', icon: 'heart' },
  { id: 'Fiksi', name: 'Fiksi', color: '#DDA0DD', icon: 'planet' },
  { id: 'Fiksi Ilmiah', name: 'Fiksi Ilmiah', color: '#87CEEB', icon: 'rocket' },
  { id: 'Misteri', name: 'Misteri', color: '#7B68EE', icon: 'search' },
  { id: 'Aksi Petualangan', name: 'Aksi Petualangan', color: '#90EE90', icon: 'bicycle' },
  { id: 'Komedi', name: 'Komedi', color: '#FFD700', icon: 'happy' },
  { id: 'Biografi', name: 'Biografi', color: '#BC8F8F', icon: 'person' },
];

type RootStackParamList = {
  Landing: undefined;
  Login: undefined;
  GenreCategory: { genreName: string };
};

type LibraryNavigationProp = NativeStackNavigationProp<RootStackParamList>;

interface LibraryReaderScreenProps {
  navigation: LibraryNavigationProp;
}

const LibraryReaderScreen: React.FC<LibraryReaderScreenProps> = ({ navigation }) => {
  const { COLORS } = useContext(ThemeContext);
  const [searchQuery, setSearchQuery] = useState('');

  const handleGenreClick = (genreName: string) => {
    // Show category selection dialog
    Alert.alert(
      `Pilih Kategori ${genreName}`,
      'Pilih jenis konten yang ingin Anda baca:',
      [
        { text: 'Novel', onPress: () => navigateToContent(genreName, 'Novel') },
        { text: 'Cerpen', onPress: () => navigateToContent(genreName, 'Cerpen') },
        { text: 'Puisi', onPress: () => navigateToContent(genreName, 'Puisi') },
        { text: 'Artikel', onPress: () => navigateToContent(genreName, 'Artikel') },
        { text: 'Esai', onPress: () => navigateToContent(genreName, 'Esai') },
        { text: 'Opini', onPress: () => navigateToContent(genreName, 'Opini') },
        { text: 'Batal', style: 'cancel' },
      ]
    );
  };

  const navigateToContent = (genre: string, category: string) => {
    // This will navigate to content list screen (to be implemented)
    Alert.alert(
      'Navigasi',
      `Anda memilih ${category} dalam genre ${genre}.\n\nFitur daftar konten akan segera tersedia!`,
      [{ text: 'OK' }]
    );
    // navigation.navigate('ContentList', { genre, category });
  };

  const handleSearch = () => {
    if (searchQuery.trim() === '') {
      Alert.alert('Search', 'Please enter a search term');
      return;
    }
    Alert.alert('Search', `Searching for: ${searchQuery}`);
  };

  const filteredGenres = GENRES.filter((genre) =>
    genre.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <View style={[styles.container, { backgroundColor: COLORS.background }]}>
      {/* Header */}
      <View style={[styles.header, { backgroundColor: COLORS.primary }]}>
        <Text style={styles.headerTitle}>Perpustakaan</Text>
      </View>

      {/* Search Bar */}
      <View style={[styles.searchSection, { backgroundColor: COLORS.background }]}>
        <View style={[styles.searchContainer, { backgroundColor: COLORS.card, borderColor: COLORS.primary + '30' }]}>
          <Ionicons name="search" size={20} color={COLORS.primary} />
          <TextInput
            style={[styles.searchInput, { color: COLORS.text }]}
            placeholder="Cari judul konten..."
            placeholderTextColor={COLORS.lightText}
            value={searchQuery}
            onChangeText={setSearchQuery}
            onSubmitEditing={handleSearch}
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery('')}>
              <Ionicons name="close-circle" size={20} color={COLORS.lightText} />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Genre Grid (Spotify-style) */}
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Text style={[styles.sectionTitle, { color: COLORS.text }]}>
          Jelajahi Berdasarkan Genre
        </Text>

        <View style={styles.genreGrid}>
          {filteredGenres.map((genre) => (
            <TouchableOpacity
              key={genre.id}
              style={[styles.genreCard, { backgroundColor: genre.color }]}
              onPress={() => handleGenreClick(genre.name)}
              activeOpacity={0.8}
            >
              <View style={styles.genreContent}>
                <Text style={styles.genreName}>{genre.name}</Text>
                <View style={styles.iconContainer}>
                  <Ionicons
                    name={genre.icon as any}
                    size={40}
                    color="rgba(255, 255, 255, 0.9)"
                  />
                </View>
              </View>
            </TouchableOpacity>
          ))}
        </View>

        {filteredGenres.length === 0 && (
          <View style={styles.emptyState}>
            <Ionicons name="search" size={60} color={COLORS.lightText} />
            <Text style={[styles.emptyText, { color: COLORS.lightText }]}>
              Tidak ada genre yang cocok dengan pencarian
            </Text>
          </View>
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
  searchSection: {
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 28,
    borderWidth: 1.5,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
  },
  searchInput: {
    flex: 1,
    marginLeft: 12,
    fontSize: 16,
    paddingVertical: 0,
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 40,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 18,
    marginLeft: 4,
  },
  genreGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  genreCard: {
    width: GENRE_CARD_SIZE,
    height: GENRE_CARD_SIZE,
    borderRadius: 16,
    marginBottom: 20,
    overflow: 'hidden',
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.25,
    shadowRadius: 6,
  },
  genreContent: {
    flex: 1,
    padding: 18,
    justifyContent: 'space-between',
  },
  genreName: {
    fontSize: 19,
    fontWeight: 'bold',
    color: '#FFF',
    textShadowColor: 'rgba(0, 0, 0, 0.4)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  iconContainer: {
    alignSelf: 'flex-end',
    opacity: 0.95,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 80,
  },
  emptyText: {
    marginTop: 20,
    fontSize: 16,
    textAlign: 'center',
    paddingHorizontal: 40,
  },
});

export default LibraryReaderScreen;
