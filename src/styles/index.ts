/**
 * Export semua style utilities untuk import yang mudah
 */

export { COLORS, GRADIENTS } from './colors';
export { TYPOGRAPHY } from './typography';
import { StyleSheet } from 'react-native';

// Fungsi panggil kategori
export const getCategoryColor = (category: string): string => {
  const CATEGORY_COLORS: { [key: string]: string } = {
    'Novel': '#FF69B4',      // Hot Pink
    'Cerpen': '#4169E1',     // Royal Blue
    'Prosa': '#9370DB',      // Medium Purple
    'Puisi': '#32CD32',      // Lime Green
    'Pantun': '#FFD700',     // Gold
    'Syair': '#1E90FF',      // Dodger Blue
    'Umum': '#A53860',       // Primary Color
  };
  return CATEGORY_COLORS[category] || '#FF8C00'; // Dark Orange as default
};

export const commonStyles = StyleSheet.create({
  header: {
    backgroundColor: '#670D2F', // Maroon gelap
    height: 56,
    paddingTop: 24, // Tambahan agar header tidak terlalu ke atas
    flexDirection: 'row',
    alignItems: 'center', // tipe sudah benar
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    borderBottomWidth: 1,
    borderBottomColor: '#670D2F',
  },
  headerTitle: {
    color: '#fff',
    fontSize: 20,
    fontWeight: '700', // gunakan angka/string sesuai tipe
    textAlign: 'center',
    flex: 1,
  },
});
