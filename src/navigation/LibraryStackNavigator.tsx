import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import LibraryReaderScreen from '../screens/reader/LibraryReaderScreen';
import LibrarySearchScreen from '../screens/reader/LibrarySearchScreen';
import LibrarySavedScreen from '../screens/reader/LibrarySavedScreen';
import LibraryLikedScreen from '../screens/reader/LibraryLikedScreen';
import ContentDetailReaderScreen from '../screens/reader/ContentDetailReaderScreen';
import ChapterReaderScreen from '../screens/reader/ChapterReaderScreen';

export type LibraryStackParamList = {
  LibraryHome: undefined;
  LibrarySearch: { jenis: string; kategori: string[] };
  LibrarySaved: undefined;
  LibraryLiked: undefined;
  ContentDetailReader: { contentId: string };
  ChapterReaderScreen: { contentTitle: string; chapter: any; chapterIndex: number; totalChapters: number };
};

const Stack = createNativeStackNavigator<LibraryStackParamList>();
const LibraryStackNavigator: React.FC = () => {
  return (

    // @ts-ignore
    <Stack.Navigator
      id={undefined}
      initialRouteName="LibraryHome"
      screenOptions={{
        headerShown: false,
      }}
    >
      <Stack.Screen 
        name="LibraryHome" 
        component={LibraryReaderScreen}
        options={{ title: 'Perpustakaan' }}
      />
      <Stack.Screen 
        name="LibrarySearch" 
        component={LibrarySearchScreen}
        options={{ title: 'Hasil Pencarian' }}
      />
      <Stack.Screen 
        name="LibrarySaved" 
        component={LibrarySavedScreen}
        options={{ title: 'Karya Disimpan' }}
      />
      <Stack.Screen 
        name="LibraryLiked" 
        component={LibraryLikedScreen}
        options={{ title: 'Karya Disukai' }}
      />
      <Stack.Screen 
        name="ContentDetailReader" 
        component={ContentDetailReaderScreen}
        options={{ title: 'Detail Karya' }}
      />
      <Stack.Screen 
        name="ChapterReaderScreen" 
        component={ChapterReaderScreen}
        options={{ title: 'Baca Bab' }}
      />
    </Stack.Navigator>
  );
};

export default LibraryStackNavigator;
