import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import HomeAuthorScreen from '../screens/author/HomeAuthorScreen';       
import CreativeScreen from '../screens/author/CreativeScreen';   
import ProfileScreen from '../screens/author/ProfileScreen'; 
import SettingScreen from '../screens/author/SettingScreen'; 

const colors = {
    primary: '#A53860', 
    dark: '#670D2F',
    light: '#EF88AD',
    darkest: '#3A0519',
};

export type AuthorTabParamList = {
  Beranda: undefined;
  Karya: undefined;
  Akun: undefined;
  Pengaturan: undefined;
  UfukLiterasiScreen: undefined;
};

const Tab = createBottomTabNavigator<AuthorTabParamList>();
const AuthorTabNavigator: React.FC = () => {
  return (

    // @ts-ignore
    <Tab.Navigator
      id={undefined}
      initialRouteName="Beranda"
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          let iconName;
          let iconSize = focused ? size + 2 : size;
          if (route.name === 'Beranda') {
            iconName = focused ? 'home' : 'home-outline';
          } else if (route.name === 'Karya') {
            iconName = focused ? 'book' : 'book-outline';
          } else if (route.name === 'Akun') {
            iconName = focused ? 'person' : 'person-outline';
          } else if (route.name === 'Pengaturan') {
            iconName = focused ? 'settings' : 'settings-outline';
          }
          return <Ionicons name={iconName} size={iconSize} color={color} />;
        },
        tabBarActiveTintColor: colors.primary,    
        tabBarInactiveTintColor: colors.dark,      
        tabBarLabelStyle: { fontSize: 12 },
        headerShown: false, 
      })}
    >
      <Tab.Screen name="Beranda" component={HomeAuthorScreen} />
      <Tab.Screen name="Karya" component={CreativeScreen} />
      <Tab.Screen name="Akun" component={ProfileScreen} />
      <Tab.Screen name="Pengaturan" component={SettingScreen} />
    </Tab.Navigator>
  );
};

export default AuthorTabNavigator;