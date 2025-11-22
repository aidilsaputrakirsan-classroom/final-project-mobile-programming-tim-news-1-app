import React, { useContext } from 'react';
import {View, Text, StyleSheet, TouchableOpacity, Switch, ScrollView, Alert, Button,} from 'react-native';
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
  const dynamicStyles = {
    container: { backgroundColor: theme.background },
    sectionTitle: { color: theme.accent },
    settingLabel: { color: theme.text },
    settingRow: {
      backgroundColor: theme.background,
      borderBottomColor: isDarkMode ? COLORS.dark : COLORS.light,
    },
  };
  const handleDeleteAccount = () => {
    Alert.alert(
      'Delete Account',
      'Account deletion is not available for Guest mode.',
      [{ text: 'OK' }]
    );
  };
  const handleLogout = () => {
    Alert.alert(
      'Logout',
      'You will be logged out from guest mode. Continue?',
      [
        { text: 'Cancel', style: 'cancel' },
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
      'Report Issues & Suggestions',
      'Please send an email to support@karsastra.com to report issues or provide suggestions.',
      [{ text: 'OK' }]
    );
  };
  const handlePrivacy = () => {
    Alert.alert(
      'Privacy Policy',
      'Karsastra respects your privacy. For more information, visit our website.',
      [{ text: 'OK' }]
    );
  };
  return (
    <View style={[styles.container, dynamicStyles.container]}>
      {}
      <View style={[styles.header, { backgroundColor: COLORS.primary }]}>
        <View style={{ width: 28 }} />
        <Text style={styles.headerTitle}>Settings</Text>
        <View style={{ width: 28 }} />
      </View>
      <ScrollView contentContainerStyle={styles.content}>
        {}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, dynamicStyles.sectionTitle]}>ACCOUNT STATUS</Text>
          <View style={styles.statusContainer}>
            <Text style={[styles.settingLabel, dynamicStyles.settingLabel]}>
              Logged in as:{' '}
              <Text style={{ color: COLORS.primary, fontWeight: 'bold' }}>Guest</Text>
            </Text>
            <Text style={[styles.settingLabel, dynamicStyles.settingLabel]}>
              Role: Reader
            </Text>
          </View>
        </View>
        {}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, dynamicStyles.sectionTitle]}>
            APPEARANCE & SECURITY
          </Text>
          <View style={[styles.settingRow, dynamicStyles.settingRow]}>
            <View style={styles.settingLeft}>
              <Ionicons
                name={isDarkMode ? 'moon' : 'sunny'}
                size={22}
                color={COLORS.primary}
              />
              <Text style={[styles.settingLabel, dynamicStyles.settingLabel]}>
                Dark Mode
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
        {}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, dynamicStyles.sectionTitle]}>HELP & INFO</Text>
          <TouchableOpacity
            style={[styles.settingRow, dynamicStyles.settingRow]}
            onPress={handleHelp}
          >
            <View style={styles.settingLeft}>
              <Ionicons name="mail" size={22} color={COLORS.primary} />
              <Text style={[styles.settingLabel, dynamicStyles.settingLabel]}>
                Report Issues & Suggestions
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={COLORS.primary} />
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.settingRow, dynamicStyles.settingRow]}
            onPress={handlePrivacy}
          >
            <View style={styles.settingLeft}>
              <Ionicons name="document-text" size={22} color={COLORS.primary} />
              <Text style={[styles.settingLabel, dynamicStyles.settingLabel]}>
                Privacy Policy
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={COLORS.primary} />
          </TouchableOpacity>
          <View style={styles.settingRow}>
            <Text style={[styles.settingLabel, dynamicStyles.settingLabel]}>
              App Version: 1.0.0
            </Text>
          </View>
        </View>
        {}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, dynamicStyles.sectionTitle]}>ACCOUNT DELETION</Text>
          <TouchableOpacity
            style={[styles.settingRow, dynamicStyles.settingRow]}
            onPress={handleDeleteAccount}
          >
            <View style={styles.settingLeft}>
              <Ionicons name="trash-outline" size={22} color="#FF3B30" />
              <Text style={[styles.settingLabel, { color: '#FF3B30' }]}>
                Delete Account Permanently
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#FF3B30" />
          </TouchableOpacity>
        </View>
        {}
        <View style={styles.logoutButtonContainer}>
          <Button title="Logout" onPress={handleLogout} color={COLORS.primary} />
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
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 50,
    paddingBottom: 15,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFF',
  },
  content: {
    padding: 16,
    paddingBottom: 100,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: 'bold',
    marginBottom: 12,
    letterSpacing: 0.5,
  },
  statusContainer: {
    paddingVertical: 8,
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 16,
    paddingHorizontal: 0,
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
  logoutButtonContainer: {
    marginTop: 20,
    marginBottom: 40,
  },
});
export default SettingsReaderScreen;
