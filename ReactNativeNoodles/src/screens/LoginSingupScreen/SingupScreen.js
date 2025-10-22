import React, { useState } from 'react';
import { StyleSheet, Text, TextInput, TouchableOpacity, View, ScrollView, KeyboardAvoidingView, Platform } from 'react-native';
import { titles, colors, btn1, hr80 } from '../../globals/style';
import AntDesign from 'react-native-vector-icons/AntDesign';
import Octicons from 'react-native-vector-icons/Octicons';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import Feather from 'react-native-vector-icons/Feather';
import Entypo from 'react-native-vector-icons/Entypo';
import { firebase } from '../../../Firebase/firebaseConfig';
import axios from 'axios';

const GOOGLE_API_KEY = 'AIzaSyA5ckV0rj6mEKht39Q5DJQRIvAzzTQsmPw';
const ORIGIN_ADDRESS = 'จรัญสนิทวงศ์ 4 กรุงเทพ';

const SignupScreen = ({ navigation }) => {
  const [emailfocus, setEmailfocus] = useState(false);
  const [passwordfocus, setPasswordfocus] = useState(false);
  const [phonefocus, setPhonefocus] = useState(false);
  const [namefocus, setNamefocus] = useState(false);
  const [showpassword, setShowpassword] = useState(false);
  const [showcpassword, setShowcpassword] = useState(false);
  const [cpasswordfocus, setcPasswordfocus] = useState(false);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [cpassword, setcPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [name, setName] = useState('');
  const [address, setAddress] = useState('');
  const [customError, setCustomError] = useState('');
  const [successmsg, setSuccessmsg] = useState(null);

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
      if (response.data.status === 'OK' && response.data.rows[0].elements[0].status === 'OK') {
        const distanceInMeters = response.data.rows[0].elements[0].distance.value;
        return distanceInMeters / 1000;
      } else {
        console.log('Invalid response:', response.data);
        return null;
      }
    } catch (error) {
      console.error('Distance check error:', error);
      return null;
    }
  };

  const handleSignup = async () => {
    if (!name || !email || !password || !cpassword || !phone || !address) {
      setCustomError("กรุณากรอกข้อมูลให้ครบทุกช่อง");
      return;
    }
    if (password !== cpassword) {
      setCustomError("รหัสผ่านไม่ตรงกัน");
      return;
    }
    if (!isPasswordStrong(password)) {
      setCustomError('รหัสผ่านต้องมีอย่างน้อย 8 ตัว\nประกอบด้วย(0-9) และ (a-z)');
      return;
    }
    if (phone.length !== 10) {
      setCustomError("หมายเลขโทรศัพท์ควรเป็น 10 หลัก");
      return;
    }

    const distance = await checkDistance(address);
    if (distance === null) {
      setCustomError("กรุณาตรวจสอบที่อยู่ให้ถูกต้อง");
      return;
    } else if (distance > 5) {
      setCustomError("ที่อยู่ของคุณอยู่นอกพื้นที่ให้บริการ\n(เกิน 5 กม.)");
      return;
    }

  try {
    const existingUser = await firebase.firestore().collection('UserData')
      .where('email', '==', email).get();

    if (!existingUser.empty) {
      setCustomError("อีเมลนี้ถูกใช้แล้วในระบบ");
      return;
    }

    firebase.auth().createUserWithEmailAndPassword(email, password)
      .then((userCredentials) => {
        if (userCredentials?.user.uid != null) {
          firebase.firestore().collection('UserData').add({
            email,
            password,
            phone,
            name,
            address,
            uid: userCredentials?.user?.uid,
          }).then(() => {
            setSuccessmsg('ลงทะเบียนสำเร็จ');
          }).catch((error) => {
            console.log('firestore error ', error);
          });
        }
      })
      .catch((error) => {
        if (error.message.includes('email-already-in-use')) {
          setCustomError('อีเมลนี้ถูกใช้ไปแล้ว');
        } else if (error.message.includes('invalid-email')) {
          setCustomError('อีเมลไม่ถูกต้อง');
        } else if (error.message.includes('weak-password')) {
          setCustomError('รหัสผ่านควรมีอย่างน้อย 8 ตัวอักษร');
        } else {
          setCustomError(error.message);
        }
      });
  } catch (error) {
    console.log('sign up system error ', error.message);
  }
  };

  const handleCancel = () => {
    setName('');
    setEmail('');
    setPassword('');
    setcPassword('');
    setPhone('');
    setAddress('');
    setCustomError('');
    navigation.goBack();
  };

return (
  <KeyboardAvoidingView
    style={styles.container}
    behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
  >
    <ScrollView
      contentContainerStyle={styles.scrollContainer}
      keyboardShouldPersistTaps="handled"
    >
      {successmsg == null ? (
        <View style={styles.container}>
          <Text style={styles.head1}>ลงทะเบียน</Text>
          {customError !== '' && <Text style={styles.errormsg}>{customError}</Text>}

          <View style={styles.inputout}>
            <AntDesign name="user" size={24} color={namefocus ? colors.text1 : colors.text2} />
            <TextInput
              style={styles.input}
              placeholder="ชื่อ กรอกได้ทั้งภาษาไทยและอังกฤษ"
              value={name}
              onFocus={() => {
                setNamefocus(true);
                setCustomError('');
              }}
              onChangeText={setName}
            />
          </View>
          <Text style={styles.note}>* กรอกได้ทั้งภาษาไทยและอังกฤษ</Text>

          <View style={styles.inputout}>
            <Entypo name="email" size={24} color={emailfocus ? colors.text1 : colors.text2} />
            <TextInput
              style={styles.input}
              placeholder="อีเมล"
              keyboardType="email-address"
              autoCapitalize="none"
              value={email}
              onFocus={() => {
                setEmailfocus(true);
                setCustomError('');
              }}
              onChangeText={setEmail}
            />
          </View>

          <View style={styles.inputout}>
            <Feather name="smartphone" size={24} color={phonefocus ? colors.text1 : colors.text2} />
            <TextInput
              style={styles.input}
              placeholder="เบอร์โทรศัพท์"
              keyboardType="numeric"
              maxLength={10}
              value={phone}
              onFocus={() => {
                setPhonefocus(true);
                setCustomError('');
              }}
              onChangeText={(text) => setPhone(text.replace(/[^0-9]/g, ''))}
            />
          </View>

          <View style={styles.inputout}>
            <MaterialCommunityIcons name="lock-outline" size={24} color={passwordfocus ? colors.text1 : colors.text2} />
            <TextInput
              style={styles.input}
              placeholder="รหัสผ่าน"
              secureTextEntry={!showpassword}
              value={password}
              onFocus={() => {
                setPasswordfocus(true);
                setCustomError('');
              }}
              onChangeText={setPassword}
              autoCapitalize="none"
            />
            <Octicons name={showpassword ? "eye" : "eye-closed"} size={24} color="black" onPress={() => setShowpassword(!showpassword)} />
          </View>
          <Text style={styles.note}>* ต้องมีอย่างน้อย 8 ตัวอักษร (0-9) และ (a-z)</Text>

          <View style={styles.inputout}>
            <MaterialCommunityIcons name="lock-outline" size={24} color={cpasswordfocus ? colors.text1 : colors.text2} />
            <TextInput
              style={styles.input}
              placeholder="รหัสผ่านอีกครั้ง"
              secureTextEntry={!showcpassword}
              value={cpassword}
              onFocus={() => {
                setcPasswordfocus(true);
                setCustomError('');
              }}
              onChangeText={setcPassword}
              autoCapitalize="none"
            />
            <Octicons name={showcpassword ? "eye" : "eye-closed"} size={24} color="black" onPress={() => setShowcpassword(!showcpassword)} />
          </View>

          <Text style={styles.address}>
            กรุณากรอกที่อยู่ของคุณ <Text style={{ color: colors.text1 }}>*</Text>
          </Text>

          <View style={[styles.inputout, { marginBottom: 20 }]}>
            <TextInput
              style={[styles.input, { height: 70, textAlignVertical: 'top' }]}
              multiline
              numberOfLines={3}
              placeholder="กรุณากรอกที่อยู่"
              value={address}
              onChangeText={setAddress}
            />
          </View>

          <View style={styles.buttonRow}>
            <TouchableOpacity style={[styles.button, { backgroundColor: '#ff3c3c' }]} onPress={handleSignup}>
              <Text style={styles.buttonText}>ลงทะเบียน</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.button, { backgroundColor: '#ccc' }]} onPress={handleCancel}>
              <Text style={[styles.buttonText, { color: '#333' }]}>ยกเลิก</Text>
            </TouchableOpacity>
          </View>

          <View style={hr80}></View>
          <Text style={{ marginTop: 15, marginBottom: 40 }}>
            <Text style={styles.signup} onPress={() => navigation.navigate('Login')}> เข้าสู่ระบบ</Text>
          </Text>
        </View>
      ) : (
        <View style={styles.container1}>
          <Text style={styles.successmessage}>{successmsg}</Text>
          <TouchableOpacity style={btn1} onPress={() => navigation.navigate('Login')}>
            <Text style={{ color: colors.col1, fontSize: titles.btntxt, fontWeight: "bold" }}>เข้าสู่ระบบ</Text>
          </TouchableOpacity>
          <TouchableOpacity style={btn1} onPress={() => setSuccessmsg(null)}>
            <Text style={{ color: colors.col1, fontSize: titles.btntxt, fontWeight: "bold" }}>กลับไป</Text>
          </TouchableOpacity>
        </View>
      )}
    </ScrollView>
  </KeyboardAvoidingView>
);
};
const styles = StyleSheet.create({
  container: {
    flex: 1,
    width: '100%',
    alignItems: 'center',
  },
  scrollContainer: {
    flexGrow: 1,
    alignItems: 'center',
    paddingVertical: 20,
  },
  container1: {
    flex: 1,
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 60,
  },
  inputout: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '85%',
    backgroundColor: 'white',
    borderRadius: 12,
    paddingHorizontal: 15,
    paddingVertical: 12,
    marginVertical: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 1,
  },
  input: {
    fontSize: 14,
    marginLeft: 10,
    flex: 1,
  },
  note: {
    fontSize: 13,
    color: 'red',
    width: '85%',
    paddingLeft: 5,
    marginTop: -5,
    marginBottom: 5,
  },
  address: {
    fontSize: 16,
    color: colors.text2,
    textAlign: 'center',
    marginVertical: 10,
  },
  signup: {
    color: colors.text1,
    fontWeight: 'bold',
    fontSize: 20,
  },
  errormsg: {
    color: 'red',
    fontSize: 16,
    textAlign: 'center',
    marginVertical: 10,
    borderColor: 'red',
    borderWidth: 1,
    borderRadius: 10,
    padding: 10,
    width: '85%',
  },
  successmessage: {
    color: 'green',
    fontSize: 18,
    textAlign: 'center',
    margin: 10,
    borderColor: 'green',
    borderWidth: 1,
    borderRadius: 10,
    padding: 10,
  },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '85%',
    marginBottom: 25,
    gap: 10,
  },
  button: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
    elevation: 2,
  },
  buttonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
  },
  head1: {
    fontSize: titles.title1,
    color: colors.text1,
    textAlign: 'center',
    marginVertical: 10,
  },
});

export default SignupScreen;
