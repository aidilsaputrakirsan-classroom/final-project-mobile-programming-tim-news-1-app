import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Switch } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../context/ThemeContext';
import { supabase } from '../../services/supabase';
import { signOut } from '../../services/AuthService';

const SuperAdminProfileScreen = ({ navigation }) => {
  const { theme, toggleTheme, COLORS } = useTheme();
  const [email, setEmail] = useState('');

  useEffect(() => {
    const fetchEmail = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      setEmail(session?.user?.email || '');
    };
    fetchEmail();
  }, []);

  const handleLogout = async () => {
    await signOut();
    navigation.replace('Login');
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>  
      <View style={styles.wrapper}>
        <View style={styles.profileCard}>
          <Ionicons name="person" size={72} color={COLORS.primary} style={{ marginBottom: 16 }} />
          <Text style={[styles.email, { color: theme.text }]}>{email}</Text>
        </View>
        <View style={styles.settingsCard}> 
          <View style={styles.settingRow}>
            <Ionicons name={theme.background === COLORS.darkest ? "moon" : "sunny"} size={22} color={COLORS.primary} style={{ marginRight: 8 }} />
            <Text style={[styles.settingLabel, { color: theme.text }]}>Dark Mode</Text>
            <Switch value={theme.background === COLORS.darkest} onValueChange={toggleTheme} />
          </View>
          <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
            <Ionicons name="log-out" size={18} color={'#fff'} style={{ marginRight: 6 }} />
            <Text style={styles.logoutText}>Logout</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F8F8',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 0,
  },
  wrapper: {
    width: '100%',
    maxWidth: 340,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 28,
    alignSelf: 'center',
  },
  profileCard: {
    width: '100%',
    backgroundColor: '#fff',
    borderRadius: 20,
    alignItems: 'center',
    paddingVertical: 32,
    paddingHorizontal: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.07,
    shadowRadius: 6,
    elevation: 2,
    marginBottom: 0,
  },
  email: {
    fontSize: 19,
    fontWeight: '600',
    marginBottom: 0,
    letterSpacing: 0.2,
    textAlign: 'center',
  },
  settingsCard: {
    width: '100%',
    backgroundColor: '#fff',
    borderRadius: 20,
    alignItems: 'center',
    paddingVertical: 22,
    paddingHorizontal: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.07,
    shadowRadius: 6,
    elevation: 1,
    gap: 18,
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '90%',
    marginBottom: 10,
    gap: 8,
  },
  settingLabel: {
    fontSize: 15,
    fontWeight: '500',
    letterSpacing: 0.1,
    flex: 1,
    textAlign: 'left',
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 16,
    marginTop: 8,
    width: '90%',
    backgroundColor: '#FF5A5F',
    shadowColor: '#FF5A5F',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.10,
    shadowRadius: 3,
    elevation: 1,
  },
  logoutText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 15,
    letterSpacing: 0.2,
  },
});

export default SuperAdminProfileScreen;
