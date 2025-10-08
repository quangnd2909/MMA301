import { useState, useEffect, useCallback } from 'react';
import * as Location from 'expo-location';
import { Alert } from 'react-native';
import { calculateDistance, defaultLocation } from '../utils/locationUtils';

const useLocationManagement = () => {
  const [userLocation, setUserLocation] = useState(null);
  const [locationError, setLocationError] = useState(false);

  // Use default location when Location fails
  const useDefaultLocation = useCallback(() => {
    console.log('Using default location');
    setUserLocation(defaultLocation);
    return defaultLocation;
  }, []);

  // Get current location
  const getCurrentLocation = useCallback(async () => {
    try {
      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
        timeout: 15000,
        maximumAge: 10000
      });
      
      const currentLocation = {
        latitude: location.coords.latitude,
        longitude: location.coords.longitude
      };
      
      setUserLocation(currentLocation);
      setLocationError(false);
      return currentLocation;
    } catch (error) {
      console.log('Location error:', error);
      setLocationError(true);
      return useDefaultLocation();
    }
  }, [useDefaultLocation]);

  // Request location permissions
  const requestLocationPermission = useCallback(async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status === 'granted') {
        return getCurrentLocation();
      } else {
        setLocationError(true);
        return useDefaultLocation();
      }
    } catch (error) {
      console.error('Location permission error:', error);
      setLocationError(true);
      return useDefaultLocation();
    }
  }, [getCurrentLocation, useDefaultLocation]);

  // Check if location services are enabled
  const checkLocationAvailability = useCallback(async () => {
    console.log("Kiểm tra Location API");
    
    try {
      const isAvailable = await Location.hasServicesEnabledAsync();
      
      if (!isAvailable) {
        Alert.alert(
          "Lỗi định vị",
          "Dịch vụ định vị không được bật trên thiết bị của bạn. Ứng dụng sẽ sử dụng vị trí mặc định.",
          [{ text: "OK", onPress: () => useDefaultLocation() }]
        );
        setLocationError(true);
        return useDefaultLocation();
      } else {
        return requestLocationPermission();
      }
    } catch (error) {
      console.error("Lỗi kiểm tra dịch vụ định vị:", error);
      Alert.alert(
        "Lỗi định vị",
        "Không thể khởi tạo dịch vụ định vị. Ứng dụng sẽ sử dụng vị trí mặc định.",
        [{ text: "OK", onPress: () => useDefaultLocation() }]
      );
      
      setLocationError(true);
      return useDefaultLocation();
    }
  }, [requestLocationPermission, useDefaultLocation]);

  // Update shop distances based on user location
  const updateShopDistances = useCallback((shops, userCoords) => {
    if (!shops || shops.length === 0) {
      console.log('No shops available to update distances');
      return shops;
    }
    
    try {
      const shopsWithDistances = shops.map(shop => {
        if (!shop.coordinates) {
          return { ...shop, distance: 9999 }; // Default high distance for shops without coordinates
        }
        
        const distance = calculateDistance(
          userCoords.latitude, 
          userCoords.longitude,
          shop.coordinates.latitude,
          shop.coordinates.longitude
        );
        return { ...shop, distance };
      });
      
      // Sort shops by distance (closest first)
      // Convert string distances to numbers for proper sorting
      return [...shopsWithDistances].sort((a, b) => parseFloat(a.distance) - parseFloat(b.distance));
    } catch (error) {
      console.error('Error updating shop distances:', error);
      return shops;
    }
  }, []);

  // Initialize location on component mount - THIS IS THE PROBLEMATIC HOOK
  useEffect(() => {
    // Run location check only once when the component mounts
    const initLocation = async () => {
      await checkLocationAvailability();
    };
    
    initLocation();
    
    // Update location periodically
    const locationInterval = setInterval(() => {
      if (userLocation && !locationError) {
        getCurrentLocation();
      }
    }, 60000); // Update every minute
    
    return () => {
      clearInterval(locationInterval);
    };
  // Remove all dependencies that cause circular updates
  }, []); // Empty dependency array - run only on mount

  // Add a separate effect for handling location updates
  useEffect(() => {
    // Skip the initial render
    if (userLocation === null) return;
    
    // This will handle any subsequent location-related changes
    const locationInterval = setInterval(() => {
      if (!locationError) {
        getCurrentLocation();
      }
    }, 60000);
    
    return () => {
      clearInterval(locationInterval);
    };
  }, [locationError]);

  return {
    userLocation,
    locationError,
    getCurrentLocation,
    useDefaultLocation,
    requestLocationPermission,
    updateShopDistances,
    checkLocationAvailability,
  };
};

export default useLocationManagement;
