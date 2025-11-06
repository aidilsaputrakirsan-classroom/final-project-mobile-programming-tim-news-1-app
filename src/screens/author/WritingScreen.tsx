import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

export default function WritingScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Writing Screen</Text>
      <Text>Halaman untuk menulis karya baru</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 16,
  },
});
