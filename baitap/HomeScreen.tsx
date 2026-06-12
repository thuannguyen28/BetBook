import React, { useEffect, useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  Image,
  TouchableOpacity,
  TextInput,
  SafeAreaView,
  FlatList,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { useNavigation, useIsFocused } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from './AppNavigatorProduct';
import { fetchCategories, fetchProducts, Category, Product, getImageSource } from './database';

import { useCart } from './CartContext';
import { useUser } from './UserContext';

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

const HomeScreen = () => {
  const navigation = useNavigation<NavigationProp>();
  const isFocused = useIsFocused();
  const { addToCart } = useCart();
  const { user } = useUser();

  const [categories, setCategories] = useState<Category[]>([]);
  const [featuredProducts, setFeaturedProducts] = useState<Product[]>([]);
  const [newProducts, setNewProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isFocused) {
      loadHomeData();
    }
  }, [isFocused]);

  const loadHomeData = async () => {
    try {
      const cats = await fetchCategories();
      const allProds = await fetchProducts();
      setCategories(cats);
      // Lấy ngẫu nhiên hoặc theo tiêu chí làm sách nổi bật
      setFeaturedProducts(allProds.slice(0, 5));
      setNewProducts(allProds.slice().reverse().slice(0, 10));
    } catch (error) {
      console.log('Error loading home data:', error);
    } finally {
      setLoading(false);
    }
  };

  // Đã chuyển getImageSource vào database.ts để dùng chung


  const renderCategory = ({ item }: { item: Category }) => (
    <TouchableOpacity
      style={styles.categoryItem}
      onPress={() => navigation.navigate('CategoryDetail', { category: item })}
    >
      <View style={styles.categoryIcon}>
        <Text style={{fontSize: 24}}>{item.icon || '📖'}</Text>
      </View>
      <Text style={styles.categoryName}>{item.name}</Text>
    </TouchableOpacity>
  );

  const renderBook = ({ item }: { item: Product }) => (
    <TouchableOpacity
        style={styles.bookCard}
        onPress={() => navigation.navigate('ProductDetail', { product: item })}
    >
      <Image
        source={getImageSource(item.img)}
        style={styles.bookImage}
      />
      <Text style={styles.bookTitle} numberOfLines={2}>{item.name}</Text>
      <Text style={styles.bookAuthor}>{item.author || 'Tác giả'}</Text>
      <Text style={styles.bookPrice}>{item.price.toLocaleString()} đ</Text>
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <View style={{flex: 1, justifyContent: 'center', alignItems: 'center'}}>
        <ActivityIndicator size="large" color="#2e67ff" />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header User Info & Search */}
        <View style={styles.header}>
          <View style={{flex: 1}}>
            <Text style={styles.welcome}>Chào mừng,</Text>
            <Text style={styles.userName}>{user ? user.fullName : 'Khách'}</Text>
          </View>
          <TouchableOpacity style={styles.filterIcon} onPress={() => navigation.navigate('Filter')}>
             <Text style={{fontSize: 18}}>⚙️</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.searchSection}>
          <TouchableOpacity
            style={styles.searchBar}
            onPress={() => navigation.navigate('Search')}
          >
            <Text style={{marginRight: 10}}>🔍</Text>
            <Text style={{color: '#999'}}>Tìm sách, tác giả...</Text>
          </TouchableOpacity>
        </View>

        {/* Banner Section */}
        <View style={styles.bannerContainer}>
          <View style={styles.banner}>
            <View style={styles.bannerText}>
              <Text style={styles.bannerSub}>GIẢM GIÁ ĐẾN 40%</Text>
              <Text style={styles.bannerTitle}>Ngày Hội Đọc Sách</Text>
              <TouchableOpacity style={styles.bannerBtn}>
                <Text style={styles.bannerBtnText}>Mua ngay</Text>
              </TouchableOpacity>
            </View>
            <Text style={{fontSize: 80}}>📚</Text>
          </View>
        </View>

        {/* Categories Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Danh mục sách</Text>
          <FlatList
            data={categories}
            horizontal
            showsHorizontalScrollIndicator={false}
            keyExtractor={(item) => item.id.toString()}
            renderItem={renderCategory}
          />
        </View>

        {/* Featured Section */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Sách nổi bật</Text>
            <TouchableOpacity onPress={() => navigation.navigate('Search')}>
              <Text style={styles.seeMore}>Tất cả ›</Text>
            </TouchableOpacity>
          </View>
          <FlatList
            data={featuredProducts}
            horizontal
            showsHorizontalScrollIndicator={false}
            keyExtractor={(item) => item.id.toString()}
            renderItem={renderBook}
          />
        </View>

        {/* New Arrivals Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Sách mới nhất</Text>
          {newProducts.map(book => (
            <TouchableOpacity
              key={book.id}
              style={styles.newBookRow}
              onPress={() => navigation.navigate('ProductDetail', { product: book })}
            >
                <Image
                  source={getImageSource(book.img)}
                  style={styles.newBookImg}
                />
                <View style={styles.newBookInfo}>
                    <Text style={styles.newBookTitle}>{book.name}</Text>
                    <Text style={styles.newBookAuthor}>{book.author || 'Đang cập nhật'}</Text>
                    <Text style={styles.newBookPrice}>{book.price.toLocaleString()} đ</Text>
                </View>
                <TouchableOpacity
                  style={styles.addBtn}
                  onPress={() => {
                    addToCart(book);
                    Alert.alert('Thành công', 'Đã thêm vào giỏ hàng');
                  }}
                >
                  <Text style={{color: '#fff', fontWeight: 'bold'}}>+</Text>
                </TouchableOpacity>
            </TouchableOpacity>
          ))}
        </View>

        <View style={{height: 30}} />
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC' },
  header: { 
    flexDirection: 'row', 
    padding: 25, 
    paddingTop: 40,
    alignItems: 'center', 
    justifyContent: 'space-between',
    backgroundColor: '#fff',
    borderBottomLeftRadius: 45,
    borderBottomRightRadius: 45,
    elevation: 15,
    shadowColor: '#2e67ff',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.1,
    shadowRadius: 25,
    zIndex: 50,
  },
  welcome: { fontSize: 13, color: '#64748B', fontWeight: '800', textTransform: 'uppercase', letterSpacing: 2 },
  userName: { fontSize: 28, fontWeight: '900', color: '#0F172A', marginTop: 5, letterSpacing: -0.5 },
  searchSection: { paddingHorizontal: 25, marginTop: -30, zIndex: 60 },
  searchBar: { 
    flexDirection: 'row', 
    backgroundColor: '#fff', 
    borderRadius: 24, 
    paddingHorizontal: 25, 
    height: 65, 
    alignItems: 'center',
    elevation: 20,
    shadowColor: '#2e67ff',
    shadowOffset: { width: 0, height: 15 },
    shadowOpacity: 0.25,
    shadowRadius: 30,
    borderWidth: 1,
    borderColor: 'rgba(99, 102, 241, 0.05)',
  },
  filterIcon: { 
    padding: 14, 
    backgroundColor: '#F8FAFC', 
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#F1F5F9',
  },
  bannerContainer: { padding: 25, paddingTop: 20 },
  banner: { 
    backgroundColor: '#2e67ff', 
    borderRadius: 35, 
    padding: 35, 
    flexDirection: 'row', 
    alignItems: 'center', 
    justifyContent: 'space-between', 
    elevation: 20,
    shadowColor: '#2e67ff',
    shadowOffset: { width: 0, height: 20 },
    shadowOpacity: 0.4,
    shadowRadius: 40,
  },
  bannerText: { flex: 1 },
  bannerSub: { color: '#FDE047', fontWeight: '900', fontSize: 13, letterSpacing: 2.5 },
  bannerTitle: { color: '#fff', fontSize: 32, fontWeight: '900', marginVertical: 12, lineHeight: 40, letterSpacing: -0.5 },
  bannerBtn: { 
    backgroundColor: '#fff', 
    paddingHorizontal: 25, 
    paddingVertical: 14, 
    borderRadius: 18, 
    alignSelf: 'flex-start', 
    marginTop: 20,
    elevation: 5,
  },
  bannerBtnText: { color: '#2e67ff', fontWeight: '900', fontSize: 15 },
  section: { marginTop: 40, paddingLeft: 25 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', paddingRight: 30, alignItems: 'center', marginBottom: 25 },
  sectionTitle: { fontSize: 24, fontWeight: '900', color: '#0F172A', letterSpacing: -1 },
  seeMore: { color: '#2e67ff', fontWeight: '800', fontSize: 16 },
  categoryItem: { alignItems: 'center', marginRight: 28 },
  categoryIcon: { 
    width: 80, 
    height: 80, 
    backgroundColor: '#fff', 
    borderRadius: 28, 
    justifyContent: 'center', 
    alignItems: 'center', 
    marginBottom: 15, 
    elevation: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.1,
    shadowRadius: 15,
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.02)',
  },
  categoryName: { fontSize: 15, color: '#334155', fontWeight: '800' },
  bookCard: { 
    width: 175, 
    marginRight: 25, 
    backgroundColor: '#fff', 
    borderRadius: 32, 
    padding: 15, 
    elevation: 12, 
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 15 },
    shadowOpacity: 0.1,
    shadowRadius: 20,
  },
  bookImage: { width: '100%', height: 240, borderRadius: 24, backgroundColor: '#F1F5F9' },
  bookTitle: { fontSize: 16, fontWeight: '900', marginTop: 18, color: '#1E293B', height: 48, lineHeight: 24 },
  bookAuthor: { fontSize: 14, color: '#64748B', marginTop: 8, fontWeight: '700' },
  bookPrice: { fontSize: 20, fontWeight: '900', color: '#EF4444', marginTop: 12 },
  newBookRow: { 
    flexDirection: 'row', 
    marginBottom: 25, 
    marginRight: 25, 
    alignItems: 'center',
    backgroundColor: '#fff',
    padding: 20,
    borderRadius: 32,
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.08,
    shadowRadius: 15,
  },
  newBookImg: { width: 95, height: 135, borderRadius: 20 },
  newBookInfo: { flex: 1, marginLeft: 25 },
  newBookTitle: { fontSize: 19, fontWeight: '900', color: '#1E293B' },
  newBookAuthor: { fontSize: 15, color: '#64748B', marginTop: 6, fontWeight: '600' },
  newBookPrice: { fontSize: 21, fontWeight: '900', color: '#2e67ff', marginTop: 10 },
  addBtn: { 
    width: 52, 
    height: 52, 
    backgroundColor: '#2e67ff', 
    borderRadius: 20, 
    justifyContent: 'center', 
    alignItems: 'center', 
    elevation: 10,
    shadowColor: '#2e67ff',
    shadowOffset: { width: 0, height: 8},
    shadowOpacity: 0.4,
    shadowRadius: 15
  }
});

export default HomeScreen;
