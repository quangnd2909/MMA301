import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  FlatList, 
  TouchableOpacity, 
  TextInput, 
  Alert,
  ActivityIndicator,
  Modal,
  ScrollView,
  RefreshControl
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { 
  getAllImports, 
  createImport, 
  updateImport, 
  deleteImport,
  getImportById 
} from '../../../services/importService';
import { getAllProducts, getProductsByShop } from '../../../services/productService';
import { Picker } from '@react-native-picker/picker';
import { useSelector } from 'react-redux';

const ImportProductScreen = () => {
  const [imports, setImports] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [isFormVisible, setIsFormVisible] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [selectedImport, setSelectedImport] = useState(null);
  const [formData, setFormData] = useState({
    product: '',
    quantity: '',
    pricePerUnit: ''
  });
  const [detailModalVisible, setDetailModalVisible] = useState(false);
  const { user } = useSelector((state) => state.auth);

  // Fetch imports and products on component mount
  useEffect(() => {
    fetchImportsAndProducts();
  }, []);

  const fetchImportsAndProducts = async () => {
    setLoading(true);
    try {
      const importsResponse = await getAllImports();
      
      // Use getProductsByShop which fetches products for the authenticated user's shop
      let productsResponse;
      if (user && user.token) {
        // If user is logged in, fetch products for their shop
        productsResponse = await getProductsByShop();
      } else {
        // Fallback to getting all products if not logged in
        productsResponse = await getAllProducts();
      }
      
      setImports(importsResponse.data);
      setProducts(productsResponse.data);
    } catch (error) {
      Alert.alert('Error', 'Failed to load data');
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    fetchImportsAndProducts();
  };

  const handleCreateImport = async () => {
    if (!formData.product || !formData.quantity || !formData.pricePerUnit) {
      Alert.alert('Validation Error', 'All fields are required');
      return;
    }

    setLoading(true);
    try {
      const importData = {
        product: formData.product,
        quantity: parseInt(formData.quantity),
        pricePerUnit: parseFloat(formData.pricePerUnit)
      };

      await createImport(importData);
      Alert.alert('Success', 'Import record created successfully');
      resetForm();
      fetchImportsAndProducts();
    } catch (error) {
      Alert.alert('Error', 'Failed to create import record');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateImport = async () => {
    if (!formData.quantity || !formData.pricePerUnit) {
      Alert.alert('Validation Error', 'Quantity and price are required');
      return;
    }

    setLoading(true);
    try {
      const importData = {
        quantity: parseInt(formData.quantity),
        pricePerUnit: parseFloat(formData.pricePerUnit)
      };

      await updateImport(selectedImport._id, importData);
      Alert.alert('Success', 'Import record updated successfully');
      resetForm();
      fetchImportsAndProducts();
    } catch (error) {
      Alert.alert('Error', 'Failed to update import record');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteImport = async (importId) => {
    Alert.alert(
      'Confirm Delete',
      'Are you sure you want to delete this import record?',
      [
        { text: 'Cancel' },
        {
          text: 'Delete',
          onPress: async () => {
            setLoading(true);
            try {
              await deleteImport(importId);
              Alert.alert('Success', 'Import record deleted successfully');
              fetchImportsAndProducts();
            } catch (error) {
              Alert.alert('Error', 'Failed to delete import record');
            } finally {
              setLoading(false);
            }
          }
        }
      ]
    );
  };

  const openCreateForm = () => {
    resetForm();
    setIsEditMode(false);
    setIsFormVisible(true);
  };

  const openEditForm = (item) => {
    setIsEditMode(true);
    setSelectedImport(item);
    setFormData({
      product: item.product._id,
      quantity: item.quantity.toString(),
      pricePerUnit: item.pricePerUnit.toString()
    });
    setIsFormVisible(true);
  };

  const openDetailModal = async (importId) => {
    setLoading(true);
    try {
      const response = await getImportById(importId);
      setSelectedImport(response.data);
      setDetailModalVisible(true);
    } catch (error) {
      Alert.alert('Error', 'Failed to fetch import details');
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setFormData({
      product: '',
      quantity: '',
      pricePerUnit: ''
    });
    setIsFormVisible(false);
    setSelectedImport(null);
  };

  const renderImportItem = ({ item }) => (
    <TouchableOpacity 
      style={styles.importItem}
      onPress={() => openDetailModal(item._id)}
    >
      <View>
        <Text style={styles.productName}>{item.product.name}</Text>
        <Text>Barcode: {item.product.barcode}</Text>
        <Text>Quantity: {item.quantity}</Text>
        <Text>Price: ${item.pricePerUnit}</Text>
        <Text>Date: {new Date(item.importDate).toLocaleDateString()}</Text>
      </View>
      <View style={styles.actionButtons}>
        <TouchableOpacity onPress={() => openEditForm(item)} style={styles.iconButton}>
          <Ionicons name="pencil" size={24} color="#007BFF" />
        </TouchableOpacity>
        <TouchableOpacity onPress={() => handleDeleteImport(item._id)} style={styles.iconButton}>
          <Ionicons name="trash" size={24} color="#DC3545" />
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.screenContainer}>
      <View style={styles.header}>
        <Text style={styles.title}>Import Products</Text>
        <TouchableOpacity 
          style={styles.addButton}
          onPress={openCreateForm}
        >
          <Ionicons name="add-circle" size={24} color="white" />
          <Text style={styles.addButtonText}>New Import</Text>
        </TouchableOpacity>
      </View>

      {loading && !refreshing ? (
        <ActivityIndicator size="large" color="#007BFF" />
      ) : (
        <FlatList
          data={imports}
          keyExtractor={(item) => item._id}
          renderItem={renderImportItem}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
          ListEmptyComponent={
            <Text style={styles.emptyText}>No import records found</Text>
          }
          style={styles.list}
        />
      )}

      {/* Import Form Modal */}
      <Modal
        visible={isFormVisible}
        animationType="slide"
        transparent={true}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>
              {isEditMode ? 'Edit Import Record' : 'Create Import Record'}
            </Text>
            
            {!isEditMode && (
              <View style={styles.formGroup}>
                <Text style={styles.label}>Product</Text>
                <Picker
                  selectedValue={formData.product}
                  onValueChange={(value) => setFormData({...formData, product: value})}
                  style={styles.picker}
                >
                  <Picker.Item label="Select a product" value="" />
                  {products.map((product) => (
                    <Picker.Item 
                      key={product._id} 
                      label={`${product.name} (${product.barcode})`} 
                      value={product._id} 
                    />
                  ))}
                </Picker>
              </View>
            )}
            
            <View style={styles.formGroup}>
              <Text style={styles.label}>Quantity</Text>
              <TextInput
                style={styles.input}
                value={formData.quantity}
                onChangeText={(text) => setFormData({...formData, quantity: text})}
                keyboardType="numeric"
                placeholder="Enter quantity"
              />
            </View>
            
            <View style={styles.formGroup}>
              <Text style={styles.label}>Price Per Unit</Text>
              <TextInput
                style={styles.input}
                value={formData.pricePerUnit}
                onChangeText={(text) => setFormData({...formData, pricePerUnit: text})}
                keyboardType="numeric"
                placeholder="Enter price per unit"
              />
            </View>
            
            <View style={styles.buttonGroup}>
              <TouchableOpacity 
                style={[styles.button, styles.cancelButton]}
                onPress={resetForm}
              >
                <Text style={styles.buttonText}>Cancel</Text>
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={[styles.button, styles.submitButton]}
                onPress={isEditMode ? handleUpdateImport : handleCreateImport}
              >
                <Text style={styles.buttonText}>
                  {isEditMode ? 'Update' : 'Create'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Detail Modal */}
      <Modal
        visible={detailModalVisible}
        animationType="slide"
        transparent={true}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Import Details</Text>
            
            {selectedImport && (
              <ScrollView>
                <Text style={styles.detailLabel}>Product:</Text>
                <Text style={styles.detailText}>{selectedImport.product.name}</Text>
                
                <Text style={styles.detailLabel}>Barcode:</Text>
                <Text style={styles.detailText}>{selectedImport.product.barcode}</Text>
                
                <Text style={styles.detailLabel}>Selling Price:</Text>
                <Text style={styles.detailText}>${selectedImport.product.sellingPrice}</Text>
                
                <Text style={styles.detailLabel}>Import Quantity:</Text>
                <Text style={styles.detailText}>{selectedImport.quantity} units</Text>
                
                <Text style={styles.detailLabel}>Import Price Per Unit:</Text>
                <Text style={styles.detailText}>${selectedImport.pricePerUnit}</Text>
                
                <Text style={styles.detailLabel}>Total Import Cost:</Text>
                <Text style={styles.detailText}>${selectedImport.quantity * selectedImport.pricePerUnit}</Text>
                
                <Text style={styles.detailLabel}>Import Date:</Text>
                <Text style={styles.detailText}>
                  {new Date(selectedImport.importDate).toLocaleString()}
                </Text>
              </ScrollView>
            )}
            
            <TouchableOpacity 
              style={[styles.button, styles.closeButton]}
              onPress={() => setDetailModalVisible(false)}
            >
              <Text style={styles.buttonText}>Close</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  screenContainer: { 
    flex: 1,
    padding: 16,
    backgroundColor: '#f9f9f9'
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  addButton: {
    flexDirection: 'row',
    backgroundColor: '#28A745',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 5,
    alignItems: 'center',
  },
  addButtonText: {
    color: 'white',
    marginLeft: 5,
    fontWeight: 'bold',
  },
  importItem: {
    backgroundColor: 'white',
    padding: 15,
    marginBottom: 10,
    borderRadius: 5,
    flexDirection: 'row',
    justifyContent: 'space-between',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 1,
    elevation: 2,
  },
  productName: {
    fontWeight: 'bold',
    fontSize: 16,
    marginBottom: 5,
  },
  actionButtons: {
    flexDirection: 'row',
  },
  iconButton: {
    marginLeft: 15,
  },
  list: {
    flex: 1,
  },
  emptyText: {
    textAlign: 'center',
    marginTop: 50,
    color: '#666',
  },
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  modalContent: {
    backgroundColor: 'white',
    borderRadius: 10,
    padding: 20,
    width: '90%',
    maxHeight: '80%',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center',
  },
  formGroup: {
    marginBottom: 15,
  },
  label: {
    fontSize: 16,
    marginBottom: 5,
    fontWeight: '500',
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 5,
    padding: 10,
    fontSize: 16,
  },
  picker: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 5,
  },
  buttonGroup: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 20,
  },
  button: {
    padding: 12,
    borderRadius: 5,
    flex: 0.48,
    alignItems: 'center',
  },
  submitButton: {
    backgroundColor: '#007BFF',
  },
  cancelButton: {
    backgroundColor: '#6C757D',
  },
  closeButton: {
    backgroundColor: '#6C757D',
    marginTop: 20,
  },
  buttonText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 16,
  },
  detailLabel: {
    fontWeight: 'bold',
    fontSize: 16,
    marginTop: 10,
  },
  detailText: {
    fontSize: 16,
    marginBottom: 5,
  },
});

export default ImportProductScreen;
