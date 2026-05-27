import React from 'react';
import {View, Text, TouchableOpacity, StyleSheet, Image} from 'react-native';

interface LightControlProps {
  isOn: boolean;
  brightness: number;
  toggleLight: () => void;
  increaseBrightness: () => void;
  decreaseBrightness: () => void;
}

const LightControl: React.FC<LightControlProps> = ({
  isOn,
  brightness,
  toggleLight,
  increaseBrightness,
  decreaseBrightness,
}) => {
  return (
    <View style={styles.container}>
      <Text style={styles.header}>===== COMPONENT CON =====</Text>

      <View style={styles.infoContainer}>
        <Text style={styles.label}>Trạng thái nhận được:</Text>
        <Text style={[styles.value, {color: isOn ? 'green' : 'red'}]}>
          {isOn ? 'Đang Bật' : 'Đang Tắt'}
        </Text>
      </View>

      <View style={styles.infoContainer}>
        <Text style={styles.label}>Độ sáng nhận được:</Text>
        <Text style={styles.value}>{brightness}%</Text>
      </View>

      <View style={styles.imageContainer}>
        {isOn ? (
           <Image
            source={{uri: 'https://cdn-icons-png.flaticon.com/512/702/702797.png'}}
            style={styles.lightImage}
          />
        ) : (
          <Image
            source={{uri: 'https://cdn-icons-png.flaticon.com/512/702/702814.png'}}
            style={styles.lightImage}
          />
        )}
      </View>

      <View style={styles.buttonGroup}>
        <TouchableOpacity style={[styles.button, styles.toggleBtn]} onPress={toggleLight}>
          <Text style={styles.btnText}>{isOn ? 'TẮT ĐÈN' : 'BẬT ĐÈN'}</Text>
        </TouchableOpacity>

        <View style={styles.brightnessControls}>
          <TouchableOpacity
            style={[styles.button, styles.adjustBtn, (!isOn || brightness <= 0) && styles.disabledBtn]}
            onPress={decreaseBrightness}
            disabled={!isOn || brightness <= 0}
          >
            <Text style={styles.btnText}>GIẢM</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.button, styles.adjustBtn, (!isOn || brightness >= 100) && styles.disabledBtn]}
            onPress={increaseBrightness}
            disabled={!isOn || brightness >= 100}
          >
            <Text style={styles.btnText}>TĂNG</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginTop: 20,
    padding: 15,
    borderWidth: 2,
    borderColor: '#3498db',
    borderRadius: 10,
    backgroundColor: '#ebf5fb',
  },
  header: {
    fontSize: 18,
    fontWeight: 'bold',
    textAlign: 'center',
    color: '#2980b9',
    marginBottom: 15,
  },
  infoContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
  },
  value: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  imageContainer: {
    alignItems: 'center',
    marginVertical: 20,
  },
  lightImage: {
    width: 100,
    height: 100,
  },
  buttonGroup: {
    marginTop: 10,
  },
  button: {
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 10,
  },
  toggleBtn: {
    backgroundColor: '#2c3e50',
  },
  brightnessControls: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  adjustBtn: {
    backgroundColor: '#f39c12',
    width: '48%',
  },
  disabledBtn: {
    backgroundColor: '#bdc3c7',
  },
  btnText: {
    color: '#fff',
    fontWeight: 'bold',
  },
});

export default LightControl;
