import React, { useContext } from 'react';
import {View, Text, StyleSheet, TouchableOpacity,} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ThemeContext } from '../../context/ThemeContext';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
type RootStackParamList = {
  Landing: undefined;
  Login: undefined;
};
type ProfileNavigationProp = NativeStackNavigationProp<RootStackParamList>;
interface ProfileReaderScreenProps {
  navigation: ProfileNavigationProp;
}
const ProfileReaderScreen: React.FC<ProfileReaderScreenProps> = ({ navigation }) => {
  const { COLORS } = useContext(ThemeContext);
  const handleLoginPress = () => {
    navigation.navigate('Login');
  };
  return (
    <View style={[styles.container, { backgroundColor: COLORS.background }]}>
      {}
      <View style={[styles.header, { backgroundColor: COLORS.primary }]}>
        <View style={{ width: 28 }} />
        <Text style={styles.headerTitle}>Akun</Text>
        <View style={{ width: 28 }} />
      </View>
      {}
      <View style={styles.content}>
        {}
        <View style={[styles.lockCircle, { backgroundColor: COLORS.primary + '20' }]}>
          <Ionicons name="lock-closed" size={80} color={COLORS.primary} />
        </View>
        {}
        <Text style={[styles.title, { color: COLORS.text }]}>
          Oops, Anda Belum Login
        </Text>
        <Text style={[styles.subtitle, { color: COLORS.lightText }]}>
          Silakan Login Untuk Menikmati Fitur Menarik Karsastra
        </Text>
        {}
        <View style={styles.featuresList}>
          <View style={styles.featureItem}>
            <Ionicons name="bookmark" size={24} color={COLORS.primary} />
            <Text style={[styles.featureText, { color: COLORS.text }]}>
              Simpan konten favorit
            </Text>
          </View>
          <View style={styles.featureItem}>
            <Ionicons name="heart" size={24} color={COLORS.primary} />
            <Text style={[styles.featureText, { color: COLORS.text }]}>
              Beri like pada konten
            </Text>
          </View>
          <View style={styles.featureItem}>
            <Ionicons name="create" size={24} color={COLORS.primary} />
            <Text style={[styles.featureText, { color: COLORS.text }]}>
              Buat konten sendiri
            </Text>
          </View>
          <View style={styles.featureItem}>
            <Ionicons name="people" size={24} color={COLORS.primary} />
            <Text style={[styles.featureText, { color: COLORS.text }]}>
              Bergabung dengan komunitas
            </Text>
          </View>
        </View>
        {}
        <TouchableOpacity
          style={[styles.loginButton, { backgroundColor: COLORS.primary }]}
          onPress={handleLoginPress}
          activeOpacity={0.8}
        >
          <Text style={styles.loginButtonText}>Login Sekarang</Text>
          <Ionicons name="arrow-forward" size={20} color="#FFF" />
        </TouchableOpacity>
      </View>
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
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 30,
  },
  lockCircle: {
    width: 160,
    height: 160,
    borderRadius: 80,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 30,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 12,
  },
  subtitle: {
    fontSize: 15,
    textAlign: 'center',
    marginBottom: 40,
    lineHeight: 22,
  },
  featuresList: {
    width: '100%',
    marginBottom: 40,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    paddingVertical: 12,
  },
  featureText: {
    fontSize: 15,
    fontWeight: '500',
  },
  loginButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    paddingHorizontal: 32,
    borderRadius: 24,
    gap: 8,
    width: '100%',
  },
  loginButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FFF',
  },
});
export default ProfileReaderScreen;
