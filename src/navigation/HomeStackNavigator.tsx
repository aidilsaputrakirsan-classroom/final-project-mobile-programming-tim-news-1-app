import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import HomeAuthorScreen from '../screens/author/HomeAuthorScreen';
import CreatePromotionScreen from '../screens/author/CreatePromotionScreen';

export type HomeStackParamList = {
  HomeMain: undefined;
  XPProgressScreen: {
    activityScore: number;
    userProfile: any;
    level: number;
  };
  CreatePromotionScreen: undefined;
};

const Stack = createNativeStackNavigator<HomeStackParamList>();

const HomeStackNavigator: React.FC = () => {
  return (
    // @ts-ignore
    <Stack.Navigator
      id={undefined}
      screenOptions={{
        headerShown: false,
      }}
    >
      <Stack.Screen name="HomeMain" component={HomeAuthorScreen} />
      <Stack.Screen name="XPProgressScreen" component={XPProgressScreen} />
      <Stack.Screen name="CreatePromotionScreen" component={CreatePromotionScreen} />
    </Stack.Navigator>
  );
};

export default HomeStackNavigator;
