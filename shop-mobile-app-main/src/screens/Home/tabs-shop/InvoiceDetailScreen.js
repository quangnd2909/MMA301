import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, ActivityIndicator, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import axiosInstance from '../../../api/axiosInstance';

const InvoiceDetailScreen = ({ route, navigation }) => {
  const { invoiceId } = route.params;
  const [invoice, setInvoice] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchInvoiceDetails = async () => {
      try {
        setLoading(true);
        const response = await axiosInstance.get(`/invoices/${invoiceId}`);
        if (response.data.success) {
          setInvoice(response.data.data);
        } else {
          setError('Failed to load invoice details');
        }
      } catch (err) {
        console.error('Error fetching invoice details:', err);
        setError('Error loading invoice details');
      } finally {
        setLoading(false);
      }
    };

    fetchInvoiceDetails();
  }, [invoiceId]);

  const formatDate = (dateString) => {
    const options = { 
      year: 'numeric', 
      month: '2-digit', 
      day: '2-digit',
      hour: '2-digit', 
      minute: '2-digit'
    };
    return new Date(dateString).toLocaleDateString('vi-VN', options);
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#3498db" />
        <Text style={styles.loadingText}>Đang tải chi tiết hoá đơn...</Text>
      </View>
    );
  }

  if (error || !invoice) {
    return (
      <View style={styles.errorContainer}>
        <Ionicons name="alert-circle-outline" size={48} color="#e74c3c" />
        <Text style={styles.errorText}>{error || 'Invoice not found'}</Text>
        <TouchableOpacity 
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.backButtonText}>Quay lại</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <View style={styles.row}>
          <Text style={styles.label}>Mã hoá đơn:</Text>
          <Text style={styles.value}>{invoice._id}</Text>
        </View>
        <View style={styles.row}>
          <Text style={styles.label}>Ngày tạo:</Text>
          <Text style={styles.value}>{formatDate(invoice.createdAt)}</Text>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Thông tin khách hàng</Text>
        <View style={styles.row}>
          <Text style={styles.label}>Tên:</Text>
          <Text style={styles.value}>{invoice.customer.name}</Text>
        </View>
        {invoice.customer.email && (
          <View style={styles.row}>
            <Text style={styles.label}>Email:</Text>
            <Text style={styles.value}>{invoice.customer.email}</Text>
          </View>
        )}
        {invoice.customer.phone && (
          <View style={styles.row}>
            <Text style={styles.label}>SĐT:</Text>
            <Text style={styles.value}>{invoice.customer.phone}</Text>
          </View>
        )}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Sản phẩm</Text>
        {invoice.items.map((item, index) => (
          <View key={index} style={styles.productItem}>
            <View style={styles.productHeader}>
              <Text style={styles.productName}>
                {item.product.name || 'Sản phẩm'}
              </Text>
              <Text style={styles.productQty}>x{item.quantity}</Text>
            </View>
            <View style={styles.productPriceRow}>
              <Text style={styles.productPrice}>
                {item.pricePerUnit} × {item.quantity}
              </Text>
              <Text style={styles.productTotal}>{item.total}</Text>
            </View>
          </View>
        ))}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Thanh toán</Text>
        <View style={styles.paymentMethod}>
          <Text style={styles.paymentLabel}>Phương thức:</Text>
          <Text style={styles.paymentValue}>
            {invoice.paymentMethod === 'cash' && 'Tiền mặt'}
            {invoice.paymentMethod === 'card' && 'Thẻ'}
            {invoice.paymentMethod === 'bank_transfer' && 'Chuyển khoản'}
          </Text>
        </View>
        {invoice.notes && (
          <View style={styles.notes}>
            <Text style={styles.notesLabel}>Ghi chú:</Text>
            <Text style={styles.notesValue}>{invoice.notes}</Text>
          </View>
        )}
      </View>

      <View style={styles.totalSection}>
        <View style={styles.totalRow}>
          <Text style={styles.totalLabel}>Tổng cộng:</Text>
          <Text style={styles.totalValue}>{invoice.total}</Text>
        </View>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
  },
  loadingText: {
    marginTop: 10,
    color: '#666',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#f5f5f5',
  },
  errorText: {
    marginTop: 10,
    marginBottom: 20,
    color: '#666',
    textAlign: 'center',
  },
  backButton: {
    backgroundColor: '#3498db',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 5,
  },
  backButtonText: {
    color: 'white',
    fontWeight: 'bold',
  },
  header: {
    backgroundColor: 'white',
    padding: 15,
    marginBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  section: {
    backgroundColor: 'white',
    padding: 15,
    marginBottom: 10,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 10,
    color: '#333',
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 5,
  },
  label: {
    color: '#666',
    fontSize: 14,
  },
  value: {
    color: '#333',
    fontSize: 14,
    fontWeight: '500',
  },
  productItem: {
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
    paddingBottom: 10,
    marginBottom: 10,
  },
  productHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  productName: {
    fontSize: 15,
    fontWeight: '500',
    flex: 1,
  },
  productQty: {
    fontSize: 15,
    color: '#666',
  },
  productPriceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 5,
  },
  productPrice: {
    fontSize: 14,
    color: '#666',
  },
  productTotal: {
    fontSize: 14,
    fontWeight: '500',
  },
  paymentMethod: {
    flexDirection: 'row',
    marginBottom: 10,
  },
  paymentLabel: {
    color: '#666',
    fontSize: 14,
    marginRight: 10,
  },
  paymentValue: {
    color: '#333',
    fontSize: 14,
    fontWeight: '500',
  },
  notes: {
    backgroundColor: '#f9f9f9',
    padding: 10,
    borderRadius: 5,
  },
  notesLabel: {
    color: '#666',
    fontSize: 14,
    marginBottom: 5,
  },
  notesValue: {
    color: '#333',
    fontSize: 14,
  },
  totalSection: {
    backgroundColor: 'white',
    padding: 15,
    marginBottom: 20,
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  totalLabel: {
    color: '#333',
    fontSize: 16,
    fontWeight: 'bold',
  },
  totalValue: {
    color: '#3498db',
    fontSize: 18,
    fontWeight: 'bold',
  },
});

export default InvoiceDetailScreen;
