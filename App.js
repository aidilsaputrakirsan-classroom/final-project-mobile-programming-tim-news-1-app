import 'react-native-gesture-handler';
import React from 'react';
import { StatusBar } from 'react-native';
import AppNavigator from './src/navigation/AppNavigator';

// WAJIB: Import ThemeProvider untuk mengaktifkan Global State
import { ThemeProvider } from './src/context/ThemeContext'; 

// Hapus import GestureHandlerRootView dan SafeAreaView dari React Native
// Biarkan React Navigation dan ThemeProvider mengelola layout.


export default function App() {
  return (
    // 1. Bungkus seluruh aplikasi dengan ThemeProvider
    <ThemeProvider>
      {/* 2. StatusBar di sini, atau biarkan AppNavigator mengelolanya */}
      <StatusBar barStyle="dark-content" /> 
      
      {/* 3. Render Navigator Utama */}
      <AppNavigator />
    </ThemeProvider>
    
    // CATATAN: Jika Anda mendapat error 'Gesture Handler' saat menggunakan Tab/Stack,
    // Anda mungkin perlu membungkus AppNavigator dengan GestureHandlerRootView.
    // Tetapi untuk saat ini, coba kode ini karena ini adalah setup yang paling bersih.
  );
}

// Catatan: Pastikan Anda telah membuat folder 'context' dan file ThemeContext.js!