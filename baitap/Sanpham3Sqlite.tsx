import React, { useEffect, useState } from 'react';
import { Alert, View, Text, TextInput, TouchableOpacity, Image, StyleSheet, FlatList, SafeAreaView, Keyboard, Modal } from 'react-native';
import { launchImageLibrary, launchCamera } from 'react-native-image-picker';

import DocumentPicker from 'react-native-document-picker';
import {
  initDatabase,
  fetchCategories,
  fetchProducts,
  addProduct,
  updateProduct,
  deleteProduct,
  Product, Category, searchProductsByNameOrCategory, getImageSource
} from './database';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from './AppNavigatorProduct';

type NavigationProp = NativeStackNavigationProp<RootStackParamList, 'Sanpham3Sqlite'>;

const Sanpham3Sqlite = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [author, setAuthor] = useState('');
  const [stock, setStock] = useState('');
  const [categoryId, setCategoryId] = useState<number>(1);
  const [description, setDescription] = useState('');
  const [editingId, setEditingId] = useState<number | null>(null);
  const [categoryModalVisible, setCategoryModalVisible] = useState(false);
  const [imageUri, setImageUri] = useState<string | null>(null);
  const [imageModalVisible, setImageModalVisible] = useState(false);
  const [linkModalVisible, setLinkModalVisible] = useState(false);
  const [tempLink, setTempLink] = useState('');


  const navigation = useNavigation<NavigationProp>();

  useEffect(() => {
    initDatabase(() => {
      loadData();
    });
  }, []);

  const loadData = async () => {
    try {
      const cats = await fetchCategories();
      const prods = await fetchProducts();
      setCategories(cats || []);
      setProducts((prods || []).reverse());
    } catch (error) {
      console.error('Error loading data:', error);
    }
  };

  const handlePickImage = () => {
    setImageModalVisible(false);
    launchImageLibrary({ mediaType: 'photo', quality: 0.7 }, (response) => {
      if (response.didCancel) return;
      if (response.assets && response.assets[0]) {
        const uri = response.assets[0].uri ?? null;
        setImageUri(uri);
      }
    });
  };

  const handleLaunchCamera = () => {
    setImageModalVisible(false);
    launchCamera({ mediaType: 'photo', quality: 0.7 }, (response) => {
      if (response.didCancel) return;
      if (response.assets && response.assets[0]) {
        const uri = response.assets[0].uri ?? null;
        setImageUri(uri);
      }
    });
  };

  const handlePickFile = async () => {
    setImageModalVisible(false);
    try {
      const res = await DocumentPicker.pick({
        type: [DocumentPicker.types.images],
        copyTo: 'cachesDirectory',
      });
      if (res && res[0]) {
        // Ưu tiên sử dụng fileCopyUri vì nó là đường dẫn vật lý trong cache của app
        let uri = res[0].fileCopyUri || res[0].uri;
        if (uri && !uri.startsWith('file://') && !uri.startsWith('content://') && !uri.startsWith('http')) {
          uri = 'file://' + uri;
        }
        setImageUri(uri);
      }
    } catch (err) {
      if (DocumentPicker.isCancel(err)) return;
      console.error('Picker Error: ', err);
    }
  };



  const handleAddOrUpdate = async () => {
    if (!name || !price) {
      Alert.alert('Lỗi', 'Vui lòng nhập đầy đủ Tên sách và Giá tiền');
      return;
    }
    const productData = {
      name,
      price: parseFloat(price),
      img: imageUri || 'https://via.placeholder.com/150',
      categoryId,
      author: author || 'Đang cập nhật',
      description: description || 'Mô tả sách đang được cập nhật.',
      stock: parseInt(stock) || 0
    };

    try {
      if (editingId !== null) {
        await updateProduct({ id: editingId, ...productData } as Product);
        setEditingId(null);
      } else {
        await addProduct(productData);
      }
      resetForm();
      loadData();
      Keyboard.dismiss();
    } catch (error) {
      console.error('Error saving product:', error);
    }
  };

  const resetForm = () => {
    setName('');
    setPrice('');
    setAuthor('');
    setDescription('');
    setStock('');
    setCategoryId(1);
    setImageUri(null);
    setEditingId(null);
  };

  const handleEdit = (item: Product) => {
    setName(item.name);
    setPrice(item.price.toString());
    setAuthor(item.author || '');
    setStock(item.stock?.toString() || '0');
    setCategoryId(item.categoryId);
    setDescription(item.description || '');
    setImageUri(item.img);
    setEditingId(item.id);
  };

  const handleDelete = (id: number) => {
    Alert.alert('Xác nhận xóa', 'Bạn có chắc chắn muốn xóa cuốn sách này?', [
      { text: 'Hủy', style: 'cancel' },
      { text: 'Xóa', style: 'destructive', onPress: async () => {
          await deleteProduct(id);
          loadData();
      }},
    ]);
  };

  // Đã sử dụng getImageSource từ database.ts



  const handleSearch = async (keyword: string) => {
    if (keyword.trim() === '') {
      loadData();
    } else {
      const results = await searchProductsByNameOrCategory(keyword);
      setProducts(results.reverse());
    }
  };

  const renderItem = ({ item }: { item: Product }) => (
    <View style={styles.card}>
      <TouchableOpacity onPress={() => navigation.navigate('ProductDetail', { product: item })}>
        <Image source={getImageSource(item.img)} style={styles.image} />
      </TouchableOpacity>

      <View style={styles.cardInfo}>
        <Text style={styles.productName} numberOfLines={1}>{item.name}</Text>
        <Text style={styles.productAuthor}>TG: {item.author || 'Chưa rõ'}</Text>
        <Text style={styles.productPrice}>{item.price.toLocaleString()} đ</Text>
        <Text style={styles.stockText}>Kho: {item.stock || 0}</Text>
        <View style={styles.iconRow}>
          <TouchableOpacity onPress={() => handleEdit(item)}>
            <Text style={styles.icon}>✏️</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => handleDelete(item.id)}>
            <Text style={styles.icon}>❌</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#f8f9fa' }}>
      <FlatList
        ListHeaderComponent={
          <View style={styles.formCard}>
            <Text style={styles.formTitle}>QUẢN LÝ KHO SÁCH</Text>

            <View style={styles.imagePickerContainer}>
               <TouchableOpacity onPress={() => setImageModalVisible(true)} style={styles.imageCircle}>
                  <Image source={getImageSource(imageUri)} style={styles.previewImage} />
                  <View style={styles.editBadge}>
                    <Text style={styles.badgeText}>{imageUri ? 'Sửa' : '+'}</Text>
                   </View>
                </TouchableOpacity>
                
                <Text style={styles.imageHint}>
                  {imageUri ? 'Đã chọn ảnh từ thiết bị' : 'Chạm để thêm ảnh từ file/camera'}
                </Text>

                {imageUri && (
                  <TouchableOpacity onPress={() => setImageUri(null)} style={styles.removeImageBtn}>
                    <Text style={styles.removeImageText}>Gỡ ảnh</Text>
                  </TouchableOpacity>
                )}
             </View>

             {/* Modal chọn nguồn ảnh */}
             <Modal
               visible={imageModalVisible}
               transparent={true}
               animationType="slide"
               onRequestClose={() => setImageModalVisible(false)}
             >
               <TouchableOpacity 
                 style={styles.modalOverlay} 
                 activeOpacity={1} 
                 onPress={() => setImageModalVisible(false)}
               >
                 <View style={styles.bottomModalContent}>
                   <Text style={styles.modalTitle}>Thêm ảnh sản phẩm</Text>
                   
                   <TouchableOpacity style={styles.modalOption} onPress={handleLaunchCamera}>
                     <Text style={styles.optionIcon}>📸</Text>
                     <Text style={styles.optionText}>Chụp ảnh mới</Text>
                   </TouchableOpacity>

                   <TouchableOpacity style={styles.modalOption} onPress={handlePickImage}>
                     <Text style={styles.optionIcon}>🖼️</Text>
                     <Text style={styles.optionText}>Chọn từ thư viện</Text>
                   </TouchableOpacity>

                   <TouchableOpacity style={styles.modalOption} onPress={handlePickFile}>
                     <Text style={styles.optionIcon}>📁</Text>
                     <Text style={styles.optionText}>Chọn từ tệp thiết bị</Text>
                   </TouchableOpacity>

                   <TouchableOpacity style={styles.modalOption} onPress={() => {
                     setImageModalVisible(false);
                     setTempLink(imageUri && imageUri.startsWith('http') ? imageUri : '');
                     setLinkModalVisible(true);
                   }}>
                     <Text style={styles.optionIcon}>🔗</Text>
                     <Text style={styles.optionText}>Dán liên kết ảnh (URL)</Text>
                   </TouchableOpacity>


                   <TouchableOpacity 
                     style={styles.cancelModalBtn} 
                     onPress={() => setImageModalVisible(false)}
                   >
                     <Text style={styles.cancelModalBtnText}>Hủy bỏ</Text>
                   </TouchableOpacity>
                 </View>
               </TouchableOpacity>
             </Modal>

             {/* Modal nhập link ảnh */}
             <Modal
               visible={linkModalVisible}
               transparent={true}
               animationType="fade"
               onRequestClose={() => setLinkModalVisible(false)}
             >
               <View style={styles.modalOverlay}>
                 <View style={styles.linkModalContent}>
                   <Text style={styles.modalTitle}>Nhập liên kết ảnh</Text>
                   <TextInput
                     style={styles.linkInput}
                     placeholder="https://example.com/image.jpg"
                     value={tempLink}
                     onChangeText={setTempLink}
                     autoFocus
                   />
                   <View style={styles.modalBtnRow}>
                     <TouchableOpacity 
                       style={[styles.modalBtn, { backgroundColor: '#f1f2f6' }]} 
                       onPress={() => setLinkModalVisible(false)}
                     >
                       <Text style={{ color: '#666' }}>Hủy</Text>
                     </TouchableOpacity>
                     <TouchableOpacity 
                       style={[styles.modalBtn, { backgroundColor: '#34495e' }]} 
                       onPress={() => {
                         setImageUri(tempLink);
                         setLinkModalVisible(false);
                       }}
                     >
                       <Text style={{ color: '#fff' }}>Xác nhận</Text>
                     </TouchableOpacity>
                   </View>
                 </View>
               </View>
             </Modal>

             {/* Đã loại bỏ phần nhập link ảnh thủ công */}




            <TextInput style={styles.input} placeholder="Tên sách" value={name} onChangeText={setName} placeholderTextColor="#999" />
            <TextInput style={styles.input} placeholder="Tác giả" value={author} onChangeText={setAuthor} placeholderTextColor="#999" />
            <TextInput style={styles.input} placeholder="Giá tiền" keyboardType="numeric" value={price} onChangeText={setPrice} placeholderTextColor="#999" />
            <TextInput style={styles.input} placeholder="Số lượng trong kho" keyboardType="numeric" value={stock} onChangeText={setStock} placeholderTextColor="#999" />
            <TextInput 
              style={[styles.input, { height: 100, textAlignVertical: 'top' }]} 
              placeholder="Mô tả sách" 
              value={description} 
              onChangeText={setDescription} 
              placeholderTextColor="#999" 
              multiline
            />

            <View style={styles.pickerWrapper}>
              <TouchableOpacity 
                style={styles.pickerButton} 
                onPress={() => setCategoryModalVisible(true)}
              >
                <Text style={[styles.pickerButtonText, !categoryId && { color: '#999' }]}>
                  {categoryId ? categories.find(c => c.id === categoryId)?.name : 'Chọn danh mục sách...'}
                </Text>
                <Text style={styles.pickerArrow}>▼</Text>
              </TouchableOpacity>
            </View>

            <Modal
              visible={categoryModalVisible}
              transparent={true}
              animationType="fade"
              onRequestClose={() => setCategoryModalVisible(false)}
            >
              <TouchableOpacity 
                style={styles.modalOverlay} 
                activeOpacity={1} 
                onPress={() => setCategoryModalVisible(false)}
              >
                <View style={styles.modalContent}>
                  <Text style={styles.modalTitle}>Chọn danh mục</Text>
                  {categories.map((c) => (
                    <TouchableOpacity 
                      key={c.id} 
                      style={styles.modalItem}
                      onPress={() => {
                        setCategoryId(c.id);
                        setCategoryModalVisible(false);
                      }}
                    >
                      <Text style={styles.modalItemIcon}>{c.icon}</Text>
                      <Text style={styles.modalItemText}>{c.name}</Text>
                    </TouchableOpacity>
                  ))}
                  <TouchableOpacity 
                    style={styles.closeModalBtn} 
                    onPress={() => setCategoryModalVisible(false)}
                  >
                    <Text style={styles.closeModalBtnText}>Đóng</Text>
                  </TouchableOpacity>
                </View>
              </TouchableOpacity>
            </Modal>

            <TouchableOpacity
              style={[styles.saveButton, editingId ? styles.updateBtn : styles.addBtn]}
              onPress={handleAddOrUpdate}
            >
              <Text style={styles.saveButtonText}>
                {editingId ? 'LƯU THAY ĐỔI' : 'THÊM VÀO KHO'}
              </Text>
            </TouchableOpacity>

            {editingId && (
              <TouchableOpacity style={styles.cancelLink} onPress={resetForm}>
                <Text style={styles.cancelText}>Hủy chỉnh sửa</Text>
              </TouchableOpacity>
            )}

            <View style={styles.divider} />
            <TextInput
              style={styles.searchInput}
              placeholder="🔍 Tìm theo tên hoặc danh mục..."
              onChangeText={handleSearch}
              placeholderTextColor="#999"
            />
          </View>
        }
        data={products}
        keyExtractor={(item) => item.id.toString()}
        renderItem={renderItem}
        contentContainerStyle={{ paddingBottom: 100 }}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  formCard: { 
    padding: 25, 
    backgroundColor: '#fff', 
    borderBottomLeftRadius: 40, 
    borderBottomRightRadius: 40, 
    elevation: 15,
    shadowColor: '#2e67ff',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.1,
    shadowRadius: 20,
    marginBottom: 20
  },
  formTitle: { fontSize: 24, fontWeight: '900', textAlign: 'center', color: '#1E293B', marginBottom: 25, letterSpacing: -0.5 },
  imagePickerContainer: { alignItems: 'center', marginBottom: 25 },
  imageCircle: { 
    width: 120, 
    height: 160, 
    backgroundColor: '#F8FAFC', 
    justifyContent: 'center', 
    alignItems: 'center', 
    borderWidth: 1, 
    borderColor: '#E2E8F0', 
    borderRadius: 25,
    elevation: 5,
    shadowColor: '#000',
    shadowOpacity: 0.05,
  },
  previewImage: { width: 120, height: 160, borderRadius: 25 },
  editBadge: { position: 'absolute', bottom: -10, right: -10, backgroundColor: '#10B981', paddingHorizontal: 15, paddingVertical: 6, borderRadius: 15, borderWidth: 3, borderColor: '#fff' },
  badgeText: { color: '#fff', fontSize: 12, fontWeight: '900' },
  imageHint: { fontSize: 13, color: '#94A3B8', marginTop: 15, fontWeight: '700' },
  input: { height: 55, borderWidth: 1, borderColor: '#F1F5F9', borderRadius: 18, paddingHorizontal: 20, marginBottom: 15, color: '#1E293B', backgroundColor: '#F8FAFC', fontSize: 15 },
  pickerWrapper: { borderWidth: 1, borderColor: '#F1F5F9', borderRadius: 18, marginBottom: 15, backgroundColor: '#F8FAFC' },
  saveButton: { padding: 18, borderRadius: 18, alignItems: 'center', marginTop: 10, elevation: 8, shadowColor: '#2e67ff', shadowOpacity: 0.3, shadowRadius: 10 },
  addBtn: { backgroundColor: '#1E293B' },
  updateBtn: { backgroundColor: '#10B981' },
  saveButtonText: { color: '#fff', fontSize: 16, fontWeight: '900', letterSpacing: 0.5 },
  cancelLink: { marginTop: 20, alignItems: 'center' },
  cancelText: { color: '#EF4444', fontWeight: '800', fontSize: 14 },
  divider: { height: 1, backgroundColor: '#F1F5F9', marginVertical: 30 },
  searchInput: { 
    height: 55, 
    borderWidth: 1, 
    borderColor: '#F1F5F9', 
    borderRadius: 27, 
    paddingHorizontal: 25, 
    marginBottom: 20, 
    backgroundColor: '#fff', 
    color: '#1E293B',
    elevation: 4,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    fontSize: 15
  },
  card: { 
    flexDirection: 'row', 
    backgroundColor: '#fff', 
    marginHorizontal: 20, 
    marginBottom: 15, 
    borderRadius: 25, 
    elevation: 5, 
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#F1F5F9'
  },
  image: { width: 95, height: 125, backgroundColor: '#F8FAFC' },
  cardInfo: { flex: 1, padding: 15, justifyContent: 'center' },
  productName: { fontWeight: '900', fontSize: 17, color: '#1E293B' },
  productAuthor: { fontSize: 13, color: '#64748B', marginTop: 4, fontWeight: '600' },
  productPrice: { color: '#2e67ff', fontWeight: '900', marginTop: 8, fontSize: 16 },
  stockText: { fontSize: 12, color: '#94A3B8', marginTop: 4, fontWeight: '700' },
  iconRow: { flexDirection: 'row', marginTop: 12, justifyContent: 'flex-end' },
  icon: { fontSize: 20, marginLeft: 20 },
  smallPickBtn: { paddingHorizontal: 12, paddingVertical: 6, backgroundColor: '#2d3436', borderRadius: 8 },
  smallPickBtnText: { color: '#fff', fontSize: 12, fontWeight: 'bold' },
  removeImageBtn: { marginTop: 12, paddingVertical: 8, paddingHorizontal: 20, backgroundColor: '#FEE2E2', borderRadius: 15 },
  removeImageText: { color: '#EF4444', fontSize: 13, fontWeight: '900' },
  bottomModalContent: {
    width: '100%',
    backgroundColor: '#fff',
    borderTopLeftRadius: 40,
    borderTopRightRadius: 40,
    padding: 35,
    position: 'absolute',
    bottom: 0,
    elevation: 20,
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 30
  },
  modalOption: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  optionIcon: { fontSize: 24, marginRight: 22 },
  optionText: { fontSize: 17, fontWeight: '700', color: '#1E293B' },
  cancelModalBtn: {
    marginTop: 20,
    padding: 18,
    backgroundColor: '#F8FAFC',
    borderRadius: 18,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  cancelModalBtnText: { color: '#64748B', fontWeight: '900', fontSize: 16 },
  linkModalContent: {
    width: '90%',
    backgroundColor: '#fff',
    borderRadius: 35,
    padding: 30,
    elevation: 25,
    shadowColor: '#000',
    shadowOpacity: 0.15,
  },
  linkInput: {
    height: 55,
    borderWidth: 1,
    borderColor: '#F1F5F9',
    borderRadius: 18,
    paddingHorizontal: 20,
    marginBottom: 25,
    backgroundColor: '#F8FAFC',
    color: '#1E293B',
    fontSize: 15
  },
  modalBtnRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  modalBtn: {
    paddingVertical: 14,
    paddingHorizontal: 25,
    borderRadius: 15,
    marginLeft: 12,
  },
  pickerButton: {
    height: 55,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
  },
  pickerButtonText: { fontSize: 15, color: '#1E293B', fontWeight: '600' },
  pickerArrow: { fontSize: 12, color: '#94A3B8' },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.6)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    width: '85%',
    backgroundColor: '#fff',
    borderRadius: 30,
    padding: 25,
    elevation: 10,
  },
  modalTitle: { fontSize: 20, fontWeight: '900', marginBottom: 25, textAlign: 'center', color: '#1E293B' },
  modalItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 18,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  modalItemIcon: { fontSize: 22, marginRight: 18 },
  modalItemText: { fontSize: 16, color: '#475569', fontWeight: '700' },
  closeModalBtn: {
    alignItems: 'center',
  },
  closeModalBtnText: { color: '#666', fontWeight: 'bold' },
});

export default Sanpham3Sqlite;
