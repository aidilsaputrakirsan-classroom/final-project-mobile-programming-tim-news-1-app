import React, { FC } from 'react';
import { View,Text, StyleSheet, ScrollView, TouchableOpacity, ViewStyle, TextStyle,} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../context/ThemeContext';

type Props = {
  navigation: any;
};

type Styles = {
  container: ViewStyle;
  scrollContent: ViewStyle;
  title: TextStyle;
  subtitle: TextStyle;
  createButton: ViewStyle;
  createButtonText: TextStyle;
  infoContainer: ViewStyle;
  infoTitle: TextStyle;
  infoText: TextStyle;
  sectionTitle: TextStyle;
  feedBox: ViewStyle;
  feedText: TextStyle;
};

const COLORS = {
  primary: '#A53860',
  dark: '#670D2F',
  darkest: '#3A0519',
  light: '#EF88AD',
  white: '#FFFFFF',
  gray: '#EFEFEF',
};

const HomeAuthorScreen: FC<Props> = ({ navigation }) => {
  const { theme } = useTheme() as any;
  const isDark = theme?.background === COLORS.darkest;

  const handleCreate = () => {
    // placeholder - ganti dengan navigation.navigate('WritingScreen') bila ada
    alert('Aksi: Tombol Mulai Tulis ditekan! (Placeholder)');
  };

  const dynamicStyles = {
    title: { color: theme?.text ?? COLORS.darkest },
    subtitle: { color: theme?.accent ?? COLORS.primary },
    createButton: { backgroundColor: theme?.accent ?? COLORS.primary },
    infoContainer: {
      backgroundColor: isDark ? COLORS.dark : COLORS.white,
      borderLeftColor: theme?.accent ?? COLORS.light,
    },
    infoTitle: { color: theme?.text ?? COLORS.darkest },
    infoText: { color: theme?.text ?? COLORS.darkest },
    feedBox: { backgroundColor: isDark ? COLORS.dark : COLORS.gray },
    sectionTitle: { color: theme?.accent ?? COLORS.primary },
  };

  return (
    <ScrollView
      contentContainerStyle={styles.scrollContent}
      style={[styles.container, { backgroundColor: theme?.background ?? COLORS.white }]}
    >
      <Text style={[styles.title, dynamicStyles.title]}>Beranda Penulis</Text>
      <Text style={[styles.subtitle, dynamicStyles.subtitle]}>
        Selamat datang kembali, Penulis! Ayo ciptakan karya baru.
      </Text>

      <TouchableOpacity style={[styles.createButton, dynamicStyles.createButton]} onPress={handleCreate}>
        <Ionicons name="add-circle" size={30} color="#FFFFFF" />
        <Text style={styles.createButtonText}>Mulai Tulis Sekarang</Text>
      </TouchableOpacity>

      <View style={[styles.infoContainer, dynamicStyles.infoContainer]}>
        <Text style={[styles.infoTitle, dynamicStyles.infoTitle]}>Statistik Ringkas:</Text>
        <Text style={[styles.infoText, dynamicStyles.infoText]}>- Cerita Terbit: 0</Text>
        <Text style={[styles.infoText, dynamicStyles.infoText]}>- Total Dilihat: 0</Text>
        <Text style={[styles.infoText, dynamicStyles.infoText]}>- Status Draft: 0</Text>
      </View>

      <Text style={[styles.sectionTitle, dynamicStyles.sectionTitle]}>Feed Referensi & Inspirasi</Text>

      <View style={[styles.feedBox, dynamicStyles.feedBox]}>
        <Text style={[styles.feedText, { color: theme?.text ?? COLORS.dark }]}>
          [Placeholder: Berita API akan muncul di sini sebagai inspirasi]
        </Text>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create<Styles>({
  container: { flex: 1 },
  scrollContent: { padding: 20, alignItems: 'center' },
  title: { fontSize: 24, fontWeight: '700', marginBottom: 5 },
  subtitle: { fontSize: 16, marginBottom: 30 },

  createButton: {
    flexDirection: 'row',
    padding: 15,
    borderRadius: 10,
    width: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 30,
    backgroundColor: COLORS.primary,
  },
  createButtonText: { color: '#FFFFFF', fontSize: 18, fontWeight: '700', marginLeft: 10 },

  infoContainer: {
    width: '100%',
    padding: 15,
    borderRadius: 10,
    marginBottom: 20,
    borderLeftWidth: 4,
    borderLeftColor: COLORS.light,
  },
  infoTitle: { fontSize: 18, fontWeight: '700', marginBottom: 10 },
  infoText: { fontSize: 16 },

  sectionTitle: { fontSize: 18, fontWeight: '700', marginTop: 10, marginBottom: 10 },
  feedBox: { marginTop: 10, padding: 20, width: '100%', borderRadius: 8, backgroundColor: COLORS.gray },
  feedText: { fontStyle: 'italic' },
});

export default HomeAuthorScreen;