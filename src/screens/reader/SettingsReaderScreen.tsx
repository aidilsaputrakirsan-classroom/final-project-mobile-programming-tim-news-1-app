import React, { useContext } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Switch,
  ScrollView,
  Alert,
  Linking,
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
  const { theme, COLORS, toggleTheme, isDarkMode } = useContext(ThemeContext);

  const handleReportBug = () => {
    const emailUrl = 'mailto:support@scripto.com?subject=Laporan Kendala & Saran Aplikasi Scripto';
    Linking.openURL(emailUrl).catch(err => 
      Alert.alert('Error', 'Tidak dapat membuka email: ' + err.message)
    );
  };

  const handleLogout = () => {
    Alert.alert(
      'Keluar',
      'Apakah Anda yakin ingin keluar?',
      [
        { text: 'Batal', style: 'cancel' },
        {
          text: 'Keluar',
          style: 'destructive',
          onPress: () => navigation.replace('Login'),
        },
      ]
    );
  };

  const dynamicStyles = {
    container: { backgroundColor: theme.background },
    sectionTitle: { color: theme.accent },
    settingLabel: { color: theme.text },
    settingRow: {
      backgroundColor: theme.background,
      borderBottomColor: isDarkMode ? COLORS.dark : COLORS.light,
    },
  };

  return (
    <View style={[styles.container, dynamicStyles.container]}>
      {/* Scripto Header Text */}
      <Text style={styles.scriptoText}>Scripto</Text>

      <ScrollView
        style={styles.scrollContent}
        contentContainerStyle={styles.scrollContentContainer}
        showsVerticalScrollIndicator={false}
      >
        {/* SECTION: Tampilan */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, dynamicStyles.sectionTitle]}>TAMPILAN</Text>
          <View style={[styles.settingRow, dynamicStyles.settingRow]}>
            <View style={styles.settingLeft}>
              <Ionicons
                name={isDarkMode ? 'moon' : 'sunny'}
                size={22}
                color={COLORS.primary}
              />
              <Text style={[styles.settingLabel, dynamicStyles.settingLabel]}>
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

        {/* SECTION: Bantuan */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, dynamicStyles.sectionTitle]}>BANTUAN</Text>
          <TouchableOpacity
            style={[styles.settingRow, dynamicStyles.settingRow]}
            onPress={handleReportBug}
          >
            <View style={styles.settingLeft}>
              <Ionicons name="mail-outline" size={22} color={COLORS.primary} />
              <Text style={[styles.settingLabel, dynamicStyles.settingLabel]}>
                Laporkan Kendala & Saran
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={COLORS.primary} />
          </TouchableOpacity>
        </View>

        {/* SECTION: Tentang */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, dynamicStyles.sectionTitle]}>TENTANG</Text>
          <View style={[styles.settingRow, { borderBottomWidth: 0 }]}>
            <View style={styles.settingLeft}>
              <Ionicons name="information-circle-outline" size={22} color={COLORS.primary} />
              <Text style={[styles.settingLabel, dynamicStyles.settingLabel]}>
                Versi Aplikasi
              </Text>
            </View>
            <Text style={[styles.versionText, { color: theme.accent }]}>1.0.0</Text>
          </View>
        </View>

        {/* TOMBOL KELUAR */}
        <TouchableOpacity
          style={[styles.logoutButton, { backgroundColor: COLORS.primary }]}
          onPress={handleLogout}
          activeOpacity={0.8}
        >
          <Ionicons name="log-out-outline" size={24} color="#FFF" />
          <Text style={styles.logoutButtonText}>Keluar</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scriptoText: {
    position: 'absolute',
    top: 50,
    left: 0,
    right: 0,
    textAlign: 'center',
    fontSize: 24,
    fontWeight: 'bold',
    color: '#A53860',
    zIndex: 10,
  },
  scrollContent: {
    flex: 1,
  },
  scrollContentContainer: {
    paddingTop: 100,
    paddingHorizontal: 20,
    paddingBottom: 40,
  },
  section: {
    marginBottom: 28,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: 'bold',
    marginBottom: 12,
    letterSpacing: 0.8,
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 16,
    borderBottomWidth: 1,
  },
  settingLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  settingLabel: {
    fontSize: 15,
    fontWeight: '500',
  },
  versionText: {
    fontSize: 15,
    fontWeight: '600',
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    paddingVertical: 16,
    borderRadius: 12,
    marginTop: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  logoutButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FFF',
  },
});

export default SettingsReaderScreen;
