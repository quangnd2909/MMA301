import React from 'react';
import { StyleSheet } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import Ionicons from 'react-native-vector-icons/Ionicons';

// Import tab components
import HomeTab from './tabs/HomeTab';
import SearchTab from './tabs/SearchTab';
import FavoritesTab from './tabs/FavoritesTab';
import ShopsTab from './tabs/ShopsTab';
import ProfileTab from './tabs/ProfileTab';

const Tab = createBottomTabNavigator();

// Main component with Tab Navigator
const HomeUserScreen = () => {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          let iconName;
          
          if (route.name === 'HomeTab') {
            iconName = focused ? 'home' : 'home-outline';
          } else if (route.name === 'SearchTab') {
            iconName = focused ? 'search' : 'search-outline';
          } else if (route.name === 'FavoritesTab') {
            iconName = focused ? 'heart' : 'heart-outline';
          } else if (route.name === 'ShopsTab') {
            iconName = focused ? 'business' : 'business-outline';
          } else if (route.name === 'ProfileTab') {
            iconName = focused ? 'person' : 'person-outline';
          }
          
          return <Ionicons name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: '#2196F3',
        tabBarInactiveTintColor: 'gray',
      })}
    >
      <Tab.Screen 
        name="HomeTab" 
        component={HomeTab} 
        options={{ 
          title: 'Trang chủ',
          headerShown: false
        }} 
      />
      <Tab.Screen 
        name="SearchTab" 
        component={SearchTab} 
        options={{ 
          title: 'Tìm kiếm',
          headerShown: false
        }} 
      />
      <Tab.Screen 
        name="FavoritesTab" 
        component={FavoritesTab} 
        options={{ 
          title: 'Yêu thích',
          headerShown: false
        }} 
      />
      <Tab.Screen 
        name="ShopsTab" 
        component={ShopsTab} 
        options={{ 
          title: 'Cửa hàng',
          headerShown: false
        }} 
      />
      <Tab.Screen 
        name="ProfileTab" 
        component={ProfileTab} 
        options={{ 
          title: 'Tài khoản',
          headerShown: false
        }} 
      />
    </Tab.Navigator>
  );
};

export default HomeUserScreen;
