import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, FlatList, Platform, StatusBar, TouchableOpacity } from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import axiosInstance from '../../../api/axiosInstance';
import useLocationManagement from '../../../hooks/useLocationManagement';
import NearbyShops from '../../../components/Home/NearbyShops';

const HomeTab = ({ navigation }) => {
  const [categories, setCategories] = useState([]);
  const [categoriesLoading, setCategoriesLoading] = useState(true);
  const [categoriesError, setCategoriesError] = useState(null);

  const [nearbyShops, setNearbyShops] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [apiError, setApiError] = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  
  // Use our custom location hook
  const { 
    userLocation, 
    locationError, 
    requestLocationPermission,
    updateShopDistances
  } = useLocationManagement();
  
  // Helper function to map category names to appropriate icons
  const getCategoryIcon = (categoryName) => {
    const nameToIcon = {
      'Điện thoại': 'phone-portrait',
      'Laptop': 'laptop',
      'Thời trang': 'shirt',
      'Đồ gia dụng': 'home',
      'Mỹ phẩm': 'color-palette',
      'Thể thao': 'football',
      'Electronics': 'phone-portrait',
      'Fashion': 'shirt',
      'Home & Kitchen': 'home',
      'Sports & Outdoors': 'football',
      'Books': 'book',
      // Add more mappings as needed
    };
    
    // Return the mapped icon or a default icon if no mapping exists
    return nameToIcon[categoryName] || 'pricetag-outline';
  };
  
  // Fetch categories from API
  const fetchCategories = async () => {
    try {
      setCategoriesLoading(true);
      setCategoriesError(null);
      
      const response = await axiosInstance.get('/categories');
      
      if (response.data && response.data.success && response.data.data) {
        // Map API categories to our format with icons
        const apiCategories = Array.isArray(response.data.data) ? response.data.data : [];
        
        const formattedCategories = apiCategories.map(category => ({
          id: category._id,
          name: category.name,
          icon: getCategoryIcon(category.name)
        }));
        
        setCategories(formattedCategories);
      } else {
        setCategoriesError('Không thể tải dữ liệu danh mục');
        // Set default categories as fallback
        setDefaultCategories();
      }
    } catch (error) {
      console.error('Error fetching categories:', error);
      setCategoriesError('Không thể tải dữ liệu danh mục');
      // Set default categories as fallback
      setDefaultCategories();
    } finally {
      setCategoriesLoading(false);
    }
  };
  
  // Set default categories as fallback
  const setDefaultCategories = () => {
    setCategories([
      { id: '1', name: 'Điện thoại', icon: 'phone-portrait' },
      { id: '2', name: 'Laptop', icon: 'laptop' },
      { id: '3', name: 'Thời trang', icon: 'shirt' },
      { id: '4', name: 'Đồ gia dụng', icon: 'home' },
      { id: '5', name: 'Mỹ phẩm', icon: 'color-palette' },
      { id: '6', name: 'Thể thao', icon: 'football' },
    ]);
  };
  
  // Fetch shops from API
  const fetchShops = async () => {
    try {
      setIsLoading(true);
      setApiError(null);
      
      const response = await axiosInstance.get('/shops');
      
      if (response.data && response.data.success && response.data.data) {
        // Make sure we have an array, even if empty
        const apiShops = Array.isArray(response.data.data) ? response.data.data : [];
        
        const shopData = apiShops.map(shop => ({
          id: shop._id,
          name: shop.name,
          distance: null,
          rating: shop.rating || 4.0, // Default rating if not provided
          image: `https://picsum.photos/id/${Math.floor(Math.random() * 100) + 1}/200/300`, // Using the field as is (with typo)
          coordinates: shop.coordinates,
          address: shop.address,
          phone: shop.phone,
          email: shop.email
        }));
        
        // If user location is available, update distances
        if (userLocation) {
          const shopsWithDistances = updateShopDistances(shopData, userLocation);
          setNearbyShops(shopsWithDistances);
        } else {
          setNearbyShops(shopData);
        }
      } else {
        // Ensure we set an empty array, not null
        setNearbyShops([]);
      }
    } catch (error) {
      console.error('Error fetching shops:', error);
      setApiError('Không thể tải dữ liệu cửa hàng');
      // Ensure we set an empty array on error, not null
      setNearbyShops([]);
    } finally {
      setIsLoading(false);
    }
  };
  
  useEffect(() => {
    // Fetch categories and shops when component mounts
    fetchCategories();
    fetchShops();
  }, [refreshing]);
  
  // Update shop distances when user location changes
  useEffect(() => {
    if (userLocation && nearbyShops.length > 0) {
      const updatedShops = updateShopDistances(nearbyShops, userLocation);
      setNearbyShops(updatedShops);
    }
  }, [userLocation, updateShopDistances]);

  const renderCategoryItem = ({ item }) => (
    <TouchableOpacity 
      style={styles.categoryItem} 
      onPress={() => navigation.navigate('CategoryProductsScreen', { categoryId: item.id })}
    >
      <View style={styles.categoryIconContainer}>
        <Ionicons name={item.icon} size={24} color="#2196F3" />
      </View>
      <Text style={styles.categoryName}>{item.name}</Text>
    </TouchableOpacity>
  );

  const handleRetryLocation = () => {
    requestLocationPermission();
  };
  
  const handleRefreshDistances = async () => {
    setRefreshing(true);
    try {
      // Get the latest location
      const location = await requestLocationPermission();
      
      if (location && nearbyShops.length > 0) {
        // Update distances with the new location
        const updatedShops = updateShopDistances(nearbyShops, location);
        console.log(updatedShops);
        setNearbyShops(updatedShops);
      }
    } catch (error) {
      console.error('Error refreshing distances:', error);
    } finally {
      setRefreshing(false);
    }
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Categories</Text>
        {categoriesError && (
          <TouchableOpacity onPress={fetchCategories} style={styles.retryButton}>
            <Text style={styles.retryText}>Thử lại</Text>
          </TouchableOpacity>
        )}
      </View>
      
      {categoriesLoading ? (
        <View style={styles.loadingContainer}>
          <Text>Đang tải danh mục...</Text>
        </View>
      ) : (
        <FlatList
          data={categories}
          renderItem={renderCategoryItem}
          keyExtractor={item => item.id}
          horizontal={false}
          numColumns={3}
          style={styles.categoryList}
          scrollEnabled={false}
        />
      )}
      
      <NearbyShops 
        navigation={navigation}
        nearbyShops={nearbyShops}
        isLoading={isLoading || refreshing}
        locationError={locationError}
        apiError={apiError}
        onRetryLocation={handleRetryLocation}
        onRetryFetch={fetchShops}
        onRefreshDistances={handleRefreshDistances}
      />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f8f8',
  },
  header: {
    padding: 16,
    backgroundColor: '#2196F3',
    marginBottom: 10,
    marginTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: 'white',
  },
  categoryList: {
    paddingHorizontal: 8,
    marginBottom: 20,
  },
  categoryItem: {
    width: '33%',
    alignItems: 'center',
    padding: 10,
  },
  categoryIconContainer: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#e0e0e0',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  categoryName: {
    fontSize: 14,
    textAlign: 'center',
  },
  loadingContainer: {
    padding: 20,
    alignItems: 'center',
  },
  retryButton: {
    marginLeft: 10,
    backgroundColor: 'rgba(255,255,255,0.3)',
    padding: 5,
    borderRadius: 5,
  },
  retryText: {
    color: 'white',
    fontSize: 12,
  },
});

export default HomeTab;
