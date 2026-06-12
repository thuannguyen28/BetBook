import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import Sanpham3Sqlite from './Sanpham3Sqlite';
import ProductDetailScreen from './ProductDetailScreen';
import LoginScreen from './LoginScreen';
import RegisterScreen from './RegisterScreen';
import SplashScreen from './SplashScreen';
import MainTabNavigator from './MainTabNavigator';
import AdminTabNavigator from './AdminTabNavigator';
import CheckoutScreen from './CheckoutScreen';
import FilterScreen from './FilterScreen';
import CategoryDetailScreen from './CategoryDetailScreen';
import AdminCategoryScreen from './AdminCategoryScreen';
import AdminReportScreen from './AdminReportScreen';
import MyOrdersScreen from './MyOrdersScreen';
import SearchScreen from './SearchScreen';
import EditProfileScreen from './EditProfileScreen';
import { Product, Category } from './database';

export type RootStackParamList = {
  Splash: undefined;
  Login: undefined;
  Register: undefined;
  MainTabs: undefined;
  AdminTabs: undefined;
  Sanpham3Sqlite: undefined;
  ProductDetail: { product: Product };
  Checkout: undefined;
  Filter: undefined;
  CategoryDetail: { category: Category };
  AdminCategories: undefined;
  AdminReport: undefined;
  MyOrders: undefined;
  Search: undefined;
  EditProfile: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function AppNavigatorProduct() {
  return (
    <Stack.Navigator initialRouteName="Splash">
      <Stack.Screen name="Splash" component={SplashScreen} options={{ headerShown: false }} />
      <Stack.Screen name="Login" component={LoginScreen} options={{ headerShown: false }} />
      <Stack.Screen name="Register" component={RegisterScreen} options={{ title: 'Đăng ký tài khoản' }} />

      {/* Hai luồng giao diện chính */}
      <Stack.Screen name="MainTabs" component={MainTabNavigator} options={{ headerShown: false }} />
      <Stack.Screen name="AdminTabs" component={AdminTabNavigator} options={{ headerShown: false }} />

      {/* Các màn hình phụ */}
      <Stack.Screen name="ProductDetail" component={ProductDetailScreen} options={{ title: 'Chi tiết sách' }} />
      <Stack.Screen name="Checkout" component={CheckoutScreen} options={{ title: 'Thanh toán' }} />
      <Stack.Screen name="Filter" component={FilterScreen} options={{ title: 'Bộ lọc' }} />
      <Stack.Screen name="CategoryDetail" component={CategoryDetailScreen} options={({ route }) => ({ title: route.params.category.name })} />
      <Stack.Screen name="AdminCategories" component={AdminCategoryScreen} options={{ title: 'Quản lý danh mục' }} />
      <Stack.Screen name="AdminReport" component={AdminReportScreen} options={{ headerShown: false }} />
      <Stack.Screen name="MyOrders" component={MyOrdersScreen} options={{ headerShown: false }} />
      <Stack.Screen name="Search" component={SearchScreen} options={{ title: 'Tìm kiếm' }} />
      <Stack.Screen name="EditProfile" component={EditProfileScreen} options={{ headerShown: false }} />

      {/* Giữ lại màn hình lẻ nếu cần gọi trực tiếp */}
      <Stack.Screen name="Sanpham3Sqlite" component={Sanpham3Sqlite} options={{ title: 'Kho sách' }} />
    </Stack.Navigator>
  );
}
