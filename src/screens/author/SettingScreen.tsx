import React, { useState, useEffect } from 'react';
import {View, Text, StyleSheet, Button, Switch, TouchableOpacity, ScrollView, Linking, ActivityIndicator, Alert, Image, Modal, TextInput,} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { signOut } from '../../services/AuthService';
import { supabase } from '../../services/supabase';
import { useTheme } from '../../context/ThemeContext';


const SettingScreen = ({ navigation }) => {
  // Ambil theme dari context
  const {
    theme = { background: '#ffffff', text: '#000000', accent: '#A53860' },
    toggleTheme = () => {},
    COLORS = { darkest: '#3A0519', dark: '#670D2F', light: '#EF88AD', white: '#FFFFFF' },
    isDarkMode = false,
  } = useTheme() || {};

  // State untuk UI
  const [userEmail, setUserEmail] = useState('Memuat...');
  const [username, setUsername] = useState('Memuat...');
  const [profileImage, setProfileImage] = useState(null);
  const [loading, setLoading] = useState(false);
  
  // State untuk modal ubah password
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordLoading, setPasswordLoading] = useState(false);
  const [showOldPassword, setShowOldPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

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
            
            // Fetch user profile data
            const { data: userData, error } = await supabase
              .from('users')
              .select('username, profile_image')
              .eq('user_id', session.user.id)
              .single();
            
            if (!error && userData) {
              setUsername(userData.username || 'Username tidak tersedia');
              setProfileImage(userData.profile_image || null);
            }
          } else {
            setUserEmail('Guest/Tidak Terdeteksi');
            setUsername('Guest');
          }
        }
      } catch (err) {
        console.error('[SettingScreen] getSession error:', err);
        if (mounted) {
          setUserEmail('Guest/Tidak Terdeteksi');
          setUsername('Guest');
        }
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

      // Navigate ke halaman autentikasi (login)
      navigation.replace('Login');
      console.log('[SettingScreen] navigation.replace LoginScreen executed');
    } catch (err) {
      console.error('[SettingScreen] performLogout error:', err);
      Alert.alert('Logout Gagal', 'Terjadi masalah saat logout: ' + (err?.message || String(err)));
    } finally {
      setLoading(false);
    }
  };

  // HANDLER: Laporkan bug via email
  const handleReportBug = () => {
    const emailUrl = 'mailto:support@scripto.com?subject=Laporan Kendala Aplikasi Scripto';
    Linking.openURL(emailUrl).catch(err => console.error('Gagal membuka email:', err));
  };

  // HANDLER: Hapus akun
  const handleDeleteAccount = () => {
    // Tampilkan konfirmasi hapus akun
    Alert.alert(
      'Hapus Akun Permanen',
      'Aksi ini tidak bisa dibatalkan. Semua data dan karya Anda akan hilang. Lanjutkan?',
      [
        { text: 'Batal', style: 'cancel' },
        {
          text: 'Hapus',
          style: 'destructive',
          onPress: () => Alert.alert('Info', 'Logika hapus akun belum diimplementasikan.'),
        },
      ]
    );
  };

  // HANDLER: Ubah kata sandi
  const handleChangePassword = async () => {
    // Validasi input
    if (!oldPassword || !newPassword || !confirmPassword) {
      Alert.alert('Peringatan', 'Semua field harus diisi');
      return;
    }

    if (newPassword !== confirmPassword) {
      Alert.alert('Peringatan', 'Kata sandi baru dan konfirmasi tidak cocok');
      return;
    }

    if (newPassword.length < 6) {
      Alert.alert('Peringatan', 'Kata sandi baru minimal 6 karakter');
      return;
    }

    // Konfirmasi perubahan
    Alert.alert(
      'Konfirmasi',
      'Yakin ingin mengganti kata sandi?',
      [
        { text: 'Batal', style: 'cancel' },
        {
          text: 'Ganti',
          onPress: async () => {
            setPasswordLoading(true);
            try {
              const { data: { session } } = await supabase.auth.getSession();
              if (!session) {
                Alert.alert('Error', 'Sesi tidak ditemukan');
                return;
              }

              // Update password di Supabase Auth
              const { error: authError } = await supabase.auth.updateUser({
                password: newPassword
              });

              if (authError) throw authError;

              // Update password di tabel users (optional, untuk backup)
              const { error: dbError } = await supabase
                .from('users')
                .update({ password: newPassword })
                .eq('user_id', session.user.id);

              if (dbError) {
                console.error('Error updating password in users table:', dbError);
              }

              Alert.alert('Berhasil', 'Kata sandi berhasil diubah');
              
              // Reset modal
              setShowPasswordModal(false);
              setOldPassword('');
              setNewPassword('');
              setConfirmPassword('');
            } catch (error) {
              console.error('Change password error:', error);
              Alert.alert('Gagal', error.message || 'Gagal mengubah kata sandi');
            } finally {
              setPasswordLoading(false);
            }
          }
        }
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
      {/* Floating Back Button */}
      <TouchableOpacity 
        style={styles.backButton}
        onPress={() => navigation.goBack()}
      >
        <Ionicons name="arrow-back" size={24} color="#FFF" />
      </TouchableOpacity>

      {/* Scripto Text */}
      <Text style={styles.scriptoText}>Scripto</Text>

      {/* Konten Settings */}
      <ScrollView
        style={styles.scrollContent}
        contentContainerStyle={{ flexGrow: 1, padding: 20, paddingTop: 100 }}
        keyboardShouldPersistTaps="handled"
      >
        {/* SECTION: Status Akun */}
        <View style={[styles.accountSection, { backgroundColor: isDarkMode ? COLORS.dark : '#F5F5F5', borderColor: theme.accent }]}>
          <View style={styles.accountHeader}>
            {profileImage ? (
              <Image source={{ uri: profileImage }} style={styles.profileImage} />
            ) : (
              <View style={[styles.profileImagePlaceholder, { backgroundColor: theme.accent }]}>
                <Ionicons name="person" size={40} color="#FFF" />
              </View>
            )}
            <View style={styles.accountInfo}>
              <Text style={[styles.accountUsername, { color: theme.text }]}>{username}</Text>
              <Text style={[styles.accountRole, { color: theme.accent }]}>Pengarang</Text>
              <Text style={[styles.accountEmail, { color: theme.text }]}>{userEmail}</Text>
            </View>
          </View>
        </View>

        {/* SECTION: Tampilan */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, dynamicStyles.sectionTitle]}>Tampilan</Text>
          
          <View style={[styles.settingCard, { backgroundColor: isDarkMode ? COLORS.dark : '#FFF', borderColor: isDarkMode ? '#444' : '#E0E0E0' }]}>
            {/* Toggle Dark Mode */}
            <View style={styles.settingRow}>
              <View style={styles.settingLeft}>
                <Ionicons name={isDarkMode ? "moon" : "sunny"} size={24} color={theme.accent} style={styles.settingIcon} />
                <Text style={[styles.settingLabel, { color: theme.text }]}>Mode Gelap</Text>
              </View>
              <Switch
                trackColor={{ false: '#E0E0E0', true: theme.accent }}
                thumbColor={COLORS.white}
                onValueChange={toggleTheme}
                value={isDarkMode}
              />
            </View>
          </View>
        </View>

        {/* SECTION: Keamanan */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, dynamicStyles.sectionTitle]}>Keamanan</Text>
          
          <View style={[styles.settingCard, { backgroundColor: isDarkMode ? COLORS.dark : '#FFF', borderColor: isDarkMode ? '#444' : '#E0E0E0' }]}>
            {/* Ubah Password */}
            <TouchableOpacity
              style={styles.settingRow}
              onPress={() => setShowPasswordModal(true)}
            >
              <View style={styles.settingLeft}>
                <Ionicons name="lock-closed" size={24} color={theme.accent} style={styles.settingIcon} />
                <Text style={[styles.settingLabel, { color: theme.text }]}>Ubah Kata Sandi</Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color={theme.accent} />
            </TouchableOpacity>
          </View>
        </View>

        {/* SECTION: Bantuan */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, dynamicStyles.sectionTitle]}>Bantuan & Informasi</Text>
          
          <View style={[styles.settingCard, { backgroundColor: isDarkMode ? COLORS.dark : '#FFF', borderColor: isDarkMode ? '#444' : '#E0E0E0' }]}>
            {/* Laporkan Bug */}
            <TouchableOpacity style={styles.settingRow} onPress={handleReportBug}>
              <View style={styles.settingLeft}>
                <Ionicons name="mail" size={24} color={theme.accent} style={styles.settingIcon} />
                <Text style={[styles.settingLabel, { color: theme.text }]}>Laporkan Kendala & Saran</Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color={theme.accent} />
            </TouchableOpacity>

            <View style={[styles.settingDivider, { backgroundColor: isDarkMode ? '#444' : '#E0E0E0' }]} />

            {/* Privacy Policy */}
            <TouchableOpacity
              style={styles.settingRow}
              onPress={() => Alert.alert('Kebijakan Privasi', 'Scripto berkomitmen melindungi privasi Anda. Data Anda tersimpan aman di database terenkripsi dan tidak akan dibagikan kepada pihak ketiga.')}
            >
              <View style={styles.settingLeft}>
                <Ionicons name="document-text" size={24} color={theme.accent} style={styles.settingIcon} />
                <Text style={[styles.settingLabel, { color: theme.text }]}>Kebijakan Privasi</Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color={theme.accent} />
            </TouchableOpacity>

            <View style={[styles.settingDivider, { backgroundColor: isDarkMode ? '#444' : '#E0E0E0' }]} />

            {/* Info Versi */}
            <View style={styles.settingRow}>
              <View style={styles.settingLeft}>
                <Ionicons name="information-circle" size={24} color={theme.accent} style={styles.settingIcon} />
                <Text style={[styles.settingLabel, { color: theme.text }]}>Versi Aplikasi</Text>
              </View>
              <Text style={[styles.versionText, { color: theme.accent }]}>1.0.0</Text>
            </View>
          </View>
        </View>

        {/* Tombol Logout */}
        <TouchableOpacity
          style={[styles.logoutButton, { backgroundColor: isDarkMode ? COLORS.dark : '#FFF', borderColor: theme.accent }]}
          onPress={performLogout}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator size="small" color={theme.accent} />
          ) : (
            <>
              <Ionicons name="log-out-outline" size={24} color={theme.accent} />
              <Text style={[styles.logoutButtonText, { color: theme.accent }]}>Keluar dari Akun</Text>
            </>
          )}
        </TouchableOpacity>

        {/* Tombol Hapus Akun */}
        <TouchableOpacity
          style={styles.deleteAccountButton}
          onPress={handleDeleteAccount}
        >
          <Ionicons name="trash-outline" size={24} color="#FFF" />
          <Text style={styles.deleteAccountButtonText}>Hapus Akun</Text>
        </TouchableOpacity>
      </ScrollView>

      {/* Modal Ubah Kata Sandi */}
      <Modal
        visible={showPasswordModal}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowPasswordModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: isDarkMode ? COLORS.dark : '#FFF' }]}>
            <Text style={[styles.modalTitle, { color: theme.text }]}>Ubah Kata Sandi</Text>
            
            {/* Input Kata Sandi Lama */}
            <View style={styles.inputGroup}>
              <Text style={[styles.inputLabel, { color: theme.text }]}>Kata Sandi Lama</Text>
              <View style={styles.passwordInputContainer}>
                <TextInput
                  style={[styles.passwordInput, { 
                    backgroundColor: isDarkMode ? '#000' : '#F5F5F5',
                    color: theme.text,
                    borderColor: theme.accent
                  }]}
                  placeholder="Masukkan kata sandi lama"
                  placeholderTextColor={isDarkMode ? '#999' : '#666'}
                  secureTextEntry={!showOldPassword}
                  value={oldPassword}
                  onChangeText={setOldPassword}
                />
                <TouchableOpacity
                  style={styles.eyeIcon}
                  onPress={() => setShowOldPassword(!showOldPassword)}
                >
                  <Ionicons name={showOldPassword ? "eye" : "eye-off"} size={22} color={theme.accent} />
                </TouchableOpacity>
              </View>
            </View>

            {/* Input Kata Sandi Baru */}
            <View style={styles.inputGroup}>
              <Text style={[styles.inputLabel, { color: theme.text }]}>Kata Sandi Baru</Text>
              <View style={styles.passwordInputContainer}>
                <TextInput
                  style={[styles.passwordInput, { 
                    backgroundColor: isDarkMode ? '#000' : '#F5F5F5',
                    color: theme.text,
                    borderColor: theme.accent
                  }]}
                  placeholder="Masukkan kata sandi baru"
                  placeholderTextColor={isDarkMode ? '#999' : '#666'}
                  secureTextEntry={!showNewPassword}
                  value={newPassword}
                  onChangeText={setNewPassword}
                />
                <TouchableOpacity
                  style={styles.eyeIcon}
                  onPress={() => setShowNewPassword(!showNewPassword)}
                >
                  <Ionicons name={showNewPassword ? "eye" : "eye-off"} size={22} color={theme.accent} />
                </TouchableOpacity>
              </View>
            </View>

            {/* Input Konfirmasi Kata Sandi Baru */}
            <View style={styles.inputGroup}>
              <Text style={[styles.inputLabel, { color: theme.text }]}>Konfirmasi Kata Sandi Baru</Text>
              <View style={styles.passwordInputContainer}>
                <TextInput
                  style={[styles.passwordInput, { 
                    backgroundColor: isDarkMode ? '#000' : '#F5F5F5',
                    color: theme.text,
                    borderColor: theme.accent
                  }]}
                  placeholder="Konfirmasi kata sandi baru"
                  placeholderTextColor={isDarkMode ? '#999' : '#666'}
                  secureTextEntry={!showConfirmPassword}
                  value={confirmPassword}
                  onChangeText={setConfirmPassword}
                />
                <TouchableOpacity
                  style={styles.eyeIcon}
                  onPress={() => setShowConfirmPassword(!showConfirmPassword)}
                >
                  <Ionicons name={showConfirmPassword ? "eye" : "eye-off"} size={22} color={theme.accent} />
                </TouchableOpacity>
              </View>
            </View>

            {/* Buttons */}
            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.modalButton, styles.cancelButton, { borderColor: theme.accent }]}
                onPress={() => {
                  setShowPasswordModal(false);
                  setOldPassword('');
                  setNewPassword('');
                  setConfirmPassword('');
                }}
              >
                <Text style={[styles.cancelButtonText, { color: theme.accent }]}>Batal</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.modalButton, styles.submitButton, { backgroundColor: theme.accent }]}
                onPress={handleChangePassword}
                disabled={passwordLoading}
              >
                {passwordLoading ? (
                  <ActivityIndicator size="small" color="#FFF" />
                ) : (
                  <Text style={styles.submitButtonText}>Ganti</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
};
const styles = StyleSheet.create({
  container: { flex: 1 },
  backButton: {
    position: 'absolute',
    top: 50,
    left: 20,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(165, 56, 96, 0.9)',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 10,
    elevation: 5,
  },
  scriptoText: {
    position: 'absolute',
    top: 55,
    right: 20,
    fontSize: 18,
    fontWeight: 'bold',
    color: '#A53860',
    zIndex: 10,
  },
  scrollContent: {
    flex: 1,
  },
  accountSection: {
    padding: 20,
    borderRadius: 16,
    borderWidth: 2,
    marginBottom: 30,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  accountHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  profileImage: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#E0E0E0',
  },
  profileImagePlaceholder: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  accountInfo: {
    flex: 1,
    gap: 4,
  },
  accountUsername: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  accountRole: {
    fontSize: 15,
    fontWeight: '600',
    letterSpacing: 0.3,
  },
  accountEmail: {
    fontSize: 12,
    opacity: 0.7,
  },
  section: { marginBottom: 30, width: '100%' },
  sectionTitle: { 
    fontSize: 16, 
    fontWeight: '600', 
    marginBottom: 12, 
    paddingHorizontal: 5,
    textTransform: 'capitalize',
  },
  settingCard: {
    borderRadius: 12,
    borderWidth: 1,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
  },
  settingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 16,
  },
  settingLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  settingIcon: {
    marginRight: 12,
  },
  settingLabel: { 
    fontSize: 16,
    fontWeight: '500',
  },
  settingDivider: {
    height: 1,
    marginLeft: 52,
  },
  versionText: { 
    fontSize: 14, 
    fontWeight: '600',
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    paddingVertical: 16,
    borderRadius: 12,
    borderWidth: 2,
    marginTop: 10,
    marginBottom: 12,
  },
  logoutButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  deleteAccountButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    paddingVertical: 16,
    borderRadius: 12,
    backgroundColor: '#DC2626',
    marginBottom: 40,
    shadowColor: '#DC2626',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 4,
  },
  deleteAccountButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FFF',
  },
  // Modal styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContent: {
    width: '100%',
    maxWidth: 400,
    borderRadius: 16,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  modalTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center',
  },
  inputGroup: {
    marginBottom: 16,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
  },
  passwordInputContainer: {
    position: 'relative',
  },
  passwordInput: {
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 16,
    paddingVertical: 12,
    paddingRight: 50,
    fontSize: 16,
  },
  eyeIcon: {
    position: 'absolute',
    right: 16,
    top: 12,
    padding: 4,
  },
  input: {
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
  },
  modalButtons: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 24,
  },
  modalButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelButton: {
    borderWidth: 2,
    backgroundColor: 'transparent',
  },
  cancelButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  submitButton: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
  },
  submitButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FFF',
  },
});
export default SettingScreen;