import React, { useState } from 'react';
import { View, Text, TextInput, StyleSheet, TouchableOpacity, ScrollView, KeyboardAvoidingView, Platform } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { registerUser } from '../../store/authSlice';
import { MaterialIcons } from '@expo/vector-icons';
import { Picker } from '@react-native-picker/picker';

const RegisterScreen = ({ navigation }) => {
  const dispatch = useDispatch();
  const { loading, error } = useSelector(state => state.auth);
  const [secureTextEntry, setSecureTextEntry] = useState(true);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    phone: '',
    role: 'user', // mặc định là user, có thể thêm chọn
    address: {
      street: '',
      city: '',
      state: '',
      zipCode: '',
      country: '',
    },
  });

  const handleChange = (name, value) => {
    // Nếu là address, xử lý khác
    if(name in formData.address){
      setFormData({
        ...formData,
        address: { ...formData.address, [name]: value }
      });
    } else {
      setFormData({
        ...formData,
        [name]: value
      });
    }
  };

  const handleSubmit = () => {
    dispatch(registerUser(formData));
  };

  return (
    <KeyboardAvoidingView 
      behavior={Platform.OS === "ios" ? "padding" : null}
      style={styles.container}
    >
      <ScrollView contentContainerStyle={styles.scrollContainer}>
        <View style={styles.card}>
          <Text style={styles.title}>Create Account</Text>
          
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Personal Information</Text>
            
            <View style={styles.inputContainer}>
              <MaterialIcons name="person" size={20} color="#666" style={styles.inputIcon} />
              <TextInput
                placeholder="Full Name"
                style={styles.input}
                value={formData.name}
                onChangeText={(text) => handleChange('name', text)}
              />
            </View>
            
            <View style={styles.inputContainer}>
              <MaterialIcons name="email" size={20} color="#666" style={styles.inputIcon} />
              <TextInput
                placeholder="Email"
                style={styles.input}
                value={formData.email}
                onChangeText={(text) => handleChange('email', text)}
                keyboardType="email-address"
                autoCapitalize="none"
              />
            </View>

            <View style={styles.inputContainer}>
              <MaterialIcons name="lock" size={20} color="#666" style={styles.inputIcon} />
              <TextInput
                placeholder="Password"
                secureTextEntry={secureTextEntry}
                style={styles.input}
                value={formData.password}
                onChangeText={(text) => handleChange('password', text)}
              />
              <TouchableOpacity onPress={() => setSecureTextEntry(!secureTextEntry)}>
                <MaterialIcons 
                  name={secureTextEntry ? "visibility" : "visibility-off"} 
                  size={20} 
                  color="#666" 
                  style={styles.visibilityIcon}
                />
              </TouchableOpacity>
            </View>
            
            <View style={styles.inputContainer}>
              <MaterialIcons name="phone" size={20} color="#666" style={styles.inputIcon} />
              <TextInput
                placeholder="Phone (10 digits)"
                style={styles.input}
                value={formData.phone}
                onChangeText={(text) => handleChange('phone', text)}
                keyboardType="phone-pad"
              />
            </View>
            
            <View style={styles.pickerContainer}>
              <MaterialIcons name="person-outline" size={20} color="#666" style={styles.inputIcon} />
              <View style={styles.pickerWrapper}>
                <Picker
                  selectedValue={formData.role}
                  onValueChange={(value) => handleChange('role', value)}
                  style={styles.picker}
                  dropdownIconColor="#666"
                >
                  <Picker.Item label="User" value="user" />
                  <Picker.Item label="Shop Owner" value="shop_owner" />
                </Picker>
              </View>
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Address</Text>
            
            <View style={styles.inputContainer}>
              <MaterialIcons name="home" size={20} color="#666" style={styles.inputIcon} />
              <TextInput
                placeholder="Street"
                style={styles.input}
                value={formData.address.street}
                onChangeText={(text) => handleChange('street', text)}
              />
            </View>
            
            <View style={styles.inputContainer}>
              <MaterialIcons name="location-city" size={20} color="#666" style={styles.inputIcon} />
              <TextInput
                placeholder="City"
                style={styles.input}
                value={formData.address.city}
                onChangeText={(text) => handleChange('city', text)}
              />
            </View>
            
            <View style={styles.inputContainer}>
              <MaterialIcons name="map" size={20} color="#666" style={styles.inputIcon} />
              <TextInput
                placeholder="State/Province"
                style={styles.input}
                value={formData.address.state}
                onChangeText={(text) => handleChange('state', text)}
              />
            </View>
            
            <View style={styles.inputContainer}>
              <MaterialIcons name="tag" size={20} color="#666" style={styles.inputIcon} />
              <TextInput
                placeholder="Zip/Postal Code"
                style={styles.input}
                value={formData.address.zipCode}
                onChangeText={(text) => handleChange('zipCode', text)}
                keyboardType="numeric"
              />
            </View>
            
            <View style={styles.inputContainer}>
              <MaterialIcons name="public" size={20} color="#666" style={styles.inputIcon} />
              <TextInput
                placeholder="Country"
                style={styles.input}
                value={formData.address.country}
                onChangeText={(text) => handleChange('country', text)}
              />
            </View>
          </View>

          {error && <Text style={styles.error}>{error || 'An error occurred'}</Text>}
          
          <TouchableOpacity 
            style={styles.registerButton} 
            onPress={handleSubmit}
            disabled={loading}
          >
            <Text style={styles.registerButtonText}>
              {loading ? "Processing..." : "Create Account"}
            </Text>
          </TouchableOpacity>
          
          <View style={styles.loginContainer}>
            <Text style={styles.loginText}>Already have an account? </Text>
            <TouchableOpacity onPress={() => navigation.navigate('Login')}>
              <Text style={styles.loginLink}>Sign In</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  scrollContainer: {
    flexGrow: 1,
    padding: 20,
    paddingTop: 30,
    paddingBottom: 30,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 20,
    textAlign: 'center',
  },
  section: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#4a80f5',
    marginBottom: 10,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    marginBottom: 12,
    paddingHorizontal: 10,
    backgroundColor: '#f9f9f9',
  },
  inputIcon: {
    marginRight: 10,
  },
  visibilityIcon: {
    padding: 5,
  },
  input: {
    flex: 1,
    paddingVertical: 12,
  },
  pickerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    marginBottom: 12,
    paddingLeft: 10,
    backgroundColor: '#f9f9f9',
  },
  pickerWrapper: {
    flex: 1,
  },
  picker: {
    height: 50,
    width: '100%',
  },
  error: {
    color: '#ff3333',
    marginBottom: 15,
    textAlign: 'center',
  },
  registerButton: {
    backgroundColor: '#4a80f5',
    borderRadius: 8,
    padding: 15,
    alignItems: 'center',
    marginTop: 10,
  },
  registerButtonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
  },
  loginContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 20,
  },
  loginText: {
    color: '#666',
  },
  loginLink: {
    color: '#4a80f5',
    fontWeight: 'bold',
  },
});

export default RegisterScreen;
