import React, { useState, useEffect } from 'react';
import { StyleSheet, Text, View, TextInput, FlatList, TouchableOpacity, Image, SafeAreaView, ActivityIndicator } from 'react-native';
import { useNavigation, useRoute, useIsFocused } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from './AppNavigatorProduct';
import { searchProductsByNameOrCategory, Product } from './database';

type NavigationProp = NativeStackNavigationProp<RootStackParamList, 'Search'>;

const SearchScreen = () => {
  const [keyword, setKeyword] = useState('');
  const [results, setResults] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);

  const navigation = useNavigation<NavigationProp>();
  const route = useRoute<any>();
  const isFocused = useIsFocused();

  // Lấy điều kiện lọc từ màn hình Filter nếu có
  const filterRange = route.params?.priceRange;

  useEffect(() => {
    handleSearch(keyword);
  }, [keyword, filterRange, isFocused]);

  const handleSearch = async (text: string) => {
    setLoading(true);
    try {
      let data = await searchProductsByNameOrCategory(text);

      // Áp dụng bộ lọc giá nếu có
      if (filterRange) {
        data = data.filter(p => p.price >= filterRange.min && p.price <= filterRange.max);
      }

      setResults(data);
    } catch (error) {
      console.log('Search error:', error);
    } finally {
      setLoading(false);
    }
  };

  const getImageSource = (img: string) => {
    if (img && (img.startsWith('file://') || img.startsWith('http'))) {
      return { uri: img };
    }
    return { uri: 'https://via.placeholder.com/150' };
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <View style={styles.searchBar}>
          <Text style={{fontSize: 18}}>🔍</Text>
          <TextInput
            placeholder="Tìm tên sách, tác giả..."
            style={styles.input}
            value={keyword}
            onChangeText={setKeyword}
          />
          <TouchableOpacity onPress={() => navigation.navigate('Filter')}>
             <Text style={styles.filterTag}>{filterRange ? 'Đã lọc ⚙️' : 'Lọc'}</Text>
          </TouchableOpacity>
        </View>
      </View>

      {loading ? (
        <ActivityIndicator color="#6C5CE7" style={{marginTop: 50}} />
      ) : (
        <FlatList
          data={results}
          keyExtractor={item => item.id.toString()}
          renderItem={({item}) => (
            <TouchableOpacity
                style={styles.item}
                onPress={() => navigation.navigate('ProductDetail', { product: item })}
            >
              <Image source={getImageSource(item.img)} style={styles.img} />
              <View style={styles.info}>
                <Text style={styles.title} numberOfLines={1}>{item.name}</Text>
                <Text style={styles.author}>{item.author || 'Tác giả'}</Text>
                <Text style={styles.price}>{item.price.toLocaleString()} đ</Text>
              </View>
              <Text style={styles.arrow}>›</Text>
            </TouchableOpacity>
          )}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
                <Text style={styles.emptyText}>Không tìm thấy cuốn sách nào phù hợp</Text>
                {filterRange && (
                    <TouchableOpacity onPress={() => navigation.setParams({ priceRange: null })}>
                        <Text style={{color: '#6C5CE7', marginTop: 10}}>Xóa bộ lọc giá</Text>
                    </TouchableOpacity>
                )}
            </View>
          }
        />
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  header: { padding: 15, borderBottomWidth: 1, borderBottomColor: '#f1f1f1' },
  searchBar: { flexDirection: 'row', backgroundColor: '#f8f9fa', borderRadius: 12, paddingHorizontal: 15, height: 50, alignItems: 'center', borderWidth: 1, borderColor: '#eee' },
  input: { flex: 1, marginLeft: 10, fontSize: 16, color: '#333' },
  filterTag: { color: '#6C5CE7', fontWeight: 'bold', marginLeft: 10 },
  item: { flexDirection: 'row', padding: 15, borderBottomWidth: 1, borderBottomColor: '#f8f9fa', alignItems: 'center' },
  img: { width: 55, height: 80, borderRadius: 8, backgroundColor: '#f1f1f1' },
  info: { flex: 1, marginLeft: 15 },
  title: { fontWeight: 'bold', fontSize: 16, color: '#2d3436' },
  author: { color: '#95a5a6', fontSize: 13, marginTop: 4 },
  price: { color: '#e74c3c', fontWeight: 'bold', marginTop: 8 },
  arrow: { fontSize: 24, color: '#dfe6e9' },
  emptyContainer: { alignItems: 'center', marginTop: 100 },
  emptyText: { color: '#b2bec3', fontSize: 14 }
});

export default SearchScreen;
