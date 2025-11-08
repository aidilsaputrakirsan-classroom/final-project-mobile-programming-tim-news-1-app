import React, { useContext } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Switch,
  ScrollView,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ThemeContext } from '../../context/ThemeContext';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

type RootStackParamList = {
  Landing: undefined;
  Login: undefined;
};

type SettingsNavigationProp = NativeStackNavigationProp<RootStackParamList>;

interface SettingsReaderScreenProps {
  navigation: SettingsNavigationProp;
}

const SettingsReaderScreen: React.FC<SettingsReaderScreenProps> = ({ navigation }) => {
  const { theme, COLORS, toggleTheme } = useContext(ThemeContext);
  const isDarkMode = theme.background === COLORS.darkest;

  const handleLogout = () => {
    Alert.alert(
      'Logout',
      'Anda akan keluar dari mode guest. Lanjutkan?',
      [
        { text: 'Batal', style: 'cancel' },
        {
          text: 'Logout',
          style: 'destructive',
          onPress: () => {
            navigation.navigate('Login');
          },
        },
      ]
    );
  };

  const handleHelp = () => {
    Alert.alert(
      'Bantuan & Info',
      'Scripto - Platform Menulis dan Berbagi Cerita\n\nVersi: 1.0.0\n\nUntuk bantuan lebih lanjut, silakan hubungi support@scripto.com',
      [{ text: 'OK' }]
    );
  };

  const handleAbout = () => {
    Alert.alert(
      'Tentang Scripto',
      'Scripto adalah platform untuk membaca dan menulis cerita. Bergabunglah dengan komunitas penulis dan pembaca untuk berbagi karya kreatif Anda!',
      [{ text: 'OK' }]
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: COLORS.background }]}>
      {/* Header */}
      <View style={[styles.header, { backgroundColor: COLORS.primary }]}>
        <Text style={styles.headerTitle}>Pengaturan</Text>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        {/* Appearance Section */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: COLORS.text }]}>Tampilan</Text>

          <View style={[styles.settingItem, { backgroundColor: COLORS.card }]}>
            <View style={styles.settingLeft}>
              <Ionicons
                name={isDarkMode ? 'moon' : 'sunny'}
                size={24}
                color={COLORS.primary}
              />
              <Text style={[styles.settingText, { color: COLORS.text }]}>
                Mode Gelap
              </Text>
            </View>
            <Switch
              value={isDarkMode}
              onValueChange={toggleTheme}
              trackColor={{ false: '#D1D5DB', true: COLORS.primary }}
              thumbColor="#FFF"
            />
          </View>
        </View>

        {/* Info Section */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: COLORS.text }]}>
            Bantuan & Informasi
          </Text>

          <TouchableOpacity
            style={[styles.settingItem, { backgroundColor: COLORS.card }]}
            onPress={handleHelp}
          >
            <View style={styles.settingLeft}>
              <Ionicons name="help-circle" size={24} color={COLORS.primary} />
              <Text style={[styles.settingText, { color: COLORS.text }]}>
                Bantuan
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={COLORS.lightText} />
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.settingItem, { backgroundColor: COLORS.card }]}
            onPress={handleAbout}
          >
            <View style={styles.settingLeft}>
              <Ionicons name="information-circle" size={24} color={COLORS.primary} />
              <Text style={[styles.settingText, { color: COLORS.text }]}>
                Tentang Scripto
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={COLORS.lightText} />
          </TouchableOpacity>
        </View>

        {/* Account Section */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: COLORS.text }]}>Akun</Text>

          <TouchableOpacity
            style={[styles.logoutButton, { backgroundColor: '#FF6B6B' }]}
            onPress={handleLogout}
            activeOpacity={0.8}
          >
            <Ionicons name="log-out" size={24} color="#FFF" />
            <Text style={styles.logoutText}>Logout</Text>
          </TouchableOpacity>
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={[styles.footerText, { color: COLORS.lightText }]}>
            Scripto v1.0.0
          </Text>
          <Text style={[styles.footerText, { color: COLORS.lightText }]}>
            © 2025 Scripto. All rights reserved.
          </Text>
        </View>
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
  content: {
    padding: 20,
  },
  section: {
    marginBottom: 30,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 12,
    marginLeft: 4,
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderRadius: 12,
    marginBottom: 10,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  settingLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  settingText: {
    fontSize: 16,
    marginLeft: 16,
    fontWeight: '500',
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    borderRadius: 12,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
  },
  logoutText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FFF',
    marginLeft: 10,
  },
  footer: {
    alignItems: 'center',
    marginTop: 40,
    paddingTop: 20,
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0',
  },
  footerText: {
    fontSize: 12,
    marginBottom: 4,
  },
});

export default SettingsReaderScreen;
