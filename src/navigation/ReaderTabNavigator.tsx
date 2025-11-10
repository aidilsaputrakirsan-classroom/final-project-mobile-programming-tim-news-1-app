import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import HomepageReaderScreen from '../screens/reader/HomepageReaderScreen';
import LibraryStackNavigator from './LibraryStackNavigator';
import ProfileReaderScreen from '../screens/reader/ProfileReaderScreen';
import SettingsReaderScreen from '../screens/reader/SettingsReaderScreen';

const colors = {
  primary: '#A53860',
  dark: '#670D2F',
  light: '#EF88AD',
  darkest: '#3A0519',
};

export type ReaderTabParamList = {
  Homepage: undefined;
  Library: undefined;
  Profile: undefined;
  Settings: undefined;
};

const Tab = createBottomTabNavigator<ReaderTabParamList>();
const ReaderTabNavigator: React.FC = () => {
  return (
    // @ts-ignore
    <Tab.Navigator
      id={undefined}
      initialRouteName="Homepage"
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          let iconName;
          let iconSize = focused ? size + 2 : size;
          if (route.name === 'Homepage') {
            iconName = focused ? 'home' : 'home-outline';
          } else if (route.name === 'Library') {
            iconName = focused ? 'library' : 'library-outline';
          } else if (route.name === 'Profile') {
            iconName = focused ? 'person' : 'person-outline';
          } else if (route.name === 'Settings') {
            iconName = focused ? 'settings' : 'settings-outline';
          }
          return <Ionicons name={iconName as any} size={iconSize} color={color} />;
        },
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.dark,
        tabBarLabelStyle: { fontSize: 12 },
        headerShown: false,
      })}
    >
      <Tab.Screen name="Homepage" component={HomepageReaderScreen} />
      <Tab.Screen name="Library" component={LibraryStackNavigator} />
      <Tab.Screen name="Profile" component={ProfileReaderScreen} />
      <Tab.Screen name="Settings" component={SettingsReaderScreen} />
    </Tab.Navigator>
  );
};

export default ReaderTabNavigator;
