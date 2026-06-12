import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View, FlatList, Image, TouchableOpacity, SafeAreaView, ActivityIndicator } from 'react-native';
import { RouteProp, useRoute, useNavigation } from '@react-navigation/native';
import { RootStackParamList } from './AppNavigatorProduct';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { fetchProductsByCategory, Product } from './database';

type CategoryDetailRouteProp = RouteProp<RootStackParamList, 'CategoryDetail'>;
type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

const CategoryDetailScreen = () => {
  const route = useRoute<CategoryDetailRouteProp>();
  const navigation = useNavigation<NavigationProp>();
  const { category } = route.params;
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadProducts();
  }, []);

  const loadProducts = async () => {
    try {
      const data = await fetchProductsByCategory(category.id);
      setProducts(data);
    } catch (error) {
      console.log('Error loading category products:', error);
    } finally {
      setLoading(false);
    }
  };

  const getImageSource = (img: string) => {
    if (img && (img.startsWith('file://') || img.startsWith('http'))) {
      return { uri: img };
    }
    return require('../assets/book_images/hinh1.jpg');
  };

  const renderItem = ({ item }: { item: Product }) => (
    <TouchableOpacity
      style={styles.card}
      onPress={() => navigation.navigate('ProductDetail', { product: item })}
    >
      <Image source={getImageSource(item.img)} style={styles.image} />
      <View style={styles.info}>
        <Text style={styles.name} numberOfLines={2}>{item.name}</Text>
        <Text style={styles.author}>{item.author || 'Đang cập nhật'}</Text>
        <Text style={styles.price}>{item.price.toLocaleString()} đ</Text>
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>{category.name}</Text>
        <Text style={styles.headerCount}>{products.length} cuốn sách</Text>
      </View>

      {loading ? (
        <ActivityIndicator color="#6C5CE7" style={{ marginTop: 50 }} />
      ) : (
        <FlatList
          data={products}
          keyExtractor={item => item.id.toString()}
          renderItem={renderItem}
          numColumns={2}
          contentContainerStyle={styles.list}
          ListEmptyComponent={<Text style={styles.empty}>Không có sách nào trong danh mục này</Text>}
        />
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8F9FA' },
  header: { padding: 20, backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: '#eee' },
  headerTitle: { fontSize: 24, fontWeight: 'bold', color: '#2D3436' },
  headerCount: { fontSize: 14, color: '#95A5A6', marginTop: 5 },
  list: { padding: 10 },
  card: {
    flex: 0.5,
    backgroundColor: '#fff',
    margin: 8,
    borderRadius: 15,
    elevation: 3,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 5,
    overflow: 'hidden'
  },
  image: { width: '100%', height: 180, backgroundColor: '#f1f1f1' },
  info: { padding: 12 },
  name: { fontSize: 14, fontWeight: 'bold', color: '#2D3436', height: 40 },
  author: { fontSize: 11, color: '#95A5A6', marginTop: 4 },
  price: { fontSize: 15, fontWeight: 'bold', color: '#E74C3C', marginTop: 8 },
  empty: { textAlign: 'center', marginTop: 50, color: '#95A5A6' }
});

export default CategoryDetailScreen;
