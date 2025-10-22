import { StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import React from 'react'
import FontAwesome5 from 'react-native-vector-icons/FontAwesome5';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { colors } from '../globals/style';


const HomeheadNav = ({ navigation }) => {
  return (
    <View style={styles.container}>
      <TouchableOpacity onPress={() => navigation.navigate('rewardspage')}>
        <FontAwesome5 name="ticket-alt" size={24} color="black" style={styles.myicon} />
      </TouchableOpacity>
      <View style={styles.containerin}>
        <Text style={styles.mytext}>ก๋วยเตี๋ยว รัตนา </Text>
          <MaterialCommunityIcons name="noodles" size={26} color="black" style={styles.myicon} />
      </View>
      <TouchableOpacity onPress={() => navigation.navigate('userprofile')}>
        <FontAwesome5 name="user-circle" size={26} color="black" style={styles.myicon} />
      </TouchableOpacity>
    </View>
  )
}

export default HomeheadNav

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    width: '100%',
    justifyContent: 'space-between',
    padding: 10,
    alignItems: 'center',
    backgroundColor: colors.col1,
    elevation: 20,
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
  },
  containerin: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  myicon: {
    color: colors.text1,
  },
  mytext: {
    color: colors.text4,
    fontSize: 24,
    fontWeight: 'bold',
  },
});
