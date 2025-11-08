import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';

import HomepageReaderScreen from '../screens/reader/HomepageReaderScreen';
import LibraryReaderScreen from '../screens/reader/LibraryReaderScreen';
import ProfileReaderScreen from '../screens/reader/ProfileReaderScreen';
import SettingsReaderScreen from '../screens/reader/SettingsReaderScreen';

const colors = {
  primary: '#A53860',
  dark: '#670D2F',
  light: '#EF88AD',
  darkest: '#3A0519',
};

export type ReaderTabParamList = {
  Beranda: undefined;
  Perpustakaan: undefined;
  Profile: undefined;
  Pengaturan: undefined;
};

const Tab = createBottomTabNavigator<ReaderTabParamList>();

const ReaderTabNavigator: React.FC = () => {
  return (
    // @ts-ignore - temporary fix for navigation type mismatch
    <Tab.Navigator
      initialRouteName="Beranda"
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          let iconName;
          let iconSize = focused ? size + 2 : size;

          if (route.name === 'Beranda') {
            iconName = focused ? 'home' : 'home-outline';
          } else if (route.name === 'Perpustakaan') {
            iconName = focused ? 'library' : 'library-outline';
          } else if (route.name === 'Profile') {
            iconName = focused ? 'person' : 'person-outline';
          } else if (route.name === 'Pengaturan') {
            iconName = focused ? 'settings' : 'settings-outline';
          }

          return <Ionicons name={iconName as any} size={iconSize} color={color} />;
        },
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.dark,
        tabBarLabelStyle: { fontSize: 12 },
        headerShown: false,
      })}
    >
      <Tab.Screen name="Beranda" component={HomepageReaderScreen} />
      <Tab.Screen name="Perpustakaan" component={LibraryReaderScreen} />
      <Tab.Screen name="Profile" component={ProfileReaderScreen} />
      <Tab.Screen name="Pengaturan" component={SettingsReaderScreen} />
    </Tab.Navigator>
  );
};

export default ReaderTabNavigator;
