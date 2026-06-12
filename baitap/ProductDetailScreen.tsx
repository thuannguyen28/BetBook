import React, { useState, useEffect } from 'react';
import { StyleSheet, Text, Image, ScrollView, View, TouchableOpacity, Alert, ActivityIndicator, SafeAreaView } from 'react-native';
import { RouteProp, useRoute, useNavigation } from '@react-navigation/native';
import { RootStackParamList } from './AppNavigatorProduct';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useCart } from './CartContext';
import { useUser } from './UserContext';
import { toggleFavorite, isFavorite as checkIsFavorite, updateProductRating, getImageSource } from './database';


type ProductDetailRouteProp = RouteProp<RootStackParamList, 'ProductDetail'>;
type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

const ProductDetailScreen = () => {
  const route = useRoute<ProductDetailRouteProp>();
  const navigation = useNavigation<NavigationProp>();
  const { product: initialProduct } = route.params;
  const { addToCart } = useCart();
  const { user } = useUser();

  const [product, setProduct] = useState(initialProduct);
  const [isFav, setIsFav] = useState(false);
  const [userRating, setUserRating] = useState(0);
  const [isRating, setIsRating] = useState(false);

  useEffect(() => {
    if (user) {
      checkFavStatus();
    }
  }, [user]);

  const checkFavStatus = async () => {
    const status = await checkIsFavorite(user!.id, product.id);
    setIsFav(status);
  };

  const handleToggleFavorite = async () => {
    if (!user) {
      Alert.alert('Yêu cầu đăng nhập', 'Vui lòng đăng nhập để yêu thích sách');
      navigation.navigate('Login');
      return;
    }
    const newStatus = await toggleFavorite(user.id, product.id);
    setIsFav(newStatus);
  };

  const handleRate = async (star: number) => {
    if (!user) {
        Alert.alert('Thông báo', 'Vui lòng đăng nhập để đánh giá');
        return;
    }
    setUserRating(star);
    setIsRating(true);
    try {
        await updateProductRating(product.id, star);
        Alert.alert('Cảm ơn', `Bạn đã đánh giá ${star} sao cho cuốn sách này!`);
        // Trong thực tế bạn nên fetch lại product từ DB ở đây để cập nhật rating trung bình mới
    } catch (error) {
        console.log(error);
    } finally {
        setIsRating(false);
    }
  };

  // Đã sử dụng getImageSource từ database.ts


  return (
    <SafeAreaView style={{flex: 1, backgroundColor: '#fff'}}>
        <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        <View style={styles.card}>
            <View style={styles.imageContainer}>
            <Image source={getImageSource(product.img)} style={styles.image} resizeMode="contain" />
            <TouchableOpacity style={styles.favoriteBtn} onPress={handleToggleFavorite}>
                <Text style={{ fontSize: 24 }}>{isFav ? '❤️' : '🤍'}</Text>
            </TouchableOpacity>
            </View>

            <View style={styles.info}>
            <Text style={styles.name}>{product.name}</Text>
            <Text style={styles.author}>{product.author || 'Tác giả đang cập nhật'}</Text>

            <View style={styles.ratingRow}>
                <Text style={styles.starText}>⭐ {product.rating || 0}</Text>
                <Text style={styles.ratingCount}>({product.ratingCount || 0} đánh giá)</Text>
            </View>

            <Text style={styles.price}>{product.price.toLocaleString()} đ</Text>

            <TouchableOpacity style={styles.addBtn} onPress={() => {
                addToCart(product);
                Alert.alert('Thành công', 'Đã thêm vào giỏ hàng');
            }}>
                <Text style={styles.addBtnText}>🛒 THÊM VÀO GIỎ HÀNG</Text>
            </TouchableOpacity>

            <View style={styles.divider} />

            {/* PHẦN ĐÁNH GIÁ CỦA BẠN */}
            <Text style={styles.label}>Đánh giá của bạn:</Text>
            <View style={styles.starsRow}>
                {[1, 2, 3, 4, 5].map((star) => (
                    <TouchableOpacity key={star} onPress={() => handleRate(star)}>
                        <Text style={{fontSize: 30, marginRight: 10}}>
                            {star <= userRating ? '⭐' : '☆'}
                        </Text>
                    </TouchableOpacity>
                ))}
                {isRating && <ActivityIndicator size="small" color="#6C5CE7" />}
            </View>

            <View style={styles.divider} />
            <Text style={styles.label}>Mô tả sản phẩm:</Text>
            <Text style={styles.description}>
                {product.description || 'Nội dung cuốn sách đang được cập nhật. Đây là tác phẩm đáng đọc dành cho những ai yêu thích tri thức.'}
            </Text>
            </View>
        </View>
        </ScrollView>
    </SafeAreaView>
  );
};

// Removed duplicate import or misplaced code

const styles = StyleSheet.create({
  container: { padding: 16, backgroundColor: '#F8F9FA' },
  card: { backgroundColor: '#fff', borderRadius: 25, overflow: 'hidden', elevation: 5, shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 10 },
  imageContainer: { width: '100%', height: 380, backgroundColor: '#fff', justifyContent: 'center' },
  image: { width: '100%', height: '90%' },
  favoriteBtn: { position: 'absolute', top: 20, right: 20, backgroundColor: 'rgba(255,255,255,0.9)', padding: 12, borderRadius: 30, elevation: 5 },
  info: { padding: 25 },
  name: { fontSize: 26, fontWeight: 'bold', color: '#2D3436' },
  author: { fontSize: 16, color: '#636E72', marginTop: 5, fontStyle: 'italic' },
  ratingRow: { flexDirection: 'row', alignItems: 'center', marginTop: 12 },
  starText: { fontSize: 18, fontWeight: 'bold', color: '#F1C40F' },
  ratingCount: { fontSize: 14, color: '#95A5A6', marginLeft: 10 },
  price: { fontSize: 26, color: '#E74C3C', fontWeight: '900', marginVertical: 20 },
  addBtn: { backgroundColor: '#6C5CE7', paddingVertical: 18, borderRadius: 15, alignItems: 'center', elevation: 4 },
  addBtnText: { color: '#fff', fontWeight: 'bold', fontSize: 16, letterSpacing: 1 },
  divider: { height: 1, backgroundColor: '#F1F2F6', marginVertical: 25 },
  label: { fontSize: 16, fontWeight: 'bold', color: '#2D3436', marginBottom: 12 },
  starsRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 5 },
  description: { fontSize: 15, color: '#636E72', lineHeight: 24, textAlign: 'justify' },
});

export default ProductDetailScreen;
