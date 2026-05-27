import React, {useState} from 'react';
import {View, Text, StyleSheet, SafeAreaView, ScrollView} from 'react-native';
import LightControl from './LightControl';

const ParentControl = () => {
  // 1. Quản lý trạng thái bằng useState
  const [isOn, setIsOn] = useState(false);
  const [brightness, setBrightness] = useState(50);

  // 2. Các hàm xử lý (Callback functions)
  const toggleLight = () => {
    setIsOn(!isOn);
  };

  const increaseBrightness = () => {
    if (isOn && brightness < 100) {
      setBrightness(prev => Math.min(prev + 10, 100));
    }
  };

  const decreaseBrightness = () => {
    if (isOn && brightness > 0) {
      setBrightness(prev => Math.max(prev - 10, 0));
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.parentBox}>
          <Text style={styles.header}>===== COMPONENT CHA =====</Text>

          <View style={styles.statusRow}>
            <Text style={styles.label}>Trạng thái đèn:</Text>
            <Text style={[styles.value, {color: isOn ? 'green' : 'red'}]}>
              {isOn ? 'Đang Bật' : 'Đang Tắt'}
            </Text>
          </View>

          <View style={styles.statusRow}>
            <Text style={styles.label}>Độ sáng hiện tại:</Text>
            <Text style={styles.value}>{brightness}%</Text>
          </View>

          {/* 3. Truyền dữ liệu và callback xuống component con bằng props */}
          <LightControl
            isOn={isOn}
            brightness={brightness}
            toggleLight={toggleLight}
            increaseBrightness={increaseBrightness}
            decreaseBrightness={decreaseBrightness}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#f5f6fa',
  },
  container: {
    padding: 20,
  },
  parentBox: {
    padding: 20,
    borderWidth: 2,
    borderColor: '#2ecc71',
    borderRadius: 15,
    backgroundColor: '#fff',
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.1,
    shadowRadius: 5,
    elevation: 3,
  },
  header: {
    fontSize: 20,
    fontWeight: 'bold',
    textAlign: 'center',
    color: '#27ae60',
    marginBottom: 20,
  },
  statusRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
    paddingHorizontal: 10,
  },
  label: {
    fontSize: 16,
    color: '#34495e',
  },
  value: {
    fontSize: 17,
    fontWeight: 'bold',
  },
});

export default ParentControl;
