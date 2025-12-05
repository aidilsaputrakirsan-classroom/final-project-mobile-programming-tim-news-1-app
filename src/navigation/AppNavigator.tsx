import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import LandingScreen from '../screens/LandingScreen';
import LoginScreen from '../screens/auth/LoginScreen';
import SuperAdminTabNavigator from './SuperAdminTabNavigator';
import AuthorTabNavigator from './AuthorTabNavigator';
import ReaderTabNavigator from './ReaderTabNavigator';
import ArchiveScreen from '../screens/author/ArchiveScreen';
import EditScreen from '../screens/author/EditScreen';
import EditProfileScreen from '../screens/author/EditProfileScreen';
import CreatePromotionScreen from '../screens/author/CreatePromotionScreen';
import ChapterManagementScreen from '../screens/author/ChapterManagementScreen';
import ChapterWriting1 from '../screens/author/ChapterWriting1';
import ChapterWriting3 from '../screens/author/ChapterWriting3';
import ChapterEditor from '../screens/author/ChapterEditor';
import ContentDetailAuthor1Screen from '../screens/author/ContentDetailAuthor1Screen';
import ContentDetailAuthor2Screen from '../screens/author/ContentDetailAuthor2Screen';
import SuperAdminAllWorksScreen from '../screens/super_admin/SuperAdminAllWorksScreen';
import SuperAdminAllPromotionsScreen from '../screens/super_admin/SuperAdminAllPromotionsScreen';
import SuperAdminAllAuthorsScreen from '../screens/super_admin/SuperAdminAllAuthorsScreen';
import SuperAdminEducationScreen from '../screens/super_admin/SuperAdminEducationScreen';
import GamificationScreen from '../screens/author/GamificationScreen';
import EducationListScreen from '../screens/author/EducationListScreen';
import EducationDetailScreen from '../screens/author/EducationDetailScreen';
import PromotionWriting1 from '../screens/author/PromotionWriting1';
import PromotionWriting2 from '../screens/author/PromotionWriting2';
import ChatScreen from '../screens/author/ChatScreen';
import PublicProfileScreen from '../screens/author/PublicProfileScreen';


export type RootStackParamList = {
  Landing: undefined;
  Login: undefined;
  ReaderTabs: undefined;
  AuthorStack: undefined;
  SuperAdminScreen: undefined;
  ArchiveScreen: undefined;
  EditScreen: { content: any };
  EditProfileScreen: undefined;
  CreatePromotionScreen: undefined;
  SuperAdminAllWorksScreen: undefined;
  SuperAdminAllPromotionsScreen: undefined;
  SuperAdminAllAuthorsScreen: undefined;
  SuperAdminEducationScreen: undefined;
  Gamification: { userPoints: number; userLevel: number };
  EducationList: undefined;
  EducationDetail: { education: any };
  PublicProfile: { userId: string };

  ChapterWriting1: undefined;
  ChapterWriting3: {
    title: string;
    jenis: string;
    selectedKategori: string[];
    coverImage: string | null;
    writingMode: 'single' | 'chapters';
  };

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

  ChapterEditor: {
    mode: 'chapters';
    chapterIndex: number;
    initialContent?: any;
    onSave: (data: any) => void;
  };

  ContentDetailAuthor1: {
    contentId: string;
  };

  ContentDetailAuthor2: {
    contentId: string;
    mode: string;
  };

  PromotionWriting1: undefined;
  PromotionWriting2: {
  title: string;
  coverImage: string | null;
  jenis: string;
  }
  ChatScreen: undefined;
};

const Stack = createStackNavigator<RootStackParamList>();
const AppNavigator: React.FC = () => (
  <NavigationContainer>
    {/* @ts-ignore */}
    <Stack.Navigator
      id={undefined}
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
      <Stack.Screen name="Landing" component={LandingScreen} options={{ headerShown: false }} />
      <Stack.Screen name="Login" component={LoginScreen} options={{ headerShown: false }} />
      <Stack.Screen name="ReaderTabs" component={ReaderTabNavigator} options={{ headerShown: false }} />
      <Stack.Screen name="AuthorStack" component={AuthorTabNavigator} options={{ headerShown: false }} />
      <Stack.Screen name="SuperAdminScreen" component={SuperAdminTabNavigator} options={{ headerShown: false }} />
      <Stack.Screen name="ChapterWriting1" component={ChapterWriting1} options={{ headerShown: false }} />
      <Stack.Screen name="ChapterWriting3" component={ChapterWriting3} options={{ headerShown: false }} />
      <Stack.Screen name="ArchiveScreen" component={ArchiveScreen} options={{ headerShown: false }} />
      <Stack.Screen name="EditScreen" component={EditScreen} options={{ headerShown: false }} />
      <Stack.Screen name="EditProfileScreen" component={EditProfileScreen} options={{ headerShown: false }} />
      <Stack.Screen name="CreatePromotionScreen" component={CreatePromotionScreen} options={{ headerShown: false }} />
      <Stack.Screen name="ChapterManagementScreen" component={ChapterManagementScreen} options={{ headerShown: false }} />
      <Stack.Screen name="ChapterEditor" component={ChapterEditor} options={{ headerShown: false }} />
      <Stack.Screen name="ContentDetailAuthor1" component={ContentDetailAuthor1Screen} options={{ headerShown: false }} />
      <Stack.Screen name="ContentDetailAuthor2" component={ContentDetailAuthor2Screen} options={{ headerShown: false }} />
      <Stack.Screen name="SuperAdminAllWorksScreen" component={SuperAdminAllWorksScreen} options={{ headerTitle: '' }} />
      <Stack.Screen name="SuperAdminAllPromotionsScreen" component={SuperAdminAllPromotionsScreen} options={{ headerTitle: '' }} />
      <Stack.Screen name="SuperAdminAllAuthorsScreen" component={SuperAdminAllAuthorsScreen} options={{ headerTitle: '' }} />
      <Stack.Screen name="SuperAdminEducationScreen" component={SuperAdminEducationScreen} options={{ headerShown: false }} />
      <Stack.Screen name="Gamification" component={GamificationScreen} options={{ headerShown: false }} />
      <Stack.Screen name="EducationList" component={EducationListScreen} options={{ headerShown: false }} />
      <Stack.Screen name="EducationDetail" component={EducationDetailScreen} options={{ headerShown: false }} />
      <Stack.Screen name="PromotionWriting1" component={PromotionWriting1} options={{ headerShown: false }} />
      <Stack.Screen name="PromotionWriting2" component={PromotionWriting2} options={{ headerShown: false }} />
      <Stack.Screen name="ChatScreen" component={ChatScreen} options={{ headerShown: false }} />
      <Stack.Screen name="PublicProfile" component={PublicProfileScreen} options={{ headerShown: false }} />
    </Stack.Navigator>
  </NavigationContainer>
);

export default AppNavigator;
