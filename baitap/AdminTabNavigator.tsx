import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Text } from 'react-native';
import AdminDashboardScreen from './AdminDashboardScreen';
import AdminUserListScreen from './AdminUserListScreen';
import Sanpham3Sqlite from './Sanpham3Sqlite';
import AdminOrderListScreen from './AdminOrderListScreen';
import ProfileScreen from './ProfileScreen';

export type AdminTabParamList = {
  Dashboard: undefined;
  Users: undefined;
  Books: undefined;
  Orders: undefined;
  Profile: undefined;
};

const Tab = createBottomTabNavigator<AdminTabParamList>();

export default function AdminTabNavigator() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ color, size }) => {
          let icon;
          if (route.name === 'Dashboard') icon = '📊';
          else if (route.name === 'Users') icon = '👥';
          else if (route.name === 'Books') icon = '📚';
          else if (route.name === 'Orders') icon = '📦';
          else if (route.name === 'Profile') icon = '👤';
          return <Text style={{ fontSize: size, color: color }}>{icon}</Text>;
        },
        tabBarActiveTintColor: '#6C5CE7',
        tabBarInactiveTintColor: 'gray',
        headerShown: true,
      })}
    >
      <Tab.Screen name="Dashboard" component={AdminDashboardScreen} options={{ title: 'Bảng điều khiển' }} />
      <Tab.Screen name="Users" component={AdminUserListScreen} options={{ title: 'Thành viên' }} />
      <Tab.Screen name="Books" component={Sanpham3Sqlite} options={{ title: 'Kho sách' }} />
      <Tab.Screen name="Orders" component={AdminOrderListScreen} options={{ title: 'Đơn hàng' }} />
      <Tab.Screen name="Profile" component={ProfileScreen} options={{ title: 'Cá nhân' }} />
    </Tab.Navigator>
  );
}
