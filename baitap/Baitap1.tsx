import React, {useState} from 'react';
import {
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  SafeAreaView,
  ScrollView,
} from 'react-native';

const Baitap1 = () => {
  const [numA, setNumA] = useState('');
  const [numB, setNumB] = useState('');
  const [result, setResult] = useState('');

  const calculate = (operation: string) => {
    const a = parseFloat(numA);
    const b = parseFloat(numB);

    if (isNaN(a) || isNaN(b)) {
      setResult('Vui lòng nhập số hợp lệ');
      return;
    }

    switch (operation) {
      case 'cong':
        setResult(`Kết quả cộng: ${a + b}`);
        break;
      case 'tru':
        setResult(`Kết quả trừ: ${a - b}`);
        break;
      case 'nhan':
        setResult(`Kết quả nhân: ${a * b}`);
        break;
      case 'chia':
        if (b === 0) {
          setResult('Không thể chia cho 0');
        } else {
          setResult(`Kết quả chia: ${(a / b).toFixed(2)}`);
        }
        break;
      case 'sosanh':
        if (a > b) setResult(`${a} lớn hơn ${b}`);
        else if (a < b) setResult(`${a} nhỏ hơn ${b}`);
        else setResult(`${a} bằng ${b}`);
        break;
      default:
        break;
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContainer}>
        <Text style={styles.header}>Bài tập 1: Tính toán & So sánh</Text>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Số a:</Text>
          <TextInput
            style={styles.input}
            placeholder="Nhập số a"
            keyboardType="numeric"
            value={numA}
            onChangeText={setNumA}
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Số b:</Text>
          <TextInput
            style={styles.input}
            placeholder="Nhập số b"
            keyboardType="numeric"
            value={numB}
            onChangeText={setNumB}
          />
        </View>

        <View style={styles.buttonRow}>
          <TouchableOpacity style={styles.button} onPress={() => calculate('cong')}>
            <Text style={styles.buttonText}>Cộng (+)</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.button} onPress={() => calculate('tru')}>
            <Text style={styles.buttonText}>Trừ (-)</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.buttonRow}>
          <TouchableOpacity style={[styles.button, styles.btnNhan]} onPress={() => calculate('nhan')}>
            <Text style={styles.buttonText}>Nhân (*)</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.button, styles.btnChia]} onPress={() => calculate('chia')}>
            <Text style={styles.buttonText}>Chia (/)</Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity style={styles.compareBtn} onPress={() => calculate('sosanh')}>
          <Text style={styles.buttonText}>So sánh (a vs b)</Text>
        </TouchableOpacity>

        {result !== '' && (
          <View style={styles.resultBox}>
            <Text style={styles.resultText}>{result}</Text>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  scrollContainer: {
    padding: 20,
  },
  header: {
    fontSize: 22,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 30,
    color: '#333',
  },
  inputGroup: {
    marginBottom: 15,
  },
  label: {
    fontSize: 16,
    marginBottom: 5,
    fontWeight: '600',
  },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    backgroundColor: '#f9f9f9',
  },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  button: {
    flex: 0.48,
    backgroundColor: '#007AFF',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
  },
  btnNhan: {
    backgroundColor: '#4CD964',
  },
  btnChia: {
    backgroundColor: '#FF9500',
  },
  compareBtn: {
    backgroundColor: '#5856D6',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 5,
  },
  buttonText: {
    color: '#white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  resultBox: {
    marginTop: 30,
    padding: 20,
    backgroundColor: '#f0f0f0',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#ddd',
    alignItems: 'center',
  },
  resultText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#d9534f',
  },
});

export default Baitap1;
