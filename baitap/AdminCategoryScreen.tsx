import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View, TextInput, TouchableOpacity, FlatList, Alert, SafeAreaView } from 'react-native';
import { fetchCategories, addCategory, updateCategory, deleteCategory, Category } from './database';

const AdminCategoryScreen = () => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [name, setName] = useState('');
  const [icon, setIcon] = useState('📚');
  const [editingId, setEditingId] = useState<number | null>(null);

  useEffect(() => {
    loadCategories();
  }, []);

  const loadCategories = async () => {
    const data = await fetchCategories();
    setCategories(data);
  };

  const handleSave = async () => {
    if (!name.trim()) return;
    try {
      if (editingId) {
        await updateCategory(editingId, name, icon);
        setEditingId(null);
      } else {
        await addCategory(name, icon);
      }
      setName('');
      setIcon('📚');
      loadCategories();
      Alert.alert('Thành công', 'Đã lưu danh mục');
    } catch (error) {
      Alert.alert('Lỗi', 'Không thể lưu danh mục');
    }
  };

  const handleEdit = (item: Category) => {
    setName(item.name);
    setIcon(item.icon || '📚');
    setEditingId(item.id);
  };

  const handleDelete = (id: number) => {
    Alert.alert('Xác nhận', 'Xóa danh mục này?', [
      { text: 'Hủy' },
      { text: 'Xóa', onPress: async () => {
          await deleteCategory(id);
          loadCategories();
      }, style: 'destructive' }
    ]);
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.form}>
        <Text style={styles.label}>{editingId ? 'Sửa danh mục' : 'Thêm danh mục mới'}</Text>
        <TextInput
          style={styles.input}
          placeholder="Tên danh mục (VD: Công nghệ)"
          value={name}
          onChangeText={setName}
        />
        <TextInput
          style={styles.input}
          placeholder="Biểu tượng Icon (VD: 💻)"
          value={icon}
          onChangeText={setIcon}
        />
        <TouchableOpacity style={styles.saveBtn} onPress={handleSave}>
          <Text style={styles.saveBtnText}>{editingId ? 'CẬP NHẬT' : 'THÊM MỚI'}</Text>
        </TouchableOpacity>
        {editingId && (
          <TouchableOpacity onPress={() => { setEditingId(null); setName(''); setIcon('📚'); }}>
            <Text style={styles.cancelText}>Hủy bỏ</Text>
          </TouchableOpacity>
        )}
      </View>

      <FlatList
        data={categories}
        keyExtractor={item => item.id.toString()}
        renderItem={({item}) => (
          <View style={styles.item}>
            <Text style={styles.itemIcon}>{item.icon}</Text>
            <Text style={styles.itemName}>{item.name}</Text>
            <TouchableOpacity onPress={() => handleEdit(item)}><Text style={styles.actionIcon}>✏️</Text></TouchableOpacity>
            <TouchableOpacity onPress={() => handleDelete(item.id)}><Text style={styles.actionIcon}>❌</Text></TouchableOpacity>
          </View>
        )}
        contentContainerStyle={styles.list}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8f9fa' },
  form: { padding: 20, backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: '#eee' },
  label: { fontSize: 16, fontWeight: 'bold', marginBottom: 15, color: '#2D3436' },
  input: { height: 45, borderWidth: 1, borderColor: '#ddd', borderRadius: 10, paddingHorizontal: 15, marginBottom: 10 },
  saveBtn: { backgroundColor: '#6C5CE7', padding: 15, borderRadius: 10, alignItems: 'center' },
  saveBtnText: { color: '#fff', fontWeight: 'bold' },
  cancelText: { textAlign: 'center', marginTop: 10, color: '#e74c3c' },
  list: { padding: 15 },
  item: { flexDirection: 'row', backgroundColor: '#fff', padding: 15, borderRadius: 12, marginBottom: 10, alignItems: 'center', elevation: 2 },
  itemIcon: { fontSize: 24, marginRight: 15 },
  itemName: { flex: 1, fontSize: 16, fontWeight: '600' },
  actionIcon: { fontSize: 20, marginLeft: 15 }
});

export default AdminCategoryScreen;
