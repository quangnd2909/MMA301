import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, FlatList, Image } from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';

const NearbyShops = ({
  navigation,
  nearbyShops,
  isLoading,
  locationError,
  apiError,
  onRetryLocation,
  onRetryFetch,
  onRefreshDistances,
}) => {
  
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
          <Text style={styles.shopDistance}>
            {item.distance ? `${item.distance} km` : 'Đang tính...'}
          </Text>
          <Ionicons name="star" size={16} color="#FFD700" />
          <Text style={styles.shopRating}>{item.rating}</Text>
        </View>
      </View>
    </TouchableOpacity>
  );

  return (
    <>
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Cửa hàng gần đây</Text>
        <View style={styles.headerActions}>
          <TouchableOpacity 
            style={styles.refreshButton} 
            onPress={onRefreshDistances}
          >
            <Ionicons name="refresh" size={18} color="#2196F3" />
            <Text style={styles.refreshText}>Làm mới</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => navigation.navigate('AllShops')}>
            <Text style={styles.seeAll}>Xem tất cả</Text>
          </TouchableOpacity>
        </View>
      </View>
      
      {locationError && (
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>Không thể xác định vị trí của bạn. Hiển thị các cửa hàng tại Hồ Chí Minh.</Text>
          <TouchableOpacity 
            style={styles.retryButton} 
            onPress={onRetryLocation}
          >
            <Text style={styles.retryText}>Thử lại</Text>
          </TouchableOpacity>
        </View>
      )}
      
      {apiError && (
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>{apiError}</Text>
          <TouchableOpacity 
            style={styles.retryButton} 
            onPress={onRetryFetch}
          >
            <Text style={styles.retryText}>Thử lại</Text>
          </TouchableOpacity>
        </View>
      )}
      
      {isLoading ? (
        <View style={styles.loadingContainer}>
          <Text>Đang tải danh sách cửa hàng...</Text>
        </View>
      ) : (
        <FlatList
          data={nearbyShops}
          renderItem={renderShopItem}
          keyExtractor={item => item.id}
          horizontal={false}
          style={styles.shopList}
          scrollEnabled={false}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Text>Không có cửa hàng nào gần đây</Text>
            </View>
          }
        />
      )}
    </>
  );
};

const styles = StyleSheet.create({
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    marginBottom: 10,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  refreshButton: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 15,
    paddingVertical: 3,
  },
  refreshText: {
    color: '#2196F3',
    marginLeft: 4,
    fontSize: 14,
  },
  seeAll: {
    color: '#2196F3',
  },
  shopList: {
    paddingHorizontal: 16,
  },
  shopItem: {
    flexDirection: 'row',
    backgroundColor: 'white',
    borderRadius: 8,
    marginBottom: 12,
    padding: 12,
    elevation: 2,
  },
  shopImage: {
    width: 70,
    height: 70,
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
  },
  shopDistance: {
    marginLeft: 4,
    marginRight: 12,
    fontSize: 14,
    color: '#666',
  },
  shopRating: {
    marginLeft: 4,
    fontSize: 14,
    fontWeight: 'bold',
  },
  loadingContainer: {
    padding: 20,
    alignItems: 'center',
  },
  emptyContainer: {
    padding: 20,
    alignItems: 'center',
    backgroundColor: 'white',
    borderRadius: 8,
    marginVertical: 10,
    marginHorizontal: 16,
    elevation: 2,
  },
  errorContainer: {
    padding: 15,
    backgroundColor: '#ffeeee',
    marginHorizontal: 16,
    borderRadius: 8,
    marginBottom: 15,
  },
  errorText: {
    color: '#d32f2f',
    textAlign: 'center',
    marginBottom: 10,
  },
  retryButton: {
    backgroundColor: '#2196F3',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 5,
    alignSelf: 'center',
  },
  retryText: {
    color: 'white',
    fontWeight: 'bold',
  }
});

export default NearbyShops;
