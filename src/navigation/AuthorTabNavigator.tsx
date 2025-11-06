// src/navigation/AuthorTabNavigator.tsx

import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';

// Import Screens yang Dibutuhkan (Asumsikan nama screen baru)
import HomeAuthorScreen from '../screens/author/HomeAuthorScreen';       // Sebagai 'Beranda'
import CreativeScreen from '../screens/author/CreativeScreen';   // Sebagai 'Karya'
import ProfileScreen from '../screens/author/ProfileScreen'; // Sebagai 'Akun'
import SettingScreen from '../screens/author/SettingScreen'; // Sebagai 'Pengaturan'

// Import Colors dari Stylesheet Anda
const colors = {
    primary: '#A53860', 
    dark: '#670D2F',
    light: '#EF88AD',
    darkest: '#3A0519',
};

// Definisikan tipe param list untuk tab navigator
export type AuthorTabParamList = {
  Beranda: undefined;
  Karya: undefined;
  Akun: undefined;
  Pengaturan: undefined;
};

const Tab = createBottomTabNavigator<AuthorTabParamList>();

const AuthorTabNavigator: React.FC = () => {
  return (
    // @ts-ignore - temporary fix for navigation type mismatch
    <Tab.Navigator
      initialRouteName="Beranda"
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          let iconName;
          let iconSize = focused ? size + 2 : size;
          
          // Penentuan Ikon berdasarkan nama route Bahasa Indonesia
          if (route.name === 'Beranda') {
            iconName = focused ? 'home' : 'home-outline';
          } else if (route.name === 'Karya') {
            iconName = focused ? 'book' : 'book-outline';
          } else if (route.name === 'Akun') {
            iconName = focused ? 'person' : 'person-outline';
          } else if (route.name === 'Pengaturan') {
            iconName = focused ? 'settings' : 'settings-outline';
          }

          // Return komponen Ikon
          return <Ionicons name={iconName} size={iconSize} color={color} />;
        },
        tabBarActiveTintColor: colors.primary,    // Pink tua saat aktif
        tabBarInactiveTintColor: colors.dark,      // Maroon gelap saat tidak aktif
        tabBarLabelStyle: { fontSize: 12 },
        headerShown: false, // Sembunyikan header untuk Tab Navigator
      })}
    >
      <Tab.Screen name="Beranda" component={HomeAuthorScreen} />
      <Tab.Screen name="Karya" component={CreativeScreen} />
      <Tab.Screen name="Akun" component={ProfileScreen} />
      <Tab.Screen name="Pengaturan" component={SettingScreen} />
    </Tab.Navigator>
  );
};

export default AuthorTabNavigator;