import React, { useEffect, useState } from 'react';
import {View, Text, FlatList, StyleSheet, TouchableOpacity, Alert, Platform,} from 'react-native';
import Clipboard from '@react-native-clipboard/clipboard';
import { firebase } from '../../Firebase/firebaseConfig';
import AntDesign from 'react-native-vector-icons/AntDesign';
import { navbtn, navbtnin, navbtnout, colors } from '../globals/style';

const MyDiscountsPage = ({ navigation }) => {
  const [discountCodes, setDiscountCodes] = useState([]);
  const [userId, setUserId] = useState(null);

  useEffect(() => {
    const currentUser = firebase.auth().currentUser;
    if (currentUser) {
      const uid = currentUser.uid;
      setUserId(uid);

      const discountRef = firebase
        .firestore()
        .collection('DiscountCodes')
        .where('userId', '==', uid);

      const unsubscribe = discountRef.onSnapshot(snapshot => {
        const discounts = snapshot.docs.map(doc => doc.data());
        setDiscountCodes(discounts);
      });

      return () => unsubscribe();
    }
  }, []);

  const copyToClipboard = (code) => {
    if (!Clipboard || !Clipboard.setString) {
      Alert.alert('Clipboard ไม่พร้อมใช้งาน');
      return;
    }
    Clipboard.setString(code);
    Alert.alert('คัดลอกแล้ว', `โค้ด "${code}" ถูกคัดลอกไปยังคลิปบอร์ด`);
  };

  const renderItem = ({ item }) => (
    <View style={styles.codeBox}>
      <View style={styles.rowBetween}>
        <Text style={styles.codeText}>🎫 โค้ด: {item.code || 'ไม่ระบุ'}</Text>
        <TouchableOpacity onPress={() => copyToClipboard(item.code)} style={styles.copyButton}>
          <AntDesign name="copy1" size={18} color="#fff" />
        </TouchableOpacity>
      </View>
      <Text style={styles.detailText}>📌 รายการ: {item.description}</Text>
      <Text style={styles.detailText}>💸 ส่วนลด: {item.discountValue} บาท</Text>
    </View>
  );

  return (
    <View style={styles.container}>
      <TouchableOpacity onPress={() => navigation.goBack()} style={navbtnout}>
        <View style={navbtn}>
          <AntDesign name="back" size={24} color="black" style={navbtnin} />
        </View>
      </TouchableOpacity>

      <Text style={styles.header}>🎁 ส่วนลดของฉัน</Text>

      {discountCodes.length === 0 ? (
        <Text style={styles.emptyText}>คุณยังไม่มีโค้ดส่วนลด</Text>
      ) : (
        <FlatList
          data={discountCodes}
          keyExtractor={(item, index) => item.code || index.toString()}
          renderItem={renderItem}
          contentContainerStyle={{ paddingBottom: 40 }}
        />
      )}
    </View>
  );
};

export default MyDiscountsPage;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    paddingTop: Platform.OS === 'android' ? 40 : 60,
    backgroundColor: '#fff',
  },
  header: {
    fontSize: 26,
    fontWeight: 'bold',
    marginBottom: 20,
    color: colors?.text1 || '#333',
    textAlign: 'center',
  },
  codeBox: {
    backgroundColor: '#e9f5ff',
    padding: 15,
    borderRadius: 10,
    marginVertical: 8,
    borderColor: '#bde0fe',
    borderWidth: 1,
  },
  rowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  codeText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1e88e5',
  },
  detailText: {
    fontSize: 16,
    marginTop: 5,
    color: '#333',
  },
  copyButton: {
    backgroundColor: '#1e88e5',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 5,
  },
  emptyText: {
    textAlign: 'center',
    fontSize: 16,
    marginTop: 50,
    color: 'gray',
  },
});
