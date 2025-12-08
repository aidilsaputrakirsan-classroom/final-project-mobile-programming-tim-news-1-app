import React from 'react';
import SuperAdminScreen from '../screens/super_admin/SuperAdminScreen';
import SuperAdminProfileScreen from '../screens/super_admin/SuperAdminProfileScreen';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';

const Tab = createBottomTabNavigator();

const SuperAdminTabNavigator = () => {
  return (
    <Tab.Navigator
      id={undefined}
      initialRouteName="Beranda"
      screenOptions={({ route }) => ({
        tabBarIcon: ({ color, size }) => {
          let iconName;
          if (route.name === 'Beranda') {
            iconName = 'home';
          } else if (route.name === 'Profil') {
            iconName = 'person-circle';
          }
          return <Ionicons name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: '#A53860',
        tabBarInactiveTintColor: '#670D2F',
        tabBarStyle: { backgroundColor: '#F8F8F8', borderTopColor: '#EF88AD' },
        headerShown: false,
      })}
    >
      <Tab.Screen name="Beranda" component={SuperAdminScreen} />
      <Tab.Screen name="Profil" component={SuperAdminProfileScreen} />
    </Tab.Navigator>
  );
};

export default SuperAdminTabNavigator;
