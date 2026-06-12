import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View, FlatList, SafeAreaView, ActivityIndicator, Image, Alert, TouchableOpacity } from 'react-native';
import { useIsFocused } from '@react-navigation/native';
import { fetchAllUsers, deleteUser, updateUserRole, User } from './database';

const AdminUserListScreen = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const isFocused = useIsFocused();

  useEffect(() => {
    if (isFocused) loadUsers();
  }, [isFocused]);

  const loadUsers = async () => {
    try {
      const data = await fetchAllUsers();
      setUsers(data);
    } catch (error) {
      console.log('Error loading users:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRoleToggle = (user: User) => {
    const newRole = user.role === 'admin' ? 'user' : 'admin';
    Alert.alert(
      'Thay đổi quyền hạn',
      `Bạn có muốn đổi quyền của ${user.fullName} thành ${newRole.toUpperCase()} không?`,
      [
        { text: 'Hủy', style: 'cancel' },
        { text: 'Đồng ý', onPress: async () => {
          await updateUserRole(user.id, newRole);
          loadUsers();
        }}
      ]
    );
  };

  const handleDeleteUser = (id: number, fullName: string) => {
    Alert.alert(
      'Xác nhận xóa',
      `Bạn có chắc chắn muốn xóa người dùng ${fullName}?`,
      [
        { text: 'Hủy', style: 'cancel' },
        { text: 'Xóa', style: 'destructive', onPress: async () => {
          await deleteUser(id);
          loadUsers();
        }}
      ]
    );
  };

  const renderUser = ({ item }: { item: User }) => (
    <View style={styles.userCard}>
      <View style={styles.avatarPlaceholder}>
        <Text style={styles.avatarText}>{item.fullName.charAt(0).toUpperCase()}</Text>
      </View>
      <View style={styles.userInfo}>
        <Text style={styles.userName}>{item.fullName}</Text>
        <Text style={styles.userEmail}>{item.email}</Text>
        <Text style={styles.userLogin}>ID: {item.username}</Text>
        <View style={styles.actions}>
          <TouchableOpacity onPress={() => handleRoleToggle(item)}>
            <Text style={styles.actionText}>Quyền: {item.role}</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => handleDeleteUser(item.id, item.fullName)} style={{ marginLeft: 20 }}>
            <Text style={[styles.actionText, { color: '#E74C3C' }]}>Xóa</Text>
          </TouchableOpacity>
        </View>
      </View>
      <TouchableOpacity onPress={() => handleRoleToggle(item)}>
        <View style={[styles.roleBadge, { backgroundColor: item.role === 'admin' ? '#E74C3C' : '#6C5CE7' }]}>
          <Text style={styles.roleText}>{item.role.toUpperCase()}</Text>
        </View>
      </TouchableOpacity>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Quản lý Thành viên</Text>
        <Text style={styles.subTitle}>Tổng số: {users.length} tài khoản</Text>
      </View>

      {loading ? (
        <ActivityIndicator color="#6C5CE7" style={{ marginTop: 50 }} />
      ) : (
        <FlatList
          data={users}
          keyExtractor={item => item.id.toString()}
          renderItem={renderUser}
          contentContainerStyle={styles.list}
          ListEmptyComponent={<Text style={styles.empty}>Không có người dùng nào</Text>}
        />
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8F9FA' },
  header: { padding: 20, backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: '#eee' },
  title: { fontSize: 22, fontWeight: 'bold', color: '#2D3436' },
  subTitle: { fontSize: 13, color: '#95A5A6', marginTop: 5 },
  list: { padding: 15 },
  userCard: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderRadius: 15,
    padding: 15,
    marginBottom: 12,
    alignItems: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 5
  },
  avatarPlaceholder: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#f1f2f6',
    justifyContent: 'center',
    alignItems: 'center'
  },
  avatarText: { fontSize: 20, fontWeight: 'bold', color: '#6C5CE7' },
  userInfo: { flex: 1, marginLeft: 15 },
  userName: { fontSize: 16, fontWeight: 'bold', color: '#2D3436' },
  userEmail: { fontSize: 13, color: '#95A5A6', marginTop: 2 },
  userLogin: { fontSize: 11, color: '#B2BEC3', marginTop: 2 },
  actions: { flexDirection: 'row', marginTop: 8 },
  actionText: { fontSize: 12, color: '#6C5CE7', fontWeight: 'bold' },
  roleBadge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6 },
  roleText: { color: '#fff', fontSize: 10, fontWeight: 'bold' },
  empty: { textAlign: 'center', marginTop: 50, color: '#95A5A6' }
});

export default AdminUserListScreen;
