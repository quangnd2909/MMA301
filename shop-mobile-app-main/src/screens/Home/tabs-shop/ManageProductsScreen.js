import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  FlatList, 
  TouchableOpacity, 
  Modal, 
  TextInput,
  Image,
  ActivityIndicator,
  Alert,
  ScrollView,
  RefreshControl
} from 'react-native';
import { Picker } from '@react-native-picker/picker';
import { Ionicons } from '@expo/vector-icons';
import axiosInstance from '../../../api/axiosInstance';

const ManageProductsScreen = () => {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  
  // No need to get the token from Redux anymore
  
  const [formData, setFormData] = useState({
    name: '',
    barcode: '',
    description: '',
    category: '',
    sellingPrice: '',
    image: 'no-photo.jpg'
  });

  useEffect(() => {
    fetchProducts();
    fetchCategories();
  }, []);

  const fetchProducts = async () => {
    setLoading(true);
    try {
      // No need to explicitly include the token - it's added by the interceptor
      const response = await axiosInstance.get('/products/shop');
      setProducts(response.data.data);
      setError(null);
    } catch (err) {
      console.error('Error fetching products:', err);
      setError('Failed to load products. Please try again later.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const fetchCategories = async () => {
    try {
      // No need to explicitly include the token - it's added by the interceptor
      const response = await axiosInstance.get('/categories');
      setCategories(response.data.data);
    } catch (err) {
      console.error('Error fetching categories:', err);
      Alert.alert('Error', 'Failed to load categories');
    }
  };

  const handleAddProduct = () => {
    setIsEditing(false);
    setFormData({
      name: '',
      barcode: '',
      description: '',
      category: categories.length > 0 ? categories[0]._id : '',
      sellingPrice: '',
      image: 'no-photo.jpg'
    });
    setModalVisible(true);
  };

  const handleEditProduct = (product) => {
    setIsEditing(true);
    setSelectedProduct(product);
    setFormData({
      name: product.name,
      barcode: product.barcode,
      description: product.description || '',
      category: product.category._id,
      sellingPrice: product.sellingPrice.toString(),
      currentStock: product.currentStock.toString(),
      image: product.image
    });
    setModalVisible(true);
  };

  const handleDeleteProduct = (productId) => {
    Alert.alert(
      'Confirm Deletion',
      'Are you sure you want to delete this product?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Delete', 
          style: 'destructive',
          onPress: async () => {
            try {
              // No need to explicitly include the token - it's added by the interceptor
              await axiosInstance.delete(`/products/${productId}`);
              fetchProducts(); // Refresh the list
              Alert.alert('Success', 'Product deleted successfully');
            } catch (err) {
              console.error('Error deleting product:', err);
              Alert.alert('Error', 'Failed to delete product');
            }
          }
        }
      ]
    );
  };

  const handleSubmit = async () => {
    // Validate form data
    if (!formData.name || !formData.barcode || !formData.category || !formData.sellingPrice) {
      Alert.alert('Error', 'Please fill in all required fields');
      return;
    }

    const productData = {
      ...formData,
      sellingPrice: parseFloat(formData.sellingPrice),
    };
    
    // Only include currentStock when editing
    if (isEditing && formData.currentStock) {
      productData.currentStock = parseInt(formData.currentStock, 10);
    }

    try {
      if (isEditing) {
        // No need to explicitly include the token - it's added by the interceptor
        await axiosInstance.put(`/products/${selectedProduct._id}`, productData);
        Alert.alert('Success', 'Product updated successfully');
      } else {
        // No need to explicitly include the token - it's added by the interceptor
        await axiosInstance.post('/products', productData);
        Alert.alert('Success', 'Product added successfully');
      }
      setModalVisible(false);
      fetchProducts(); // Refresh the list
    } catch (err) {
      console.error('Error saving product:', err);
      Alert.alert('Error', 'Failed to save product');
    }
  };

  const handleRefresh = () => {
    setRefreshing(true);
    fetchProducts();
  };

  const renderProductItem = ({ item }) => (
    <View style={styles.productCard}>
      <View style={styles.productInfo}>
        <Image 
          source={{ uri: item.image !== 'no-photo.jpg' ? item.image : `https://picsum.photos/id/${Math.floor(Math.random() * 100) + 1}/200/300` }} 
          style={styles.productImage} 
        />
        <View style={styles.productDetails}>
          <Text style={styles.productName}>{item.name}</Text>
          <Text>Barcode: {item.barcode}</Text>
          <Text>Price: ${item.sellingPrice}</Text>
          <Text>Stock: {item.currentStock}</Text>
          <Text>Category: {item.category.name}</Text>
        </View>
      </View>
      <View style={styles.actionButtons}>
        <TouchableOpacity onPress={() => handleEditProduct(item)}>
          <Ionicons name="create-outline" size={24} color="#4285F4" />
        </TouchableOpacity>
        <TouchableOpacity onPress={() => handleDeleteProduct(item._id)}>
          <Ionicons name="trash-outline" size={24} color="#EA4335" />
        </TouchableOpacity>
      </View>
    </View>
  );

  if (loading && products.length === 0) {
    return (
      <View style={styles.centeredContainer}>
        <ActivityIndicator size="large" color="#4285F4" />
        <Text style={styles.loadingText}>Loading products...</Text>
      </View>
    );
  }

  if (error && products.length === 0) {
    return (
      <View style={styles.centeredContainer}>
        <Ionicons name="alert-circle-outline" size={50} color="#EA4335" />
        <Text style={styles.errorText}>{error}</Text>
        <TouchableOpacity style={styles.retryButton} onPress={fetchProducts}>
          <Text style={styles.retryButtonText}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.screenContainer}>
      <View style={styles.header}>
        <Text style={styles.title}>Manage Products</Text>
        <TouchableOpacity style={styles.addButton} onPress={handleAddProduct}>
          <Ionicons name="add" size={24} color="white" />
          <Text style={styles.addButtonText}>Add Product</Text>
        </TouchableOpacity>
      </View>

      {products.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Ionicons name="cube-outline" size={80} color="#CCCCCC" />
          <Text style={styles.emptyText}>No products found</Text>
          <Text style={styles.emptySubtext}>Add your first product to get started</Text>
        </View>
      ) : (
        <FlatList
          data={products}
          renderItem={renderProductItem}
          keyExtractor={(item) => item._id}
          contentContainerStyle={styles.listContainer}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={handleRefresh}
              colors={['#4285F4']}
              tintColor="#4285F4"
              title="Pulling to refresh..."
              titleColor="#4285F4"
            />
          }
        />
      )}

      {/* Add/Edit Product Modal */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>{isEditing ? 'Edit Product' : 'Add New Product'}</Text>
            
            <ScrollView style={styles.formContainer}>
              <Text style={styles.inputLabel}>Name*</Text>
              <TextInput
                style={styles.input}
                value={formData.name}
                onChangeText={(text) => setFormData({...formData, name: text})}
                placeholder="Product name"
              />
              
              <Text style={styles.inputLabel}>Barcode*</Text>
              <TextInput
                style={styles.input}
                value={formData.barcode}
                onChangeText={(text) => setFormData({...formData, barcode: text})}
                placeholder="Barcode"
              />
              
              <Text style={styles.inputLabel}>Description</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                value={formData.description}
                onChangeText={(text) => setFormData({...formData, description: text})}
                placeholder="Product description"
                multiline={true}
                numberOfLines={4}
              />
              
              <Text style={styles.inputLabel}>Category*</Text>
              <View style={styles.pickerContainer}>
                <Picker
                  selectedValue={formData.category}
                  style={styles.picker}
                  onValueChange={(itemValue) => setFormData({...formData, category: itemValue})}
                >
                  {categories.map(category => (
                    <Picker.Item key={category._id} label={category.name} value={category._id} />
                  ))}
                </Picker>
              </View>
              
              <Text style={styles.inputLabel}>Selling Price*</Text>
              <TextInput
                style={styles.input}
                value={formData.sellingPrice}
                onChangeText={(text) => setFormData({...formData, sellingPrice: text})}
                placeholder="Selling price"
                keyboardType="numeric"
              />
              
              {/* Only show Current Stock field when editing */}
              {isEditing && (
                <>
                  <Text style={styles.inputLabel}>Current Stock</Text>
                  <TextInput
                    style={styles.input}
                    value={formData.currentStock}
                    onChangeText={(text) => setFormData({...formData, currentStock: text})}
                    placeholder="Current stock"
                    keyboardType="numeric"
                  />
                </>
              )}
            </ScrollView>
            
            <View style={styles.modalButtons}>
              <TouchableOpacity 
                style={[styles.modalButton, styles.cancelButton]} 
                onPress={() => setModalVisible(false)}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={[styles.modalButton, styles.saveButton]} 
                onPress={handleSubmit}
              >
                <Text style={styles.saveButtonText}>Save</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  screenContainer: { 
    flex: 1, 
    padding: 10,
    backgroundColor: '#F5F5F5'
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
    paddingHorizontal: 5
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold'
  },
  addButton: {
    flexDirection: 'row',
    backgroundColor: '#4285F4',
    paddingVertical: 8,
    paddingHorizontal: 15,
    borderRadius: 5,
    alignItems: 'center'
  },
  addButtonText: {
    color: 'white',
    marginLeft: 5,
    fontWeight: 'bold'
  },
  listContainer: {
    paddingBottom: 20
  },
  productCard: {
    backgroundColor: 'white',
    borderRadius: 8,
    padding: 15,
    marginVertical: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
    elevation: 3,
    flexDirection: 'row',
    justifyContent: 'space-between'
  },
  productInfo: {
    flexDirection: 'row',
    flex: 1
  },
  productImage: {
    width: 80,
    height: 80,
    borderRadius: 5,
    marginRight: 15
  },
  productDetails: {
    flex: 1,
    justifyContent: 'space-around'
  },
  productName: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 5
  },
  actionButtons: {
    justifyContent: 'space-around',
    paddingLeft: 10
  },
  centeredContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: '#666'
  },
  errorText: {
    marginTop: 10,
    fontSize: 16,
    color: '#EA4335',
    textAlign: 'center'
  },
  retryButton: {
    marginTop: 20,
    paddingVertical: 10,
    paddingHorizontal: 20,
    backgroundColor: '#4285F4',
    borderRadius: 5
  },
  retryButtonText: {
    color: 'white',
    fontWeight: 'bold'
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center'
  },
  emptyText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#666',
    marginTop: 10
  },
  emptySubtext: {
    fontSize: 14,
    color: '#999',
    marginTop: 5
  },
  modalOverlay: {
    flex: 1,
    justifyContent: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    padding: 20
  },
  modalContent: {
    backgroundColor: 'white',
    borderRadius: 10,
    padding: 20,
    maxHeight: '80%'
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center'
  },
  formContainer: {
    maxHeight: 400
  },
  inputLabel: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 5,
    marginTop: 10
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 5,
    padding: 10,
    fontSize: 16,
    backgroundColor: '#f9f9f9'
  },
  textArea: {
    height: 100,
    textAlignVertical: 'top'
  },
  pickerContainer: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 5,
    backgroundColor: '#f9f9f9'
  },
  picker: {
    height: 50
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 20
  },
  modalButton: {
    flex: 1,
    padding: 12,
    borderRadius: 5,
    alignItems: 'center',
    marginHorizontal: 5
  },
  cancelButton: {
    backgroundColor: '#f2f2f2'
  },
  saveButton: {
    backgroundColor: '#4285F4'
  },
  cancelButtonText: {
    color: '#333',
    fontWeight: 'bold'
  },
  saveButtonText: {
    color: 'white',
    fontWeight: 'bold'
  }
});

export default ManageProductsScreen;
