import React from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  Image, 
  TouchableOpacity, 
  FlatList
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';

const ProductList = ({ products, onProductPress, emptyStateMessage = 'Không có sản phẩm nào' }) => {
  const formatPrice = (price) => {
    return price.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  };

  if (products.length === 0) {
    return (
      <View style={styles.emptyStateContainer}>
        <Ionicons name="cube-outline" size={60} color="#ccc" />
        <Text style={styles.emptyStateText}>{emptyStateMessage}</Text>
      </View>
    );
  }

  const renderItem = ({ item }) => (
    <TouchableOpacity 
      style={styles.productCard}
      onPress={() => onProductPress(item._id)}
    >
      <View style={styles.productImageContainer}>
        <Image 
          source={{ uri: (item.image=='no-photo.jpg')?`https://picsum.photos/id/${Math.floor(Math.random() * 100) + 1}/200/300`:item.image }} 
          style={styles.productImage} 
          resizeMode="cover"
        />
        {item.currentStock <= 5 && (
          <View style={styles.lowStockBadge}>
            <Text style={styles.lowStockText}>Sắp hết</Text>
          </View>
        )}
      </View>
      <View style={styles.productInfo}>
        <Text numberOfLines={2} style={styles.productName}>{item.name}</Text>
        <Text style={styles.productCategory}>{item.category?.name || 'Chưa phân loại'}</Text>
        <View style={styles.productFooter}>
          <Text style={styles.productPrice}>{formatPrice(item.sellingPrice)} đ</Text>
          <Text style={styles.productStock}>
            <Ionicons name="cube-outline" size={14} color="#666" /> {item.currentStock}
          </Text>
        </View>
      </View>
    </TouchableOpacity>
  );

  // Grid view with FlatList
  return (
    <FlatList
      data={products}
      renderItem={renderItem}
      keyExtractor={(item) => item._id}
      numColumns={2}
      contentContainerStyle={styles.listContent}
      columnWrapperStyle={styles.columnWrapper}
    />
  );
};

const styles = StyleSheet.create({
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
  listContent: {
    padding: 8,
  },
  columnWrapper: {
    justifyContent: 'space-between',
  },
  productCard: {
    width: '48%',
    backgroundColor: 'white',
    borderRadius: 8,
    marginBottom: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    overflow: 'hidden',
  },
  productImageContainer: {
    position: 'relative',
  },
  productImage: {
    width: '100%',
    height: 150,
    backgroundColor: '#f0f0f0',
  },
  lowStockBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: '#ff3d00',
    paddingVertical: 3,
    paddingHorizontal: 6,
    borderRadius: 10,
  },
  lowStockText: {
    color: 'white',
    fontSize: 10,
    fontWeight: 'bold',
  },
  productInfo: {
    padding: 12,
  },
  productName: {
    fontSize: 14,
    fontWeight: 'bold',
    marginBottom: 4,
    height: 40,
  },
  productCategory: {
    fontSize: 12,
    color: '#666',
    marginBottom: 8,
  },
  productFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  productPrice: {
    fontWeight: 'bold',
    fontSize: 14,
    color: '#2196F3',
  },
  productStock: {
    fontSize: 12,
    color: '#666',
    flexDirection: 'row',
    alignItems: 'center',
  },
});

export default ProductList;
