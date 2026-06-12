import React, { useState } from 'react';
import { StyleSheet, Text, View, TouchableOpacity, SafeAreaView, ScrollView } from 'react-native';
import { useNavigation } from '@react-navigation/native';

const PRICE_RANGES = [
  { id: '1', label: '< 100.000 đ', min: 0, max: 100000 },
  { id: '2', label: '100.000 - 200.000 đ', min: 100000, max: 200000 },
  { id: '3', label: '> 200.000 đ', min: 200000, max: 10000000 },
];

const FilterScreen = () => {
  const navigation = useNavigation();
  const [selectedRange, setSelectedRange] = useState<string | null>(null);

  const handleApply = () => {
    const range = PRICE_RANGES.find(r => r.id === selectedRange);
    (navigation as any).navigate('Search', { 
      priceRange: range ? { min: range.min, max: range.max } : null 
    });
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>Bộ lọc sách</Text>

        <View style={styles.section}>
          <Text style={styles.label}>Khoảng giá</Text>
          <View style={styles.optionsRow}>
            {PRICE_RANGES.map((range) => (
              <TouchableOpacity
                key={range.id}
                style={[
                  styles.option,
                  selectedRange === range.id && styles.optionSelected
                ]}
                onPress={() => setSelectedRange(range.id)}
              >
                <Text style={[
                  styles.optionText,
                  selectedRange === range.id && styles.optionTextSelected
                ]}>
                  {range.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={styles.footer}>
          <TouchableOpacity style={styles.resetBtn} onPress={() => setSelectedRange(null)}>
            <Text style={styles.resetBtnText}>Thiết lập lại</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.applyBtn} onPress={handleApply}>
            <Text style={styles.applyBtnText}>Áp dụng</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  content: { padding: 20 },
  title: { fontSize: 24, fontWeight: 'bold', marginBottom: 30, color: '#333' },
  section: { marginBottom: 30 },
  label: { fontSize: 18, fontWeight: 'bold', marginBottom: 15, color: '#555' },
  optionsRow: { flexDirection: 'row', flexWrap: 'wrap' },
  option: {
    paddingHorizontal: 15,
    paddingVertical: 10,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#ddd',
    marginRight: 10,
    marginBottom: 10,
  },
  optionSelected: {
    backgroundColor: '#28a',
    borderColor: '#28a',
  },
  optionText: { color: '#666' },
  optionTextSelected: { color: '#fff', fontWeight: 'bold' },
  footer: {
    flexDirection: 'row',
    marginTop: 50,
    justifyContent: 'space-between'
  },
  resetBtn: {
    flex: 0.45,
    padding: 15,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#ccc',
    alignItems: 'center'
  },
  resetBtnText: { color: '#666', fontWeight: 'bold' },
  applyBtn: {
    flex: 0.45,
    backgroundColor: '#28a',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center'
  },
  applyBtnText: { color: '#fff', fontWeight: 'bold' }
});

export default FilterScreen;
