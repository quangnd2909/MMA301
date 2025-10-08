import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  ScrollView,
  TouchableOpacity,
  Linking,
  Platform,
  StatusBar,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { createMaterialTopTabNavigator } from '@react-navigation/material-top-tabs';
import axiosInstance from '../../api/axiosInstance';
import ProductList from '../../components/ProductList/ProductList';

const Tab = createMaterialTopTabNavigator();

// Products Tab Component
const ProductsTab = ({ shop, navigation }) => {
  const [products, setProducts] = useState([]);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const response = await axiosInstance.get(`/products/shop/${shop.id}`);
        if (response.data.success) {
          setProducts(response.data.data);
        }
      } catch (error) {
        console.error(error);
      }
    };
    fetchProducts();
  }, [shop]);

  const handleProductPress = (productId) => {
    navigation.navigate('ProductDetail', { productId });
  };

  return (
    <View style={styles.tabContainer}>
      <ProductList 
        products={products} 
        onProductPress={handleProductPress} 
        emptyStateMessage="Không có sản phẩm nào" 
      />
    </View>
  );
};

// Categories Tab Component
const CategoriesTab = ({ shop }) => {
  return (
    <ScrollView style={styles.tabContainer}>
      <View style={styles.emptyStateContainer}>
        <Ionicons name="list-outline" size={60} color="#ccc" />
        <Text style={styles.emptyStateText}>Chưa có danh mục nào</Text>
      </View>
    </ScrollView>
  );
};

// Info Tab Component
const InfoTab = ({ shop, handleCall, handleEmail, handleDirections }) => {
  return (
    <ScrollView style={styles.tabContainer}>
      <View style={styles.detailsContainer}>
        {/* Description */}
        <View style={styles.detailItem}>
          <Ionicons name="information-circle-outline" size={22} color="#2196F3" style={styles.detailIcon} />
          <View style={styles.detailContent}>
            <Text style={styles.detailLabel}>Mô tả</Text>
            <Text style={styles.detailText}>
              {shop.description || 'Không có mô tả nào cho cửa hàng này.'}
            </Text>
          </View>
        </View>
        
        {/* Opening Hours */}
        <View style={styles.detailItem}>
          <Ionicons name="time-outline" size={22} color="#2196F3" style={styles.detailIcon} />
          <View style={styles.detailContent}>
            <Text style={styles.detailLabel}>Giờ mở cửa</Text>
            <Text style={styles.detailText}>
              {shop.openingHours || '8:00 - 22:00 (Thứ 2 - Chủ nhật)'}
            </Text>
          </View>
        </View>
        
        {/* Phone */}
        <TouchableOpacity style={styles.detailItem} onPress={handleCall}>
          <Ionicons name="call-outline" size={22} color="#2196F3" style={styles.detailIcon} />
          <View style={styles.detailContent}>
            <Text style={styles.detailLabel}>Số điện thoại</Text>
            <Text style={[styles.detailText, shop.phone && styles.linkText]}>
              {shop.phone || 'Chưa cung cấp'}
            </Text>
          </View>
        </TouchableOpacity>
        
        {/* Email */}
        <TouchableOpacity style={styles.detailItem} onPress={handleEmail}>
          <Ionicons name="mail-outline" size={22} color="#2196F3" style={styles.detailIcon} />
          <View style={styles.detailContent}>
            <Text style={styles.detailLabel}>Email</Text>
            <Text style={[styles.detailText, shop.email && styles.linkText]}>
              {shop.email || 'Chưa cung cấp'}
            </Text>
          </View>
        </TouchableOpacity>

        {/* Actions */}
        <View style={styles.actionsContainer}>
          <TouchableOpacity style={styles.actionButton} onPress={handleDirections}>
            <Ionicons name="navigate-circle-outline" size={24} color="#fff" />
            <Text style={styles.actionText}>Chỉ đường</Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={[styles.actionButton, styles.contactButton]} 
            onPress={handleCall}
          >
            <Ionicons name="call-outline" size={24} color="#fff" />
            <Text style={styles.actionText}>Liên hệ</Text>
          </TouchableOpacity>
        </View>
      </View>
    </ScrollView>
  );
};

// Main Shop Detail Screen
const ShopDetailScreen = ({ route, navigation }) => {
  const { shop } = route.params;
  const [showFullDetails, setShowFullDetails] = useState(false);

  const handleCall = () => {
    if (shop.phone) {
      const phoneNumber = Platform.OS === 'android' ? `tel:${shop.phone}` : `telprompt:${shop.phone}`;
      Linking.openURL(phoneNumber).catch(err => console.error('Error opening phone app:', err));
    }
  };

  const handleEmail = () => {
    if (shop.email) {
      Linking.openURL(`mailto:${shop.email}`).catch(err => console.error('Error opening email app:', err));
    }
  };

  const handleDirections = () => {
    if (shop.coordinates) {
      const { latitude, longitude } = shop.coordinates;
      const url = Platform.OS === 'android'
        ? `google.navigation:q=${latitude},${longitude}`
        : `maps://app?daddr=${latitude},${longitude}`;
      
      Linking.openURL(url).catch(err => {
        console.error('Error opening maps app:', err);
        // Fallback to Google Maps web URL
        Linking.openURL(`https://www.google.com/maps/dir/?api=1&destination=${latitude},${longitude}`);
      });
    }
  };

  const toggleDetails = () => {
    setShowFullDetails(!showFullDetails);
  };

  return (
    <View style={styles.container}>
      {/* Header with back button */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{shop.name}</Text>
      </View>

      {/* Collapsible shop header */}
      <TouchableOpacity activeOpacity={0.9} onPress={toggleDetails}>
        <View style={styles.shopHeader}>
          <Image
            source={{ uri: shop.image }}
            style={styles.shopImage}
            resizeMode="cover"
          />
        
          {/* Rating and distance summary */}
          <View style={styles.infoBar}>
            <View style={styles.ratingContainer}>
              <Ionicons name="star" size={18} color="#FFD700" />
              <Text style={styles.ratingText}>{shop.rating}</Text>
            </View>
            {shop.distance && (
              <View style={styles.distanceContainer}>
                <Ionicons name="location" size={18} color="#666" />
                <Text style={styles.distanceText}>{shop.distance} km</Text>
              </View>
            )}
            <Ionicons 
              name={showFullDetails ? "chevron-up" : "chevron-down"} 
              size={18} 
              color="#666" 
              style={styles.expandIcon}
            />
          </View>
        </View>
      </TouchableOpacity>
      
      {/* Show detailed info when expanded */}
      {showFullDetails && (
        <View style={styles.detailsPanel}>
          <View style={styles.quickDetailsRow}>
            <TouchableOpacity style={styles.quickDetailButton} onPress={handleDirections}>
              <Ionicons name="navigate" size={20} color="#4CAF50" />
              <Text style={styles.quickDetailText}>Chỉ đường</Text>
            </TouchableOpacity>
            
            <TouchableOpacity style={styles.quickDetailButton} onPress={handleCall}>
              <Ionicons name="call" size={20} color="#2196F3" />
              <Text style={styles.quickDetailText}>Gọi</Text>
            </TouchableOpacity>
            
            <TouchableOpacity style={styles.quickDetailButton} onPress={handleEmail}>
              <Ionicons name="mail" size={20} color="#FF9800" />
              <Text style={styles.quickDetailText}>Email</Text>
            </TouchableOpacity>
          </View>
          
          <View style={styles.addressContainer}>
            <Ionicons name="location" size={16} color="#666" />
            <Text style={styles.addressText}>{shop.address || 'Chưa cung cấp địa chỉ'}</Text>
          </View>
        </View>
      )}

      {/* Tab Navigation */}
      <Tab.Navigator
        screenOptions={{
          tabBarActiveTintColor: '#2196F3',
          tabBarInactiveTintColor: '#666',
          tabBarIndicatorStyle: { backgroundColor: '#2196F3' },
          tabBarLabelStyle: { fontSize: 14, fontWeight: 'bold' },
          tabBarStyle: { elevation: 0, shadowOpacity: 0, borderBottomWidth: 1, borderBottomColor: '#e0e0e0' }
        }}
      >
        <Tab.Screen 
          name="Products" 
          options={{ tabBarLabel: 'Sản phẩm' }}
        >
          {() => <ProductsTab shop={shop} navigation={navigation} />}
        </Tab.Screen>
        
        
        <Tab.Screen 
          name="Info" 
          options={{ tabBarLabel: 'Thông tin' }}
        >
          {() => <InfoTab 
            shop={shop} 
            handleCall={handleCall} 
            handleEmail={handleEmail} 
            handleDirections={handleDirections} 
          />}
        </Tab.Screen>
      </Tab.Navigator>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f8f8',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#2196F3',
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight + 10 : 10,
    paddingBottom: 10,
    paddingHorizontal: 16,
  },
  backButton: {
    marginRight: 10,
    padding: 5,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: 'white',
    flex: 1,
  },
  shopHeader: {
    backgroundColor: 'white',
  },
  shopImage: {
    width: '100%',
    height: 200,
  },
  infoBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    backgroundColor: 'white',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 20,
  },
  ratingText: {
    marginLeft: 5,
    fontWeight: 'bold',
    fontSize: 16,
  },
  distanceContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  distanceText: {
    marginLeft: 5,
    color: '#666',
    fontSize: 16,
  },
  expandIcon: {
    marginLeft: 'auto',
  },
  detailsPanel: {
    backgroundColor: 'white',
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  quickDetailsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingVertical: 12,
  },
  quickDetailButton: {
    alignItems: 'center',
  },
  quickDetailText: {
    marginTop: 4,
    fontSize: 12,
    color: '#666',
  },
  addressContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    marginTop: 8,
  },
  addressText: {
    marginLeft: 8,
    fontSize: 14,
    color: '#666',
    flex: 1,
  },
  tabContainer: {
    flex: 1,
  },
  detailsContainer: {
    padding: 16,
    backgroundColor: 'white',
    borderRadius: 8,
    margin: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  detailItem: {
    flexDirection: 'row',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  detailIcon: {
    marginRight: 15,
    marginTop: 2,
  },
  detailContent: {
    flex: 1,
  },
  detailLabel: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  detailText: {
    fontSize: 16,
  },
  linkText: {
    color: '#2196F3',
  },
  actionsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 24,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#4CAF50',
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 20,
    flex: 0.48,
  },
  contactButton: {
    backgroundColor: '#2196F3',
  },
  actionText: {
    color: 'white',
    fontWeight: 'bold',
    marginLeft: 8,
  },
  emptyStateContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 50,
  },
  emptyStateText: {
    marginTop: 16,
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
  },
});

export default ShopDetailScreen;
