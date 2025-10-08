import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

const FavoritesTab = () => (
  <View style={styles.tabContainer}>
    <Text>Danh sách yêu thích</Text>
  </View>
);

const styles = StyleSheet.create({
  tabContainer: {
    flex: 1, 
    justifyContent: 'center', 
    alignItems: 'center',
    backgroundColor: '#f8f8f8',
  },
});

export default FavoritesTab;
