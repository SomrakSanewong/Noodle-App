import { ScrollView, StyleSheet, Text, View, TouchableOpacity } from 'react-native';
import React from 'react';
import { colors } from '../globals/style';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { useNavigation } from '@react-navigation/native';

const Categories = () => {
  const navigation = useNavigation();

  const categories = [
    { icon: 'noodles', name: 'ก๋วยเตี๋ยว' },
    { icon: 'cup-water', name: 'น้ำ' },
    { icon: 'food-croissant', name: 'ขนมหวาน' },
  ];

  const handlePress = (name) => {
    navigation.navigate('CategoryPage', { category: name });
  };

  return (
    <View style={styles.container}>
      <Text style={styles.head}>หมวดหมู่</Text>

      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        {categories.map((item, index) => (
          <TouchableOpacity key={index} style={styles.box} onPress={() => handlePress(item.name)}>
            <MaterialCommunityIcons name={item.icon} size={24} color="black" style={styles.myicon} />
            <Text style={styles.mytext}>{item.name}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );
};

export default Categories;

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.col1,
    width: '100%',
    alignItems: 'center',
    elevation: 10,
    borderRadius: 10,
  },
  head: {
    color: colors.text4,
    fontSize: 25,
    fontWeight: '500',
    margin: 10,
    alignSelf: 'center',
    paddingBottom: 5,
    borderBottomColor: colors.text1,
    borderBottomWidth: 1,
  },
  box: {
    backgroundColor: colors.col1,
    elevation: 10,
    margin: 10,
    padding: 10,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
  },
  myicon: {
    marginRight: 10,
    color: colors.text3,
  },
  mytext: {
    color: colors.text3,
    fontSize: 16,
  },
});
