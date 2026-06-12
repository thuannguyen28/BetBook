import React, { useState } from 'react';
import { StyleSheet, Text, View, TextInput, TouchableOpacity, SafeAreaView, ScrollView, Alert, KeyboardAvoidingView, Platform } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from './AppNavigatorProduct';
import { useUser } from './UserContext';
import { updateUserProfile } from './database';

type NavigationProp = NativeStackNavigationProp<RootStackParamList, 'EditProfile'>;

const EditProfileScreen = () => {
  const navigation = useNavigation<NavigationProp>();
  const { user, updateUser } = useUser();

  const [fullName, setFullName] = useState(user?.fullName || '');
  const [email, setEmail] = useState(user?.email || '');
  const [loading, setLoading] = useState(false);

  const handleUpdate = async () => {
    if (!fullName || !email) {
      Alert.alert('Lỗi', 'Vui lòng điền đầy đủ thông tin');
      return;
    }

    if (!user) return;

    setLoading(true);
    try {
      await updateUserProfile(user.id, fullName, email);
      updateUser(fullName, email);
      Alert.alert('Thành công', 'Thông tin cá nhân đã được cập nhật', [
        { text: 'OK', onPress: () => navigation.goBack() }
      ]);
    } catch (error) {
      console.error('Update Error:', error);
      Alert.alert('Lỗi', 'Không thể cập nhật thông tin lúc này');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <ScrollView contentContainerStyle={styles.content}>
          <View style={styles.header}>
            <Text style={styles.headerTitle}>Cập nhật thông tin</Text>
            <Text style={styles.headerSub}>Thay đổi thông tin liên hệ của bạn</Text>
          </View>

          <View style={styles.form}>
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Họ và tên</Text>
              <TextInput
                style={styles.input}
                value={fullName}
                onChangeText={setFullName}
                placeholder="Nhập họ tên mới"
                placeholderTextColor="#94a3b8"
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Địa chỉ Email</Text>
              <TextInput
                style={styles.input}
                value={email}
                onChangeText={setEmail}
                placeholder="Nhập email mới"
                placeholderTextColor="#94a3b8"
                keyboardType="email-address"
                autoCapitalize="none"
              />
            </View>

            <View style={styles.infoBox}>
              <Text style={styles.infoText}>
                Tên đăng nhập và vai trò không thể thay đổi trực tiếp.
              </Text>
            </View>

            <TouchableOpacity 
              style={[styles.saveBtn, loading && { opacity: 0.7 }]} 
              onPress={handleUpdate}
              disabled={loading}
            >
              <Text style={styles.saveBtnText}>
                {loading ? 'ĐANG CẬP NHẬT...' : 'LƯU THAY ĐỔI'}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity 
              style={styles.cancelBtn} 
              onPress={() => navigation.goBack()}
            >
              <Text style={styles.cancelBtnText}>HỦY BỎ</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8fafc' },
  content: { paddingBottom: 40 },
  header: {
    backgroundColor: '#2e67ff',
    paddingTop: 50,
    paddingBottom: 40,
    paddingHorizontal: 25,
    borderBottomLeftRadius: 40,
    borderBottomRightRadius: 40,
  },
  headerTitle: { fontSize: 24, fontWeight: '900', color: '#fff' },
  headerSub: { fontSize: 14, color: 'rgba(255,255,255,0.8)', marginTop: 8, fontWeight: '600' },
  form: {
    marginTop: 30,
    marginHorizontal: 25,
  },
  inputGroup: { marginBottom: 20 },
  label: { fontSize: 13, fontWeight: '800', color: '#64748b', textTransform: 'uppercase', letterSpacing: 1.5, marginBottom: 8, marginLeft: 5 },
  input: {
    height: 60,
    backgroundColor: '#fff',
    borderRadius: 20,
    paddingHorizontal: 20,
    fontSize: 16,
    color: '#1e293b',
    borderWidth: 1.5,
    borderColor: '#f1f5f9',
    fontWeight: '600',
  },
  infoBox: {
    backgroundColor: '#eff6ff',
    padding: 15,
    borderRadius: 15,
    marginVertical: 10,
    borderLeftWidth: 4,
    borderLeftColor: '#2e67ff',
  },
  infoText: { fontSize: 13, color: '#1e40af', fontWeight: '600', lineHeight: 20 },
  saveBtn: {
    backgroundColor: '#2e67ff',
    height: 60,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 30,
    elevation: 8,
    shadowColor: '#2e67ff',
    shadowOpacity: 0.3,
    shadowRadius: 10,
  },
  saveBtnText: { color: '#fff', fontSize: 16, fontWeight: '900', letterSpacing: 1 },
  cancelBtn: {
    height: 60,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 15,
  },
  cancelBtnText: { color: '#64748b', fontWeight: '800', fontSize: 14 },
});

export default EditProfileScreen;
