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

const Baitap2 = () => {
  const [numA, setNumA] = useState('');
  const [numB, setNumB] = useState('');
  const [selectedOp, setSelectedOp] = useState('cong');
  const [result, setResult] = useState('');

  const operations = [
    {id: 'cong', label: 'Cộng (+)'},
    {id: 'tru', label: 'Trừ (-)'},
    {id: 'nhan', label: 'Nhân (*)'},
    {id: 'chia', label: 'Chia (/)'},
  ];

  const handleCalculate = () => {
    const a = parseFloat(numA);
    const b = parseFloat(numB);

    if (isNaN(a) || isNaN(b)) {
      setResult('Vui lòng nhập số hợp lệ');
      return;
    }

    switch (selectedOp) {
      case 'cong':
        setResult(`Kết quả: ${a + b}`);
        break;
      case 'tru':
        setResult(`Kết quả: ${a - b}`);
        break;
      case 'nhan':
        setResult(`Kết quả: ${a * b}`);
        break;
      case 'chia':
        if (b === 0) {
          setResult('Lỗi: Chia cho 0');
        } else {
          setResult(`Kết quả: ${(a / b).toFixed(2)}`);
        }
        break;
      default:
        break;
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContainer}>
        <Text style={styles.header}>Bài tập 2: Radio Button Calculator</Text>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Số a:</Text>
          <TextInput
            style={styles.input}
            placeholder="Nhập số a"
            keyboardType="numeric"
            value={numA}
            onChangeText={setNumA}
            autoCorrect={false}
            spellCheck={false}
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
            autoCorrect={false}
            spellCheck={false}
          />
        </View>

        <Text style={styles.label}>Chọn phép tính:</Text>
        <View style={styles.radioContainer}>
          {operations.map((op) => (
            <TouchableOpacity
              key={op.id}
              style={styles.radioButton}
              onPress={() => setSelectedOp(op.id)}>
              <View style={styles.radioCircle}>
                {selectedOp === op.id && <View style={styles.selectedRb} />}
              </View>
              <Text style={styles.radioLabel}>{op.label}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <TouchableOpacity style={styles.calculateBtn} onPress={handleCalculate}>
          <Text style={styles.calculateBtnText}>Tính toán</Text>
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
    marginBottom: 10,
    fontWeight: '600',
    color: 'black',
  },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    backgroundColor: '#f9f9f9',
    color: 'black',
  },
  radioContainer: {
    marginBottom: 20,
  },
  radioButton: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  radioCircle: {
    height: 24,
    width: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#007AFF',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  selectedRb: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#007AFF',
  },
  radioLabel: {
    fontSize: 16,
    color: '#333',
  },
  calculateBtn: {
    backgroundColor: '#007AFF',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 10,
  },
  calculateBtnText: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
  },
  resultBox: {
    marginTop: 30,
    padding: 20,
    backgroundColor: '#e7f3ff',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#b8daff',
    alignItems: 'center',
  },
  resultText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#004085',
  },
});

export default Baitap2;
