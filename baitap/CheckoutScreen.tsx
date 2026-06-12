import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  TouchableOpacity,
  SafeAreaView,
  ScrollView,
  Alert,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from './AppNavigatorProduct';
import { useCart } from './CartContext';
import { useUser } from './UserContext';
import { createOrderWithDetails } from './database';

type NavigationProp = NativeStackNavigationProp<RootStackParamList, 'Checkout'>;

const CheckoutScreen = () => {
  const { cartItems, totalPrice, clearCart } = useCart();
  const { user } = useUser();
  const navigation = useNavigation<NavigationProp>();

  const [fullName, setFullName] = useState(user?.fullName || '');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');

  const handleOrder = async () => {
    if (!fullName || !phone || !address) {
      Alert.alert('Lỗi', 'Vui lòng nhập đầy đủ thông tin giao hàng');
      return;
    }

    if (!user) {
      Alert.alert('Thông báo', 'Bạn cần đăng nhập để đặt hàng');
      navigation.navigate('Login');
      return;
    }

    try {
      await createOrderWithDetails(user.id, totalPrice, address, cartItems);
      Alert.alert('Thành công', 'Đơn hàng của bạn đã được đặt thành công!', [
        {
            text: 'Về trang chủ',
            onPress: () => {
                clearCart();
                navigation.navigate('MainTabs');
            }
        }
      ]);
    } catch (error) {
      Alert.alert('Lỗi', 'Không thể lưu đơn hàng. Vui lòng thử lại sau.');
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>Xác Nhận Đơn Hàng</Text>

        <View style={styles.summaryBox}>
            <Text style={styles.summaryText}>Tổng thanh toán:</Text>
            <Text style={styles.totalPrice}>{totalPrice.toLocaleString()} đ</Text>
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Họ và tên người nhận</Text>
          <TextInput
            style={styles.input}
            placeholder="Nhập họ tên"
            value={fullName}
            onChangeText={setFullName}
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Số điện thoại</Text>
          <TextInput
            style={styles.input}
            placeholder="Nhập số điện thoại"
            value={phone}
            onChangeText={setPhone}
            keyboardType="phone-pad"
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Địa chỉ nhận hàng</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            placeholder="Nhập địa chỉ chi tiết"
            value={address}
            onChangeText={setAddress}
            multiline
            numberOfLines={4}
          />
        </View>

        <TouchableOpacity style={styles.orderBtn} onPress={handleOrder}>
          <Text style={styles.orderBtnText}>XÁC NHẬN ĐẶT HÀNG</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8f9fa' },
  content: { padding: 25 },
  title: { fontSize: 22, fontWeight: 'bold', marginBottom: 20, color: '#2D3436' },
  summaryBox: { backgroundColor: '#6C5CE7', padding: 20, borderRadius: 15, marginBottom: 25, alignItems: 'center' },
  summaryText: { color: 'rgba(255,255,255,0.8)', fontSize: 14 },
  totalPrice: { color: '#fff', fontSize: 28, fontWeight: '900', marginTop: 5 },
  inputGroup: { marginBottom: 20 },
  label: { fontSize: 14, color: '#636E72', marginBottom: 8, fontWeight: 'bold' },
  input: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#eee',
    borderRadius: 12,
    padding: 15,
    fontSize: 16,
  },
  textArea: { height: 100, textAlignVertical: 'top' },
  orderBtn: {
    backgroundColor: '#00B894',
    padding: 18,
    borderRadius: 15,
    alignItems: 'center',
    marginTop: 10,
    elevation: 4
  },
  orderBtnText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
});

export default CheckoutScreen;
