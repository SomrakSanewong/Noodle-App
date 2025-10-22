import { StyleSheet, Text, View } from 'react-native'
import React from 'react'
import AntDesign from 'react-native-vector-icons/AntDesign';
import Ionicons from 'react-native-vector-icons/Ionicons';
import FontAwesome5 from 'react-native-vector-icons/FontAwesome5';
import { colors } from '../globals/style';

const Buttomnav = ({ navigation }) => {
  const currentRoute = navigation.getState().routes[navigation.getState().index].name;

  const isActive = (route) => currentRoute === route;

  return (
    <View style={styles.container}>
      <View style={[styles.btncon1, isActive('Home') && styles.activeBtn]}>
        <AntDesign
          name="home"
          size={30}
          color={isActive('Home') ? 'white' : colors.text1}
          onPress={() => navigation.navigate('Home')}
        />
      </View>

      <View style={[styles.btncon1, isActive('cart') && styles.activeBtn]}>
        <AntDesign
          name="shoppingcart"
          size={30}
          color={isActive('cart') ? 'white' : colors.text1}
          onPress={() => navigation.navigate('cart')}
        />
      </View>

      <View style={[styles.btncon1, isActive('trackorders') && styles.activeBtn]}>
        <FontAwesome5
          name="history"
          size={30}
          color={isActive('trackorders') ? 'white' : colors.text1}
          onPress={() => navigation.navigate('trackorders')}
        />
      </View>
    </View>
  );
};

export default Buttomnav;

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'space-evenly',
    alignItems: 'center',
    backgroundColor: 'white',
    width: '100%',
    paddingVertical: 12,
    paddingBottom: 20, // 👈 เพิ่มช่องว่างด้านล่างให้ดู float
    borderTopColor: '#ddd',
    borderTopWidth: 0.5,
    borderTopEndRadius: 20,
    borderTopStartRadius: 20,
  
    // 👇 เงาสำหรับ Android + iOS
    elevation: 10, // Android
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.1,
    shadowRadius: 5,
    position: 'absolute',
    bottom: 0, // 👈 ชิดขอบล่าง
    left: 0,
    right: 0,
    zIndex: 99,
  },
  
  btncon1: {
    alignItems: 'center',
    padding: 10,
    borderRadius: 30,
  },
  btncon2: {
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    top: -20,
    backgroundColor: colors.text1,
    width: 60,
    height: 60,
    borderRadius: 60,
  },
  icon2: {
    color: 'white',
  },
  icon1: {
    color: colors.text1,
  },
  activeBtn: {
    backgroundColor: colors.text1,
    borderRadius: 50,
  }
});
