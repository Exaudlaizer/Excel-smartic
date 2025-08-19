import React from 'react';
import {NavigationContainer} from '@react-navigation/native';
import {createStackNavigator} from '@react-navigation/stack';
import {StatusBar, StyleSheet} from 'react-native';
import Toast from 'react-native-toast-message';

import HomeScreen from './screens/HomeScreen';
import DeviceListScreen from './screens/DeviceListScreen';
import GlassesControlScreen from './screens/GlassesControlScreen';
import SettingsScreen from './screens/SettingsScreen';

const Stack = createStackNavigator();

const App = () => {
  return (
    <NavigationContainer>
      <StatusBar barStyle="light-content" backgroundColor="#1a1a1a" />
      <Stack.Navigator
        initialRouteName="Home"
        screenOptions={{
          headerStyle: {
            backgroundColor: '#1a1a1a',
          },
          headerTintColor: '#fff',
          headerTitleStyle: {
            fontWeight: 'bold',
          },
        }}>
        <Stack.Screen 
          name="Home" 
          component={HomeScreen}
          options={{title: 'Smart Glasses Hub'}}
        />
        <Stack.Screen 
          name="DeviceList" 
          component={DeviceListScreen}
          options={{title: 'Available Devices'}}
        />
        <Stack.Screen 
          name="GlassesControl" 
          component={GlassesControlScreen}
          options={{title: 'Glasses Control'}}
        />
        <Stack.Screen 
          name="Settings" 
          component={SettingsScreen}
          options={{title: 'Settings'}}
        />
      </Stack.Navigator>
      <Toast />
    </NavigationContainer>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#121212',
  },
});

export default App;