import React, { useEffect } from 'react';
import { StyleSheet, Text, View, SafeAreaView, StatusBar, Image } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from './AppNavigatorProduct';
import { initDatabase } from './database';

type NavigationProp = NativeStackNavigationProp<RootStackParamList, 'Splash'>;

const SplashScreen = () => {
  const navigation = useNavigation<NavigationProp>();

  useEffect(() => {
    initDatabase(() => {
      console.log('Database initialized');
      navigation.replace('Login');
    });
  }, []);

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#28a" />
      <View style={styles.content}>
        <View style={styles.logoCircle}>
          <Text style={styles.logoText}>B</Text>
        </View>
        <Text style={styles.appName}>BET<Text style={{color: '#F9CA24'}}>BOOK</Text></Text>
        <Text style={styles.slogan}>Tri thức là sức mạnh</Text>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#28a', justifyContent: 'center', alignItems: 'center' },
  content: { alignItems: 'center' },
  logoCircle: {
    width: 100, height: 100, borderRadius: 50, backgroundColor: '#fff',
    justifyContent: 'center', alignItems: 'center', marginBottom: 20,
    elevation: 10, shadowColor: '#000', shadowOpacity: 0.3, shadowRadius: 5
  },
  logoText: { fontSize: 60, fontWeight: 'bold', color: '#28a' },
  appName: { fontSize: 32, fontWeight: 'bold', color: '#fff', letterSpacing: 2 },
  slogan: { fontSize: 16, color: '#f0f0f0', marginTop: 10, fontStyle: 'italic' }
});

export default SplashScreen;
