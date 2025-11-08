import React, { useContext } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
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
      {/* Header */}
      <View style={[styles.header, { backgroundColor: COLORS.primary }]}>
        <Text style={styles.headerTitle}>Profile</Text>
      </View>

      {/* Locked Content */}
      <View style={styles.content}>
        {/* Lock Icon */}
        <View style={[styles.lockCircle, { backgroundColor: COLORS.primary + '20' }]}>
          <Ionicons name="lock-closed" size={80} color={COLORS.primary} />
        </View>

        {/* Message */}
        <Text style={[styles.title, { color: COLORS.text }]}>
          Oops, Anda Belum Login
        </Text>
        <Text style={[styles.subtitle, { color: COLORS.lightText }]}>
          Silakan Login Untuk Menikmati Fitur Menarik Scripto
        </Text>

        {/* Features List */}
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

        {/* Login Button */}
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
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 30,
  },
  lockCircle: {
    width: 160,
    height: 160,
    borderRadius: 80,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 30,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 12,
  },
  subtitle: {
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 40,
    paddingHorizontal: 20,
  },
  featuresList: {
    width: '100%',
    marginBottom: 40,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    paddingHorizontal: 20,
  },
  featureText: {
    fontSize: 16,
    marginLeft: 16,
  },
  loginButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 15,
    paddingHorizontal: 40,
    borderRadius: 25,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
  },
  loginButtonText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFF',
    marginRight: 10,
  },
});

export default ProfileReaderScreen;
