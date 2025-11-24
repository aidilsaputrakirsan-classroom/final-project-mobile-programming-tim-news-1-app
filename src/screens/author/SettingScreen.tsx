import React, { useState, useEffect } from 'react';
import {View, Text, StyleSheet, Button, Switch, TouchableOpacity, ScrollView, Linking, ActivityIndicator, Alert,} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { signOut } from '../../services/AuthService';
import { supabase } from '../../services/supabase';
import { useTheme } from '../../context/ThemeContext';
import { globalStyles } from '../../styles/globalStyles';


const SettingScreen = ({ navigation }) => {
  // Ambil theme dari context
  const {
    theme = { background: '#ffffff', text: '#000000', accent: '#A53860' },
    toggleTheme = () => {},
    COLORS = { darkest: '#3A0519', dark: '#670D2F', light: '#EF88AD', white: '#FFFFFF' },
  } = useTheme() || {};

  const isDarkMode = theme.background === COLORS.darkest;

  // State untuk UI
  const [userEmail, setUserEmail] = useState('Memuat...');
  const [loading, setLoading] = useState(false);

  // HOOK: Load email user saat pertama buka
  useEffect(() => {
    let mounted = true;

    const fetchSession = async () => {
      try {
        // Ambil session dari Supabase
        const { data } = await supabase.auth.getSession();
        const session = data?.session ?? null;

        if (mounted) {
          if (session) {
            setUserEmail(session.user?.email ?? 'Email tidak tersedia');
          } else {
            setUserEmail('Guest/Tidak Terdeteksi');
          }
        }
      } catch (err) {
        console.error('[SettingScreen] getSession error:', err);
        if (mounted) setUserEmail('Guest/Tidak Terdeteksi');
      }
    };

    fetchSession();

    // Cleanup function
    return () => {
      mounted = false;
    };
  }, []);

  // HANDLER: Logout
  const performLogout = async () => {
    console.log('[SettingScreen] performLogout called');
    setLoading(true);

    try {
      // Logout dari Supabase
      if (typeof signOut === 'function') {
        const res = await signOut();
        console.log('[SettingScreen] signOut result:', res);
      } else {
        const { error } = await supabase.auth.signOut();
        if (error) throw error;
      }

      // Navigate ke halaman reader (public)
      navigation.replace('ReaderTabs');
      console.log('[SettingScreen] navigation.replace ReaderTabs executed');
    } catch (err) {
      console.error('[SettingScreen] performLogout error:', err);
      Alert.alert('Logout Gagal', 'Terjadi masalah saat logout: ' + (err?.message || String(err)));
    } finally {
      setLoading(false);
    }
  };

  // HANDLER: Laporkan bug via email
  const handleReportBug = () => {
    const emailUrl = 'mailto:support@karsastra.com?subject=Laporan Kendala Aplikasi Karsastra';
    Linking.openURL(emailUrl).catch(err => console.error('Gagal membuka email:', err));
  };

  // HANDLER: Hapus akun
  const handleDeleteAccount = () => {
    // Tampilkan konfirmasi hapus akun
    Alert.alert(
      'HAPUS AKUN PERMANEN',
      'Aksi ini tidak bisa dibatalkan. Semua data dan karya Anda akan hilang. Lanjutkan?',
      [
        { text: 'Batal', style: 'cancel' },
        {
          text: 'HAPUS',
          style: 'destructive',
          onPress: () => Alert.alert('Info', 'Logika hapus akun belum diimplementasikan.'),
        },
      ]
    );
  };

  // STYLING DINAMIS (sesuai tema gelap/terang)
  const dynamicStyles = {
    container: { backgroundColor: theme.background },
    sectionTitle: { color: theme.accent },
    settingLabel: { color: theme.text },
    settingRow: {
      backgroundColor: theme.background,
      borderBottomColor: isDarkMode ? COLORS.dark : COLORS.light,
    },
  };

  // RENDER UI
  return (
    <View style={[styles.container, dynamicStyles.container]}>
      {/* Header */}
      {/* Header */}
      <View style={[styles.header, { backgroundColor: COLORS.primary }]}>
        <View style={{ width: 28 }} />
        <Text style={styles.headerTitle}>Pengaturan</Text>
        <View style={{ width: 28 }} />
      </View>

      {/* Konten Settings */}
      <ScrollView
        style={styles.scrollContent}
        contentContainerStyle={{ flexGrow: 1, padding: 20 }}
        keyboardShouldPersistTaps="handled"
      >
        {/* SECTION: Status Akun */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, dynamicStyles.sectionTitle]}>STATUS AKUN</Text>
          <Text style={[styles.statusText, dynamicStyles.settingLabel]}>Masuk sebagai: {userEmail}</Text>
          <Text style={[styles.statusText, dynamicStyles.settingLabel]}>Peran: Pengarang</Text>
        </View>

        {/* SECTION: Tampilan & Keamanan */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, dynamicStyles.sectionTitle]}>TAMPILAN & KEAMANAN</Text>
          
          {/* Toggle Dark Mode */}
          <View style={[styles.settingRow, dynamicStyles.settingRow]}>
            <Text style={dynamicStyles.settingLabel}>Mode Gelap (Dark Mode)</Text>
            <Switch
              trackColor={{ false: COLORS.light, true: COLORS.dark }}
              thumbColor={COLORS.white}
              onValueChange={toggleTheme}
              value={isDarkMode}
            />
          </View>

          {/* Ubah Password */}
          <TouchableOpacity
            style={[styles.settingRow, dynamicStyles.settingRow]}
            onPress={() => Alert.alert('Fitur', 'Navigasi ke Ganti Password')}
          >
            <Text style={dynamicStyles.settingLabel}>Ubah Kata Sandi</Text>
            <Ionicons name="chevron-forward" size={24} color={theme.text} />
          </TouchableOpacity>
        </View>

        {/* SECTION: Bantuan & Info */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, dynamicStyles.sectionTitle]}>BANTUAN & INFO</Text>
          
          {/* Laporkan Bug */}
          <TouchableOpacity style={[styles.settingRow, dynamicStyles.settingRow]} onPress={handleReportBug}>
            <Text style={dynamicStyles.settingLabel}>Laporkan Kendala & Saran</Text>
            <Ionicons name="mail" size={24} color={theme.text} />
          </TouchableOpacity>

          {/* Privacy Policy */}
          <TouchableOpacity
            style={[styles.settingRow, dynamicStyles.settingRow]}
            onPress={() => Linking.openURL('https://karsastra.app/privacy-policy')}
          >
            <Text style={dynamicStyles.settingLabel}>Kebijakan Privasi</Text>
            <Ionicons name="document-text" size={24} color={theme.text} />
          </TouchableOpacity>

          {/* Info Versi */}
          <View style={[styles.appInfo, { backgroundColor: 'transparent' }]}>
            <Text style={[styles.versionText, dynamicStyles.settingLabel]}>Versi Aplikasi: 1.0.0</Text>
          </View>
        </View>

        {/* SECTION: Penghapusan Akun */}
        <View style={styles.section}>
          <Text style={styles.sectionTitleDanger}>PENGHAPUSAN</Text>
          <TouchableOpacity style={[styles.settingRowDanger, dynamicStyles.settingRow]} onPress={handleDeleteAccount}>
            <Text style={styles.settingLabelDanger}>Hapus Akun Permanen</Text>
            <Ionicons name="trash" size={24} color={'red'} />
          </TouchableOpacity>
        </View>

        {/* Tombol Logout */}
        <View style={styles.logoutButtonContainer}>
          {loading ? (
            <ActivityIndicator size="small" color={COLORS.dark} />
          ) : (
            <Button title="Logout dari Akun" onPress={performLogout} color={COLORS.dark} />
          )}
        </View>
      </ScrollView>
    </View>
  );
};
const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 50,
    paddingBottom: 15,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFF',
  },
  scrollContent: {
    flex: 1,
  },
  section: { marginBottom: 30, width: '100%' },
  sectionTitle: { fontSize: 18, fontWeight: 'bold', marginBottom: 10, paddingHorizontal: 5 },
  sectionTitleDanger: { fontSize: 18, fontWeight: 'bold', color: 'red', marginBottom: 10, paddingHorizontal: 5 },
  statusText: { fontSize: 14, marginBottom: 5, paddingHorizontal: 5 },
  settingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 15,
    paddingHorizontal: 10,
    borderBottomWidth: 1,
  },
  settingRowDanger: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 15,
    borderBottomWidth: 1,
    paddingHorizontal: 10,
    borderBottomColor: 'red',
  },
  settingLabel: { fontSize: 16 },
  settingLabelDanger: { fontSize: 16, color: 'red' },
  appInfo: { marginTop: 15, alignItems: 'center' },
  versionText: { fontSize: 12, color: '#670D2F' },
  logoutButtonContainer: {
    marginTop: 30,
    borderRadius: 8,
    overflow: 'hidden',
    paddingHorizontal: 0,
  },
});
export default SettingScreen;