import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  TouchableOpacity,
  SafeAreaView,
  Alert,
  ActivityIndicator
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from './AppNavigatorProduct';
import { loginUser } from './database';
import { useUser } from './UserContext';

type NavigationProp = NativeStackNavigationProp<RootStackParamList, 'Login'>;

const LoginScreen = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const navigation = useNavigation<NavigationProp>();
  const { login } = useUser();

  const handleLogin = async () => {
    const lowercasedUsername = username.toLowerCase();
    if (!lowercasedUsername || !password) {
      Alert.alert('Lỗi', 'Vui lòng nhập tài khoản và mật khẩu');
      return;
    }

    setLoading(true);
    try {
      const user = await loginUser(username.toLowerCase(), password);
      if (user) {
        login(user); // Lưu thông tin người dùng vào Context

        // Phân quyền điều hướng
        if (user.role === 'admin') {
          navigation.replace('AdminTabs'); // Chuyển sang giao diện Admin
        } else {
          navigation.replace('MainTabs'); // Chuyển sang giao diện Người dùng
        }
      } else {
        Alert.alert('Thất bại', 'Tài khoản hoặc mật khẩu không chính xác');
      }
    } catch (error) {
      Alert.alert('Lỗi', 'Đã có lỗi xảy ra trong quá trình đăng nhập');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.logo}>BET<Text style={{color: '#6C5CE7'}}>BOOK</Text></Text>
        <Text style={styles.title}>Chào mừng trở lại!</Text>

        <TextInput
          style={styles.input}
          placeholder="Tên đăng nhập (admin/user)"
          value={username}
          onChangeText={setUsername}
          autoCapitalize="none"
        />

        <TextInput
          style={styles.input}
          placeholder="Mật khẩu (123)"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
        />

        <TouchableOpacity
          style={styles.button}
          onPress={handleLogin}
          disabled={loading}
        >
          {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>ĐĂNG NHẬP</Text>}
        </TouchableOpacity>

        <View style={styles.footer}>
          <Text style={styles.footerText}>Chưa có tài khoản? </Text>
          <TouchableOpacity onPress={() => navigation.navigate('Register')}>
            <Text style={styles.link}>Đăng ký ngay</Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  content: { padding: 35, justifyContent: 'center', flex: 1 },
  logo: { fontSize: 48, fontWeight: '900', textAlign: 'center', marginBottom: 10, letterSpacing: -2, color: '#1A202C' },
  title: { fontSize: 16, marginBottom: 50, textAlign: 'center', color: '#718096', fontWeight: '600' },
  input: {
    height: 60, 
    borderWidth: 1.5, 
    borderColor: '#EDF2F7',
    borderRadius: 20, 
    paddingHorizontal: 20, 
    marginBottom: 20,
    backgroundColor: '#F7FAFC', 
    color: '#2D3748',
    fontSize: 16,
    fontWeight: '600'
  },
  button: {
    backgroundColor: '#6C5CE7', 
    height: 60,
    borderRadius: 20, 
    alignItems: 'center', 
    justifyContent: 'center', 
    marginTop: 15,
    elevation: 10,
    shadowColor: '#6C5CE7',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 15,
  },
  buttonText: { color: '#fff', fontSize: 17, fontWeight: '900', letterSpacing: 1 },
  footer: { flexDirection: 'row', justifyContent: 'center', marginTop: 40 },
  footerText: { color: '#718096', fontWeight: '600' },
  link: { color: '#6C5CE7', fontWeight: '800' },
});

export default LoginScreen;
