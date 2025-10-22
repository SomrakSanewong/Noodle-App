import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet } from 'react-native';
import { firebase } from '../../Firebase/firebaseConfig';
import AntDesign from 'react-native-vector-icons/AntDesign';
import Octicons from 'react-native-vector-icons/Octicons';
import { btn2, btn3, colors, navbtn, navbtnin } from '../globals/style';
import AwesomeAlert from 'react-native-awesome-alerts';
import axios from 'axios';

const GOOGLE_API_KEY = 'AIzaSyA5ckV0rj6mEKht39Q5DJQRIvAzzTQsmPw';
const ORIGIN_ADDRESS = 'จรัญสนิทวงศ์ 4 กรุงเทพ';

const Userprofile = ({ navigation }) => {
  const [userloggeduid, setUserloggeduid] = useState(null);
  const [userdata, setUserdata] = useState(null);
  const [edit, setEdit] = useState(false);
  const [changepw, setChangepw] = useState(false);

  const [newname, setNewName] = useState('');
  const [newaddress, setNewAddress] = useState('');
  const [newphone, setNewPhone] = useState('');

  const [oldpassword, setOldPassword] = useState('');
  const [newpassword, setNewPassword] = useState('');
  const [confirmpassword, setConfirmPassword] = useState('');

  const [showOld, setShowOld] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const [alertVisible, setAlertVisible] = useState(false);
  const [alertTitle, setAlertTitle] = useState('');
  const [alertMsg, setAlertMsg] = useState('');
  
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);


  const showAlert = (title, msg) => {
    setAlertTitle(title);
    setAlertMsg(msg);
    setAlertVisible(true);
  };

  useEffect(() => {
    const unsubscribe = firebase.auth().onAuthStateChanged((user) => {
      if (user) {
        setUserloggeduid(user.uid);
      }
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (userloggeduid) {
      getuserdata();
    }
  }, [userloggeduid]);

  const getuserdata = async () => {
    const docRef = firebase.firestore().collection('UserData').where('uid', '==', userloggeduid);
    const doc = await docRef.get();
    if (!doc.empty) {
      doc.forEach((doc) => setUserdata(doc.data()));
    }
  };

  useEffect(() => {
    if (userdata) {
      setNewName(userdata.name || '');
      setNewPhone(userdata.phone || '');
      setNewAddress(userdata.address || '');
    }
  }, [userdata]);

  const isPasswordStrong = (password) => {
    const hasLowerCase = /[a-z]/.test(password);
    const hasNumber = /\d/.test(password);
    const isValidLength = password.length >= 8 && password.length <= 20;
    return hasLowerCase && hasNumber && isValidLength;
  };

  const checkDistance = async (userAddress) => {
    const url = ``;
    try {
      const response = await axios.get(url);
      const distanceInMeters = response.data.rows[0].elements[0].distance.value;
      return distanceInMeters / 1000; // km
    } catch (error) {
      console.error('Distance check error:', error);
      return null;
    }
  };

  const updateuser = async () => {
    if (!newaddress) {
      showAlert('แจ้งเตือน', 'กรุณากรอกที่อยู่');
      return;
    }

    const distance = await checkDistance(newaddress);
    if (distance === null) {
      showAlert('แจ้งเตือน', 'ไม่สามารถตรวจสอบระยะทางได้ กรุณาตรวจสอบที่อยู่');
      return;
    } else if (distance > 5) {
      showAlert('แจ้งเตือน', 'ที่อยู่ใหม่ของคุณอยู่นอกพื้นที่ให้บริการ\n(เกิน 5 กม.)');
      return;
    }

    const docRef = firebase.firestore().collection('UserData').where('uid', '==', userloggeduid);
    const doc = await docRef.get();
    if (!doc.empty) {
      doc.forEach((doc) => {
        doc.ref.update({
          name: newname,
          phone: newphone,
          address: newaddress,
        });
      });
      showAlert('สำเร็จ', 'อัปเดตข้อมูลสำเร็จ');
      getuserdata();
      setEdit(false);
    }
  };
  const updatepassword = async () => {
    if (!oldpassword || !newpassword || !confirmpassword) {
      showAlert('แจ้งเตือน', 'กรุณากรอกรหัสผ่านให้ครบทุกช่อง');
      return;
    }
    if (newpassword !== confirmpassword) {
      showAlert('แจ้งเตือน', 'รหัสผ่านใหม่และยืนยันรหัสผ่านไม่ตรงกัน');
      return;
    }
    if (!isPasswordStrong(newpassword)) {
      showAlert('แจ้งเตือน', 'รหัสผ่านต้องมี 8–20 ตัวอักษร และประกอบด้วย a-z และ 0-9');
      return;
    }

    const user = firebase.auth().currentUser;
    const cred = firebase.auth.EmailAuthProvider.credential(user.email, oldpassword);

    try {
      await user.reauthenticateWithCredential(cred);
      await user.updatePassword(newpassword);

      const docRef = firebase.firestore().collection('UserData').where('uid', '==', userloggeduid);
      const doc = await docRef.get();
      doc.forEach((doc) => doc.ref.update({ password: newpassword }));

      showAlert('สำเร็จ', 'เปลี่ยนรหัสผ่านสำเร็จ');
      await firebase.auth().signOut();
      navigation.navigate('Login');
    } catch (error) {
      if (
        error.message.includes('auth/wrong-password') ||
        error.message.includes('auth/invalid-credential')
      ) {
        showAlert('แจ้งเตือน', 'รหัสผ่านเก่าไม่ถูกต้อง');
      } else {
        showAlert('ข้อผิดพลาด', error.message);
      }
    }
  };

  const logoutuser = () => {
    setShowLogoutConfirm(true);
  };

  return (
    <View style={styles.containerout}>
      <TouchableOpacity onPress={() => navigation.navigate('Home')}>
        <View style={navbtn}>
          <AntDesign name="back" size={24} color="black" style={navbtnin} />
        </View>
      </TouchableOpacity>

      {!edit && !changepw && (
        <View style={styles.container}>
          <Text style={styles.head1}>โปรไฟล์ของคุณ</Text>
          <View style={styles.containerin}>
            <Text style={styles.head2}>ชื่อ: <Text style={styles.head2in}>{userdata?.name || 'loading'}</Text></Text>
            <Text style={styles.head2}>อีเมล: <Text style={styles.head2in}>{userdata?.email || 'loading'}</Text></Text>
            <Text style={styles.head2}>โทรศัพท์: <Text style={styles.head2in}>{userdata?.phone || 'loading'}</Text></Text>
            <Text style={styles.head2}>ที่อยู่: <Text style={styles.head2in}>{userdata?.address || 'loading'}</Text></Text>
          </View>

          <View style={styles.gridButtonContainer}>
            <View style={styles.buttonRow}>
              <TouchableOpacity onPress={() => { setEdit(true); setChangepw(false); }} style={styles.gridBtn}>
                <View style={btn2}><Text style={styles.btntxt}>แก้ไขโปรไฟล์</Text></View>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => { setChangepw(true); setEdit(false); }} style={styles.gridBtn}>
                <View style={btn2}><Text style={styles.btntxt}>เปลี่ยนรหัสผ่าน</Text></View>
              </TouchableOpacity>
            </View>
            <View style={styles.buttonRow}>
              <TouchableOpacity onPress={() => navigation.navigate('Chat')} style={styles.gridBtn}>
                <View style={btn2}><Text style={styles.btntxt}>ไปที่แชท</Text></View>
              </TouchableOpacity>
              <TouchableOpacity onPress={logoutuser} style={styles.gridBtn}>
                <View style={btn3}><Text style={styles.btntxt}>ออกจากระบบ</Text></View>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      )}

      {edit && (
        <View style={styles.container}>
          <Text style={styles.head1}>แก้ไขโปรไฟล์</Text>
          <View style={styles.containerin}>
            <View style={styles.inputWrapper}>
              <AntDesign name="user" size={20} color="#aaa" style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                placeholder="ชื่อใหม่"
                value={newname}
                onChangeText={setNewName}
              />
            </View>

            <View style={styles.inputWrapper}>
              <AntDesign name="phone" size={20} color="#aaa" style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                placeholder="เบอร์โทรใหม่"
                value={newphone}
                keyboardType="phone-pad"
                onChangeText={setNewPhone}
              />
            </View>

            <View style={styles.inputWrapper}>
              <AntDesign name="home" size={20} color="#aaa" style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                placeholder="ที่อยู่ใหม่"
                value={newaddress}
                onChangeText={setNewAddress}
              />
            </View>
          </View>

          <View style={styles.buttonRow}>
            <TouchableOpacity onPress={updateuser} style={styles.saveButton}>
              <Text style={styles.btntxt}>บันทึก</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => setEdit(false)} style={styles.cancelButton}>
              <Text style={styles.btntxt}>ยกเลิก</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      {changepw && (
        <View style={styles.container}>
          <Text style={styles.head1}>เปลี่ยนรหัสผ่าน</Text>
          <View style={styles.containerin}>
            <View style={styles.inputWrapper}>
              <Octicons name="lock" size={20} color="#aaa" style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                placeholder="รหัสผ่านเดิม"
                secureTextEntry={!showOld}
                value={oldpassword}
                onChangeText={setOldPassword}
              />
              <TouchableOpacity onPress={() => setShowOld(!showOld)}>
                <AntDesign name={showOld ? 'eye' : 'eyeo'} size={20} color="#555" />
              </TouchableOpacity>
            </View>

            <View style={styles.inputWrapper}>
              <Octicons name="lock" size={20} color="#aaa" style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                placeholder="รหัสผ่านใหม่"
                secureTextEntry={!showNew}
                value={newpassword}
                onChangeText={setNewPassword}
              />
              <TouchableOpacity onPress={() => setShowNew(!showNew)}>
                <AntDesign name={showNew ? 'eye' : 'eyeo'} size={20} color="#555" />
              </TouchableOpacity>
            </View>

            <View style={styles.inputWrapper}>
              <Octicons name="lock" size={20} color="#aaa" style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                placeholder="ยืนยันรหัสผ่านใหม่"
                secureTextEntry={!showConfirm}
                value={confirmpassword}
                onChangeText={setConfirmPassword}
              />
              <TouchableOpacity onPress={() => setShowConfirm(!showConfirm)}>
                <AntDesign name={showConfirm ? 'eye' : 'eyeo'} size={20} color="#555" />
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.buttonRow}>
            <TouchableOpacity onPress={updatepassword} style={styles.saveButton}>
              <Text style={styles.btntxt}>บันทึก</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => setChangepw(false)} style={styles.cancelButton}>
              <Text style={styles.btntxt}>ยกเลิก</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
    <AwesomeAlert
      show={showLogoutConfirm}
      showProgress={false}
      title="ออกจากระบบ"
      message="คุณต้องการออกจากระบบใช่หรือไม่?"
      closeOnTouchOutside={true}
      closeOnHardwareBackPress={false}
      showCancelButton={true}
      showConfirmButton={true}
      confirmText="ยืนยัน"
      cancelText="ยกเลิก"
      confirmButtonColor="red"
      cancelButtonColor="#aaa"
      onConfirmPressed={() => {
        firebase.auth().signOut().then(() => {
          setShowLogoutConfirm(false);
          showAlert('สำเร็จ', 'ออกจากระบบเรียบร้อยแล้ว');
          navigation.navigate('Login');
        });
      }}
      onCancelPressed={() => {
        setShowLogoutConfirm(false);
      }}
      titleStyle={{ fontWeight: 'bold', fontSize: 20, color: 'red' }}
      messageStyle={{ fontSize: 16, textAlign: 'center', lineHeight: 22 }}
      contentContainerStyle={{
        borderRadius: 16,
        padding: 20,
        width: '85%',
        maxWidth: 400,
        alignSelf: 'center',
      }}
      confirmButtonStyle={{
        paddingHorizontal: 20,
        borderRadius: 10,
      }}
      cancelButtonStyle={{
        paddingHorizontal: 20,
        borderRadius: 10,
      }}
      confirmButtonTextStyle={{
        fontSize: 16,
        fontWeight: '600',
      }}
      cancelButtonTextStyle={{
        fontSize: 16,
        fontWeight: '600',
      }}
    />
    </View>
  );
};

export default Userprofile;

const styles = StyleSheet.create({
  containerout: {
    flex: 1,
    backgroundColor: '#fdfdfd',
    width: '100%',
  },
  container: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 10,
  },
  head1: {
    fontSize: 28,
    fontWeight: 'bold',
    color: colors.primary || 'black',
    marginVertical: 20,
    textAlign: 'center',
  },
  containerin: {
    width: '100%',
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 12,
    padding: 20,
    marginVertical: 15,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 6,
    elevation: 4,
  },
  head2: {
    fontSize: 18,
    fontWeight: '400',
    color: '#444',
    marginVertical: 6,
  },
  head2in: {
    fontWeight: '600',
    color: '#111',
  },
  input: {
    flex: 1,
    marginVertical: 10,
    backgroundColor: '#f9f9f9',
    borderRadius: 12,
    paddingHorizontal: 15,
    paddingVertical: 12,
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#ccc',
  },
  btntxt: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
    textAlign: 'center',
    paddingVertical: 10,
  },
  gridButtonContainer: {
    width: '100%',
    marginTop: 20,
  },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 15,
  },
  gridBtn: {
    flex: 0.48,
  },
  inputWrapper: {
  flexDirection: 'row',
  alignItems: 'center',
  backgroundColor: '#f9f9f9',
  borderRadius: 12,
  borderWidth: 1,
  borderColor: '#ccc',
  marginVertical: 10,
  paddingLeft: 10,
},
inputIcon: {
  marginRight: 8,
},
input: {
  flex: 1,
  fontSize: 16,
  paddingVertical: 12,
  paddingHorizontal: 10,
},
saveButton: {
  flex: 0.48,
  backgroundColor: '#f33',
  borderRadius: 10,
  shadowColor: '#000',
  shadowOffset: { width: 0, height: 2 },
  shadowOpacity: 0.2,
  shadowRadius: 3,
  elevation: 4,
  alignItems: 'center',
  justifyContent: 'center',
},
cancelButton: {
  flex: 0.48,
  backgroundColor: '#bbb',
  borderRadius: 10,
  shadowColor: '#000',
  shadowOffset: { width: 0, height: 2 },
  shadowOpacity: 0.2,
  shadowRadius: 3,
  elevation: 4,
  alignItems: 'center',
  justifyContent: 'center',
},

});
