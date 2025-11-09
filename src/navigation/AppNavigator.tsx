import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import LandingScreen from '../screens/LandingScreen';
import LoginScreen from '../screens/auth/LoginScreen';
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
export type RootStackParamList = {
  Landing: undefined;
  Login: undefined;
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
const Stack = createStackNavigator<RootStackParamList>();
const AppNavigator: React.FC = () => (
  <NavigationContainer>
    {}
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
      {}
      <Stack.Screen name="Landing" component={LandingScreen} options={{ headerShown: false }} />
      {}
      <Stack.Screen name="Login" component={LoginScreen} options={{ headerShown: false }} />
      {}
      <Stack.Screen name="ReaderTabs" component={ReaderTabNavigator} options={{ headerShown: false }} />
      {}
      <Stack.Screen name="AuthorStack" component={AuthorTabNavigator} options={{ headerShown: false }} />
      {}
      <Stack.Screen name="SuperAdminScreen" component={SuperAdminScreen} options={{ title: 'Dashboard Super Admin' }} />
      {}
      <Stack.Screen name="WritingScreen" component={WritingScreen} options={{ title: 'Tulis Karya Baru' }} />
      {}
      <Stack.Screen name="ArchiveScreen" component={ArchiveScreen} options={{ headerShown: false }} />
      {}
      <Stack.Screen name="EditScreen" component={EditScreen} options={{ headerShown: false }} />
      {}
      <Stack.Screen name="EditProfileScreen" component={EditProfileScreen} options={{ headerShown: false }} />
      {}
      <Stack.Screen name="CreatePromotionScreen" component={CreatePromotionScreen} options={{ headerShown: false }} />
      {}
      <Stack.Screen name="ChapterWritingScreen" component={ChapterWritingScreen} options={{ headerShown: false }} />
      {}
      <Stack.Screen name="ChapterManagementScreen" component={ChapterManagementScreen} options={{ headerShown: false }} />
      {}
      <Stack.Screen name="ContentDetailScreen" component={ContentDetailScreen} options={{ headerShown: false }} />
    </Stack.Navigator>
  </NavigationContainer>
);
export default AppNavigator;
