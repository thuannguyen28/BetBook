import React, { useState, useEffect } from 'react';
import { StyleSheet, Text, View, FlatList, Image, TouchableOpacity, SafeAreaView, TextInput, ScrollView, Alert } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from './AppNavigatorProduct';
import { useCart } from './CartContext';
import { MainTabParamList } from './MainTabNavigator';
import { getImageSource } from './database';

type NavigationProp = NativeStackNavigationProp<RootStackParamList & MainTabParamList>;

const CartScreen = () => {
  const navigation = useNavigation<NavigationProp>();
  const { cartItems, updateQuantity, removeFromCart } = useCart();

  // States
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [shippingMethod, setShippingMethod] = useState<'Standard' | 'Fast' | 'Express'>('Fast');
  const [paymentMethod, setPaymentMethod] = useState<'COD' | 'Momo' | 'Bank'>('COD');
  const [voucher, setVoucher] = useState('FREESHIP');

  // Sync selected items when cart changes (remove deleted items from selection)
  useEffect(() => {
    setSelectedIds(prev => prev.filter(id => cartItems.some(item => item.id === id)));
  }, [cartItems]);

  const toggleSelect = (id: number) => {
    setSelectedIds(prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]);
  };

  const toggleSelectAll = () => {
    if (selectedIds.length === cartItems.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(cartItems.map(item => item.id));
    }
  };

  // Calculations
  const subtotal = cartItems
    .filter(item => selectedIds.includes(item.id))
    .reduce((sum, item) => sum + item.price * item.quantity, 0);

  const shippingFees = { Standard: 12000, Fast: 20000, Express: 40000 };
  const currentShippingFee = selectedIds.length > 0 ? shippingFees[shippingMethod] : 0;
  const discount = voucher === 'FREESHIP' && selectedIds.length > 0 ? currentShippingFee : 0;
  const total = subtotal + currentShippingFee - discount;

  const handleCheckout = () => {
    if (selectedIds.length === 0) {
      Alert.alert('Thông báo', 'Vui lòng chọn ít nhất một sản phẩm để thanh toán');
      return;
    }
    navigation.navigate('Checkout');
  };

  const renderCartItem = ({ item }: { item: any }) => (
    <View style={styles.itemCard}>
      <TouchableOpacity onPress={() => toggleSelect(item.id)} style={styles.checkboxWrapper}>
        <View style={[styles.checkbox, selectedIds.includes(item.id) && styles.checkboxActive]}>
          {selectedIds.includes(item.id) && <Text style={styles.checkMark}>✓</Text>}
        </View>
      </TouchableOpacity>

      <Image source={getImageSource(item.img)} style={styles.itemImg} />
      
      <View style={styles.itemInfo}>
        <Text style={styles.itemTitle} numberOfLines={1}>{item.name}</Text>
        <Text style={styles.itemPrice}>{item.price.toLocaleString()} đ</Text>
        
        <View style={styles.itemFooter}>
          <View style={styles.quantityRow}>
            <TouchableOpacity onPress={() => updateQuantity(item.id, -1)} style={styles.qtyBtn}>
              <Text style={styles.qtyBtnText}>-</Text>
            </TouchableOpacity>
            <Text style={styles.qtyValue}>{item.quantity}</Text>
            <TouchableOpacity onPress={() => updateQuantity(item.id, 1)} style={styles.qtyBtn}>
              <Text style={styles.qtyBtnText}>+</Text>
            </TouchableOpacity>
          </View>
          
          <TouchableOpacity onPress={() => removeFromCart(item.id)} style={styles.deleteBtn}>
            <Text style={styles.deleteIcon}>🗑️</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Text style={styles.backIcon}>‹</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Giỏ Hàng</Text>
        <View style={styles.countBadge}>
          <Text style={styles.countText}>{cartItems.length}</Text>
        </View>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {/* Shop Label */}
        {cartItems.length > 0 && (
          <View style={styles.shopLabel}>
            <Text style={styles.shopIcon}>🏪</Text>
            <Text style={styles.shopName}>BETBOOK Shop #1</Text>
          </View>
        )}

        {/* List of items */}
        <FlatList
          data={cartItems}
          keyExtractor={item => item.id.toString()}
          renderItem={renderCartItem}
          scrollEnabled={false}
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <Text style={styles.emptyIcon}>🛒</Text>
              <Text style={styles.emptyText}>Giỏ hàng của bạn đang trống</Text>
              <TouchableOpacity style={styles.shopNowBtn} onPress={() => navigation.navigate('MainTabs')}>
                <Text style={styles.shopNowText}>HÀM TRUYỆN NGAY</Text>
              </TouchableOpacity>
            </View>
          }
        />

        {cartItems.length > 0 && (
          <>
            {/* Shipping Method */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>🚚 Phương thức vận chuyển</Text>
              <View style={styles.optionsRow}>
                {(['Standard', 'Fast', 'Express'] as const).map(method => (
                  <TouchableOpacity 
                    key={method}
                    style={[styles.optionCard, shippingMethod === method && styles.optionCardActive]}
                    onPress={() => setShippingMethod(method)}
                  >
                    <Text style={[styles.optionLabel, shippingMethod === method && styles.optionLabelActive]}>
                      {method === 'Standard' ? 'Tiết kiệm' : method === 'Fast' ? 'Nhanh' : 'Hỏa tốc'}
                    </Text>
                    <Text style={styles.optionPrice}>{shippingFees[method].toLocaleString()} đ</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            {/* Payment Method */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>💳 Phương thức thanh toán</Text>
              <View style={styles.optionsRow}>
                {[
                  { id: 'COD', label: 'Tiền mặt', sub: 'COD' },
                  { id: 'Momo', label: 'Ví Momo', sub: 'Ví điện tử' },
                  { id: 'Bank', label: 'Chuyển khoản', sub: 'ATM/QR' }
                ].map(item => (
                  <TouchableOpacity 
                    key={item.id}
                    style={[styles.optionCard, paymentMethod === item.id && styles.optionCardActive]}
                    onPress={() => setPaymentMethod(item.id as any)}
                  >
                    <Text style={[styles.optionLabel, paymentMethod === item.id && styles.optionLabelActive]}>{item.label}</Text>
                    <Text style={styles.optionSub}>{item.sub}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            {/* Voucher */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>🎫 Mã giảm giá (Voucher)</Text>
              <View style={styles.voucherRow}>
                <TextInput 
                  style={styles.voucherInput}
                  placeholder="Nhập mã giảm giá..."
                  value={voucher}
                  onChangeText={setVoucher}
                />
                <TouchableOpacity style={styles.removeVoucherBtn} onPress={() => setVoucher('')}>
                  <Text style={styles.removeVoucherText}>Gỡ bỏ</Text>
                </TouchableOpacity>
              </View>
            </View>
          </>
        )}
      </ScrollView>

      {/* Footer */}
      {cartItems.length > 0 && (
        <View style={styles.footer}>
          <View style={styles.footerRow}>
            <TouchableOpacity style={styles.selectAllRow} onPress={toggleSelectAll}>
              <View style={[styles.checkbox, selectedIds.length === cartItems.length && styles.checkboxActive]}>
                {selectedIds.length === cartItems.length && <Text style={styles.checkMark}>✓</Text>}
              </View>
              <Text style={styles.selectAllText}>Chọn tất cả ({selectedIds.length})</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.billDetail}>
            <View style={styles.billRow}>
              <Text style={styles.billLabel}>Tổng tiền hàng</Text>
              <Text style={styles.billValue}>{subtotal.toLocaleString()} đ</Text>
            </View>
            <View style={styles.billRow}>
              <Text style={styles.billLabel}>Phí vận chuyển ({shippingMethod === 'Standard' ? 'Tiết kiệm' : shippingMethod === 'Fast' ? 'Nhanh' : 'Hỏa tốc'})</Text>
              <Text style={styles.billValue}>+{currentShippingFee.toLocaleString()} đ</Text>
            </View>
            {discount > 0 && (
              <View style={styles.billRow}>
                <Text style={styles.billLabel}>Mã giảm giá ({voucher})</Text>
                <Text style={[styles.billValue, { color: '#10b981' }]}>-{discount.toLocaleString()} đ</Text>
              </View>
            )}
          </View>

          <View style={styles.actionRow}>
            <View style={styles.totalBlock}>
              <Text style={styles.totalLabel}>Tổng thanh toán</Text>
              <Text style={styles.totalAmount}>{total.toLocaleString()} đ</Text>
            </View>
            <TouchableOpacity style={styles.checkoutButton} onPress={handleCheckout}>
              <Text style={styles.checkoutButtonText}>Thanh Toán ({selectedIds.length})</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f6fa' },
  header: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    backgroundColor: '#2e67ff', 
    paddingTop: 10,
    paddingBottom: 15, 
    paddingHorizontal: 20 
  },
  backBtn: { width: 35, height: 35, borderRadius: 17.5, backgroundColor: 'rgba(255,255,255,0.2)', justifyContent: 'center', alignItems: 'center' },
  backIcon: { color: '#fff', fontSize: 24, fontWeight: 'bold' },
  headerTitle: { color: '#fff', fontSize: 20, fontWeight: '900', marginLeft: 15, flex: 1 },
  countBadge: { backgroundColor: '#f1c40f', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 10 },
  countText: { color: '#000', fontSize: 12, fontWeight: 'bold' },

  scrollContent: { paddingBottom: 30 },
  shopLabel: { flexDirection: 'row', alignItems: 'center', padding: 15, backgroundColor: '#fff', marginTop: 10 },
  shopIcon: { fontSize: 18, marginRight: 10 },
  shopName: { fontSize: 15, fontWeight: '600', color: '#333' },

  itemCard: { 
    flexDirection: 'row', 
    padding: 15, 
    backgroundColor: '#fff', 
    marginBottom: 2, 
    alignItems: 'center' 
  },
  checkboxWrapper: { marginRight: 12 },
  checkbox: { 
    width: 22, 
    height: 22, 
    borderWidth: 2, 
    borderColor: '#ddd', 
    borderRadius: 6, 
    justifyContent: 'center', 
    alignItems: 'center' 
  },
  checkboxActive: { backgroundColor: '#2e67ff', borderColor: '#2e67ff' },
  checkMark: { color: '#fff', fontSize: 14, fontWeight: 'bold' },
  itemImg: { width: 80, height: 110, borderRadius: 10, backgroundColor: '#f8f8f8' },
  itemInfo: { flex: 1, marginLeft: 15, justifyContent: 'space-between' },
  itemTitle: { fontSize: 16, fontWeight: '600', color: '#2d3436' },
  itemPrice: { fontSize: 15, color: '#2e67ff', fontWeight: 'bold', marginTop: 4 },
  itemFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 10 },
  quantityRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#f1f2f6', borderRadius: 8, padding: 2 },
  qtyBtn: { width: 28, height: 28, justifyContent: 'center', alignItems: 'center' },
  qtyBtnText: { fontSize: 18, fontWeight: 'bold', color: '#555' },
  qtyValue: { marginHorizontal: 15, fontSize: 15, fontWeight: 'bold', color: '#333' },
  deleteBtn: { padding: 5 },
  deleteIcon: { fontSize: 18 },

  section: { backgroundColor: '#fff', marginTop: 10, padding: 15 },
  sectionTitle: { fontSize: 15, fontWeight: '700', color: '#2d3436', marginBottom: 15 },
  optionsRow: { flexDirection: 'row', justifyContent: 'space-between' },
  optionCard: { 
    flex: 1, 
    borderWidth: 1, 
    borderColor: '#eee', 
    borderRadius: 10, 
    padding: 10, 
    marginHorizontal: 4, 
    alignItems: 'center',
    backgroundColor: '#fff'
  },
  optionCardActive: { borderColor: '#2e67ff', backgroundColor: '#f0f7ff' },
  optionLabel: { fontSize: 13, fontWeight: '600', color: '#666' },
  optionLabelActive: { color: '#2e67ff' },
  optionPrice: { fontSize: 11, color: '#999', marginTop: 4 },
  optionSub: { fontSize: 10, color: '#999', marginTop: 2 },

  voucherRow: { flexDirection: 'row', alignItems: 'center' },
  voucherInput: { 
    flex: 1, 
    height: 45, 
    backgroundColor: '#f1f2f6', 
    borderRadius: 10, 
    paddingHorizontal: 15, 
    fontSize: 14,
    color: '#2d3436'
  },
  removeVoucherBtn: { marginLeft: 15, backgroundColor: '#e74c3c', paddingHorizontal: 15, paddingVertical: 10, borderRadius: 10 },
  removeVoucherText: { color: '#fff', fontSize: 13, fontWeight: 'bold' },

  footer: { 
    backgroundColor: '#fff', 
    padding: 20, 
    borderTopWidth: 1, 
    borderTopColor: '#f1f2f6',
    elevation: 20,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 10
  },
  footerRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 15 },
  selectAllRow: { flexDirection: 'row', alignItems: 'center' },
  selectAllText: { marginLeft: 10, fontSize: 14, color: '#666', fontWeight: '600' },
  billDetail: { borderTopWidth: 1, borderTopColor: '#f8f9fa', paddingTop: 15, marginBottom: 15 },
  billRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 },
  billLabel: { fontSize: 13, color: '#999' },
  billValue: { fontSize: 13, color: '#333', fontWeight: '600' },
  actionRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  totalBlock: { flex: 1 },
  totalLabel: { fontSize: 12, color: '#666' },
  totalAmount: { fontSize: 20, fontWeight: '900', color: '#2e67ff' },
  checkoutButton: { backgroundColor: '#2e67ff', paddingHorizontal: 25, paddingVertical: 15, borderRadius: 15, elevation: 5 },
  checkoutButtonText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },

  emptyState: { alignItems: 'center', marginTop: 60, paddingHorizontal: 40 },
  emptyIcon: { fontSize: 80, marginBottom: 20 },
  emptyText: { fontSize: 16, color: '#999', textAlign: 'center', marginBottom: 30 },
  shopNowBtn: { backgroundColor: '#2e67ff', paddingHorizontal: 30, paddingVertical: 15, borderRadius: 12 },
  shopNowText: { color: '#fff', fontWeight: 'bold' }
});

export default CartScreen;

