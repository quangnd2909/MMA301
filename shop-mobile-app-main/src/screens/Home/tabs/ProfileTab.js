import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useDispatch } from 'react-redux';
import { logout } from '../../../store/authSlice';

const ProfileTab = ({ navigation }) => {
  const dispatch = useDispatch();
  
  return (
    <View style={styles.tabContainer}>
      <Text style={styles.headerText}>Thông tin cá nhân</Text>
      
      <TouchableOpacity 
        style={styles.registerShopButton}
        onPress={() => navigation.navigate('RegisterShop')}
      >
        <Text style={styles.registerShopText}>Đăng ký mở shop</Text>
      </TouchableOpacity>
      
      <TouchableOpacity 
        style={styles.logoutButton}
        onPress={() => {
          dispatch(logout());
          navigation.replace('Login');
        }}
      >
        <Text style={styles.logoutText}>Đăng xuất</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  tabContainer: {
    flex: 1, 
    justifyContent: 'center', 
    alignItems: 'center',
    backgroundColor: '#f8f8f8',
  },
  headerText: {
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 30,
  },
  registerShopButton: {
    marginTop: 20,
    backgroundColor: '#4a80f5',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 5,
    width: '80%',
    alignItems: 'center',
  },
  registerShopText: {
    color: 'white',
    fontWeight: 'bold',
  },
  logoutButton: {
    marginTop: 20,
    backgroundColor: '#ff4d4d',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 5,
    width: '80%',
    alignItems: 'center',
  },
  logoutText: {
    color: 'white',
    fontWeight: 'bold',
  },
});

export default ProfileTab;
