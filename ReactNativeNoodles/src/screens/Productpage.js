import { StyleSheet, Text, View, ScrollView, TouchableOpacity, Image, TextInput } from 'react-native';
import React, { useState } from 'react';
import AntDesign from 'react-native-vector-icons/AntDesign';
import { btn2, colors, hr80, incdecbtn, incdecinput, incdecout, navbtn, navbtnin, navbtnout, nonveg, veg } from '../globals/style';
import { firebase } from '../../Firebase/firebaseConfig';
import AwesomeAlert from 'react-native-awesome-alerts';

const Productpage = ({ navigation, route }) => {
  const { data } = route.params;

  const [quantity, setQuantity] = useState(1);
  const [addonQuantities, setAddonQuantities] = useState(
    (data.addons || []).map(() => 0)
  );
  const [specialType, setSpecialType] = useState('ธรรมดา');
  const [vegetableOption, setVegetableOption] = useState('ใส่ผัก');
  const [extraNote, setExtraNote] = useState('');
  const [showAlert, setShowAlert] = useState(false);

  const specialAdd = specialType === 'พิเศษ' ? 10 * quantity : 0;

  const updateAddonQty = (index, change) => {
    setAddonQuantities((prev) => {
      const updated = [...prev];
      updated[index] = Math.max(0, updated[index] + change);
      return updated;
    });
  };

  const perBowlAddonPrice = (data.addons || []).reduce((sum, addon, i) => {
    const qty = addonQuantities[i];
    const price = parseInt(addon.price || '0');
    return sum + qty * price;
  }, 0);

  const totalAddonPrice = perBowlAddonPrice * quantity;

  const totalPrice =
    parseInt(data.foodPrice || '0') * quantity + totalAddonPrice + specialAdd;

  const handleSubmit = (type) => {
    const docRef = firebase
      .firestore()
      .collection('UserCart')
      .doc(firebase.auth().currentUser.uid);

    const cartItem = {
      data,
      Foodquantity: quantity,
      Addons: (data.addons || []).map((addon, i) => ({
        name: addon.name,
        price: addon.price,
        quantity: addonQuantities[i],
      })),
      ExtraNote: extraNote,
      SpecialType: specialType,
      VegetableOption: vegetableOption,
      SpecialAddPrice: specialAdd,
    };

    if (type === 'add') {
      docRef.get().then((doc) => {
        if (doc.exists) {
          docRef.update({
            cart: firebase.firestore.FieldValue.arrayUnion(cartItem),
          });
        } else {
          docRef.set({ cart: [cartItem] });
        }
        setShowAlert(true);
      });
    } else {
      navigation.navigate('placeorder', {
        cartdata: JSON.stringify({ cart: [cartItem] }),
      });
    }
  };

  return (
    <ScrollView style={styles.container}>
      <TouchableOpacity onPress={() => navigation.goBack()} style={navbtnout}>
        <View style={navbtn}>
          <AntDesign name="back" size={24} color="black" style={navbtnin} />
        </View>
      </TouchableOpacity>

      <Image source={{ uri: data.foodImageUrl }} style={styles.image} />

      <View style={styles.content}>
        <Text style={styles.title}>{data.foodName}</Text>
        <Text style={styles.price}>{data.foodPrice} บาท</Text>
        {data.foodType === 'veg' && (
          <Text style={styles.label}>หมวดหมู่: {data.foodDescription || '-'}</Text>
        )}
      {data.foodType === 'veg' && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>เลือกประเภท</Text>
          <View style={styles.row}>
            {['ธรรมดา', 'พิเศษ'].map((type) => (
              <TouchableOpacity
                key={type}
                style={[
                  styles.optionBtn,
                  specialType === type && styles.optionSelected,
                ]}
                onPress={() => setSpecialType(type)}
              >
                <Text
                  style={[
                    styles.optionText,
                    specialType === type && styles.optionTextSelected,
                  ]}
                >
                  {type === 'พิเศษ' ? 'พิเศษ (+10 บาท)' : type}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      )}

      {data.foodType === 'veg' && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>ตัวเลือกผัก</Text>
          <View style={styles.row}>
            {['ใส่ผัก', 'ไม่ใส่ผัก'].map((opt) => (
              <TouchableOpacity
                key={opt}
                style={[
                  styles.optionBtn,
                  vegetableOption === opt && styles.optionSelected,
                ]}
                onPress={() => setVegetableOption(opt)}
              >
                <Text
                  style={[
                    styles.optionText,
                    vegetableOption === opt && styles.optionTextSelected,
                  ]}
                >
                  {opt}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      )}

        {data.addons && data.addons.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>รายการเพิ่มเติม</Text>
            {data.addons.map((addon, i) => {
              const isDisabled = !addon.isAvailable;
              const qty = addonQuantities[i];
              return (
                <View key={i} style={styles.addonRow}>
                  <Text style={styles.addonText}>
                    {addon.name} ({addon.price} บาท)
                    {isDisabled && <Text style={styles.outOfStock}> (สินค้าหมด)</Text>}
                  </Text>
                  <View style={styles.qtyBox}>
                    <Text
                      onPress={() => {
                        if (!isDisabled && qty > 0) updateAddonQty(i, -1);
                      }}
                      style={[
                        styles.qtyBtn,
                        (isDisabled || qty === 0) && styles.disabledBtn,
                      ]}
                    >
                      -
                    </Text>
                    <Text style={styles.qtyText}>{qty}</Text>
                    <Text
                      onPress={() => {
                        if (!isDisabled) updateAddonQty(i, 1);
                      }}
                      style={[
                        styles.qtyBtn,
                        isDisabled && styles.disabledBtn,
                      ]}
                    >
                      +
                    </Text>
                  </View>
                </View>
              );
            })}
          </View>
        )}

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>จำนวน</Text>
          <View style={styles.qtyBox}>
            <Text onPress={() => setQuantity(Math.max(1, quantity - 1))} style={styles.qtyBtn}>-</Text>
            <Text style={styles.qtyText}>{quantity}</Text>
            <Text onPress={() => setQuantity(quantity + 1)} style={styles.qtyBtn}>+</Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>หมายเหตุเพิ่มเติม</Text>
          <TextInput
            style={styles.textarea}
            value={extraNote}
            onChangeText={setExtraNote}
            placeholder="เช่น ไม่เผ็ด, น้ำจิ้มแยก"
            multiline
          />
        </View>

        <View style={styles.section}>
          <Text style={styles.totalText}>ราคารวม: {totalPrice} บาท</Text>
        </View>

        <View style={styles.btnGroup}>
          <TouchableOpacity style={btn2} onPress={() => handleSubmit('add')}>
            <Text style={styles.btntxt}>เพิ่มลงในรถเข็น</Text>
          </TouchableOpacity>
          <TouchableOpacity style={btn2} onPress={() => handleSubmit('buy')}>
            <Text style={styles.btntxt}>ซื้อเลย</Text>
          </TouchableOpacity>
        </View>
      </View>

      <AwesomeAlert
        show={showAlert}
        title="เพิ่มสำเร็จ"
        message="สินค้าถูกเพิ่มในรถเข็นแล้ว"
        confirmText="ตกลง"
        showConfirmButton
        onConfirmPressed={() => setShowAlert(false)}
        closeOnTouchOutside

        contentContainerStyle={{
          borderRadius: 20,
          padding: 20,
          backgroundColor: '#fff',
        }}
        titleStyle={{
          fontSize: 22,
          fontWeight: 'bold',
          color: colors.text1,
          textAlign: 'center',
        }}
        messageStyle={{
          fontSize: 18,
          color: colors.text2,
          textAlign: 'center',
          marginTop: 10,
        }}
        confirmButtonStyle={{
          backgroundColor: colors.text1,
          paddingVertical: 10,
          paddingHorizontal: 25,
          borderRadius: 10,
        }}
        confirmButtonTextStyle={{
          fontSize: 16,
          color: '#fff',
          fontWeight: 'bold',
        }}
      />

    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  backBtn: { padding: 10 },
  image: { width: '100%', height: 250 },
  content: { padding: 20 },
  title: { fontSize: 26, fontWeight: 'bold', color: colors.text4 },
  price: { fontSize: 22, color: colors.text3, marginBottom: 10 },
  label: { fontSize: 16, color: colors.text2 },
  section: { marginTop: 20 },
  sectionTitle: { fontSize: 20, fontWeight: 'bold', marginBottom: 10 },
  row: { flexDirection: 'row', gap: 10 },
  optionBtn: {
    paddingVertical: 6,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: colors.text2,
    borderRadius: 20,
  },
  optionSelected: { backgroundColor: colors.text1 },
  optionText: { fontSize: 18, color: colors.text3 },
  optionTextSelected: { color: 'white' },
  addonRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
    alignItems: 'center',
  },
  addonText: { fontSize: 18, color: colors.text3 },
  qtyBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderWidth: 1,
    borderColor: colors.text3,
    padding: 5,
    borderRadius: 10,
  },
  qtyBtn: { fontSize: 20, paddingHorizontal: 10 },
  qtyText: { fontSize: 18 },
  textarea: {
    borderWidth: 1,
    borderColor: colors.text2,
    borderRadius: 10,
    padding: 10,
    minHeight: 60,
    textAlignVertical: 'top',
  },
  totalText: { fontSize: 24, fontWeight: 'bold', textAlign: 'center', color: colors.text4 },
  btnGroup: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: 20,
  },
  btntxt: {
    backgroundColor: colors.text1,
    color: 'white',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 10,
    fontSize: 16,
  },
  backBtn: {
    position: 'absolute',
    top: 40,
    left: 20,
    zIndex: 10,
  },
  
  backBtnInner: {
    backgroundColor: colors.text1,
    padding: 10,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
  },
  outOfStock: {
    color: 'red',
    fontSize: 14,
    marginLeft: 5,
  },
  disabledBtn: {
    color: '#ccc',
  },
  
});

export default Productpage;
