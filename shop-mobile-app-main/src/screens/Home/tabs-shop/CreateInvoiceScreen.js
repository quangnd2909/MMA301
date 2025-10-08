import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  TouchableOpacity, 
  TextInput,
  Alert,
  ActivityIndicator,
  RefreshControl 
} from 'react-native';
import { Picker } from '@react-native-picker/picker';
import axiosInstance from '../../../api/axiosInstance';

const CreateInvoiceScreen = ({ navigation }) => {
  const [loading, setLoading] = useState(false);
  const [customers, setCustomers] = useState([]);
  const [products, setProducts] = useState([]);
  const [invoiceData, setInvoiceData] = useState({
    items: [],
    customer: '',
    paymentMethod: 'cash',
    notes: ''
  });
  const [selectedProduct, setSelectedProduct] = useState('');
  const [quantity, setQuantity] = useState('1');
  
  // Pull-to-refresh state
  const [refreshing, setRefreshing] = useState(false);
  
  // New state for customer search
  const [emailSearch, setEmailSearch] = useState('');
  const [searchLoading, setSearchLoading] = useState(false);
  const [searchResults, setSearchResults] = useState(null);

  // Fetch customers and products function
  const fetchCustomersAndProducts = async () => {
    try {
      const [customersRes, productsRes] = await Promise.all([
        axiosInstance.get('/users'),
        axiosInstance.get('/products/shop')
      ]);
      setCustomers(customersRes.data.data || []);
      setProducts(productsRes.data.data || []);
    } catch (error) {
      console.error('Error fetching data:', error);
      Alert.alert('Error', 'Failed to load customers or products');
    }
  };

  // Handle refresh when pulling down
  const onRefresh = async () => {
    setRefreshing(true);
    try {
      await fetchCustomersAndProducts();
      // Clear any previous search results
      setSearchResults(null);
      setEmailSearch('');
    } catch (error) {
      console.error('Error refreshing data:', error);
    } finally {
      setRefreshing(false);
    }
  };

  // Fetch customers and products on component mount
  useEffect(() => {
    fetchCustomersAndProducts();
  }, []);

  // Search for customer by email
  const searchCustomerByEmail = async () => {
    if (!emailSearch.trim()) {
      Alert.alert('Error', 'Please enter an email to search');
      return;
    }
    
    setSearchLoading(true);
    try {
      const response = await axiosInstance.get(`/users/email/${emailSearch}`);
      if (response.data.success && response.data.data) {
        setSearchResults(response.data.data);
      } else {
        Alert.alert('Not Found', 'No customer found with this email');
        setSearchResults(null);
      }
    } catch (error) {
      console.error('Error searching customer:', error);
      Alert.alert('Error', 'Failed to search for customer');
      setSearchResults(null);
    } finally {
      setSearchLoading(false);
    }
  };

  // Select customer from search results
  const selectSearchedCustomer = () => {
    if (!searchResults) return;
    
    // Check if customer already exists in the customers list
    const existingCustomer = customers.find(c => c._id === searchResults._id);
    
    if (!existingCustomer) {
      // Add the searched customer to the customers list
      setCustomers([...customers, searchResults]);
    }
    
    // Set the customer in invoice data
    setInvoiceData({...invoiceData, customer: searchResults._id});
    
    // Clear search
    setEmailSearch('');
    setSearchResults(null);
  };

  const addProductToInvoice = () => {
    if (!selectedProduct || quantity <= 0) {
      Alert.alert('Error', 'Please select a product and valid quantity');
      return;
    }

    // Check if product already exists in items
    const existingItemIndex = invoiceData.items.findIndex(
      item => item.product === selectedProduct
    );

    if (existingItemIndex >= 0) {
      // Update existing item quantity
      const updatedItems = [...invoiceData.items];
      updatedItems[existingItemIndex].quantity += parseInt(quantity);
      setInvoiceData({ ...invoiceData, items: updatedItems });
    } else {
      // Add new item
      setInvoiceData({
        ...invoiceData,
        items: [
          ...invoiceData.items,
          {
            product: selectedProduct,
            quantity: parseInt(quantity)
          }
        ]
      });
    }

    // Reset selection
    setQuantity('1');
  };

  const removeItem = (index) => {
    const updatedItems = [...invoiceData.items];
    updatedItems.splice(index, 1);
    setInvoiceData({ ...invoiceData, items: updatedItems });
  };

  const handleCreateInvoice = async () => {
    // Validation
    if (!invoiceData.customer) {
      Alert.alert('Error', 'Please select a customer');
      return;
    }

    if (invoiceData.items.length === 0) {
      Alert.alert('Error', 'Please add at least one product');
      return;
    }

    try {
      setLoading(true);
      
      // Log the data being sent to help debug
      console.log('Sending invoice data:', JSON.stringify(invoiceData));
      
      const response = await axiosInstance.post('/invoices', invoiceData);
      
      console.log('Server response:', response.data);
      
      if (response.data.success) {
        // Navigate to invoice detail screen
        const newInvoiceId = response.data.data._id;
        
        // First show success message
        Alert.alert(
          'Success', 
          'Invoice created successfully!',
          [{ 
            text: 'View Invoice', 
            onPress: () => {
              // Use the absolute navigation path to the registered screen in the main stack
              navigation.navigate('InvoiceDetailScreen', { invoiceId: newInvoiceId });
            }
          }]
        );
      }
    } catch (error) {
      console.error('Error creating invoice:', error);
      
      // Enhanced error logging
      if (error.response) {
        // The server responded with a status code outside the 2xx range
        console.error('Error data:', error.response.data);
        console.error('Error status:', error.response.status);
        console.error('Error headers:', error.response.headers);
        
        // Show more detailed error message if available
        const errorMessage = error.response.data?.message || 
                            error.response.data?.error || 
                            'Failed to create invoice';
        Alert.alert('Error', errorMessage);
      } else if (error.request) {
        // The request was made but no response was received
        console.error('Error request:', error.request);
        Alert.alert('Network Error', 'No response received from server');
      } else {
        // Something happened in setting up the request that triggered an Error
        console.error('Error message:', error.message);
        Alert.alert('Error', 'Failed to send request');
      }
    } finally {
      setLoading(false);
    }
  };

  // Find product details for display
  const getProductName = (productId) => {
    const product = products.find(p => p._id === productId);
    return product ? product.name : 'Unknown Product';
  };

  return (
    <ScrollView 
      style={styles.container}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={onRefresh}
          colors={['#2196F3']}
          tintColor={'#2196F3'}
          title={'Đang làm mới...'}
          titleColor={'#999'}
        />
      }
    >
      <Text style={styles.title}>Create Invoice</Text>
      
      {/* Customer Search by Email */}
      <Text style={styles.sectionTitle}>Find Customer by Email</Text>
      <View style={styles.searchContainer}>
        <TextInput
          style={styles.searchInput}
          value={emailSearch}
          onChangeText={setEmailSearch}
          placeholder="Enter customer email"
          keyboardType="email-address"
          autoCapitalize="none"
        />
        <TouchableOpacity 
          style={styles.searchButton}
          onPress={searchCustomerByEmail}
          disabled={searchLoading}
        >
          {searchLoading ? (
            <ActivityIndicator color="#fff" size="small" />
          ) : (
            <Text style={styles.searchButtonText}>Search</Text>
          )}
        </TouchableOpacity>
      </View>
      
      {/* Search Results */}
      {searchResults && (
        <View style={styles.searchResultContainer}>
          <View style={styles.searchResultInfo}>
            <Text style={styles.searchResultName}>{searchResults.name}</Text>
            <Text>{searchResults.email}</Text>
            {searchResults.phone && <Text>Phone: {searchResults.phone}</Text>}
          </View>
          <TouchableOpacity 
            style={styles.selectButton}
            onPress={selectSearchedCustomer}
          >
            <Text style={styles.selectButtonText}>Select</Text>
          </TouchableOpacity>
        </View>
      )}
      
      {/* Customer Selection */}
      <Text style={styles.sectionTitle}>Or Select Customer</Text>
      <View style={styles.pickerContainer}>
        <Picker
          selectedValue={invoiceData.customer}
          onValueChange={(value) => 
            setInvoiceData({...invoiceData, customer: value})
          }
          style={styles.picker}
        >
          <Picker.Item label="Select a customer" value="" />
          {customers.map(customer => (
            <Picker.Item 
              key={customer._id} 
              label={customer.name} 
              value={customer._id} 
            />
          ))}
        </Picker>
      </View>

      {/* Product Selection */}
      <Text style={styles.sectionTitle}>Add Products</Text>
      <View style={styles.productSelectionContainer}>
        <View style={styles.pickerContainer}>
          <Picker
            selectedValue={selectedProduct}
            onValueChange={setSelectedProduct}
            style={styles.picker}
          >
            <Picker.Item label="Select a product" value="" />
            {products.map(product => (
              <Picker.Item 
                key={product._id} 
                label={`${product.name} (${product.sellingPrice})`} 
                value={product._id} 
              />
            ))}
          </Picker>
        </View>
        
        <View style={styles.quantityContainer}>
          <Text style={styles.quantityLabel}>Qty:</Text>
          <TextInput
            style={styles.quantityInput}
            value={quantity}
            onChangeText={setQuantity}
            keyboardType="numeric"
          />
          
          <TouchableOpacity 
            style={styles.addButton} 
            onPress={addProductToInvoice}
          >
            <Text style={styles.addButtonText}>Add</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Selected Items List */}
      {invoiceData.items.length > 0 ? (
        <>
          <Text style={styles.sectionTitle}>Selected Items</Text>
          {invoiceData.items.map((item, index) => (
            <View key={index} style={styles.itemContainer}>
              <View style={styles.itemInfo}>
                <Text style={styles.itemName}>{getProductName(item.product)}</Text>
                <Text>Quantity: {item.quantity}</Text>
              </View>
              <TouchableOpacity 
                style={styles.removeButton}
                onPress={() => removeItem(index)}
              >
                <Text style={styles.removeButtonText}>Remove</Text>
              </TouchableOpacity>
            </View>
          ))}
        </>
      ) : (
        <Text style={styles.noItemsText}>No items added yet</Text>
      )}

      {/* Payment Method */}
      <Text style={styles.sectionTitle}>Payment Method</Text>
      <View style={styles.pickerContainer}>
        <Picker
          selectedValue={invoiceData.paymentMethod}
          onValueChange={(value) => 
            setInvoiceData({...invoiceData, paymentMethod: value})
          }
          style={styles.picker}
        >
          <Picker.Item label="Cash" value="cash" />
          <Picker.Item label="Card" value="card" />
          <Picker.Item label="Bank Transfer" value="bank_transfer" />
        </Picker>
      </View>

      {/* Notes */}
      <Text style={styles.sectionTitle}>Notes</Text>
      <TextInput
        style={styles.notesInput}
        value={invoiceData.notes}
        onChangeText={(text) => setInvoiceData({...invoiceData, notes: text})}
        placeholder="Add notes about this invoice (optional)"
        multiline
      />

      {/* Create Invoice Button */}
      <TouchableOpacity 
        style={styles.createButton}
        onPress={handleCreateInvoice}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.createButtonText}>Create Invoice</Text>
        )}
      </TouchableOpacity>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#f9f9f9',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center'
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginTop: 15,
    marginBottom: 5,
  },
  
  // New styles for customer search
  searchContainer: {
    flexDirection: 'row',
    marginBottom: 15,
  },
  searchInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 5,
    padding: 10,
    marginRight: 10,
    backgroundColor: '#fff',
  },
  searchButton: {
    backgroundColor: '#2196F3',
    padding: 10,
    borderRadius: 5,
    justifyContent: 'center',
  },
  searchButtonText: {
    color: 'white',
    fontWeight: 'bold',
  },
  searchResultContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#e3f2fd',
    padding: 10,
    borderRadius: 5,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: '#bbdefb',
  },
  searchResultInfo: {
    flex: 1,
  },
  searchResultName: {
    fontWeight: 'bold',
    fontSize: 16,
  },
  selectButton: {
    backgroundColor: '#4CAF50',
    padding: 8,
    borderRadius: 5,
  },
  selectButtonText: {
    color: 'white',
    fontWeight: 'bold',
  },
  
  pickerContainer: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 5,
    backgroundColor: '#fff',
    marginBottom: 10,
  },
  picker: {
    height: 50,
  },
  productSelectionContainer: {
    marginBottom: 15,
  },
  quantityContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 10,
  },
  quantityLabel: {
    marginRight: 10,
  },
  quantityInput: {
    borderWidth: 1,
    borderColor: '#ddd',
    padding: 8,
    width: 60,
    borderRadius: 5,
    marginRight: 10,
  },
  addButton: {
    backgroundColor: '#4CAF50',
    padding: 10,
    borderRadius: 5,
  },
  addButtonText: {
    color: 'white',
    fontWeight: 'bold',
  },
  itemContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#fff',
    padding: 10,
    borderRadius: 5,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#eee',
  },
  itemInfo: {
    flex: 1,
  },
  itemName: {
    fontWeight: 'bold',
  },
  removeButton: {
    backgroundColor: '#f44336',
    padding: 5,
    borderRadius: 5,
  },
  removeButtonText: {
    color: 'white',
  },
  notesInput: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 5,
    padding: 10,
    height: 80,
    textAlignVertical: 'top',
    backgroundColor: '#fff',
  },
  createButton: {
    backgroundColor: '#2196F3',
    padding: 15,
    borderRadius: 5,
    marginTop: 30,
    marginBottom: 30,
    alignItems: 'center',
  },
  createButtonText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 16,
  },
  noItemsText: {
    textAlign: 'center',
    color: '#666',
    fontStyle: 'italic',
    marginVertical: 20,
  },
  screenContainer: { 
    flex: 1, 
    justifyContent: 'center', 
    alignItems: 'center',
    padding: 20
  },
});

export default CreateInvoiceScreen;
