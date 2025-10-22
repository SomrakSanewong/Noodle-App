import {FlatList, StyleSheet, Text, TouchableOpacity, View, Image, } from 'react-native';
import React, { useEffect, useState } from 'react';
import { btn2, colors, navbtn, navbtnin } from '../globals/style';
import AntDesign from 'react-native-vector-icons/AntDesign';
import { firebase } from '../../Firebase/firebaseConfig';
import Buttomnav from '../components/Buttomnav';

const UserCart = ({ navigation }) => {
  const [cartdata, setCartdata] = useState(null);
  const [totalCost, setTotalCost] = useState('0');

  const getcartdata = async () => {
    const docRef = firebase
      .firestore()
      .collection('UserCart')
      .doc(firebase.auth().currentUser.uid);
    const doc = await docRef.get();
    if (doc.exists) {
      const data = JSON.stringify(doc.data());
      setCartdata(data);
    } else {
      console.log('No such document!');
    }
  };

  useEffect(() => {
    getcartdata();
  }, []);

  useEffect(() => {
    if (cartdata != null) {
      const foodItems = JSON.parse(cartdata).cart;
      let totalfoodprice = 0;

      foodItems.forEach((item) => {
        const quantity = parseInt(item.Foodquantity || 0);
        const foodPrice = parseInt(item.data.foodPrice || 0);
        const basePrice = foodPrice * quantity;

        const specialAdd = item.SpecialType === 'พิเศษ' ? 10 * quantity : 0;

        const addonsPrice = (item.Addons || []).reduce((sum, addon) => {
          const addonQty = parseInt(addon.quantity || 0);
          const addonPrice = parseInt(addon.price || 0);
          return sum + (addonQty * addonPrice * quantity); 
        }, 0);

        totalfoodprice += basePrice + addonsPrice + specialAdd;
      });

      setTotalCost(totalfoodprice.toString());
    }
  }, [cartdata]);

  const deleteItem = (item) => {
    const docRef = firebase
      .firestore()
      .collection('UserCart')
      .doc(firebase.auth().currentUser.uid);
    docRef.update({
      cart: firebase.firestore.FieldValue.arrayRemove(item),
    });
    getcartdata();
  };

  return (
    <View style={styles.containerout}>
      <TouchableOpacity onPress={() => navigation.navigate('Home')}>
        <View style={navbtn}>
          <AntDesign name="back" size={24} color="black" style={navbtnin} />
        </View>
      </TouchableOpacity>

      <View style={styles.container}>
        <Text style={styles.head}>รถเข็นของคุณ</Text>
        <View style={styles.cartout}>
          {cartdata == null ||
          JSON.parse(cartdata).cart.length === 0 ? (
            <View style={styles.emptyCartBox}>
              <Text style={styles.emptyCartText}>🛒 ไม่มีรายการในตะกร้า</Text>
            </View>
          ) : (
            <FlatList
              style={styles.cardlist}
              contentContainerStyle={{ paddingBottom: 180 }} // ✅ ให้เลื่อนได้
              data={JSON.parse(cartdata).cart}
              keyExtractor={(item, index) => index.toString()}
              renderItem={({ item }) => {
                const quantity = parseInt(item.Foodquantity || 0);
                const foodPrice = parseInt(item.data.foodPrice || 0);
                const basePrice = foodPrice * quantity;

                const specialAdd = item.SpecialType === 'พิเศษ' ? 10 * quantity : 0;

                const addonsPrice = (item.Addons || []).reduce((sum, addon) => {
                  const addonQty = parseInt(addon.quantity || 0);
                  const addonPrice = parseInt(addon.price || 0);
                  return sum + (addonQty * addonPrice * quantity);
                }, 0);

                const itemTotalPrice = basePrice + addonsPrice + specialAdd;
                return (
                  <View style={styles.cartcard}>
                    <Image
                      source={{ uri: item.data.foodImageUrl }}
                      style={styles.cartimg}
                    />
                    <View style={styles.cartcardin}>
                      <View style={styles.c1}>
                        <Text style={styles.txt2}>
                          {item.Foodquantity} {item.data.foodName}{' '}
                          {item.data.foodDescription}
                        </Text>
                        <Text style={styles.txt2}>
                          {item.data.foodPrice} / บาท
                        </Text>
                      </View>

                      {(item.Addons || []).map(
                        (addon, index) =>
                          addon.quantity > 0 && (
                            <View key={index} style={styles.c2}>
                              <Text style={styles.txt3}>
                                {addon.quantity} {addon.name}
                              </Text>
                              <Text style={styles.txt3}>
                                {addon.price} / บาท
                              </Text>
                            </View>
                          )
                      )}

                      {item.SpecialType === 'พิเศษ' && (
                        <View style={styles.c2}>
                          <Text style={styles.txt3}>พิเศษ (+10 บาท)</Text>
                          <Text style={styles.txt3}>10 / บาท</Text>
                        </View>
                      )}

                      <Text style={styles.totalPrice}>
                        ทั้งหมด: {itemTotalPrice} บาท
                      </Text>
                      <TouchableOpacity
                        style={styles.c4}
                        onPress={() => deleteItem(item)}
                      >
                        <Text style={styles.txt1}>ลบ</Text>
                        <AntDesign
                          name="delete"
                          size={24}
                          color="black"
                          style={styles.del}
                        />
                      </TouchableOpacity>
                    </View>
                  </View>
                );
              }}
            />
          )}
        </View>
      </View>

      <View style={styles.btncont}>
        <View style={styles.c3}>
          <Text style={styles.txt5}>ทั้งหมด</Text>
          <Text style={styles.txt6}>{totalCost}</Text>
          <Text style={styles.txt5}>บาท</Text>
        </View>
        <TouchableOpacity
          style={styles.orderButton}
          onPress={() => navigation.navigate('placeorder', { cartdata })}
        >
          <Text style={styles.orderButtonText}>สั่งซื้อ</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.bottomnav}>
        <Buttomnav navigation={navigation} />
      </View>
    </View>
  );
};

export default UserCart;


const styles = StyleSheet.create({
  containerout: {
    flex: 1,
    backgroundColor: colors.col1,
    width: '100%',
  },
  container: {
    flex: 1,
    backgroundColor: colors.col1,
    width: '100%',
  },
  head: {
    color: colors.text4,
    fontSize: 28,
    fontWeight: '700',
    textAlign: 'center',
    paddingVertical: 10,
    borderBottomColor: colors.text1,
    borderBottomWidth: 1,
    marginBottom: 10,
  },
  cartout: {
    flex: 1,
    width: '100%',
  },
  emptyCartBox: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 100,
  },
  emptyCartText: {
    fontSize: 22,
    color: colors.text3,
    textAlign: 'center',
    fontWeight: '600',
  },
  cardlist: {
    width: '100%',
  },
  cartcard: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    marginVertical: 10,
    marginHorizontal: 10,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 6,
    elevation: 5,
    alignItems: 'flex-start',
    padding: 10,
  },
  cartimg: {
    width: 100,
    height: 100,
    borderRadius: 10,
    marginRight: 10,
  },
  cartcardin: {
    flex: 1,
  },
  c1: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    marginBottom: 4,
  },
  txt2: {
    fontSize: 16,
    color: '#333',
    fontWeight: '600',
    flexShrink: 1,
  },
  c2: {
    backgroundColor: colors.text1,
    borderRadius: 8,
    padding: 6,
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginVertical: 3,
  },
  txt3: {
    fontSize: 14,
    color: '#fff',
  },
  totalPrice: {
    fontSize: 16,
    color: '#d62828',
    fontWeight: 'bold',
    marginTop: 6,
  },
  c4: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    marginTop: 10,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    borderColor: '#dc3545',
    borderWidth: 1,
  },
  txt1: {
    fontSize: 14,
    color: '#dc3545',
    marginRight: 5,
    fontWeight: 'bold',
  },
  del: {
    color: '#dc3545',
  },
  btncont: {
    position: 'absolute',
    bottom: 90, 
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 10,
    backgroundColor: '#fff',
    borderTopColor: '#ccc',
    borderTopWidth: 0.8,
    zIndex: 30,
    },
  c3: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  txt5: {
    fontSize: 18,
    color: colors.text3,
    marginHorizontal: 5,
  },
  txt6: {
    fontSize: 22,
    color: colors.text3,
    marginHorizontal: 5,
    fontWeight: 'bold',
  },
  btntxt: {
    backgroundColor: '#2a9d8f',
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
    paddingVertical: 8,
    paddingHorizontal: 20,
    borderRadius: 10,
    overflow: 'hidden',
  },
  bottomnav: {
    position: 'absolute',
    bottom: 0,
    width: '100%',
    backgroundColor: colors.col1,
    zIndex: 20,
  },
  orderButton: {
  backgroundColor: '#2a9d8f', // เขียวอมฟ้า (หรือเปลี่ยนได้)
  paddingVertical: 10,
  paddingHorizontal: 30,
  borderRadius: 12,
  shadowColor: '#000',
  shadowOffset: { width: 0, height: 2 },
  shadowOpacity: 0.1,
  shadowRadius: 3,
  elevation: 5,
  marginLeft: 10,
},
orderButtonText: {
  color: '#fff',
  fontSize: 18,
  fontWeight: '700',
  textAlign: 'center',
},

});

