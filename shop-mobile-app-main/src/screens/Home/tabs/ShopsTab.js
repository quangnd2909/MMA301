import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, Image, TouchableOpacity, StatusBar, Platform, TextInput } from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import axiosInstance from '../../../api/axiosInstance';

const ShopsTab = ({ navigation }) => {
  const [shops, setShops] = useState([]);
  const [filteredShops, setFilteredShops] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  // Fetch shops from API
  const fetchShops = async () => {
    try {
      setIsLoading(true);
      setError(null);
      
      const response = await axiosInstance.get('/shops');
      
      if (response.data && response.data.success && response.data.data) {
        const apiShops = Array.isArray(response.data.data) ? response.data.data : [];
        
        const shopData = apiShops.map(shop => ({
          id: shop._id,
          name: shop.name,
          rating: shop.rating || 4.0,
          image: `https://picsum.photos/id/${Math.floor(Math.random() * 100) + 1}/200/300`,
          address: shop.address,
          phone: shop.phone,
          email: shop.email
        }));
        
        setShops(shopData);
      } else {
        setShops([]);
        setError('Không thể tải dữ liệu cửa hàng');
      }
    } catch (error) {
      console.error('Error fetching shops:', error);
      setError('Không thể tải dữ liệu cửa hàng');
      setShops([]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchShops();
  }, []);
  
  // Filter shops based on search query
  useEffect(() => {
    if (searchQuery.trim() === '') {
      setFilteredShops(shops);
    } else {
      const query = searchQuery.toLowerCase().trim();
      const filtered = shops.filter(shop => 
        shop.name.toLowerCase().includes(query)
      );
      setFilteredShops(filtered);
    }
  }, [searchQuery, shops]);

  const renderShopItem = ({ item }) => (
    <TouchableOpacity 
      style={styles.shopItem} 
      onPress={() => navigation.navigate('ShopDetail', { shop: item })}
    >
      <Image source={{ uri: item.image }} style={styles.shopImage} />
      <View style={styles.shopInfo}>
        <Text style={styles.shopName}>{item.name}</Text>
        <View style={styles.shopDetails}>
          <Ionicons name="location" size={16} color="#666" />
          <Text style={styles.shopAddress} numberOfLines={1}>
            {item.address || 'Chưa có địa chỉ'}
          </Text>
        </View>
        <View style={styles.shopDetails}>
          <Ionicons name="star" size={16} color="#FFD700" />
          <Text style={styles.shopRating}>{item.rating}</Text>
        </View>
      </View>
    </TouchableOpacity>
  );
  
  const handleSearchChange = (text) => {
    setSearchQuery(text);
  };
  
  const handleClearSearch = () => {
    setSearchQuery('');
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Tất cả cửa hàng</Text>
      </View>
      
      <View style={styles.searchContainer}>
        <View style={styles.searchBar}>
          <Ionicons name="search" size={20} color="#666" style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder="Tìm kiếm cửa hàng theo tên..."
            value={searchQuery}
            onChangeText={handleSearchChange}
            placeholderTextColor="#999"
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={handleClearSearch} style={styles.clearButton}>
              <Ionicons name="close-circle" size={18} color="#999" />
            </TouchableOpacity>
          )}
        </View>
      </View>
      
      {isLoading ? (
        <View style={styles.loadingContainer}>
          <Text>Đang tải danh sách cửa hàng...</Text>
        </View>
      ) : error ? (
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity 
            style={styles.retryButton} 
            onPress={fetchShops}
          >
            <Text style={styles.retryText}>Thử lại</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={filteredShops}
          renderItem={renderShopItem}
          keyExtractor={item => item.id}
          contentContainerStyle={styles.shopList}
          ListEmptyComponent={
            searchQuery.length > 0 ? (
              <View style={styles.emptyContainer}>
                <Text>Không tìm thấy cửa hàng với tên "{searchQuery}"</Text>
              </View>
            ) : (
              <View style={styles.emptyContainer}>
                <Text>Không có cửa hàng nào</Text>
              </View>
            )
          }
        />
      )}
    </View>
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
    marginTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: 'white',
  },
  searchContainer: {
    padding: 12,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
    borderRadius: 8,
    paddingHorizontal: 10,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    height: 40,
    fontSize: 16,
    color: '#333',
  },
  clearButton: {
    padding: 4,
  },
  shopList: {
    padding: 16,
  },
  shopItem: {
    flexDirection: 'row',
    backgroundColor: 'white',
    borderRadius: 8,
    marginBottom: 16,
    padding: 12,
    elevation: 2,
  },
  shopImage: {
    width: 80,
    height: 80,
    borderRadius: 8,
  },
  shopInfo: {
    flex: 1,
    marginLeft: 12,
    justifyContent: 'center',
  },
  shopName: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 6,
  },
  shopDetails: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  shopAddress: {
    marginLeft: 4,
    fontSize: 14,
    color: '#666',
    flex: 1,
  },
  shopRating: {
    marginLeft: 4,
    fontSize: 14,
    fontWeight: 'bold',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyContainer: {
    padding: 20,
    alignItems: 'center',
    backgroundColor: 'white',
    borderRadius: 8,
    marginVertical: 10,
    elevation: 2,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  errorText: {
    color: '#d32f2f',
    textAlign: 'center',
    marginBottom: 20,
  },
  retryButton: {
    backgroundColor: '#2196F3',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 5,
  },
  retryText: {
    color: 'white',
    fontWeight: 'bold',
  },
});

export default ShopsTab;
