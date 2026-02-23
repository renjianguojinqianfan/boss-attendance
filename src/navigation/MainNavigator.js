import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';

import HomeScreen from '../screens/HomeScreen';
import WorkersScreen from '../screens/WorkersScreen';
import RecordsScreen from '../screens/RecordsScreen';
import AnalyticsScreen from '../screens/AnalyticsScreen';
import CheckInScreen from '../screens/CheckInScreen';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

/**
 * 底部Tab导航
 */
function TabNavigator() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          let iconName;

          if (route.name === '首页') {
            iconName = focused ? 'home' : 'home-outline';
          } else if (route.name === '工人') {
            iconName = focused ? 'people' : 'people-outline';
          } else if (route.name === '记录') {
            iconName = focused ? 'list' : 'list-outline';
          } else if (route.name === '分析') {
            iconName = focused ? 'stats-chart' : 'stats-chart-outline';
          }

          return <Ionicons name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: '#4CAF50',
        tabBarInactiveTintColor: 'gray',
        headerShown: false,
      })}
    >
      <Tab.Screen name="首页" component={HomeScreen} />
      <Tab.Screen name="工人" component={WorkersScreen} />
      <Tab.Screen name="记录" component={RecordsScreen} />
      <Tab.Screen name="分析" component={AnalyticsScreen} />
    </Tab.Navigator>
  );
}

/**
 * 主导航器
 */
export default function MainNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Main" component={TabNavigator} />
      <Stack.Screen 
        name="拍照签到" 
        component={CheckInScreen}
        options={{ headerShown: false, presentation: 'fullScreenModal' }}
      />
    </Stack.Navigator>
  );
}
