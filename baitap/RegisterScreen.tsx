import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  TouchableOpacity,
  SafeAreaView,
  Alert,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from './AppNavigatorProduct';
import { registerUser } from './database';

type NavigationProp = NativeStackNavigationProp<RootStackParamList, 'Register'>;

const RegisterScreen = () => {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const navigation = useNavigation<NavigationProp>();

  const handleRegister = async () => {
    if (!fullName || !email || !username || !password || !confirmPassword) {
      Alert.alert('Lỗi', 'Vui lòng nhập đầy đủ thông tin');
      return;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      Alert.alert('Lỗi', 'Email không đúng định dạng');
      return;
    }

    if (password.length < 3) {
      Alert.alert('Lỗi', 'Mật khẩu phải có ít nhất 3 ký tự');
      return;
    }

    if (password !== confirmPassword) {
      Alert.alert('Lỗi', 'Mật khẩu xác nhận không khớp');
      return;
    }

    setLoading(true);
    try {
      await registerUser({
        fullName,
        email,
        username: username.toLowerCase(),
        password,
        role: 'user'
      });
      Alert.alert('Thành công', 'Đăng ký tài khoản thành công!', [
        { text: 'Đăng nhập ngay', onPress: () => navigation.navigate('Login') }
      ]);
    } catch (error) {
      Alert.alert('Thất bại', 'Tên đăng nhập đã tồn tại hoặc lỗi hệ thống');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <Text style={styles.logo}>BET<Text style={{color: '#6C5CE7'}}>BOOK</Text></Text>
        <Text style={styles.title}>Tạo tài khoản mới</Text>

        <TextInput
          style={styles.input}
          placeholder="Họ và tên"
          value={fullName}
          onChangeText={setFullName}
        />

        <TextInput
          style={styles.input}
          placeholder="Email"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
        />

        <TextInput
          style={styles.input}
          placeholder="Tên đăng nhập"
          value={username}
          onChangeText={setUsername}
          autoCapitalize="none"
        />

        <TextInput
          style={styles.input}
          placeholder="Mật khẩu"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
        />

        <TextInput
          style={styles.input}
          placeholder="Xác nhận mật khẩu"
          value={confirmPassword}
          onChangeText={setConfirmPassword}
          secureTextEntry
        />

        <TouchableOpacity
          style={styles.button}
          onPress={handleRegister}
          disabled={loading}
        >
          {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>ĐĂNG KÝ</Text>}
        </TouchableOpacity>

        <View style={styles.footer}>
          <Text>Đã có tài khoản? </Text>
          <TouchableOpacity onPress={() => navigation.navigate('Login')}>
            <Text style={styles.link}>Đăng nhập</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  scrollContent: { padding: 30, paddingVertical: 50 },
  logo: { fontSize: 40, fontWeight: '900', textAlign: 'center', marginBottom: 5, letterSpacing: -1 },
  title: { fontSize: 18, marginBottom: 40, textAlign: 'center', color: '#636e72' },
  input: {
    height: 55, borderWidth: 1, borderColor: '#eee',
    borderRadius: 12, paddingHorizontal: 15, marginBottom: 15,
    backgroundColor: '#fafafa', fontSize: 16
  },
  button: {
    backgroundColor: '#6C5CE7', height: 55,
    borderRadius: 12, alignItems: 'center', justifyContent: 'center', marginTop: 10,
    elevation: 4, shadowColor: '#6C5CE7', shadowOpacity: 0.3, shadowRadius: 5
  },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
  footer: { flexDirection: 'row', justifyContent: 'center', marginTop: 30 },
  link: { color: '#6C5CE7', fontWeight: 'bold' },
});

export default RegisterScreen;
