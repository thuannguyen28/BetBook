import React from 'react';
import {StyleSheet, Text, View, TouchableOpacity} from 'react-native';

interface LightControlProps {
  isOn: boolean;
  brightness: number;
  toggleLight: () => void;
  increaseBrightness: () => void;
  decreaseBrightness: () => void;
}

const LightControl = ({
  isOn,
  brightness,
  toggleLight,
  increaseBrightness,
  decreaseBrightness,
}: LightControlProps) => {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>===== COMPONENT CON =====</Text>

      <View style={styles.infoBox}>
        <Text style={styles.infoText}>Trạng thái nhận được: </Text>
        <Text style={[styles.statusText, {color: isOn ? '#28a745' : '#dc3545'}]}>
          {isOn ? 'BẬT' : 'TẮT'}
        </Text>
      </View>

      <View style={styles.infoBox}>
        <Text style={styles.infoText}>Độ sáng nhận được: </Text>
        <Text style={styles.brightnessText}>{brightness}%</Text>
      </View>

      <View style={styles.buttonContainer}>
        <TouchableOpacity
          style={[styles.button, {backgroundColor: isOn ? '#dc3545' : '#28a745'}]}
          onPress={toggleLight}
        >
          <Text style={styles.buttonText}>{isOn ? 'Tắt đèn' : 'Bật đèn'}</Text>
        </TouchableOpacity>

        <View style={styles.adjustContainer}>
          <TouchableOpacity
            style={[styles.adjustButton, (!isOn || brightness <= 0) && styles.disabledButton]}
            onPress={decreaseBrightness}
            disabled={!isOn || brightness <= 0}
          >
            <Text style={styles.buttonText}>Giảm sáng</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.adjustButton, (!isOn || brightness >= 100) && styles.disabledButton]}
            onPress={increaseBrightness}
            disabled={!isOn || brightness >= 100}
          >
            <Text style={styles.buttonText}>Tăng sáng</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 20,
    borderWidth: 2,
    borderColor: '#007AFF',
    borderRadius: 15,
    backgroundColor: '#f9f9f9',
    marginTop: 20,
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#007AFF',
    textAlign: 'center',
    marginBottom: 15,
  },
  infoBox: {
    flexDirection: 'row',
    marginBottom: 10,
    alignItems: 'center',
  },
  infoText: {
    fontSize: 16,
    color: '#333',
  },
  statusText: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  brightnessText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#007AFF',
  },
  buttonContainer: {
    marginTop: 15,
  },
  button: {
    padding: 12,
    borderRadius: 10,
    alignItems: 'center',
    marginBottom: 10,
  },
  adjustContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  adjustButton: {
    backgroundColor: '#17a2b8',
    padding: 12,
    borderRadius: 10,
    width: '48%',
    alignItems: 'center',
  },
  disabledButton: {
    backgroundColor: '#ccc',
  },
  buttonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
  },
});

export default LightControl;
