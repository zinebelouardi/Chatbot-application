import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import App from './index';
import FeaturesSlider from './explore';
import ChatInterface from './layout';
import HistoryScreen from './Historique';
import { RootStackParamList } from './types';
//import { NavigationContainer } from '@react-navigation/native';

const Stack = createStackNavigator<RootStackParamList>();

const AppNavigator = () => (
  
    <Stack.Navigator initialRouteName="App" screenOptions={{ headerShown: false }}>
      <Stack.Screen name="App" component={App} />
      <Stack.Screen name="FeaturesSlider" component={FeaturesSlider} />
      <Stack.Screen name="ChatInterface" component={ChatInterface} />
      <Stack.Screen name="HistoryScreen" component={HistoryScreen} />
    
    </Stack.Navigator>
    
);

export default AppNavigator;
