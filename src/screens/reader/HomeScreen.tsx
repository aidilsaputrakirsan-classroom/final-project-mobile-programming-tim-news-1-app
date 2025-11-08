// ...existing code...
import React from 'react';
import { ScrollView, View, Text, Button, Alert } from 'react-native';
import { signOut } from '../../services/AuthService';

const HomeScreen = ({ navigation }) => {
  const handleLogout = async () => {
    try {
      await signOut();
      navigation.replace('Login');
    } catch (err) {
      Alert.alert('Error', 'Logout gagal: ' + (err?.message || err));
    }
  };

  return (
    <ScrollView contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', alignItems: 'center', padding: 16 }}>
      <View style={{ width: '100%', maxWidth: 600, alignItems: 'center' }}>
        <Text style={{ fontSize: 20, marginBottom: 12 }}>Anda Berada di Homepage Scripto</Text>
        <Text style={{ marginBottom: 20 }}>Selamat Membaca!</Text>
        <Button title="Logout" onPress={handleLogout} />
      </View>
    </ScrollView>
  );
};

export default HomeScreen;
// ...existing code...