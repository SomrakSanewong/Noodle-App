import React, { useState, useEffect } from 'react';
import { StyleSheet, Text, View, TouchableOpacity, ScrollView, Image, } from 'react-native';
import { firebase } from '../../Firebase/firebaseConfig';
import AntDesign from 'react-native-vector-icons/AntDesign';
import { navbtn, navbtnin, navbtnout, colors } from '../globals/style';
import AwesomeAlert from 'react-native-awesome-alerts';

const DiscountRedemptionPage = ({ navigation }) => {
  const [userPoints, setUserPoints] = useState(0);
  const [userId, setUserId] = useState(null);
  const [alert, setAlert] = useState({
    show: false,
    title: '',
    message: '',
    onConfirm: null,
  });

  useEffect(() => {
    const currentUser = firebase.auth().currentUser;
    if (currentUser) {
      const uid = currentUser.uid;
      setUserId(uid);
      const docRef = firebase.firestore().collection('UserRewards').doc(uid);

      const unsubscribe = docRef.onSnapshot(docSnap => {
        if (docSnap.exists) {
          setUserPoints(docSnap.data().points || 0);
        } else {
          setUserPoints(0);
        }
      });

      return () => unsubscribe();
    }
  }, []);

  const generateCode = (length = 8) => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    return Array.from({ length }, () => chars.charAt(Math.floor(Math.random() * chars.length))).join('');
  };

  const handleRedeem = (requiredPoints, discountValue, description) => {
    if (userPoints >= requiredPoints) {
      setAlert({
        show: true,
        title: 'ยืนยันการแลก',
        message: `คุณต้องการแลก ${description} หรือไม่?`,
        onConfirm: () => {
          redeemDiscount(requiredPoints, discountValue, description);
          setAlert({ ...alert, show: false });
        },
      });
    } else {
      setAlert({
        show: true,
        title: 'แต้มไม่เพียงพอ',
        message: `คุณต้องมีอย่างน้อย ${requiredPoints} แต้มเพื่อแลก ${description}`,
        onConfirm: () => setAlert({ ...alert, show: false }),
      });
    }
  };

  const redeemDiscount = async (requiredPoints, discountValue, description) => {
    try {
      const code = generateCode();
      const discountDocRef = firebase.firestore().collection('DiscountCodes').doc(code);
      const userRewardsRef = firebase.firestore().collection('UserRewards').doc(userId);

      await discountDocRef.set({
        code,
        discountValue,
        description,
        userId,
        redeemed: false,
        redeemedAt: firebase.firestore.FieldValue.serverTimestamp(),
      });

      await userRewardsRef.update({
        points: firebase.firestore.FieldValue.increment(-requiredPoints),
        redeemedCodes: firebase.firestore.FieldValue.arrayUnion(code),
      });

      setUserPoints(prev => prev - requiredPoints);

      setAlert({
        show: true,
        title: 'แลกสำเร็จ 🎉',
        message: `คุณแลก ${description} เรียบร้อยแล้ว!\nรหัสของคุณคือ: ${code}`,
        onConfirm: () => setAlert({ ...alert, show: false }),
      });
    } catch (error) {
      console.error(error);
      setAlert({
        show: true,
        title: 'เกิดข้อผิดพลาด',
        message: 'ไม่สามารถเชื่อมต่อกับ Firebase ได้ กรุณาลองใหม่',
        onConfirm: () => setAlert({ ...alert, show: false }),
      });
    }
  };

  const renderRedeemButton = (requiredPoints, discountValue, description) => {
    const isDisabled = userPoints < requiredPoints;
    return (
      <TouchableOpacity
        style={[styles.discountItem, isDisabled && { opacity: 0.5 }]}
        disabled={isDisabled}
        onPress={() => handleRedeem(requiredPoints, discountValue, description)}
      >
        <Text style={styles.discountText}>
          🎁 {requiredPoints} แต้ม แลก {description}
        </Text>
        {isDisabled && (
          <Text style={styles.disabledText}>แต้มไม่เพียงพอ</Text>
        )}
      </TouchableOpacity>
    );
  };

  return (
    <>
      <ScrollView style={styles.container}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={navbtnout}>
          <View style={navbtn}>
            <AntDesign name="back" size={24} color="black" style={navbtnin} />
          </View>
        </TouchableOpacity>

        <Text style={styles.header}>แลกส่วนลดด้วยแต้ม</Text>
        <Text style={styles.pointsText}>
          แต้มสะสมของคุณ: <Text style={styles.pointValue}>{userPoints}</Text> แต้ม
        </Text>

        <View style={styles.centerWrap}>
          {renderRedeemButton(3, 10, 'ส่วนลด 10 บาท')}
          {renderRedeemButton(7, 30, 'ส่วนลด 30 บาท')}
          {renderRedeemButton(10, 100, 'ส่วนลด 100 บาท')}

          <TouchableOpacity style={styles.mycodeBtn} onPress={() => navigation.navigate('MyDiscountsPage')}>
            <Text style={styles.mycodeText}>ดูโค้ดส่วนลดของฉัน</Text>
          </TouchableOpacity>

          {/* เพิ่มภาพด้านล่าง */}
          <Image
            source={require('../../assets/OfferSliderImage/4.png')}
            style={styles.footerImage}
            resizeMode="contain"
          />
        </View>
      </ScrollView>

      <AwesomeAlert
        show={alert.show}
        title={alert.title}
        message={alert.message}
        closeOnTouchOutside={false}
        closeOnHardwareBackPress={false}
        showConfirmButton={true}
        confirmText="ตกลง"
        confirmButtonColor={colors.primary || "#27ae60"}
        onConfirmPressed={alert.onConfirm}
      />
    </>
  );
};

export default DiscountRedemptionPage;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  header: {
    fontSize: 26,
    fontWeight: 'bold',
    marginTop: 10,
    color: colors.text4,
    textAlign: 'center',
  },
  pointsText: {
    fontSize: 18,
    textAlign: 'center',
    marginBottom: 20,
  },
  pointValue: {
    color: colors.primary || '#f57c00',
    fontWeight: 'bold',
  },
  centerWrap: {
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 10,
    paddingBottom: 40,
  },
  discountItem: {
    width: '85%',
    paddingVertical: 14,
    paddingHorizontal: 12,
    backgroundColor: '#ffe4b5',
    borderRadius: 10,
    marginVertical: 8,
    borderWidth: 1,
    borderColor: '#f4a261',
    alignItems: 'center',
  },
  discountText: {
    fontSize: 18,
    color: '#333',
    fontWeight: '600',
  },
  disabledText: {
    marginTop: 5,
    fontSize: 14,
    color: 'gray',
  },
  mycodeBtn: {
    marginTop: 30,
    padding: 15,
    backgroundColor: colors.text1 || '#2196f3',
    borderRadius: 10,
    alignItems: 'center',
    width: '85%',
  },
  mycodeText: {
    fontSize: 16,
    color: '#fff',
    fontWeight: 'bold',
  },
  footerImage: {
    width: '100%',
    height: 250,
    marginTop: 25,
  },
});
