// Solusi kalau whitescreen - Error Handling

import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

export default function App() {
  console.log('App rendered - check Expo console');
  
  return (
    <View style={styles.container}>
      <Text style={styles.title}>✅ APP BERHASIL RENDER!</Text>
      <Text style={styles.subtitle}>Jika Anda melihat ini, berarti:</Text>
      <Text style={styles.text}>1. Koneksi HP ke bundler OK</Text>
      <Text style={styles.text}>2. React Native berjalan dengan baik</Text>
      <Text style={styles.text}>3. Masalah ada di navigator/komponen lain</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F8F8F8',
    padding: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#A53860',
    marginBottom: 20,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 10,
  },
  text: {
    fontSize: 14,
    color: '#666',
    marginVertical: 4,
  },
});
