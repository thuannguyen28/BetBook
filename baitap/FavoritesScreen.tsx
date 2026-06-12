import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View, FlatList, Image, TouchableOpacity, SafeAreaView, ActivityIndicator } from 'react-native';
import { useNavigation, useIsFocused } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from './AppNavigatorProduct';
import { useUser } from './UserContext';
import { fetchUserFavorites, toggleFavorite, Product } from './database';

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

const FavoritesScreen = () => {
  const navigation = useNavigation<NavigationProp>();
  const isFocused = useIsFocused();
  const { user } = useUser();
  const [favorites, setFavorites] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isFocused && user) {
      loadFavorites();
    }
  }, [isFocused, user]);

  const loadFavorites = async () => {
    try {
      const data = await fetchUserFavorites(user!.id);
      setFavorites(data);
    } catch (error) {
      console.log('Error loading favorites:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveFavorite = async (productId: number) => {
    if (user) {
      await toggleFavorite(user.id, productId);
      loadFavorites(); // Refresh lại danh sách
    }
  };

  const getImageSource = (img: string) => {
    if (img && (img.startsWith('file://') || img.startsWith('http'))) {
      return { uri: img };
    }
    return require('../assets/book_images/hinh1.jpg');
  };

  const renderItem = ({ item }: { item: Product }) => (
    <View style={styles.card}>
      <TouchableOpacity
        style={styles.contentRow}
        onPress={() => navigation.navigate('ProductDetail', { product: item })}
      >
        <Image source={getImageSource(item.img)} style={styles.image} />
        <View style={styles.info}>
          <Text style={styles.name} numberOfLines={1}>{item.name}</Text>
          <Text style={styles.author}>{item.author || 'Tác giả'}</Text>
          <Text style={styles.price}>{item.price.toLocaleString()} đ</Text>
        </View>
      </TouchableOpacity>
      <TouchableOpacity style={styles.heartBtn} onPress={() => handleRemoveFavorite(item.id)}>
        <Text style={{ fontSize: 20 }}>❤️</Text>
      </TouchableOpacity>
    </View>
  );

  if (!user) {
    return (
      <View style={styles.center}>
        <Text style={styles.msg}>Vui lòng đăng nhập để xem danh sách yêu thích</Text>
        <TouchableOpacity style={styles.loginBtn} onPress={() => navigation.navigate('Login')}>
          <Text style={styles.loginText}>Đăng nhập</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Sách yêu thích</Text>
        <Text style={styles.headerSub}>{favorites.length} cuốn sách</Text>
      </View>

      {loading ? (
        <ActivityIndicator color="#6C5CE7" style={{ marginTop: 50 }} />
      ) : (
        <FlatList
          data={favorites}
          keyExtractor={item => item.id.toString()}
          renderItem={renderItem}
          contentContainerStyle={styles.list}
          ListEmptyComponent={
            <View style={styles.emptyBox}>
              <Text style={{fontSize: 50, marginBottom: 20}}>🤍</Text>
              <Text style={styles.emptyText}>Danh sách yêu thích của bạn đang trống</Text>
            </View>
          }
        />
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8F9FA' },
  header: { padding: 20, backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: '#eee' },
  headerTitle: { fontSize: 22, fontWeight: 'bold', color: '#2D3436' },
  headerSub: { fontSize: 14, color: '#95A5A6', marginTop: 2 },
  list: { padding: 15 },
  card: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    marginBottom: 12,
    borderRadius: 15,
    padding: 10,
    alignItems: 'center',
    elevation: 3,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 5
  },
  contentRow: { flex: 1, flexDirection: 'row', alignItems: 'center' },
  image: { width: 60, height: 85, borderRadius: 8, backgroundColor: '#f1f1f1' },
  info: { flex: 1, marginLeft: 15 },
  name: { fontSize: 16, fontWeight: 'bold', color: '#2D3436' },
  author: { fontSize: 12, color: '#95A5A6', marginTop: 2 },
  price: { fontSize: 14, fontWeight: 'bold', color: '#E74C3C', marginTop: 5 },
  heartBtn: { padding: 10 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 },
  msg: { fontSize: 15, color: '#95A5A6', textAlign: 'center', marginBottom: 20 },
  loginBtn: { backgroundColor: '#6C5CE7', paddingHorizontal: 30, paddingVertical: 12, borderRadius: 10 },
  loginText: { color: '#fff', fontWeight: 'bold' },
  emptyBox: { alignItems: 'center', marginTop: 100 },
  emptyText: { color: '#B2BEC3', fontSize: 15 }
});

export default FavoritesScreen;
