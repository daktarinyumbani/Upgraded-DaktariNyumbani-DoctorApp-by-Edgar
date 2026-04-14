import React, {useState} from 'react';
import {TextInput, TouchableOpacity, View, StyleSheet} from 'react-native';
import { Feather as Icon } from '@react-native-vector-icons/feather';

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 10,
    paddingHorizontal: 10,
    height: 55,
  },
  textInput: {
    flex: 1,
    fontSize: 16,
  },
});

const PasswordInput = ({value, onChangeText, placeholder}: any) => {
  const [visible, setVisible] = useState(false);

  return (
    <View
      style={styles.container}>
      <TextInput
        style={styles.textInput}
        placeholder={placeholder}
        secureTextEntry={!visible}
        value={value}
        onChangeText={onChangeText}
      />

      <TouchableOpacity onPress={() => setVisible(!visible)}>
        <Icon name={visible ? 'eye' : 'eye-off'} size={22} />
      </TouchableOpacity>
    </View>
  );
};

export default PasswordInput;
