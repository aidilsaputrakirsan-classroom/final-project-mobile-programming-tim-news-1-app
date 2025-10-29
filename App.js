import 'react-native-gesture-handler';
import React from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaView, StatusBar } from 'react-native';
import AppNavigator from './src/navigation/AppNavigator';

export default function App() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaView style={{ flex: 1 }}>
        <StatusBar barStyle="dark-content" />
        <AppNavigator />
      </SafeAreaView>
    </GestureHandlerRootView>
  );
}

/*
Jika masih tampil putih: sementara ganti return di atas dengan komponen test ini untuk memastikan rendering/scroll bekerja:

return (
  <GestureHandlerRootView style={{ flex: 1 }}>
    <SafeAreaView style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={{ padding: 20 }}>
        {Array.from({ length: 30 }).map((_, i) => (
          <View key={i} style={{ padding: 16, borderBottomWidth: 1 }}>
            <Text>Item {i + 1}</Text>
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  </GestureHandlerRootView>
);

Jika test muncul/scroll bekerja, masalah ada di salah satu screen/import — buka DevTools (F12) dan kirim isi Console kalau masih error.
*/