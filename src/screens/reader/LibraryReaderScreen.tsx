import React, { useState, useContext } from 'react';
import {View, Text, StyleSheet, TouchableOpacity, ScrollView, Dimensions, Alert,} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ThemeContext } from '../../context/ThemeContext';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { LibraryStackParamList } from '../../navigation/LibraryStackNavigator';

const { width } = Dimensions.get('window');
const CATEGORY_CARD_WIDTH = (width - 48) / 2;
const GENRE_CARD_WIDTH = (width - 60) / 3;

const CATEGORIES = [
  { name: 'Semua', color: '#A53860' },
  { name: 'Novel', color: '#e95094' },
  { name: 'Cerpen', color: '#426cb7' },
  { name: 'Prosa', color: '#8e5dbf' },
  { name: 'Puisi', color: '#48ae4e' },
  { name: 'Pantun', color: '#d9bd3e' },
  { name: 'Syair', color: '#3c9acb' },
  { name: 'Umum', color: '#e8a4c0ff' },
];

const GENRES = [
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
  const { theme, COLORS } = useContext(ThemeContext) || {};
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const [selectedGenres, setSelectedGenres] = useState<string[]>([]);
  const handleCategorySelect = (categoryName: string) => {
    setSelectedCategory(categoryName);
  };
  const handleGenreSelect = (genreId: string) => {
    if (genreId === 'Semua') {
      if (selectedGenres.includes('Semua')) {
        setSelectedGenres([]);
      } else {
        setSelectedGenres(['Semua']);
      }
    } else {
      if (selectedGenres.includes('Semua')) {
        Alert.alert(
          'Genre "Semua" Aktif', 
          'Hapus pilihan "Semua" terlebih dahulu untuk memilih genre spesifik'
        );
        return;
      }
      if (selectedGenres.includes(genreId)) {
        setSelectedGenres(selectedGenres.filter((g) => g !== genreId));
      } else {
        if (selectedGenres.length < 3) {
          setSelectedGenres([...selectedGenres, genreId]);
        } else {
          Alert.alert('Maksimal 3 Genre', 'Anda hanya bisa memilih maksimal 3 genre');
        }
      }
    }
  };
  const handleSearch = () => {
    if (!selectedCategory) {
      Alert.alert('Pilih Kategori', 'Silakan pilih minimal 1 kategori terlebih dahulu');
      return;
    }
    if (selectedGenres.length === 0) {
      Alert.alert('Pilih Genre', 'Silakan pilih minimal 1 genre');
      return;
    }
    navigation.navigate('LibrarySearch', {
      category: selectedCategory,
      genres: selectedGenres,
    });
  };
  return (
    <View style={[styles.container, { backgroundColor: COLORS.background }]}>
      {}
      <View style={[styles.header, { backgroundColor: COLORS.primary }]}>
        <View style={{ width: 28 }} />
        <Text style={styles.headerTitle}>Perpustakaan</Text>
        <View style={{ width: 28 }} />
      </View>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: COLORS.text }]}>
            Pilih Kategori <Text style={{ color: COLORS.primary }}>(1 pilihan)</Text>
          </Text>
          <View style={styles.categoryGrid}>
            {CATEGORIES.map((category) => {
              const isSelected = selectedCategory === category.name;
              return (
                <TouchableOpacity
                  key={category.name}
                  style={[
                    styles.categoryCard,
                    { 
                      backgroundColor: category.color,
                      borderWidth: isSelected ? 3 : 0,
                      borderColor: isSelected ? COLORS.primary : 'transparent',
                    },
                  ]}
                  onPress={() => handleCategorySelect(category.name)}
                  activeOpacity={0.7}
                >
                  {isSelected && (
                    <View style={[styles.checkIcon, { backgroundColor: COLORS.primary }]}>
                      <Ionicons name="checkmark" size={16} color="#FFFFFF" />
                    </View>
                  )}
                  <Text style={[styles.categoryName, { color: '#333' }]}>{category.name}</Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>
        {}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: COLORS.text }]}>
            Pilih Genre <Text style={{ color: COLORS.primary }}>(1-3 pilihan)</Text>
          </Text>
          <Text style={[styles.sectionSubtitle, { color: COLORS.lightText }]}>
            {selectedGenres.length}/3 genre dipilih
          </Text>
          <View style={styles.genreGrid}>
            {GENRES.map((genre) => {
              const isSelected = selectedGenres.includes(genre.id);
              return (
                <TouchableOpacity
                  key={genre.id}
                  style={[
                    styles.genreCard,
                    { 
                      backgroundColor: genre.color,
                      borderWidth: isSelected ? 3 : 0,
                      borderColor: isSelected ? COLORS.primary : 'transparent',
                      opacity: isSelected ? 1 : 0.85,
                    },
                  ]}
                  onPress={() => handleGenreSelect(genre.id)}
                  activeOpacity={0.7}
                >
                  {isSelected && (
                    <View style={[styles.checkIconSmall, { backgroundColor: COLORS.primary }]}>
                      <Ionicons name="checkmark" size={12} color="#FFFFFF" />
                    </View>
                  )}
                  <Ionicons
                    name={genre.icon as any}
                    size={28}
                    color="rgba(255, 255, 255, 0.9)"
                    style={styles.genreIcon}
                  />
                  <Text style={styles.genreName}>{genre.name}</Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>
        {}
        <TouchableOpacity
          style={[
            styles.searchButton,
            { 
              backgroundColor: (selectedCategory && selectedGenres.length > 0) 
                ? COLORS.primary 
                : COLORS.lightText,
            },
          ]}
          onPress={handleSearch}
          disabled={!selectedCategory || selectedGenres.length === 0}
          activeOpacity={0.8}
        >
          <Ionicons name="search" size={20} color="#FFFFFF" />
          <Text style={styles.searchButtonText}>
            Cari Karya ({selectedCategory || '?'} • {selectedGenres.length} genre)
          </Text>
        </TouchableOpacity>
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
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 100,
  },
  section: {
    marginBottom: 32,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  sectionSubtitle: {
    fontSize: 13,
    marginBottom: 12,
  },
  categoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  categoryCard: {
    width: CATEGORY_CARD_WIDTH,
    height: 80,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 3,
  },
  categoryName: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  checkIcon: {
    position: 'absolute',
    top: 6,
    right: 6,
    width: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  genreGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  genreCard: {
    width: GENRE_CARD_WIDTH,
    height: 100,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
  },
  genreIcon: {
    marginBottom: 4,
  },
  genreName: {
    fontSize: 11,
    fontWeight: 'bold',
    color: '#FFFFFF',
    textAlign: 'center',
    textShadowColor: 'rgba(0, 0, 0, 0.3)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  checkIconSmall: {
    position: 'absolute',
    top: 4,
    right: 4,
    width: 20,
    height: 20,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  searchButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    borderRadius: 12,
    gap: 10,
    marginTop: 8,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
  },
  searchButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
});
export default LibraryReaderScreen;
