import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';

// --- PERBAIKAN IMPOR: Pastikan casing sesuai dengan folder di disk Anda (misal: huruf kecil) ---
import LoginScreen from '../screens/auth/LoginScreen'; 
import HomeScreen from '../screens/reader/HomeScreen';

// Import screens baru untuk navigasi berbasis peran (Anda harus membuat file-file ini)
import SuperAdminScreen from '../screens/super_admin/SuperAdminScreen'; 
import AuthorScreen from '../screens/author/AuthorScreen';         


const Stack = createStackNavigator();

const AppNavigator = () => (
  <NavigationContainer>
    <Stack.Navigator 
      initialRouteName="Login"
      screenOptions={{
        // Style Header Global (Elegan Estetik)
        headerStyle: {
          backgroundColor: '#A53860', // Pink tua/Rose
        },
        headerTintColor: '#FFFFFF', // Warna teks putih
        headerTitleStyle: {
          fontWeight: 'bold',
        },
      }}
    >
      {/* 1. LAYAR OTENTIKASI */}
      <Stack.Screen 
        name="Login" 
        component={LoginScreen} 
        options={{ headerShown: false }} 
      />
      
      {/* 2. LAYAR PEMBACA (Default Reader Home / Guest) */}
      <Stack.Screen 
        name="Home" 
        component={HomeScreen} 
        options={{ title: 'Scripto' }} 
      />

      {/* 3. LAYAR PENULIS (Role: Author) */}
      <Stack.Screen 
        name="AuthorScreen" 
        component={AuthorScreen} 
        options={{ title: 'Karya Saya' }} 
      />

      {/* 4. LAYAR ADMIN (Role: Admin) */}
      <Stack.Screen 
        name="SuperAdminScreen" 
        component={SuperAdminScreen} 
        options={{ title: 'Dashboard Super Admin' }} 
      />
      
    </Stack.Navigator>
  </NavigationContainer>
);

export default AppNavigator;