import { StyleSheet, Text, View, TouchableOpacity, FlatList, TextInput } from 'react-native';
import React, { useEffect, useState } from 'react';
import AntDesign from 'react-native-vector-icons/AntDesign';
import { btn1, colors, hr80, navbtn, navbtnin } from '../globals/style';
import { firebase } from '../../Firebase/firebaseConfig';
import AwesomeAlert from 'react-native-awesome-alerts';

const Placeorder = ({ navigation, route }) => {
  const [orderdata, setOrderdata] = useState([]);
  const [totalCost, setTotalCost] = useState('0');
  const [discountCode, setDiscountCode] = useState('');
  const [discountAmount, setDiscountAmount] = useState(0);
  const [finalTotal, setFinalTotal] = useState('0');
  const { cartdata } = route.params;

  const [showAlert, setShowAlert] = useState(false);
  const [alertTitle, setAlertTitle] = useState('');
  const [alertMessage, setAlertMessage] = useState('');

  const [paymentMethod, setPaymentMethod] = useState('โอนเงิน');
  const [userloggeduid, setUserloggeduid] = useState(null);
  const [userdata, setUserdata] = useState(null);
  const [discountDocId, setDiscountDocId] = useState(null);

  const [showFreeGift, setShowFreeGift] = useState(false);
  const [selectedGift, setSelectedGift] = useState(null);

  const [showConfirmAlert, setShowConfirmAlert] = useState(false);


  const showStyledAlert = (title, message, duration = 4000) => {
    setAlertTitle(title);
    setAlertMessage(message);
    setShowAlert(true);
    setTimeout(() => setShowAlert(false), duration);
  };

  useEffect(() => {
    setOrderdata(JSON.parse(cartdata));
  }, [cartdata]);

  useEffect(() => {
    if (cartdata != null) {
      const foodItems = JSON.parse(cartdata).cart;
      let totalfoodprice = 0;

      foodItems.forEach((item) => {
        const quantity = parseInt(item.Foodquantity);
        const foodPrice = parseInt(item.data.foodPrice || 0);
        const specialPerBowl = item.SpecialType === 'พิเศษ' ? 10 : 0;
        const specialTotal = specialPerBowl * quantity;

        const addonTotal = (item.Addons || []).reduce((sum, addon) => {
          const addonPrice = parseInt(addon.price || 0);
          const addonQty = parseInt(addon.quantity || 0);
          return sum + (addonPrice * addonQty * quantity);
        }, 0);

        totalfoodprice += (foodPrice * quantity) + specialTotal + addonTotal;
      });

      const final = totalfoodprice - discountAmount;
      setTotalCost(totalfoodprice.toFixed(2));
      setFinalTotal(final.toFixed(2));
    }
  }, [cartdata, discountAmount]);


  useEffect(() => {
    if (parseFloat(finalTotal) >= 200) {
      setShowFreeGift(true);
    } else {
      setShowFreeGift(false);
      setSelectedGift(null);
    }
  }, [finalTotal]);

  useEffect(() => {
    firebase.auth().onAuthStateChanged((user) => {
      if (user) setUserloggeduid(user.uid);
    });
  }, []);

  useEffect(() => {
    const getuserdata = async () => {
      const docRef = firebase.firestore().collection('UserData').where('uid', '==', userloggeduid);
      const doc = await docRef.get();
      if (!doc.empty) {
        doc.forEach((doc) => setUserdata(doc.data()));
      }
    };
    if (userloggeduid) getuserdata();
  }, [userloggeduid]);

  const applyDiscountCode = async () => {
    if (!discountCode.trim()) return showStyledAlert('กรุณาใส่โค้ด', 'กรุณากรอกโค้ดส่วนลดก่อน');

    try {
      const querySnapshot = await firebase.firestore().collection('DiscountCodes').where('code', '==', discountCode.trim().toUpperCase()).limit(1).get();
      if (!querySnapshot.empty) {
        const doc = querySnapshot.docs[0];
        const data = doc.data();

        if (data.redeemed) return showStyledAlert('โค้ดถูกใช้ไปแล้ว', 'โค้ดส่วนลดนี้ถูกใช้งานแล้ว');

        setDiscountAmount(parseInt(data.discountValue || 0));
        setDiscountDocId(doc.id);
        showStyledAlert('ใช้โค้ดสำเร็จ', `ลดราคา ${data.discountValue} บาท`);
      } else {
        setDiscountAmount(0);
        setDiscountDocId(null);
        showStyledAlert('โค้ดไม่ถูกต้อง', 'โค้ดที่คุณใส่ไม่ถูกต้องหรือหมดอายุ');
      }
    } catch (error) {
      console.error('Error checking discount code:', error);
      showStyledAlert('เกิดข้อผิดพลาด', 'ไม่สามารถใช้โค้ดได้ กรุณาลองใหม่');
    }
  };

  const placenow = async () => {
    try {
      const orderId = new Date().getTime().toString();

      const orderPayload = {
        orderid: orderId,
        orderdata: orderdata.cart,
        orderstatus: 'pending',
        ordercost: finalTotal,
        orderdate: firebase.firestore.FieldValue.serverTimestamp(),
        orderaddress: userdata?.address,
        orderphone: userdata?.phone,
        ordername: userdata?.name,
        orderuseruid: userloggeduid,
        orderpayment: paymentMethod,
        paymenttotal: finalTotal,
        discountCode: discountCode || null,
        discountAmount: discountAmount || 0,
        freeGift: selectedGift || null,
      };

      if (paymentMethod === 'โอนเงิน') {
        await firebase.firestore().collection('PendingPayments').doc(orderId).set(orderPayload);

        if (discountDocId) {
          await firebase.firestore().collection('DiscountCodes').doc(discountDocId).update({ redeemed: true });
        }

        navigation.navigate('PaymentSlipUpload', {
          orderid: orderId,
          finalTotal: finalTotal,
          userdata: userdata,
          orderdata: orderdata,
          discountCode: discountCode,
          discountAmount: discountAmount,
          selectedGift: selectedGift,
        });

        return;
      }

      await firebase.firestore().collection('UserOrders').doc(orderId).set(orderPayload);

      await firebase.firestore().collection('UserCart').doc(userloggeduid).delete();


      if (discountDocId) {
        await firebase.firestore().collection('DiscountCodes').doc(discountDocId).delete();
      }

      showStyledAlert('สั่งซื้อสำเร็จ', 'ระบบได้รับคำสั่งซื้อของคุณแล้ว', 3000);
      setTimeout(() => navigation.navigate('Home'), 3000);
    } catch (error) {
      console.error('Error placing order:', error);
      showStyledAlert('เกิดข้อผิดพลาด', 'ไม่สามารถสั่งซื้อได้ กรุณาลองใหม่');
    }
  };

  return (
    <>
      <FlatList
        data={orderdata.cart}
        keyExtractor={(item, index) => index.toString()}
        style={styles.containerout}
        ListHeaderComponent={
          <>
            <TouchableOpacity onPress={() => navigation.navigate('Home')}>
              <View style={navbtn}>
                <AntDesign name="back" size={24} color="black" style={navbtnin} />
              </View>
            </TouchableOpacity>
            <View style={styles.container}>
              <Text style={styles.head1}>สรุปคำสั่งซื้อ</Text>
            </View>
          </>
        }
        renderItem={({ item }) => {
          const quantity = parseInt(item.Foodquantity);
          const foodPrice = parseInt(item.data.foodPrice || 0);
          const foodTotal = quantity * foodPrice;

          const specialPerBowl = item.SpecialType === 'พิเศษ' ? 10 : 0;
          const specialTotal = specialPerBowl * quantity;

          const addons = item.Addons || [];
          const addonTotal = addons.reduce((sum, addon) => {
            return sum + (parseInt(addon.price || 0) * parseInt(addon.quantity || 0) * quantity);
          }, 0);

          const itemTotal = foodTotal + addonTotal + specialTotal;

          return (
            <View style={styles.rowout}>
              <View style={styles.row}>
                <View style={styles.left}>
                  <Text style={styles.qty}>{item.Foodquantity}</Text>
                  <Text style={styles.title}>{item.data.foodName}</Text>
                  <Text style={styles.title}>|</Text>
                  <Text style={styles.title}>{item.data.foodDescription}</Text>
                </View>
                <View style={styles.right}>
                  <Text style={styles.totalprice}>{foodTotal} บาท</Text>
                </View>
              </View>

              {addons.map((addon, idx) => (
                addon.quantity > 0 && (
                  <View key={idx} style={styles.row}>
                    <View style={styles.left}>
                      <Text style={styles.qty}>{addon.quantity}</Text>
                      <Text style={styles.title}>{addon.name}</Text>
                    </View>
                    <View style={styles.right}>
                      <Text style={styles.totalprice}>{addon.price * addon.quantity * quantity} บาท</Text>
                    </View>
                  </View>
                )
              ))}

              {item.SpecialType === 'พิเศษ' && (
                <View style={styles.row}>
                  <View style={styles.left}>
                    <Text style={styles.title}>ประเภท: {item.SpecialType}</Text>
                    <Text style={[styles.title]}>{quantity} = {specialTotal} บาท</Text>
                  </View>
                </View>
              )}

              {item.VegetableOption && (
                <View style={styles.row}>
                  <Text style={[styles.title]}>ผัก: {item.VegetableOption}</Text>
                </View>
              )}

              <View style={styles.row}>
                <Text style={[styles.title, { color: 'green' }]}>รวม:</Text>
                <Text style={[styles.totalprice, { backgroundColor: '#d7f7d7' }]}>{itemTotal} บาท</Text>
              </View>

              {item.ExtraNote?.trim() !== '' && (
                <View style={styles.row}>
                  <Text style={[styles.title, { color: 'gray' }]}>รายละเอียด:</Text>
                  <Text style={[styles.title, { color: 'gray', flex: 1, textAlign: 'right' }]}>
                    {item.ExtraNote}
                  </Text>
                </View>
              )}
            </View>
          );
        }}

        ListFooterComponent={
        <View style={{ paddingHorizontal: 20 }}>
          <View style={hr80}></View>

          <View style={[styles.row, styles.compactRow]}>
            <Text style={[styles.title, styles.compactText]}>ยอดสั่งซื้อ :</Text>
            <Text style={[styles.totalprice, styles.compactPrice]}>{totalCost} บาท</Text>
          </View>

          <View style={[styles.row, styles.compactRow]}>
            <Text style={[styles.title, styles.compactText]}>โค้ดส่วนลด:</Text>
            <TextInput
              style={[styles.totalprice, styles.compactPrice, { width: 180 }]}
              placeholder="ใส่โค้ดส่วนลด"
              value={discountCode}
              onChangeText={setDiscountCode}
            />
            <TouchableOpacity onPress={applyDiscountCode}>
              <Text style={[styles.totalprice, styles.compactPrice, { color: colors.text1, marginLeft: 10 }]}>
                ใช้โค้ด
              </Text>
            </TouchableOpacity>
          </View>

          {discountAmount > 0 && (
            <View style={[styles.row, styles.compactRow]}>
              <Text style={[styles.title, styles.compactText]}>ส่วนลด:</Text>
              <Text style={[styles.totalprice, styles.compactPrice, { backgroundColor: '#ffe6e6' }]}>
                -{discountAmount} บาท
              </Text>
            </View>
          )}

          <View style={[styles.row, styles.compactRow]}>
            <Text style={[styles.title, styles.compactText]}>ยอดสุทธิ:</Text>
            <Text style={[styles.totalprice, styles.compactPrice, { backgroundColor: '#e0f7e9' }]}>
              {finalTotal} บาท
            </Text>
          </View>

          <View style={[styles.row, styles.compactRow, { alignItems: 'flex-start' }]}>
            <Text style={[styles.title, styles.compactText, { marginTop: 6 }]}>วิธีชำระเงิน:</Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'flex-end', flex: 1 }}>
              <TouchableOpacity onPress={() => setPaymentMethod('โอนเงิน')}>
                <Text style={[
                  styles.totalprice,
                  styles.compactPrice,
                  {
                    backgroundColor: paymentMethod === 'โอนเงิน' ? colors.text1 : 'white',
                    color: paymentMethod === 'โอนเงิน' ? 'white' : 'black',
                    marginRight: 10,
                  }
                ]}>โอนเงิน</Text>
              </TouchableOpacity>

              <TouchableOpacity onPress={() => setPaymentMethod('เงินสดปลายทาง')}>
                <Text style={[
                  styles.totalprice,
                  styles.compactPrice,
                  {
                    backgroundColor: paymentMethod === 'เงินสดปลายทาง' ? colors.text1 : 'white',
                    color: paymentMethod === 'เงินสดปลายทาง' ? 'white' : 'black',
                  }
                ]}>เงินสดปลายทาง</Text>
              </TouchableOpacity>
            </View>
          </View>

          {showFreeGift && (
            <View style={styles.giftContainer}>
              <Text style={styles.giftTitle}>🎁 ซื้อเกิน 200 บาท! เลือกรับของแถมฟรี:</Text>
              <View style={styles.giftOptions}>
                {['เกี๊ยว', 'น้ำอัดลม'].map((gift) => (
                  <TouchableOpacity
                    key={gift}
                    onPress={() => setSelectedGift(gift)}
                    style={[
                      styles.giftButton,
                      selectedGift === gift && styles.giftButtonSelected,
                    ]}
                  >
                    <Text style={[
                      styles.giftButtonText,
                      selectedGift === gift && styles.giftButtonTextSelected,
                    ]}>
                      {gift}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          )}

          <View style={hr80}></View>

          <View style={styles.userdataout}>
            <Text style={[styles.head1, { fontSize: 22 }]}>รายละเอียด</Text>
            <View style={[styles.row, styles.compactRow]}>
              <Text style={[styles.title, styles.compactText]}>ชื่อ :</Text>
              <Text style={[styles.title, styles.compactText]}>{userdata?.name}</Text>
            </View>
            <View style={[styles.row, styles.compactRow]}>
              <Text style={[styles.title, styles.compactText]}>อีเมล :</Text>
              <Text style={[styles.title, styles.compactText]}>{userdata?.email}</Text>
            </View>
            <View style={[styles.row, styles.compactRow]}>
              <Text style={[styles.title, styles.compactText]}>โทรศัพท์ :</Text>
              <Text style={[styles.title, styles.compactText]}>{userdata?.phone}</Text>
            </View>
            <View style={[styles.row, styles.compactRow]}>
              <Text style={[styles.title, styles.compactText]}>ที่อยู่ :</Text>
              <Text style={[styles.title, styles.compactText, { flex: 1, textAlign: 'right' }]}>
                {userdata?.address}
              </Text>
            </View>
          </View>

          <View style={hr80}></View>

          <View style={{ alignItems: 'center' }}>
          <TouchableOpacity
            style={[btn1, { backgroundColor: orderdata.cart?.length === 0 ? 'gray' : colors.text1 }]}
            onPress={() => {
              if (orderdata.cart?.length === 0) {
                showStyledAlert('ไม่มีรายการ', 'ยังไม่มีรายการอาหารในคำสั่งซื้อ');
                return;
              }

              if (paymentMethod === 'เงินสดปลายทาง') {
                setShowConfirmAlert(true);
              } else {
                placenow();
              }
            }}
            disabled={orderdata.cart?.length === 0}
          >
            <Text style={styles.btntext}>ดำเนินการชำระเงิน</Text>
          </TouchableOpacity>

          </View>
        </View>
        }
      />

    <AwesomeAlert
      show={showConfirmAlert}
      showProgress={false}
      title="ยืนยันการสั่งซื้อ"
      message="คุณแน่ใจหรือไม่ว่าต้องการชำระเงินปลายทาง?"
      closeOnTouchOutside={true}
      closeOnHardwareBackPress={false}
      showCancelButton={true}
      showConfirmButton={true}
      confirmText="ยืนยัน"
      cancelText="ยกเลิก"
      confirmButtonColor={colors.text1}
      cancelButtonColor="#aaa"
      onConfirmPressed={() => {
        setShowConfirmAlert(false);
        placenow();
      }}
      onCancelPressed={() => {
        setShowConfirmAlert(false);
      }}
      contentContainerStyle={{
        width: '85%',
        paddingVertical: 30,
        paddingHorizontal: 20,
        borderRadius: 15,
      }}
      titleStyle={{
        fontSize: 24,
        fontWeight: 'bold',
        marginBottom: 10,
      }}
      messageStyle={{
        fontSize: 18,
        textAlign: 'center',
      }}
      confirmButtonStyle={{
        alignSelf: 'center',
        width: 120,
        borderRadius: 25,
        paddingVertical: 10,
      }}
      cancelButtonStyle={{
        alignSelf: 'center',
        width: 120,
        borderRadius: 25,
        paddingVertical: 10,
      }}
      confirmButtonTextStyle={{
        fontSize: 18,
        fontWeight: '600',
        textAlign: 'center',
      }}
      cancelButtonTextStyle={{
        fontSize: 18,
        fontWeight: '600',
        textAlign: 'center',
      }}
    />
    </>
  );
};

export default Placeorder;

const styles = StyleSheet.create({
  container: {
    flexDirection: 'column',
    alignItems: 'center',
  },
  head1: {
    fontSize: 30,
    fontWeight: '700',
    color: colors.text4,
    margin: 10,
    marginTop: -20,
    textAlign: 'center',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 5,
    justifyContent: 'space-between',
  },
  rowout: {
    flexDirection: 'column',
    margin: 10,
    elevation: 10,
    backgroundColor: colors.col1,
    padding: 10,
    borderRadius: 10,
  },
  qty: {
    width: 40,
    height: 30,
    backgroundColor: colors.text1,
    borderRadius: 10,
    textAlign: 'center',
    textAlignVertical: 'center',
    marginRight: 10,
    color: colors.col1,
    fontSize: 17,
    fontWeight: 'bold',
  },
  title: {
    fontSize: 17,
    fontWeight: 'bold',
    marginRight: 10,
  },
  price1: {
    fontSize: 17,
    fontWeight: 'bold',
    marginRight: 10,
    color: colors.text1,
  },
  left: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  right: {
    flexDirection: 'row',
  },
  totalprice: {
    fontSize: 17,
    fontWeight: 'bold',
    borderColor: colors.text1,
    borderWidth: 1,
    borderRadius: 10,
    padding: 5,
    paddingHorizontal: 10,
  },
  btntext: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.col1,
  },
    giftContainer: {
    marginVertical: 15,
    backgroundColor: '#fef8f5',
    padding: 10,
    borderRadius: 10,
    borderColor: colors.text1,
    borderWidth: 1,
  },
  giftTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: colors.text1,
    marginBottom: 10,
    textAlign: 'center',
  },
  giftOptions: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  giftButton: {
    borderWidth: 1,
    borderColor: colors.text1,
    borderRadius: 8,
    paddingVertical: 8,
    paddingHorizontal: 16,
  },
  giftButtonSelected: {
    backgroundColor: colors.text1,
  },
  giftButtonText: {
    color: 'black',
    fontWeight: '600',
  },
  giftButtonTextSelected: {
    color: 'white',
  },
  compactRow: {
    marginVertical: 2,
  },
  compactText: {
    fontSize: 16,
  },
  compactPrice: {
    paddingVertical: 3,
    fontSize: 16,
  },
});
