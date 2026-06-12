import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View, TouchableOpacity, SafeAreaView, ScrollView, ActivityIndicator } from 'react-native';
import { useNavigation, useIsFocused } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from './AppNavigatorProduct';
import { getAdminStats } from './database';

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

const AdminDashboardScreen = () => {
  const navigation = useNavigation<NavigationProp>();
  const isFocused = useIsFocused();
  const [stats, setStats] = useState({ totalOrders: 0, totalRevenue: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isFocused) loadStats();
  }, [isFocused]);

  const loadStats = async () => {
    try {
      const data = await getAdminStats();
      setStats(data || { totalOrders: 0, totalRevenue: 0 });
    } catch (error) {
      console.log('Error loading stats:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.header}>Quản Trị Hệ Thống</Text>

        <View style={styles.statsRow}>
          <View style={[styles.statCard, { backgroundColor: '#4834DF' }]}>
            <Text style={styles.statLabel}>ĐƠN HÀNG</Text>
            <Text style={styles.statValue}>{stats.totalOrders}</Text>
          </View>
          <View style={[styles.statCard, { backgroundColor: '#686de0' }]}>
            <Text style={styles.statLabel}>DOANH THU</Text>
            <Text style={styles.statValue}>{stats.totalRevenue?.toLocaleString() || 0}đ</Text>
          </View>
        </View>

        <View style={styles.menuGrid}>
          <TouchableOpacity
            style={styles.menuItem}
            onPress={() => navigation.navigate('Books' as any)}
          >
            <Text style={styles.menuIcon}>📚</Text>
            <Text style={styles.menuText}>Quản lý Kho sách</Text>
          </TouchableOpacity>
 
          <TouchableOpacity
            style={styles.menuItem}
            onPress={() => navigation.navigate('Orders' as any)}
          >
            <Text style={styles.menuIcon}>📦</Text>
            <Text style={styles.menuText}>Quản lý Đơn hàng</Text>
          </TouchableOpacity>
 
          <TouchableOpacity 
            style={styles.menuItem}
            onPress={() => navigation.navigate('Users' as any)}
          >
            <Text style={styles.menuIcon}>👥</Text>
            <Text style={styles.menuText}>Quản lý User</Text>
          </TouchableOpacity>
 
          <TouchableOpacity 
            style={styles.menuItem}
            onPress={() => navigation.navigate('AdminReport')}
          >
            <Text style={styles.menuIcon}>📊</Text>
            <Text style={styles.menuText}>Báo cáo chi tiết</Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          style={styles.backBtn}
          onPress={() => navigation.navigate('Profile' as any)}
        >
          <Text style={styles.backBtnText}>Về trang cá nhân</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0F172A' }, // Deep Midnight Blue
  content: { padding: 25 },
  header: { 
    fontSize: 34, 
    fontWeight: '900', 
    color: '#fff', 
    marginBottom: 10, 
    letterSpacing: -1,
  },
  subHeader: {
    fontSize: 14,
    color: '#94A3B8',
    marginBottom: 35,
    fontWeight: '600',
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  statsRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 35 },
  statCard: { 
    flex: 0.48, 
    padding: 24, 
    borderRadius: 32, 
    elevation: 20,
    shadowColor: '#6366F1',
    shadowOffset: { width: 0, height: 15 },
    shadowOpacity: 0.4,
    shadowRadius: 25,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  statLabel: { color: 'rgba(255,255,255,0.7)', fontSize: 12, fontWeight: '900', letterSpacing: 1.5, textTransform: 'uppercase' },
  statValue: { color: '#fff', fontSize: 28, fontWeight: '900', marginTop: 10 },
  menuGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  menuItem: {
    width: '47%',
    backgroundColor: 'rgba(30, 41, 59, 0.7)', // Glass effect
    paddingVertical: 40,
    paddingHorizontal: 20,
    borderRadius: 35,
    alignItems: 'center',
    marginBottom: 20,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.05)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
  },
  menuIcon: { 
    fontSize: 45, 
    marginBottom: 20,
    textShadowColor: 'rgba(99, 102, 241, 0.5)',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 15,
  },
  menuText: { fontSize: 17, fontWeight: '800', color: '#F1F5F9', textAlign: 'center', lineHeight: 24 },
  backBtn: { 
    marginTop: 20, 
    padding: 22, 
    alignItems: 'center',
    backgroundColor: 'transparent',
    borderRadius: 25,
    borderWidth: 1.5,
    borderColor: 'rgba(99, 102, 241, 0.4)',
  },
  backBtnText: { color: '#6366F1', fontWeight: '900', fontSize: 18, letterSpacing: 1 }
});

export default AdminDashboardScreen;
