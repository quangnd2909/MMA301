import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import LoginScreen from '../screens/Auth/LoginScreen';
import RegisterScreen from '../screens/Auth/RegisterScreen';
import HomeUserScreen from '../screens/Home/HomeUserScreen';
import HomeShopScreen from '../screens/Home/HomeShopScreen';
import ShopDetailScreen from '../screens/ShopDetail/ShopDetailScreen';
import ProductDetailScreen from '../screens/Product/ProductDetailScreen';
import InvoiceDetailScreen from '../screens/Home/tabs-shop/InvoiceDetailScreen';
import InvoicesScreen from '../screens/Home/tabs-shop/InvoicesScreen';
import CategoryProductsScreen from '../screens/Home/tabs/CategoryProductsScreen';
import RegisterShopScreen from '../screens/Shop/RegisterShopScreen';

const Stack = createStackNavigator();

const AppNavigator = () => {
  return (
    <NavigationContainer>
      <Stack.Navigator initialRouteName="Login">
        {/* Màn hình Auth */}
        <Stack.Screen name="Login" component={LoginScreen} options={{ headerShown: false }} />
        <Stack.Screen name="Register" component={RegisterScreen} options={{ headerShown: false }} />
        {/* Màn hình Home theo role */}
        <Stack.Screen name="HomeUser" component={HomeUserScreen} options={{ headerShown: false }} />
        <Stack.Screen name="HomeShop" component={HomeShopScreen} options={{ headerShown: false }} />
        <Stack.Screen name="ShopDetail" component={ShopDetailScreen} options={{ headerShown: false }} />
        <Stack.Screen name="ProductDetail" component={ProductDetailScreen} options={{ headerShown: false }} />
        <Stack.Screen name="InvoiceDetailScreen" component={InvoiceDetailScreen} options={{ title: "Invoice Details" }} />
        <Stack.Screen name="Invoices" component={InvoicesScreen} options={{ headerShown: false }} />
        <Stack.Screen name="CategoryProductsScreen" component={CategoryProductsScreen} options={{ title: 'Category Products' }} />
        <Stack.Screen name="RegisterShop" component={RegisterShopScreen} options={{ title: 'Register Shop' }} />
      </Stack.Navigator>
    </NavigationContainer>
  );
};

export default AppNavigator;
