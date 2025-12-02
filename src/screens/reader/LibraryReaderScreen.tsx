import React, { useState, useContext } from 'react';
import {View, Text, StyleSheet, TouchableOpacity, ScrollView, Dimensions, Alert,} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ThemeContext } from '../../context/ThemeContext';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { LibraryStackParamList } from '../../navigation/LibraryStackNavigator';

const { width } = Dimensions.get('window');
const JENIS_CARD_WIDTH = (width - 48) / 2;
const KATEGORI_CARD_WIDTH = (width - 60) / 3;

const JENIS_LIST = [
  { name: 'Novel', color: '#e95094' },
  { name: 'Cerpen', color: '#426cb7' },
  { name: 'Prosa', color: '#8e5dbf' },
  { name: 'Puisi', color: '#48ae4e' },
  { name: 'Pantun', color: '#d9bd3e' },
  { name: 'Syair', color: '#3c9acb' },
  { name: 'Umum', color: '#e8a4c0ff' },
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
  const { theme, COLORS } = useContext(ThemeContext) || {};
  const [selectedJenis, setSelectedJenis] = useState<string>('');
  const [selectedKategori, setSelectedKategori] = useState<string[]>([]);

  const handleJenisSelect = (jenisName: string) => {
    setSelectedJenis(jenisName);
  };

  const handleKategoriSelect = (kategoriId: string) => {
    if (kategoriId === 'Semua') {
      if (selectedKategori.includes('Semua')) {
        setSelectedKategori([]);
      } else {
        setSelectedKategori(['Semua']);
      }
    } else {
      if (selectedKategori.includes('Semua')) {
        Alert.alert(
          'Kategori "Semua" Aktif',
          'Hapus pilihan "Semua" terlebih dahulu untuk memilih kategori spesifik'
        );
        return;
      }
      if (selectedKategori.includes(kategoriId)) {
        setSelectedKategori(selectedKategori.filter((g) => g !== kategoriId));
      } else {
        if (selectedKategori.length < 3) {
          setSelectedKategori([...selectedKategori, kategoriId]);
        } else {
          Alert.alert('Maksimal 3 Kategori', 'Anda hanya bisa memilih maksimal 3 kategori');
        }
      }
    }
  };

  const handleSearch = () => {
    if (!selectedJenis) {
      Alert.alert('Pilih Jenis', 'Silakan pilih minimal 1 jenis terlebih dahulu');
      return;
    }
    if (selectedKategori.length === 0) {
      Alert.alert('Pilih Kategori', 'Silakan pilih minimal 1 kategori');
      return;
    }
    navigation.navigate('LibrarySearch', {
      jenis: selectedJenis,
      kategori: selectedKategori,
    });
  };

  return (
    <View style={[styles.container, { backgroundColor: COLORS.background }]}> 
      <View style={[styles.header, { backgroundColor: COLORS.primary }]}> 
        <View style={{ width: 28 }} />
        <Text style={styles.headerTitle}>Perpustakaan</Text>
        <View style={{ width: 28 }} />
      </View>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: COLORS.text }]}> 
            Pilih Jenis <Text style={{ color: COLORS.primary }}>(1 pilihan)</Text>
          </Text>
          <View style={styles.categoryGrid}>
            {JENIS_LIST.map((jenis) => {
              const isSelected = selectedJenis === jenis.name;
              return (
                <TouchableOpacity
                  key={jenis.name}
                  style={[ 
                    styles.categoryCard,
                    { 
                      backgroundColor: jenis.color,
                      borderWidth: isSelected ? 3 : 0,
                      borderColor: isSelected ? COLORS.primary : 'transparent',
                    },
                  ]}
                  onPress={() => handleJenisSelect(jenis.name)}
                  activeOpacity={0.7}
                >
                  {isSelected && (
                    <View style={[styles.checkIcon, { backgroundColor: COLORS.primary }]}> 
                      <Ionicons name="checkmark" size={16} color="#FFFFFF" />
                    </View>
                  )}
                  <Text style={[styles.categoryName, { color: '#333' }]}>{jenis.name}</Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: COLORS.text }]}> 
            Pilih Kategori <Text style={{ color: COLORS.primary }}>(1-3 pilihan)</Text>
          </Text>
          <Text style={[styles.sectionSubtitle, { color: COLORS.lightText }]}> 
            {selectedKategori.length}/3 kategori dipilih
          </Text>
          <View style={styles.genreGrid}>
            {KATEGORI_LIST.map((kategori) => {
              const isSelected = selectedKategori.includes(kategori.id);
              return (
                <TouchableOpacity
                  key={kategori.id}
                  style={[ 
                    styles.genreCard,
                    { 
                      backgroundColor: kategori.color,
                      borderWidth: isSelected ? 3 : 0,
                      borderColor: isSelected ? COLORS.primary : 'transparent',
                      opacity: isSelected ? 1 : 0.85,
                    },
                  ]}
                  onPress={() => handleKategoriSelect(kategori.id)}
                  activeOpacity={0.7}
                >
                  {isSelected && (
                    <View style={[styles.checkIconSmall, { backgroundColor: COLORS.primary }]}> 
                      <Ionicons name="checkmark" size={12} color="#FFFFFF" />
                    </View>
                  )}
                  <Ionicons
                    name={kategori.icon as any}
                    size={28}
                    color="rgba(255, 255, 255, 0.9)"
                    style={styles.genreIcon}
                  />
                  <Text style={styles.genreName}>{kategori.name}</Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>
        <TouchableOpacity
          style={[ 
            styles.searchButton,
            { 
              backgroundColor: (selectedJenis && selectedKategori.length > 0) 
                ? COLORS.primary 
                : COLORS.lightText,
            },
          ]}
          onPress={handleSearch}
          disabled={!selectedJenis || selectedKategori.length === 0}
          activeOpacity={0.8}
        >
          <Ionicons name="search" size={20} color="#FFFFFF" />
          <Text style={styles.searchButtonText}> 
            Cari Karya ({selectedJenis || '?'} • {selectedKategori.length} kategori)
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
    width: JENIS_CARD_WIDTH,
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
    width: KATEGORI_CARD_WIDTH,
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
