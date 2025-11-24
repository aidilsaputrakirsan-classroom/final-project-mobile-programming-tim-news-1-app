import { StyleSheet } from 'react-native';

export const globalStyles = StyleSheet.create({
  // Header container (row, spacing, etc)
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 50,
    paddingBottom: 15,
    backgroundColor: '#A53860', // default maroon, bisa override
    borderBottomLeftRadius: 18,
    borderBottomRightRadius: 18,
    elevation: 3,
    marginBottom: 12,
  },
  // Header title text
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFF',
    textAlign: 'center',
    letterSpacing: 1,
  },
  // Icon button di header
  headerIconButton: {
    padding: 6,
    borderRadius: 8,
    backgroundColor: 'transparent',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  // Badge count di header
  headerBadgeCount: {
    position: 'absolute',
    top: -6,
    right: -6,
    backgroundColor: '#FF3B30',
    borderRadius: 10,
    minWidth: 18,
    height: 18,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
    zIndex: 2,
  },
  headerBadgeText: {
    color: '#FFF',
    fontSize: 11,
    fontWeight: 'bold',
  },
  buttonPrimary: {
    backgroundColor: '#007AFF',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
    alignItems: 'center',
  },
  buttonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
  },
  text: {
    fontSize: 16,
    color: '#333',
  },
  // Warna kategori
  kategoriFiksi: {
    backgroundColor: '#A53860',
    color: '#fff',
    paddingVertical: 6,
    paddingHorizontal: 14,
    borderRadius: 12,
    fontWeight: 'bold',
    fontSize: 14,
    marginRight: 8,
  },
  kategoriNonFiksi: {
    backgroundColor: '#EF88AD',
    color: '#fff',
    paddingVertical: 6,
    paddingHorizontal: 14,
    borderRadius: 12,
    fontWeight: 'bold',
    fontSize: 14,
    marginRight: 8,
  },
  kategoriPuisi: {
    backgroundColor: '#3A0519',
    color: '#fff',
    paddingVertical: 6,
    paddingHorizontal: 14,
    borderRadius: 12,
    fontWeight: 'bold',
    fontSize: 14,
    marginRight: 8,
  },
  // Card umum
  card: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
    marginBottom: 16,
  },
  // Divider
  divider: {
    height: 1,
    backgroundColor: '#eee',
    marginVertical: 12,
  },
  // Icon warna utama
  iconPrimary: {
    color: '#A53860',
  },
  // Text kategori
  textKategori: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#A53860',
  },
});
