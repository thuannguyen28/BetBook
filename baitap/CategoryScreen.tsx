import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View, FlatList, TouchableOpacity, SafeAreaView, ActivityIndicator } from 'react-native';
import { useNavigation, useIsFocused } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from './AppNavigatorProduct';
import { fetchCategories, Category } from './database';

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

const CategoryScreen = () => {
  const navigation = useNavigation<NavigationProp>();
  const isFocused = useIsFocused();
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isFocused) {
      loadCategories();
    }
  }, [isFocused]);

  const loadCategories = async () => {
    try {
      const data = await fetchCategories();
      setCategories(data);
    } catch (error) {
      console.log('Error loading categories:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Danh mục sách</Text>
        <Text style={styles.headerSub}>Khám phá kho tàng tri thức</Text>
      </View>

      {loading ? (
        <ActivityIndicator color="#6C5CE7" style={{ marginTop: 50 }} />
      ) : (
        <FlatList
          data={categories}
          keyExtractor={item => item.id.toString()}
          numColumns={2}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={styles.card}
              onPress={() => navigation.navigate('CategoryDetail', { category: item })}
            >
              <Text style={styles.icon}>{item.icon || '📚'}</Text>
              <Text style={styles.name}>{item.name}</Text>
            </TouchableOpacity>
          )}
          contentContainerStyle={styles.list}
          ListEmptyComponent={<Text style={styles.empty}>Chưa có danh mục nào</Text>}
        />
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8F9FA' },
  header: { padding: 20, backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: '#eee' },
  headerTitle: { fontSize: 24, fontWeight: 'bold', color: '#2D3436' },
  headerSub: { fontSize: 14, color: '#95A5A6', marginTop: 5 },
  list: { padding: 10 },
  card: {
    flex: 1,
    backgroundColor: '#fff',
    margin: 8,
    padding: 25,
    borderRadius: 20,
    alignItems: 'center',
    elevation: 4,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 10
  },
  icon: { fontSize: 40, marginBottom: 10 },
  name: { fontWeight: 'bold', fontSize: 16, color: '#2D3436', textAlign: 'center' },
  empty: { textAlign: 'center', marginTop: 50, color: '#95A5A6' }
});

export default CategoryScreen;
