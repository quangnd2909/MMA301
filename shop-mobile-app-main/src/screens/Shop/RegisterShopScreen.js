import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TextInput, 
  TouchableOpacity, 
  ScrollView, 
  KeyboardAvoidingView, 
  Platform, 
  ActivityIndicator,
  Alert
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import * as Location from 'expo-location';
import { registerShop } from '../../services/shopService';
import MapView, { Marker } from 'react-native-maps';

const RegisterShopScreen = ({ navigation }) => {
  const [loading, setLoading] = useState(false);
  const [currentLocation, setCurrentLocation] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    address: '',
    coordinates: {
      latitude: null,
      longitude: null
    },
    phone: '',
    email: '',
  });

  useEffect(() => {
    (async () => {
      // Request location permissions
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission denied', 'Permission to access location was denied');
        return;
      }

      try {
        setLoading(true);
        // Get current location
        let location = await Location.getCurrentPositionAsync({});
        setCurrentLocation({
          latitude: location.coords.latitude,
          longitude: location.coords.longitude,
        });
        
        // Set initial coordinates in form data
        setFormData(prevState => ({
          ...prevState,
          coordinates: {
            latitude: location.coords.latitude,
            longitude: location.coords.longitude,
          }
        }));
      } catch (error) {
        Alert.alert('Location Error', 'Could not determine your location. Please try again.');
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const handleChange = (field, value) => {
    if (field === 'latitude' || field === 'longitude') {
      setFormData({
        ...formData,
        coordinates: {
          ...formData.coordinates,
          [field]: parseFloat(value)
        }
      });
    } else {
      setFormData({
        ...formData,
        [field]: value
      });
    }
  };

  const handleMapPress = (event) => {
    const { coordinate } = event.nativeEvent;
    setFormData({
      ...formData,
      coordinates: {
        latitude: coordinate.latitude,
        longitude: coordinate.longitude
      }
    });
  };

  const validateForm = () => {
    if (!formData.name.trim()) return 'Shop name is required';
    if (!formData.address.trim()) return 'Address is required';
    if (!formData.phone.trim()) return 'Phone number is required';
    if (!formData.email.trim()) return 'Email is required';
    if (!formData.coordinates.latitude || !formData.coordinates.longitude) {
      return 'Please select the shop location on the map';
    }
    return null;
  };

  const handleSubmit = async () => {
    const errorMessage = validateForm();
    if (errorMessage) {
      Alert.alert('Validation Error', errorMessage);
      return;
    }

    try {
      setLoading(true);
      const response = await registerShop(formData);
      Alert.alert(
        'Success',
        'Your shop has been registered successfully!',
        [{ text: 'OK', onPress: () => navigation.goBack() }]
      );
    } catch (error) {
      Alert.alert('Registration Failed', error.message || 'Could not register shop. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : null}
      style={styles.container}
    >
      <ScrollView contentContainerStyle={styles.scrollContainer}>
        <View style={styles.card}>
          <Text style={styles.title}>Register Your Shop</Text>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Shop Information</Text>
            
            <View style={styles.inputContainer}>
              <MaterialIcons name="store" size={20} color="#666" style={styles.inputIcon} />
              <TextInput
                placeholder="Shop Name"
                style={styles.input}
                value={formData.name}
                onChangeText={(text) => handleChange('name', text)}
              />
            </View>
            
            <View style={styles.inputContainer}>
              <MaterialIcons name="phone" size={20} color="#666" style={styles.inputIcon} />
              <TextInput
                placeholder="Phone Number"
                style={styles.input}
                value={formData.phone}
                onChangeText={(text) => handleChange('phone', text)}
                keyboardType="phone-pad"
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
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Shop Location</Text>
            
            <View style={styles.inputContainer}>
              <MaterialIcons name="location-on" size={20} color="#666" style={styles.inputIcon} />
              <TextInput
                placeholder="Full Address"
                style={styles.input}
                value={formData.address}
                onChangeText={(text) => handleChange('address', text)}
                multiline
              />
            </View>

            <Text style={styles.mapLabel}>Select your shop location on the map:</Text>
            
            {currentLocation ? (
              <View style={styles.mapContainer}>
                <MapView
                  style={styles.map}
                  initialRegion={{
                    latitude: currentLocation.latitude,
                    longitude: currentLocation.longitude,
                    latitudeDelta: 0.005,
                    longitudeDelta: 0.005,
                  }}
                  onPress={handleMapPress}
                >
                  {formData.coordinates.latitude && (
                    <Marker
                      coordinate={{
                        latitude: formData.coordinates.latitude,
                        longitude: formData.coordinates.longitude
                      }}
                      title="Shop Location"
                    />
                  )}
                </MapView>
              </View>
            ) : (
              <View style={styles.loadingMapContainer}>
                <ActivityIndicator size="large" color="#4a80f5" />
                <Text style={styles.loadingText}>Loading map...</Text>
              </View>
            )}

            <View style={styles.coordinatesContainer}>
              <View style={[styles.inputContainer, styles.coordinateInput]}>
                <MaterialIcons name="my-location" size={20} color="#666" style={styles.inputIcon} />
                <TextInput
                  placeholder="Latitude"
                  style={styles.input}
                  value={formData.coordinates.latitude ? String(formData.coordinates.latitude) : ''}
                  onChangeText={(text) => handleChange('latitude', text)}
                  keyboardType="numeric"
                  editable={false}
                />
              </View>
              
              <View style={[styles.inputContainer, styles.coordinateInput]}>
                <MaterialIcons name="my-location" size={20} color="#666" style={styles.inputIcon} />
                <TextInput
                  placeholder="Longitude"
                  style={styles.input}
                  value={formData.coordinates.longitude ? String(formData.coordinates.longitude) : ''}
                  onChangeText={(text) => handleChange('longitude', text)}
                  keyboardType="numeric"
                  editable={false}
                />
              </View>
            </View>
          </View>

          <TouchableOpacity
            style={styles.registerButton}
            onPress={handleSubmit}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator size="small" color="#ffffff" />
            ) : (
              <Text style={styles.registerButtonText}>Register Shop</Text>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.cancelButton}
            onPress={() => navigation.goBack()}
            disabled={loading}
          >
            <Text style={styles.cancelButtonText}>Cancel</Text>
          </TouchableOpacity>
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
  input: {
    flex: 1,
    paddingVertical: 12,
  },
  mapLabel: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
  },
  mapContainer: {
    height: 200,
    borderRadius: 8,
    overflow: 'hidden',
    marginBottom: 12,
  },
  map: {
    width: '100%',
    height: '100%',
  },
  loadingMapContainer: {
    height: 200,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f0f0f0',
    borderRadius: 8,
    marginBottom: 12,
  },
  loadingText: {
    marginTop: 10,
    color: '#666',
  },
  coordinatesContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  coordinateInput: {
    width: '48%',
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
  cancelButton: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    padding: 15,
    alignItems: 'center',
    marginTop: 10,
  },
  cancelButtonText: {
    color: '#666',
    fontWeight: '500',
    fontSize: 16,
  },
});

export default RegisterShopScreen;
