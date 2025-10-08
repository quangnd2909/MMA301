import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  ScrollView,
  TouchableOpacity,
  StatusBar,
  ActivityIndicator,
  Share,
  Platform,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import axiosInstance from '../../api/axiosInstance';

const ProductDetailScreen = ({ route, navigation }) => {
  const { productId } = route.params;
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchProductDetail();
  }, [productId]);

  const fetchProductDetail = async () => {
    try {
      setLoading(true);
      const response = await axiosInstance.get(`/products/${productId}`);
      if (response.data.success) {
        setProduct(response.data.data);
      }
    } catch (err) {
      console.error('Error fetching product details:', err);
      setError('Không thể tải thông tin sản phẩm');
    } finally {
      setLoading(false);
    }
  };

  const formatPrice = (price) => {
    return price?.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".") || '0';
  };

  const handleShare = async () => {
    if (!product) return;
    
    try {
      await Share.share({
        message: `Xem sản phẩm ${product.name} với giá ${formatPrice(product.sellingPrice)} VND`,
        url: product.image,
      });
    } catch (error) {
      console.error('Error sharing product:', error);
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#2196F3" />
        <Text style={styles.loadingText}>Đang tải thông tin sản phẩm...</Text>
      </View>
    );
  }

  if (error || !product) {
    return (
      <View style={styles.errorContainer}>
        <Ionicons name="alert-circle-outline" size={60} color="#d32f2f" />
        <Text style={styles.errorText}>{error || 'Không tìm thấy sản phẩm'}</Text>
        <TouchableOpacity 
          style={styles.retryButton} 
          onPress={fetchProductDetail}
        >
          <Text style={styles.retryText}>Thử lại</Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={styles.backButton} 
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.backText}>Quay lại</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header with back button */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.headerButton} onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Chi tiết sản phẩm</Text>
        <TouchableOpacity style={styles.headerButton} onPress={handleShare}>
          <Ionicons name="share-social-outline" size={24} color="#fff" />
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.scrollView}>
        {/* Product Image */}
        <View style={styles.imageContainer}>
          <Image 
            source={{ uri: product.image || 'https://via.placeholder.com/400' }} 
            style={styles.productImage} 
            resizeMode="cover"
          />
          {product.currentStock <= 5 && (
            <View style={styles.stockBadge}>
              <Text style={styles.stockBadgeText}>
                {product.currentStock > 0 ? 'Sắp hết hàng' : 'Hết hàng'}
              </Text>
            </View>
          )}
        </View>

        {/* Product Info */}
        <View style={styles.productInfoContainer}>
          <Text style={styles.productName}>{product.name}</Text>
          
          <View style={styles.priceRow}>
            <Text style={styles.productPrice}>{formatPrice(product.sellingPrice)} đ</Text>
            <View style={styles.stockInfo}>
              <Ionicons name="cube-outline" size={18} color={product.currentStock > 0 ? '#4CAF50' : '#d32f2f'} />
              <Text style={[styles.stockText, {color: product.currentStock > 0 ? '#4CAF50' : '#d32f2f'}]}>
                {product.currentStock > 0 ? `Còn ${product.currentStock} sản phẩm` : 'Hết hàng'}
              </Text>
            </View>
          </View>
          
          {/* Category */}
          {product.category && (
            <View style={styles.categoryContainer}>
              <Ionicons name="pricetag-outline" size={16} color="#666" />
              <Text style={styles.categoryText}>{product.category.name}</Text>
            </View>
          )}
          
          {/* Barcode */}
          {product.barcode && (
            <View style={styles.barcodeContainer}>
              <Ionicons name="barcode-outline" size={16} color="#666" />
              <Text style={styles.barcodeText}>{product.barcode}</Text>
            </View>
          )}
          
          {/* Description Section */}
          <View style={styles.sectionContainer}>
            <Text style={styles.sectionTitle}>Mô tả sản phẩm</Text>
            <Text style={styles.descriptionText}>
              {product.description || 'Không có mô tả cho sản phẩm này.'}
            </Text>
          </View>
        </View>
      </ScrollView>

      {/* Bottom Action Bar */}
      <View style={styles.actionBar}>
        <TouchableOpacity 
          style={[
            styles.actionButton, 
            product.currentStock <= 0 && styles.disabledButton
          ]}
          disabled={product.currentStock <= 0}
        >
          <Ionicons name="heart-outline" size={24} color="#fff" />
          <Text style={styles.actionButtonText}>Add to favourite</Text>
        </TouchableOpacity>
      </View>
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
    justifyContent: 'space-between',
    backgroundColor: '#2196F3',
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight + 10 : 10,
    paddingBottom: 10,
    paddingHorizontal: 16,
  },
  headerButton: {
    padding: 5,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: 'white',
    flex: 1,
    textAlign: 'center',
  },
  scrollView: {
    flex: 1,
  },
  imageContainer: {
    position: 'relative',
    backgroundColor: 'white',
  },
  productImage: {
    width: '100%',
    height: 300,
  },
  stockBadge: {
    position: 'absolute',
    top: 16,
    right: 16,
    backgroundColor: '#ff3d00',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  stockBadgeText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 12,
  },
  productInfoContainer: {
    backgroundColor: 'white',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    marginTop: -20,
    padding: 20,
  },
  productName: {
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  priceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  productPrice: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#2196F3',
  },
  stockInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  stockText: {
    marginLeft: 5,
    fontSize: 14,
  },
  categoryContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  categoryText: {
    marginLeft: 6,
    color: '#666',
    fontSize: 14,
  },
  barcodeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  barcodeText: {
    marginLeft: 6,
    color: '#666',
    fontSize: 14,
  },
  sectionContainer: {
    marginTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
    paddingTop: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  descriptionText: {
    fontSize: 15,
    lineHeight: 22,
    color: '#333',
  },
  actionBar: {
    backgroundColor: 'white',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
  },
  actionButton: {
    backgroundColor: '#2196F3',
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 12,
    borderRadius: 8,
  },
  actionButtonText: {
    color: 'white',
    fontWeight: 'bold',
    marginLeft: 8,
    fontSize: 16,
  },
  disabledButton: {
    backgroundColor: '#bdbdbd',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: '#666',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  errorText: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    marginTop: 12,
    marginBottom: 24,
  },
  retryButton: {
    backgroundColor: '#2196F3',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 8,
    marginBottom: 12,
  },
  retryText: {
    color: 'white',
    fontWeight: 'bold',
  },
  backButton: {
    paddingVertical: 10,
    paddingHorizontal: 20,
  },
  backText: {
    color: '#2196F3',
  },
});

export default ProductDetailScreen;
