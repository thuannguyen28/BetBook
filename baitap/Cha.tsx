import React, {useState} from 'react';
import {
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  SafeAreaView,
} from 'react-native';
import Con from './Con';

const Cha = () => {
  const [name, setName] = useState('Nghia');
  const [age, setAge] = useState('25');
  const [displayName, setDisplayName] = useState('');
  const [displayAge, setDisplayAge] = useState('');

  const handleUpdate = (newName: string, newAge: string) => {
    if (newName) setName(newName);
    if (newAge) setAge(newAge);
  };

  const printResult = () => {
    setDisplayName(name);
    setDisplayAge(age);
  };

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>Cha</Text>

      <TextInput
        style={styles.input}
        placeholder="Nghĩa"
        value={name}
        onChangeText={setName}
      />
      <TextInput
        style={styles.input}
        placeholder="25"
        value={age}
        onChangeText={setAge}
        keyboardType="numeric"
      />

      <TouchableOpacity style={styles.button} onPress={printResult}>
        <Text style={styles.buttonText}>in kết quả</Text>
      </TouchableOpacity>

      {displayName !== '' && (
          <View style={{marginTop: 10}}>
              <Text>Kết quả: {displayName} - {displayAge}</Text>
          </View>
      )}

      <Con name={name} age={age} onUpdateParent={handleUpdate} />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#f5f5f5',
  },
  title: {
    fontSize: 24,
    textAlign: 'center',
    marginBottom: 20,
  },
  input: {
    borderWidth: 1,
    borderColor: '#000',
    borderRadius: 8,
    padding: 10,
    marginBottom: 10,
    backgroundColor: 'white',
  },
  button: {
    backgroundColor: '#17a2b8',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 10,
  },
  buttonText: {
    color: 'white',
    fontSize: 16,
  },
});

export default Cha;
