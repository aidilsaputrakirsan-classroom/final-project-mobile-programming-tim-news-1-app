import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { TouchableOpacity, View, StyleSheet, Platform, GestureResponderEvent } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import HomeAuthorScreen from '../screens/author/HomeAuthorScreen';
import AuthorLibraryScreen from '../screens/author/AuthorLibraryScreen';
import CreativeScreen from '../screens/author/CreativeScreen';
import ProfileScreen from '../screens/author/ProfileScreen';
import SettingScreen from '../screens/author/SettingScreen';

const colors = {
  primary: '#A53860',
  dark: '#670D2F',
  light: '#EF88AD',
  darkest: '#3A0519',
};


type TabBarCustomButtonProps = {
  children: React.ReactNode;
  onPress?: (event: GestureResponderEvent) => void;
};

const TabBarCustomButton: React.FC<TabBarCustomButtonProps> = ({ children, onPress }) => (
  <View style={styles.floatingButtonWrapper}>
    <LinearGradient
      colors={[colors.light, colors.primary]}
      start={{ x: 0.2, y: 0 }}
      end={{ x: 0.8, y: 1 }}
      style={styles.floatingButton}
    >
      <TouchableOpacity
        style={styles.floatingButtonTouchable}
        onPress={onPress}
        activeOpacity={0.85}
      >
        {children}
      </TouchableOpacity>
    </LinearGradient>
  </View>
);

const styles = StyleSheet.create({
  floatingButtonWrapper: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 24,
    alignItems: 'center',
    zIndex: 10,
  },
  floatingButton: {
    width: 64,
    height: 64,
    borderRadius: 32,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 8,
    borderWidth: 2,
    borderColor: '#fff',
    overflow: 'hidden',
  },
  floatingButtonTouchable: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 32,
  },
});

export type AuthorTabParamList = {
  Beranda: undefined;
  Perpustakaan: undefined;
  Karya: undefined;
  Akun: undefined;
  Pengaturan: undefined;
};

const Tab = createBottomTabNavigator<AuthorTabParamList>();
const AuthorTabNavigator: React.FC = () => {
  return (
    <Tab.Navigator
      id={undefined}
      initialRouteName="Beranda"
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          let iconName;
          let iconSize = focused ? size + 2 : size;
          if (route.name === 'Beranda') {
            iconName = focused ? 'home' : 'home-outline';
          } else if (route.name === 'Perpustakaan') {
            iconName = focused ? 'library' : 'library-outline';
          } else if (route.name === 'Karya') {
            iconName = focused ? 'book' : 'book-outline';
          } else if (route.name === 'Akun') {
            iconName = focused ? 'person' : 'person-outline';
          } else if (route.name === 'Pengaturan') {
            iconName = focused ? 'settings' : 'settings-outline';
          }
          return (
            <Ionicons name={iconName} size={iconSize} color={color} />
          );
        },
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.dark,
        tabBarLabelStyle: { fontSize: 12 },
        headerShown: false,
      })}
    >
      <Tab.Screen name="Beranda" component={HomeAuthorScreen} />
      <Tab.Screen name="Perpustakaan" component={AuthorLibraryScreen} />
      <Tab.Screen name="Karya" component={CreativeScreen}
        options={{
          tabBarButton: (props) => (
            <TabBarCustomButton {...props} />
          ),
        }}
      />
      <Tab.Screen name="Akun" component={ProfileScreen} />
      <Tab.Screen name="Pengaturan" component={SettingScreen} />
    </Tab.Navigator>
  );
};

export default AuthorTabNavigator;