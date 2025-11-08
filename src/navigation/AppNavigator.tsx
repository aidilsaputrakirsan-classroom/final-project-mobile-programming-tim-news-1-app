// ...existing code...
import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';

// --- Import Screens ---
import LandingScreen from '../screens/LandingScreen';
import LoginScreen from '../screens/auth/LoginScreen';
import HomeScreen from '../screens/reader/HomeScreen';
import SuperAdminScreen from '../screens/super_admin/SuperAdminScreen';
import AuthorTabNavigator from './AuthorTabNavigator';
import ReaderTabNavigator from './ReaderTabNavigator';
import WritingScreen from '../screens/author/WritingScreen';
import ArchiveScreen from '../screens/author/ArchiveScreen';
import EditScreen from '../screens/author/EditScreen';
import EditProfileScreen from '../screens/author/EditProfileScreen';
import CreatePromotionScreen from '../screens/author/CreatePromotionScreen';
import ChapterWritingScreen from '../screens/author/ChapterWritingScreen';
import ChapterManagementScreen from '../screens/author/ChapterManagementScreen';
import ContentDetailScreen from '../screens/author/ContentDetailScreen';

// { changed code }
// Definisikan tipe param list untuk semua route di root stack
export type RootStackParamList = {
  Landing: undefined;
  Login: undefined;
  Home: undefined;
  ReaderTabs: undefined;
  AuthorStack: undefined;
  SuperAdminScreen: undefined;
  WritingScreen: undefined;
  ArchiveScreen: undefined;
  EditScreen: { content: any };
  EditProfileScreen: undefined;
  CreatePromotionScreen: undefined;
  ChapterWritingScreen: { 
    mode: 'single' | 'chapters'; 
    category: string; 
    onSave: (data: any) => void;
    initialContent?: any;
    chapterIndex?: number;
  };
  ChapterManagementScreen: {
    initialChapters?: any[];
    category: string;
    onSaveChapters: (chapters: any[]) => void;
  };
  ContentDetailScreen: {
    content: any;
  };
};
// { end changed code }

const Stack = createStackNavigator<RootStackParamList>();

const AppNavigator: React.FC = () => (
  <NavigationContainer>
    {/* @ts-ignore - temporary fix for navigation type mismatch */}
    <Stack.Navigator
      initialRouteName="Landing"
      screenOptions={{
        headerStyle: {
          backgroundColor: '#A53860',
        },
        headerTintColor: '#FFFFFF',
        headerTitleStyle: {
          fontWeight: 'bold',
        },
      }}
    >
      {/* 0. LANDING PAGE */}
      <Stack.Screen name="Landing" component={LandingScreen} options={{ headerShown: false }} />
      
      {/* 1. LAYAR OTENTIKASI */}
      <Stack.Screen name="Login" component={LoginScreen} options={{ headerShown: false }} />

      {/* 2. LAYAR PEMBACA (DESTINASI LOGOUT & GUEST) */}
      <Stack.Screen name="ReaderTabs" component={ReaderTabNavigator} options={{ headerShown: false }} />
      <Stack.Screen name="Home" component={HomeScreen} options={{ title: 'Scripto' }} />

      {/* 3. LAYAR AUTHOR UTAMA */}
      <Stack.Screen name="AuthorStack" component={AuthorTabNavigator} options={{ headerShown: false }} />

      {/* 4. LAYAR ADMIN */}
      <Stack.Screen name="SuperAdminScreen" component={SuperAdminScreen} options={{ title: 'Dashboard Super Admin' }} />

      {/* Layar untuk Menulis Konten */}
      <Stack.Screen name="WritingScreen" component={WritingScreen} options={{ title: 'Tulis Karya Baru' }} />
      
      {/* Layar Arsip */}
      <Stack.Screen name="ArchiveScreen" component={ArchiveScreen} options={{ headerShown: false }} />
      
      {/* Layar Edit */}
      <Stack.Screen name="EditScreen" component={EditScreen} options={{ headerShown: false }} />
      
      {/* Layar Edit Profil */}
      <Stack.Screen name="EditProfileScreen" component={EditProfileScreen} options={{ headerShown: false }} />
      
      {/* Layar Buat Promosi */}
      <Stack.Screen name="CreatePromotionScreen" component={CreatePromotionScreen} options={{ headerShown: false }} />
      
      {/* Layar Menulis Bab */}
      <Stack.Screen name="ChapterWritingScreen" component={ChapterWritingScreen} options={{ headerShown: false }} />
      
      {/* Layar Kelola Bab */}
      <Stack.Screen name="ChapterManagementScreen" component={ChapterManagementScreen} options={{ headerShown: false }} />
      
      {/* Layar Detail Konten */}
      <Stack.Screen name="ContentDetailScreen" component={ContentDetailScreen} options={{ headerShown: false }} />
    </Stack.Navigator>
  </NavigationContainer>
);

export default AppNavigator;
// ...existing code...