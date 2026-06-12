import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View, FlatList, TouchableOpacity, SafeAreaView, ActivityIndicator, Alert, Image, ScrollView } from 'react-native';
import { useIsFocused, useNavigation } from '@react-navigation/native';
import { fetchAllOrders, updateOrderStatus, deleteOrder, Order, fetchOrderItems, getImageSource } from './database';

interface OrderWithItems extends Order {
  items: any[];
}

const statusTiers = ['Tất cả', 'Chờ xác nhận', 'Đang giao', 'Hoàn thành', 'Đã hủy'];

const AdminOrderListScreen = () => {
  const navigation = useNavigation();
  const [orders, setOrders] = useState<OrderWithItems[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('Tất cả');
  const isFocused = useIsFocused();

  useEffect(() => {
    if (isFocused) loadOrders();
  }, [isFocused]);

  const loadOrders = async () => {
    try {
      setLoading(true);
      const data = await fetchAllOrders();
      
      // Fetch items for each order
      const ordersWithItems = await Promise.all(data.map(async (order) => {
        const items = await fetchOrderItems(order.id);
        return { ...order, items };
      }));
      
      setOrders(ordersWithItems);
    } catch (error) {
      console.log('Error loading admin orders:', error);
    } finally {
      setLoading(false);
    }
  };

  const changeStatus = async (id: number, status: string) => {
    await updateOrderStatus(id, status);
    loadOrders();
    Alert.alert('Thành công', `Đơn hàng #${id} đã chuyển sang: ${status}`);
  };

  const filteredOrders = activeTab === 'Tất cả' 
    ? orders 
    : orders.filter(o => o.status === activeTab);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Hoàn thành': return '#10b981';
      case 'Đang giao': return '#3b82f6';
      case 'Đã hủy': return '#ef4444';
      default: return '#f59e0b';
    }
  };

  const renderOrder = ({ item }: { item: OrderWithItems }) => (
    <View style={styles.orderCard}>
      <View style={styles.cardHeader}>
        <View>
          <Text style={styles.orderNumber}>Đơn hàng #{item.id}</Text>
          <Text style={styles.orderDate}>{item.orderDate}</Text>
        </View>
        <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) + '15' }]}>
          <Text style={[styles.statusText, { color: getStatusColor(item.status) }]}>
            ● {item.status}
          </Text>
        </View>
      </View>

      <View style={styles.divider} />

      {/* Items List */}
      <View style={styles.itemsList}>
        {item.items.map((prod, idx) => (
          <View key={idx} style={styles.productRow}>
            <Image source={getImageSource(prod.img)} style={styles.productImg} />
            <View style={styles.productInfo}>
              <Text style={styles.productName} numberOfLines={1}>{prod.name}</Text>
              <Text style={styles.productMeta}>x{prod.quantity} • {prod.unitPrice?.toLocaleString()} đ</Text>
            </View>
          </View>
        ))}
      </View>

      <View style={styles.divider} />

      {/* Order Summary */}
      <View style={styles.orderBottom}>
        <View style={styles.metaRow}>
          <Text style={styles.metaLabel}>Người mua ID: {item.userId} | Cửa hàng ID: 1</Text>
        </View>
        
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Vận chuyển:</Text>
          <Text style={styles.detailValue}>Nhanh (20.000 đ)</Text>
        </View>
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Thanh toán:</Text>
          <Text style={styles.detailValue}>Khi nhận hàng (COD)</Text>
        </View>
        
        <View style={styles.totalRow}>
          <View>
            <Text style={styles.totalLabel}>Tổng tiền</Text>
            <Text style={styles.totalPrice}>{item.totalPrice.toLocaleString()} đ</Text>
          </View>
          <View style={styles.actionButtons}>
            {item.status === 'Chờ xác nhận' && (
              <>
                <TouchableOpacity style={styles.cancelBtn} onPress={() => changeStatus(item.id, 'Đã hủy')}>
                  <Text style={styles.cancelBtnText}>Hủy đơn</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.primaryBtn} onPress={() => changeStatus(item.id, 'Đang giao')}>
                  <Text style={styles.primaryBtnText}>Giao hàng</Text>
                </TouchableOpacity>
              </>
            )}
            {item.status === 'Đang giao' && (
              <TouchableOpacity style={styles.successBtn} onPress={() => changeStatus(item.id, 'Hoàn thành')}>
                <Text style={styles.successBtnText}>Hoàn thành</Text>
              </TouchableOpacity>
            )}
            {item.status === 'Hoàn thành' && (
               <Text style={styles.completedText}>Giao dịch hoàn tất</Text>
            )}
          </View>
        </View>
      </View>
    </View>
  );

  const getCountByStatus = (status: string) => {
    if (status === 'Tất cả') return orders.length;
    return orders.filter(o => o.status === status).length;
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Text style={styles.backIcon}>‹</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Quản Lý Đơn Hàng</Text>
        <TouchableOpacity onPress={loadOrders}>
          <Text style={styles.refreshIcon}>🔄</Text>
        </TouchableOpacity>
      </View>

      {/* Tabs */}
      <View style={styles.tabsWrapper}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tabsContainer}>
          {statusTiers.map(status => (
            <TouchableOpacity 
              key={status} 
              style={[styles.tab, activeTab === status && styles.tabActive]}
              onPress={() => setActiveTab(status)}
            >
              <Text style={[styles.tabText, activeTab === status && styles.tabTextActive]}>
                {status} ({getCountByStatus(status)})
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator color="#2e67ff" size="large" />
          <Text style={styles.loadingText}>Đang tải dữ liệu...</Text>
        </View>
      ) : (
        <FlatList
          data={filteredOrders}
          keyExtractor={item => item.id.toString()}
          renderItem={renderOrder}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyIcon}>📂</Text>
              <Text style={styles.emptyText}>Chưa có đơn hàng nào trong mục này</Text>
            </View>
          }
        />
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f4f7fe' },
  header: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    backgroundColor: '#fff', 
    paddingTop: 10, 
    paddingBottom: 15, 
    paddingHorizontal: 20,
    elevation: 2
  },
  backBtn: { width: 35, height: 35, borderRadius: 10, backgroundColor: '#f8fafc', justifyContent: 'center', alignItems: 'center' },
  backIcon: { color: '#2e67ff', fontSize: 24, fontWeight: 'bold' },
  headerTitle: { color: '#1e293b', fontSize: 20, fontWeight: '900', marginLeft: 15, flex: 1, textAlign: 'center' },
  refreshIcon: { fontSize: 20 },

  tabsWrapper: { backgroundColor: '#fff', paddingVertical: 10 },
  tabsContainer: { paddingHorizontal: 15 },
  tab: { 
    paddingHorizontal: 18, 
    paddingVertical: 10, 
    borderRadius: 20, 
    backgroundColor: '#f8fafc', 
    marginHorizontal: 5,
    borderWidth: 1,
    borderColor: '#f1f5f9'
  },
  tabActive: { backgroundColor: '#2e67ff', borderColor: '#2e67ff' },
  tabText: { fontSize: 13, fontWeight: '700', color: '#64748b' },
  tabTextActive: { color: '#fff' },

  listContent: { padding: 15, paddingBottom: 30 },
  orderCard: { 
    backgroundColor: '#fff', 
    borderRadius: 25, 
    marginBottom: 20, 
    padding: 20,
    elevation: 4,
    shadowColor: '#2e67ff',
    shadowOpacity: 0.05,
    shadowRadius: 15
  },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  orderNumber: { fontSize: 16, fontWeight: '900', color: '#1e293b' },
  orderDate: { fontSize: 12, color: '#94a3b8', marginTop: 4, fontWeight: '600' },
  statusBadge: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 12 },
  statusText: { fontSize: 11, fontWeight: '900' },

  divider: { height: 1, backgroundColor: '#f1f5f9', marginVertical: 15 },

  itemsList: { marginBottom: 10 },
  productRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  productImg: { width: 50, height: 65, borderRadius: 10, backgroundColor: '#f8fafc' },
  productInfo: { flex: 1, marginLeft: 15 },
  productName: { fontSize: 14, fontWeight: '700', color: '#334155' },
  productMeta: { fontSize: 12, color: '#94a3b8', marginTop: 4 },

  orderBottom: {},
  metaRow: { marginBottom: 12 },
  metaLabel: { fontSize: 11, color: '#cbd5e1', fontWeight: '600' },
  detailRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  detailLabel: { fontSize: 13, color: '#64748b', fontWeight: '600' },
  detailValue: { fontSize: 13, color: '#1e293b', fontWeight: '700' },

  totalRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 15 },
  totalLabel: { fontSize: 12, color: '#94a3b8', fontWeight: '700' },
  totalPrice: { fontSize: 20, fontWeight: '900', color: '#ee4d2d', marginTop: 2 },

  actionButtons: { flexDirection: 'row' },
  primaryBtn: { backgroundColor: '#2e67ff', paddingHorizontal: 18, paddingVertical: 10, borderRadius: 12, marginLeft: 10 },
  primaryBtnText: { color: '#fff', fontSize: 13, fontWeight: 'bold' },
  cancelBtn: { borderWidth: 1, borderColor: '#cbd5e1', paddingHorizontal: 18, paddingVertical: 10, borderRadius: 12 },
  cancelBtnText: { color: '#64748b', fontSize: 13, fontWeight: 'bold' },
  successBtn: { backgroundColor: '#10b981', paddingHorizontal: 18, paddingVertical: 10, borderRadius: 12 },
  successBtnText: { color: '#fff', fontSize: 13, fontWeight: 'bold' },
  completedText: { color: '#10b981', fontWeight: '800', fontSize: 13 },

  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', marginTop: 100 },
  loadingText: { marginTop: 15, color: '#94a3b8', fontWeight: '600' },
  emptyContainer: { alignItems: 'center', marginTop: 80 },
  emptyIcon: { fontSize: 50, marginBottom: 20 },
  emptyText: { color: '#94a3b8', fontSize: 14, fontWeight: '600' },
});

export default AdminOrderListScreen;
