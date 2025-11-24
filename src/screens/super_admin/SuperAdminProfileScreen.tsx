import React from 'react';
import { View, Text, StyleSheet, Button, Switch } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { signOut } from '../../services/AuthService';


const colors = {
  darkest: '#3A0519',
  dark: '#670D2F',
  primary: '#A53860',
  light: '#EF88AD',
  white: '#FFFFFF',
};

const SuperAdminProfileScreen = ({ navigation }) => {
  const [isDarkMode, setIsDarkMode] = React.useState(false);

  const handleLogout = async () => {
    await signOut();
    navigation.replace('Home');
  };

  return (
    <View style={[styles.container, isDarkMode && { backgroundColor: colors.darkest }]}>  
      <Ionicons name="person-circle" size={80} color={isDarkMode ? colors.light : colors.primary} style={{ marginBottom: 10 }} />
      <Text style={[styles.title, isDarkMode && { color: colors.light }]}>Profil Super Admin</Text>
      <View style={styles.profileInfo}>
        <Text style={[styles.label, isDarkMode && { color: colors.light }]}>Nama:</Text>
        <Text style={[styles.value, isDarkMode && { color: colors.light }]}>Super Admin Scripto</Text>
        <Text style={[styles.label, isDarkMode && { color: colors.light }]}>Email:</Text>
        <Text style={[styles.value, isDarkMode && { color: colors.light }]}>superadmin@scripto.com</Text>
      </View>
      <View style={styles.settingsSection}>
        <Text style={[styles.sectionTitle, isDarkMode && { color: colors.light }]}>Pengaturan</Text>
        <View style={styles.settingRow}>
          <Ionicons name="moon" size={24} color={isDarkMode ? colors.light : colors.primary} />
          <Text style={[styles.settingLabel, isDarkMode && { color: colors.light }]}>Dark Mode</Text>
          <Switch value={isDarkMode} onValueChange={setIsDarkMode} />
        </View>
        <Button title="Logout" onPress={handleLogout} color={isDarkMode ? colors.light : colors.darkest} />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F8F8',
    alignItems: 'center',
    padding: 20,
  },
  title: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#A53860',
    marginBottom: 20,
  },
  profileInfo: {
    width: '100%',
    marginBottom: 30,
  },
  label: {
    fontSize: 16,
    color: '#670D2F',
    fontWeight: 'bold',
  },
  value: {
    fontSize: 16,
    color: '#A53860',
    marginBottom: 10,
  },
  settingsSection: {
    width: '100%',
    marginTop: 20,
    alignItems: 'flex-start',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#A53860',
    marginBottom: 10,
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
  },
  settingLabel: {
    fontSize: 16,
    marginLeft: 10,
    marginRight: 10,
    color: '#670D2F',
  },
});

export default SuperAdminProfileScreen;
