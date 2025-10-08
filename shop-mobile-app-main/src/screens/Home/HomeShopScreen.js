import React from 'react';
import { StyleSheet } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';

// Import tab screens
import DashboardScreen from './tabs-shop/DashboardScreen';
import CreateInvoiceScreen from './tabs-shop/CreateInvoiceScreen';
import ImportProductScreen from './tabs-shop/ImportProductScreen';
import ManageProductsScreen from './tabs-shop/ManageProductsScreen';
import ProfileTab from './tabs/ProfileTab';

// Create Tab Navigator
const Tab = createBottomTabNavigator();

const HomeShopScreen = () => {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          let iconName;
          
          if (route.name === 'Dashboard') {
            iconName = focused ? 'home' : 'home-outline';
          } else if (route.name === 'CreateInvoice') {
            iconName = focused ? 'receipt' : 'receipt-outline';
          } else if (route.name === 'ImportProduct') {
            iconName = focused ? 'add-circle' : 'add-circle-outline';
          } else if (route.name === 'ManageProducts') {
            iconName = focused ? 'list' : 'list-outline';
          } else if (route.name === 'Profile') {
            iconName = focused ? 'person' : 'person-outline';
          }

          return <Ionicons name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: 'tomato',
        tabBarInactiveTintColor: 'gray',
      })}
    >
      <Tab.Screen 
        name="Dashboard" 
        component={DashboardScreen} 
        options={{ title: 'Dashboard' }} 
      />
      <Tab.Screen 
        name="CreateInvoice" 
        component={CreateInvoiceScreen} 
        options={{ title: 'Create Invoice' }} 
      />
      <Tab.Screen 
        name="ImportProduct" 
        component={ImportProductScreen} 
        options={{ title: 'Import Product' }} 
      />
      <Tab.Screen 
        name="ManageProducts" 
        component={ManageProductsScreen} 
        options={{ title: 'Manage Products' }} 
      />
      <Tab.Screen 
        name="Profile" 
        component={ProfileTab} 
        options={{ title: 'Hồ sơ' }} 
      />
    </Tab.Navigator>
  );
};

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    justifyContent: 'center', 
    alignItems: 'center' 
  }
});

export default HomeShopScreen;
