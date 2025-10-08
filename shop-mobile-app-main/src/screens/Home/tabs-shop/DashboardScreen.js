import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  TouchableOpacity, 
  Image, 
  Dimensions, 
  ActivityIndicator,
  RefreshControl 
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { Ionicons } from '@expo/vector-icons';
import { LineChart, BarChart, PieChart } from 'react-native-chart-kit';
import axiosInstance from '../../../api/axiosInstance';

const screenWidth = Dimensions.get('window').width;

const DashboardScreen = ({ navigation }) => {
  const dispatch = useDispatch();
  const user = useSelector((state) => state.auth.user);
  
  // Add state for invoices
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  const [stats, setStats] = useState({
    ordersCount: 0,
    totalRevenue: 0,
    customersCount: 0,
  });

  // Add state for import statistics
  const [monthlyImports, setMonthlyImports] = useState([]);
  const [yearlyImports, setYearlyImports] = useState(null);
  const [bestSellers, setBestSellers] = useState([]);
  const [importStatsLoading, setImportStatsLoading] = useState(true);
  const [bestSellersLoading, setBestSellersLoading] = useState(true);

  // Get current year and month
  const currentDate = new Date();
  const currentYear = currentDate.getFullYear();
  const currentMonth = currentDate.getMonth() + 1; // JavaScript months are 0-indexed

  // Fetch invoices and stats function
  const fetchDashboardData = async (isRefreshing = false) => {
    if (!isRefreshing) setLoading(true);
    try {
      // Fetch invoices
      const invoicesResponse = await axiosInstance.get('/invoices');
      if (invoicesResponse.data.success) {
        // Sort by creation date, newest first
        const sortedInvoices = invoicesResponse.data.data.sort(
          (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
        );
        setInvoices(sortedInvoices);
        
        // Calculate stats from invoices
        const totalRevenue = sortedInvoices.reduce((sum, invoice) => sum + invoice.total, 0);
        const uniqueCustomers = new Set(sortedInvoices.map(invoice => invoice.customer._id));
        
        setStats({
          ordersCount: sortedInvoices.length,
          totalRevenue,
          customersCount: uniqueCustomers.size,
        });
      }

      // Fetch monthly import statistics
      await fetchMonthlyImports();
      
      // Fetch yearly import summary
      await fetchYearlyImports(currentYear);
      
      // Fetch best sellers for current month
      await fetchBestSellers(currentYear, currentMonth);
      
    } catch (err) {
      console.error('Error fetching dashboard data:', err);
      setError('Failed to load dashboard data');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  // Fetch monthly import statistics
  const fetchMonthlyImports = async () => {
    setImportStatsLoading(true);
    try {
      const response = await axiosInstance.get('/statistics/imports/monthly');
      if (response.data.success) {
        setMonthlyImports(response.data.data);
      }
    } catch (err) {
      console.error('Error fetching monthly imports:', err);
    } finally {
      setImportStatsLoading(false);
    }
  };

  // Fetch yearly import summary
  const fetchYearlyImports = async (year) => {
    setImportStatsLoading(true);
    try {
      const response = await axiosInstance.get(`/statistics/imports/yearly/${year}`);
      if (response.data.success) {
        setYearlyImports(response.data.data);
      }
    } catch (err) {
      console.error('Error fetching yearly imports:', err);
    } finally {
      setImportStatsLoading(false);
    }
  };

  // Fetch best sellers for a specific month
  const fetchBestSellers = async (year, month) => {
    setBestSellersLoading(true);
    try {
      const response = await axiosInstance.get(`/statistics/bestsellers/${year}/${month}`);
      if (response.data.success) {
        console.log('Best sellers data:', response.data.data);
        setBestSellers(response.data.data.products || []);
      }
    } catch (err) {
      console.error('Error fetching best sellers:', err);
      setBestSellers([]);
    } finally {
      setBestSellersLoading(false);
    }
  };

  // Handle pull to refresh
  const onRefresh = () => {
    setRefreshing(true);
    fetchDashboardData(true);
  };
  
  // Fetch invoices and stats on component mount
  useEffect(() => {
    fetchDashboardData();
  }, []);
  
  // Format date to relative time (e.g., "2 hours ago")
  const formatRelativeTime = (dateString) => {
    const now = new Date();
    const date = new Date(dateString);
    const diffMs = now - date;
    const diffSec = Math.floor(diffMs / 1000);
    const diffMin = Math.floor(diffSec / 60);
    const diffHour = Math.floor(diffMin / 60);
    const diffDay = Math.floor(diffHour / 24);
    
    if (diffDay > 0) {
      return `${diffDay} ngày trước`;
    } else if (diffHour > 0) {
      return `${diffHour} giờ trước`;
    } else if (diffMin > 0) {
      return `${diffMin} phút trước`;
    } else {
      return 'vừa xong';
    }
  };
  
  // Format currency
  const formatCurrency = (amount) => {
    if (amount >= 1000000) {
      return `${(amount / 1000000).toFixed(1)}M`;
    } else if (amount >= 1000) {
      return `${(amount / 1000).toFixed(1)}K`;
    }
    return amount.toString();
  };

  // Get month name from month number
  const getMonthName = (month) => {
    const monthNames = ['T1', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'T8', 'T9', 'T10', 'T11', 'T12'];
    return monthNames[month - 1];
  };
  
  // Prepare yearly sales data for chart
  const prepareSalesData = () => {
    if (!yearlyImports) {
      return {
        labels: ["T1", "T2", "T3", "T4", "T5", "T6", "T7", "T8", "T9", "T10", "T11", "T12"],
        datasets: [{
          data: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
          color: (opacity = 1) => `rgba(52, 152, 219, ${opacity})`,
          strokeWidth: 2
        }],
        legend: ["Doanh số năm nay"]
      };
    }
    
    const monthlyData = yearlyImports.monthlySummary.map(item => item.totalCost);
    const monthLabels = yearlyImports.monthlySummary.map(item => getMonthName(item.month));
    
    return {
      labels: monthLabels,
      datasets: [{
        data: monthlyData,
        color: (opacity = 1) => `rgba(52, 152, 219, ${opacity})`,
        strokeWidth: 2
      }],
      legend: [`Nhập hàng ${yearlyImports.year}`]
    };
  };
  
  // Prepare product data for bar chart from best sellers
  const prepareProductData = () => {
    if (!bestSellers || !bestSellers.length) {
      return {
        labels: ["Không có dữ liệu"],
        datasets: [{
          data: [0]
        }]
      };
    }
    
    // Take top 5 best sellers
    const topProducts = bestSellers.slice(0, 5);
    
    // Format product names for better display
    const productLabels = topProducts.map(product => {
      if (product.productName.length > 8) {
        return product.productName.substring(0, 8) + '...';
      }
      return product.productName;
    });
    
    return {
      labels: productLabels,
      datasets: [{
        data: topProducts.map(product => product.totalQuantity || 0)
      }]
    };
  };
  
  // Prepare category data for pie chart 
  const prepareCategoryData = () => {
    if (!bestSellers || !bestSellers.length) {
      return [
        {
          name: "Không có dữ liệu",
          population: 1,
          color: "#CCCCCC",
          legendFontColor: "#7F7F7F",
          legendFontSize: 12
        }
      ];
    }
    
    // Group products by category
    const categories = {};
    bestSellers.forEach(product => {
      const categoryName = product.categoryName || 'Không phân loại';
      if (!categories[categoryName]) {
        categories[categoryName] = 0;
      }
      categories[categoryName] += (product.totalQuantity || 0);
    });
    
    // Convert to pie chart data format
    const colors = ["#FF6384", "#36A2EB", "#FFCE56", "#4BC0C0", "#9966FF", "#FF9F40", "#37A2EB"];
    return Object.keys(categories).map((category, index) => ({
      name: category,
      population: categories[category],
      color: colors[index % colors.length],
      legendFontColor: "#7F7F7F",
      legendFontSize: 12
    }));
  };

  // Get current year and month for display
  const getDisplayPeriod = () => {
    // Try to get the year and month from the first bestSeller if available
    if (bestSellers && bestSellers.length > 0 && bestSellers[0].year && bestSellers[0].month) {
      return `${getFullMonthName(bestSellers[0].month)}/${bestSellers[0].year}`;
    }
    return `${getFullMonthName(currentMonth)}/${currentYear}`;
  };

  // Get full month name
  const getFullMonthName = (month) => {
    const monthNames = [
      'Tháng 1', 'Tháng 2', 'Tháng 3', 'Tháng 4', 'Tháng 5', 'Tháng 6', 
      'Tháng 7', 'Tháng 8', 'Tháng 9', 'Tháng 10', 'Tháng 11', 'Tháng 12'
    ];
    return monthNames[Math.max(0, Math.min(11, month - 1))];
  };
  
  const chartConfig = {
    backgroundGradientFrom: "#fff",
    backgroundGradientTo: "#fff",
    decimalPlaces: 0,
    color: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
    labelColor: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
    style: {
      borderRadius: 16
    },
    propsForDots: {
      r: "6",
      strokeWidth: "2",
      stroke: "#ffa726"
    }
  };
  
  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#3498db" />
        <Text style={styles.loadingText}>Đang tải dữ liệu...</Text>
      </View>
    );
  }
  
  return (
    <ScrollView 
      style={styles.container}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={onRefresh}
          colors={["#3498db"]}
          tintColor={"#3498db"}
          title={"Đang làm mới..."}
          titleColor={"#999"}
        />
      }
    >
      {/* Header Section */}
      <View style={styles.header}>
        <View>
          <Text style={styles.welcomeText}>Xin chào,</Text>
          <Text style={styles.nameText}>{user?.name || 'Người dùng'}</Text>
        </View>
        <TouchableOpacity onPress={() => navigation.navigate('Profile')}>
          <Image 
            source={{uri: user?.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(user?.name || 'User')}&background=random`}} 
            style={styles.avatar} 
          />
        </TouchableOpacity>
      </View>

      {/* Stats Cards */}
      <View style={styles.statsContainer}>
        <View style={styles.statCard}>
          <Ionicons name="cart-outline" size={24} color="#3498db" />
          <Text style={styles.statValue}>{stats.ordersCount}</Text>
          <Text style={styles.statLabel}>Đơn hàng</Text>
        </View>
        
        <View style={styles.statCard}>
          <Ionicons name="cash-outline" size={24} color="#2ecc71" />
          <Text style={styles.statValue}>{formatCurrency(stats.totalRevenue)}</Text>
          <Text style={styles.statLabel}>Doanh thu</Text>
        </View>
        
        <View style={styles.statCard}>
          <Ionicons name="people-outline" size={24} color="#e74c3c" />
          <Text style={styles.statValue}>{stats.customersCount}</Text>
          <Text style={styles.statLabel}>Khách hàng</Text>
        </View>
      </View>

      {/* Charts Section */}
      <View style={styles.sectionContainer}>
        <Text style={styles.sectionTitle}>Biểu đồ nhập hàng</Text>
        {importStatsLoading ? (
          <ActivityIndicator size="small" color="#3498db" style={styles.chartLoader} />
        ) : (
          <LineChart
            data={prepareSalesData()}
            width={screenWidth - 50}
            height={220}
            chartConfig={chartConfig}
            bezier
            style={styles.chart}
          />
        )}
      </View>

      <View style={styles.sectionContainer}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Sản phẩm bán chạy</Text>
          <Text style={styles.periodText}>
            {bestSellers && bestSellers.length > 0 ? `${getFullMonthName(currentMonth)}/${currentYear}` : ''}
          </Text>
        </View>
        
        {bestSellersLoading ? (
          <ActivityIndicator size="small" color="#3498db" style={styles.chartLoader} />
        ) : (
          bestSellers && bestSellers.length > 0 ? (
            <BarChart
              data={prepareProductData()}
              width={screenWidth - 50}
              height={220}
              chartConfig={{
                ...chartConfig,
                color: (opacity = 1) => `rgba(46, 204, 113, ${opacity})`,
              }}
              style={styles.chart}
              yAxisLabel=""
              yAxisSuffix=""
              fromZero={true}
              showValuesOnTopOfBars={true}
              withInnerLines={false}
            />
          ) : (
            <View style={styles.noDataContainer}>
              <Ionicons name="bar-chart-outline" size={50} color="#ccc" />
              <Text style={styles.noDataText}>Không có dữ liệu bán hàng</Text>
            </View>
          )
        )}
      </View>

      <View style={styles.sectionContainer}>
        <Text style={styles.sectionTitle}>Phân bổ danh mục</Text>
        {bestSellersLoading ? (
          <ActivityIndicator size="small" color="#3498db" style={styles.chartLoader} />
        ) : (
          bestSellers && bestSellers.length > 0 ? (
            <PieChart
              data={prepareCategoryData()}
              width={screenWidth - 50}
              height={220}
              chartConfig={chartConfig}
              accessor={"population"}
              backgroundColor={"transparent"}
              paddingLeft={"10"}
              center={[10, 0]}
              style={styles.chart}
            />
          ) : (
            <View style={styles.noDataContainer}>
              <Ionicons name="pie-chart-outline" size={50} color="#ccc" />
              <Text style={styles.noDataText}>Không có dữ liệu phân loại</Text>
            </View>
          )
        )}
      </View>

      {/* Recent Activity Section - Updated with real invoice data */}
      <View style={styles.sectionContainer}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Hoá đơn gần đây</Text>
          <TouchableOpacity onPress={() => navigation.navigate('Invoices')}>
            <Text style={styles.viewAll}>Xem tất cả</Text>
          </TouchableOpacity>
        </View>
        
        {invoices.length > 0 ? (
          invoices.slice(0, 5).map(invoice => (
            <TouchableOpacity 
              key={invoice._id} 
              style={styles.activityItem}
              onPress={() => navigation.navigate('InvoiceDetailScreen', { invoiceId: invoice._id })}
            >
              <View style={styles.activityIconContainer}>
                <Ionicons name="receipt-outline" size={20} color="#fff" />
              </View>
              <View style={styles.activityContent}>
                <Text style={styles.activityTitle}>
                  {invoice.customer.name}
                </Text>
                <Text style={styles.activityTime}>
                  {formatRelativeTime(invoice.createdAt)}
                </Text>
              </View>
              <Text style={styles.activityAmount}>
                +{formatCurrency(invoice.total)}
              </Text>
            </TouchableOpacity>
          ))
        ) : (
          <Text style={styles.noDataText}>Chưa có hoá đơn nào</Text>
        )}
      </View>

      {/* Quick Actions */}
      <View style={styles.sectionContainer}>
        <Text style={styles.sectionTitle}>Truy cập nhanh</Text>
        <View style={styles.actionsGrid}>
          {[
            { icon: 'add-circle-outline', label: 'Tạo hoá đơn', screen: 'CreateInvoice' },
            { icon: 'cube-outline', label: 'Sản phẩm', screen: 'Products' },
            { icon: 'people-outline', label: 'Khách hàng', screen: 'Customers' },
            { icon: 'bar-chart-outline', label: 'Báo cáo', screen: 'Reports' },
          ].map((action, index) => (
            <TouchableOpacity 
              key={index} 
              style={styles.actionButton}
              onPress={() => navigation.navigate(action.screen)}
            >
              <View style={styles.actionIconContainer}>
                <Ionicons name={action.icon} size={24} color="#fff" />
              </View>
              <Text style={styles.actionLabel}>{action.label}</Text>
            </TouchableOpacity>
          ))}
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
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  welcomeText: {
    fontSize: 14,
    color: '#666',
  },
  nameText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 10,
    marginTop: 15,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 15,
    marginHorizontal: 5,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  statValue: {
    fontSize: 20,
    fontWeight: 'bold',
    marginTop: 5,
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
    marginTop: 2,
  },
  sectionContainer: {
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 15,
    margin: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  viewAll: {
    fontSize: 12,
    color: '#3498db',
  },
  activityItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  activityIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#3498db',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  activityContent: {
    flex: 1,
  },
  activityTitle: {
    fontSize: 14,
    fontWeight: '500',
  },
  activityTime: {
    fontSize: 12,
    color: '#999',
    marginTop: 2,
  },
  activityAmount: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#2ecc71',
  },
  actionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginTop: 10,
  },
  actionButton: {
    width: '48%',
    backgroundColor: '#f9f9f9',
    borderRadius: 10,
    padding: 15,
    alignItems: 'center',
    marginBottom: 10,
  },
  actionIconContainer: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#3498db',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  actionLabel: {
    fontSize: 12,
    color: '#333',
  },
  chart: {
    marginVertical: 8,
    borderRadius: 16,
    alignSelf: 'center'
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
  noDataText: {
    textAlign: 'center',
    color: '#999',
    fontStyle: 'italic',
    padding: 15,
  },
  chartLoader: {
    marginVertical: 60,
  },
  periodText: {
    fontSize: 12,
    color: '#666',
    fontStyle: 'italic',
  },
  
  noDataContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 50,
  },
});

export default DashboardScreen;
