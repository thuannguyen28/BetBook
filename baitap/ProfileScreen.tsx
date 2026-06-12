import React from 'react';
import { StyleSheet, Text, View, Image, TouchableOpacity, SafeAreaView, ScrollView, Alert } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from './AppNavigatorProduct';
import { useUser } from './UserContext';

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

const ProfileScreen = () => {
  const navigation = useNavigation<NavigationProp>();
  const { user, logout } = useUser();

  const handleLogout = () => {
    logout();
    navigation.replace('Login');
  };

  const showInfo = () => {
    Alert.alert(
      'Thông tin cá nhân',
      `Họ tên: ${user?.fullName}\nEmail: ${user?.email}\nUsername: ${user?.username}\nVai trò: ${user?.role === 'admin' ? 'Quản trị viên' : 'Khách hàng'}`
    );
  };

  const showNotification = () => {
    Alert.alert('Thông báo', 'Bạn không có thông báo mới nào.');
  };

  const showSettings = () => {
    Alert.alert('Cài đặt', 'Chức năng cài đặt đang được phát triển.');
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <Image
            source={{ uri: 'https://cdn-icons-png.flaticon.com/512/3135/3135715.png' }}
            style={styles.avatar}
          />
          <Text style={styles.name}>{user?.fullName || 'Người dùng'}</Text>
          <Text style={styles.email}>{user?.email || 'Chưa cung cấp email'}</Text>
          <TouchableOpacity 
            style={styles.editBtn} 
            onPress={() => navigation.navigate('EditProfile')}
          >
            <Text style={styles.editBtnText}>Chỉnh sửa hồ sơ</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.section}>
          <TouchableOpacity 
            style={styles.menuItem} 
            onPress={() => navigation.navigate('EditProfile')}
          >
            <Text style={styles.menuIcon}>👤</Text>
            <Text style={styles.menuText}>Thông tin cá nhân</Text>
            <Text style={styles.arrow}>›</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.menuItem} 
            onPress={() => navigation.navigate('MyOrders' as any)}
          >
            <Text style={styles.menuIcon}>📦</Text>
            <Text style={styles.menuText}>Đơn hàng của tôi</Text>
            <Text style={styles.arrow}>›</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.menuItem}
            onPress={() => navigation.navigate('MainTabs' as any, { screen: 'Favorites' })}
          >
            <Text style={styles.menuIcon}>❤️</Text>
            <Text style={styles.menuText}>Sách yêu thích</Text>
            <Text style={styles.arrow}>›</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.menuItem} onPress={showNotification}>
            <Text style={styles.menuIcon}>🔔</Text>
            <Text style={styles.menuText}>Thông báo</Text>
            <Text style={styles.arrow}>›</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.menuItem} onPress={showSettings}>
            <Text style={styles.menuIcon}>⚙️</Text>
            <Text style={styles.menuText}>Cài đặt</Text>
            <Text style={styles.arrow}>›</Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
          <Text style={styles.logoutText}>ĐĂNG XUẤT</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F7FAFC' },
  content: { paddingBottom: 40 },
  header: {
    backgroundColor: '#fff',
    paddingTop: 50,
    paddingBottom: 35,
    alignItems: 'center',
    borderBottomLeftRadius: 40,
    borderBottomRightRadius: 40,
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.05,
    shadowRadius: 20,
  },
  avatar: { 
    width: 110, 
    height: 110, 
    borderRadius: 55, 
    marginBottom: 20, 
    backgroundColor: '#EDF2F7',
    borderWidth: 4,
    borderColor: '#fff',
  },
  name: { fontSize: 22, fontWeight: '900', color: '#1A202C' },
  email: { fontSize: 14, color: '#718096', marginTop: 6, fontWeight: '600', marginBottom: 15 },
  editBtn: { 
    paddingHorizontal: 20, 
    paddingVertical: 10, 
    backgroundColor: '#f0f7ff', 
    borderRadius: 15,
    borderWidth: 1,
    borderColor: '#2e67ff',
  },
  editBtnText: { color: '#2e67ff', fontWeight: '800', fontSize: 13 },
  section: { 
    backgroundColor: '#fff', 
    marginTop: 30, 
    marginHorizontal: 20, 
    borderRadius: 30,
    paddingVertical: 10,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.03,
    shadowRadius: 15,
  },
  menuItem: {
    flexDirection: 'row',
    paddingVertical: 18,
    paddingHorizontal: 25,
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#F7FAFC',
  },
  menuIcon: { 
    fontSize: 22, 
    width: 45,
    backgroundColor: '#F7FAFC',
    textAlign: 'center',
    lineHeight: 40,
    height: 40,
    borderRadius: 12,
    marginRight: 10,
  },
  menuText: { flex: 1, fontSize: 16, color: '#2D3748', fontWeight: '700' },
  arrow: { fontSize: 20, color: '#CBD5E0' },
  logoutBtn: {
    margin: 30,
    backgroundColor: '#FFF5F5',
    padding: 18,
    borderRadius: 20,
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: '#FED7D7',
  },
  logoutText: { color: '#E53E3E', fontWeight: '900', fontSize: 16, letterSpacing: 1 }
});

export default ProfileScreen;
