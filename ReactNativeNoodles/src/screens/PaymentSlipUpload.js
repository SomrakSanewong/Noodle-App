import React, { useState } from 'react';
import { View, Text,Image, TouchableOpacity, StyleSheet, ScrollView, Dimensions, Platform, Alert,} from 'react-native';
import { launchImageLibrary } from 'react-native-image-picker';
import RNFS from 'react-native-fs';
import AwesomeAlert from 'react-native-awesome-alerts';
import storage from '@react-native-firebase/storage';
import firestore from '@react-native-firebase/firestore';
import auth from '@react-native-firebase/auth';

const screenWidth = Dimensions.get('window').width;

const PaymentSlipUpload = ({ route, navigation }) => {
  const { orderid, finalTotal } = route.params;
  const [image, setImage] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [showAlert, setShowAlert] = useState(false);

  const getPathFromUri = async (uri) => {
    if (Platform.OS === 'android' && uri.startsWith('content://')) {
      const stat = await RNFS.stat(uri);
      return stat.path;
    }
    return uri.replace('file://', '');
  };

  const pickImage = () => {
    launchImageLibrary(
      {
        mediaType: 'photo',
        quality: 1,
      },
      (response) => {
        if (response.didCancel) {
          console.log('❌ User cancelled image picker');
        } else if (response.errorMessage) {
          console.log('❌ ImagePicker Error: ', response.errorMessage);
        } else {
          const source = response.assets[0];
          console.log('✅ Selected image:', source);
          setImage(source);
        }
      }
    );
  };

  const handleRemoveImage = () => {
    setImage(null);
  };

  const handleUpload = async () => {
    if (!image?.uri) return;
    setUploading(true);

    try {
      const actualPath = await getPathFromUri(image.uri);
      const base64 = await RNFS.readFile(actualPath, 'base64');

      const fileName = `payment_slip_${Date.now()}.jpg`;
      const ref = storage().ref(`payment_slips/${fileName}`);

      await ref.putString(base64, 'base64', {
        contentType: image.type || 'image/jpeg',
      });

      const downloadURL = await ref.getDownloadURL();

      const pendingRef = firestore().collection('PendingPayments').doc(orderid);
      const pendingDoc = await pendingRef.get();

      if (!pendingDoc.exists) {
        throw new Error('ไม่พบข้อมูลคำสั่งซื้อชั่วคราว');
      }

      const orderData = pendingDoc.data();

      await firestore().collection('UserOrders').doc(orderid).set({
        ...orderData,
        orderstatus: 'pending', 
      });

      await firestore().collection('SlipUploads').doc(orderid).set({
        slipUrl: downloadURL,
        status: 'รอตรวจสอบ',
        createdAt: firestore.FieldValue.serverTimestamp(),
        total: finalTotal,
        orderid: orderid,
        name: orderData.ordername || 'ไม่ทราบชื่อ',
      });

      await pendingRef.delete();

      console.log('✅ ย้ายข้อมูลและบันทึกสลิปสำเร็จ');
      setShowAlert(true);
    } catch (e) {
      console.error('❌ Upload error:', e.code, e.message);
      Alert.alert('อัปโหลดล้มเหลว', `${e.message}`);
    } finally {
      setUploading(false);
    }
  };
  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>ยอดเงิน: {finalTotal} บาท</Text>

      <Text style={styles.label}>โปรดโอนเงินผ่าน QR Code</Text>
      <Image
        source={require('../../assets/qr_promptpay.png')}
        style={styles.qrImage}
      />

      <Text style={styles.label}>จากนั้นแนบสลิปการโอน</Text>

      {image && (
        <Image source={{ uri: image.uri }} style={styles.image} />
      )}

    <TouchableOpacity style={[styles.buttonBase, styles.button]} onPress={pickImage}>
      <Text style={styles.buttonText}>เลือกรูปสลิป</Text>
    </TouchableOpacity>

    {image && (
      <>
        <TouchableOpacity style={[styles.buttonBase, styles.deleteButton]} onPress={handleRemoveImage}>
          <Text style={styles.buttonText}>ลบสลิป</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.buttonBase, styles.uploadButton]}
          onPress={handleUpload}
          disabled={uploading}
        >
          <Text style={styles.buttonText}>
            {uploading ? 'กำลังอัปโหลด...' : 'ยืนยันการโอน'}
          </Text>
        </TouchableOpacity>
      </>
    )}

      <AwesomeAlert
        show={showAlert}
        showProgress={false}
        title="อัปโหลดสำเร็จ"
        closeOnTouchOutside={false}
        closeOnHardwareBackPress={false}
        showConfirmButton={true}
        confirmText="ตกลง"
        confirmButtonColor="#27ae60"
        onConfirmPressed={() => {
          setShowAlert(false);
          navigation.navigate('Home');
        }}
        contentContainerStyle={{
          width: '85%',
          paddingVertical: 30,
          paddingHorizontal: 20,
          borderRadius: 15,
        }}
        titleStyle={{
          fontSize: 22,
          fontWeight: 'bold',
          marginBottom: 10,
          textAlign: 'center',
        }}
        confirmButtonStyle={{
          alignSelf: 'center',
          width: 150,
          borderRadius: 25,
          paddingVertical: 10,
        }}
        confirmButtonTextStyle={{
          fontSize: 16,
          fontWeight: '600',
          textAlign: 'center',
        }}
      />
    </ScrollView>
  );
};

export default PaymentSlipUpload;

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    padding: 24,
    backgroundColor: '#f9f9f9',
    alignItems: 'center',
    paddingBottom: 60,
  },
  title: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#2c3e50',
    marginBottom: 16,
    textAlign: 'center',
  },
  label: {
    fontSize: 18,
    color: '#34495e',
    marginTop: 10,
    marginBottom: 6,
    textAlign: 'center',
  },
  qrImage: {
    width: 280,
    height: 280,
    resizeMode: 'contain',
    marginVertical: 20,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#ddd',
    backgroundColor: '#fff',
    elevation: 2,
  },
  image: {
    width: screenWidth - 40,
    height: screenWidth - 40,
    marginVertical: 20,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#ddd',
    backgroundColor: '#fff',
    resizeMode: 'contain',
    elevation: 2,
  },
  button: {
    backgroundColor: '#2980b9',
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 12,
    marginTop: 10,
    marginBottom: 8,
    elevation: 2,
  },
  uploadButton: {
    backgroundColor: '#27ae60',
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 12,
    marginBottom: 40,
    elevation: 2,
  },
  deleteButton: {
    backgroundColor: '#e74c3c',
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 12,
    marginBottom: 10,
    elevation: 2,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
  },
  buttonBase: {
    width: '85%',
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 6,
    elevation: 2,
  },
  button: {
    backgroundColor: '#2980b9',
  },
  uploadButton: {
    backgroundColor: '#27ae60',
  },
  deleteButton: {
    backgroundColor: '#e74c3c',
  },


});
