import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import AppNavigatorProduct from './baitap/AppNavigatorProduct';
import { CartProvider } from './baitap/CartContext';
import { UserProvider } from './baitap/UserContext';

const App = () => {
  return (
    <UserProvider>
      <CartProvider>
        <NavigationContainer>
          <AppNavigatorProduct />
        </NavigationContainer>
      </CartProvider>
    </UserProvider>
  );
};

export default App;
