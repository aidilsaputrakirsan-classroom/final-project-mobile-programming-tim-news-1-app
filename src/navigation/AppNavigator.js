import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';

// --- Import Screens ---
import LoginScreen from '../screens/auth/LoginScreen'; 
import HomeScreen from '../screens/reader/HomeScreen';

// Import Screens Admin & Author
import SuperAdminScreen from '../screens/super_admin/SuperAdminScreen'; 
import AuthorTabNavigator from './AuthorTabNavigator'; 


const Stack = createStackNavigator();

const AppNavigator = () => (
  <NavigationContainer>
    <Stack.Navigator 
      initialRouteName="Login"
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
      {/* 1. LAYAR OTENTIKASI */}
      <Stack.Screen 
        name="Login" 
        component={LoginScreen} 
        options={{ headerShown: false }} 
      />
      
      {/* 2. LAYAR PEMBACA (DESTINASI LOGOUT) */}
      <Stack.Screen 
        name="Home" // NAMA INI WAJIB 'Home' untuk dipanggil dari Logout
        component={HomeScreen} 
        options={{ title: 'Scripto' }} 
      />

      {/* 3. LAYAR AUTHOR UTAMA */}
      <Stack.Screen 
        name="AuthorStack" 
        component={AuthorTabNavigator} 
        options={{ headerShown: false }} 
      />

      {/* 4. LAYAR ADMIN */}
      <Stack.Screen 
        name="SuperAdminScreen" 
        component={SuperAdminScreen} 
        options={{ title: 'Dashboard Super Admin' }} 
      />
      
    </Stack.Navigator>
  </NavigationContainer>
);

export default AppNavigator;