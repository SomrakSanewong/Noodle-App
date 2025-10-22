import React, { useState, useEffect } from 'react';
import {View,Text,StyleSheet,TextInput,TouchableOpacity,Image,ScrollView,} from 'react-native';
import { firebase } from '../../Firebase/firebaseConfig';
import { navbtn, navbtnin, navbtnout } from '../globals/style';
import AwesomeAlert from 'react-native-awesome-alerts';
import AntDesign from 'react-native-vector-icons/AntDesign';

const RatingScreen = ({ route, navigation }) => {
  const { orderItems = [] } = route.params;
  const [uniqueMenus, setUniqueMenus] = useState([]);
  const [ratings, setRatings] = useState({});
  const [comments, setComments] = useState({});
  const [userName, setUserName] = useState('ไม่ทราบชื่อ');
  const [alertVisible, setAlertVisible] = useState(false);
  const [alertErrorVisible, setAlertErrorVisible] = useState(false);
  const [alertErrorMessage, setAlertErrorMessage] = useState('');

  const badWords = [
    'ควย', 'เหี้ย', 'สัส', 'ห่า', 'แม่ง', 'ชิบหาย', 'ดอกทอง',
    'อีดอก', 'ไอ้เหี้ย', 'อีเหี้ย', 'ไอ้สัส', 'หี', 'แตด', 'เย็ด',
    'เห้', 'ไอสัตว์', 'ไม่อร่อย', 'ส้นตีน', 'เชี่ย', 'เชี้ย',
    'fuck', 'shit', 'bitch', 'asshole', 'dick', 'pussy', 'bastard'
  ];

  const containsBadWords = (text) => {
    const normalized = text.toLowerCase().replace(/\s/g, '');
    return badWords.some((word) => normalized.includes(word));
  };

  useEffect(() => {
    const seen = new Set();
    const unique = orderItems.filter((item) => {
      const name = item.data?.foodName || '';
      const desc = item.data?.foodDescription || '';
      const key = `${name}_${desc}`.trim();
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
    setUniqueMenus(unique);
  }, [orderItems]);

  useEffect(() => {
    const fetchUserName = async () => {
      const currentUser = firebase.auth().currentUser;
      if (currentUser?.uid) {
        const snapshot = await firebase
          .firestore()
          .collection('UserData')
          .where('uid', '==', currentUser.uid)
          .limit(1)
          .get();
        if (!snapshot.empty) {
          const data = snapshot.docs[0].data();
          setUserName(data.name || 'ไม่ทราบชื่อ');
        }
      }
    };
    fetchUserName();
  }, []);

  const updateRating = (key, value) => {
    setRatings({ ...ratings, [key]: value });
  };

  const updateComment = (key, text) => {
    setComments({ ...comments, [key]: text });
  };

  const renderStars = (key) => {
    const selected = ratings[key] || 0;
    const stars = [];
    for (let i = 1; i <= 5; i++) {
      stars.push(
        <TouchableOpacity key={i} onPress={() => updateRating(key, i)}>
          <Text style={i <= selected ? styles.starSelected : styles.starUnselected}>★</Text>
        </TouchableOpacity>
      );
    }
    return <View style={styles.starsContainer}>{stars}</View>;
  };

  const submitAllRatings = async () => {
    const currentUser = firebase.auth().currentUser;
    const userId = currentUser?.uid || 'ไม่ทราบผู้ใช้';
    let submittedCount = 0;

    for (const f of uniqueMenus) {
      const name = f.data?.foodName || '—';
      const desc = f.data?.foodDescription || '';
      const key = `${name}_${desc}`.trim();

      const foodRating = ratings[key] || 0;
      const foodComment = comments[key]?.trim() || '';

      if (!foodRating && foodComment === '') continue;

      if (containsBadWords(foodComment)) {
        setAlertErrorMessage('กรุณาอย่าใช้คำไม่สุภาพในการแสดงความคิดเห็น');
        setAlertErrorVisible(true);
        return;
      }

      await firebase.firestore().collection('Ratings').add({
        foods: [{
          foodName: name,
          foodImage: f.data?.foodImage || f.data?.foodImageUrl || '',
          foodDescription: desc,
          foodType: f.data?.foodType || '',
        }],
        rating: foodRating.toString(),
        comment: foodComment,
        userId,
        userName,
        createdAt: firebase.firestore.FieldValue.serverTimestamp(),
      });

      submittedCount++;
    }

    if (submittedCount === 0) {
      setAlertErrorMessage('กรุณาให้คะแนนหรือเขียนความคิดเห็นอย่างน้อย 1 เมนู');
      setAlertErrorVisible(true);
    } else {
      setAlertVisible(true);
    }
  };

  return (
    <>
      <TouchableOpacity onPress={() => navigation.goBack()} style={navbtnout}>
        <View style={navbtn}>
          <AntDesign name="back" size={24} color="black" style={navbtnin} />
        </View>
      </TouchableOpacity>

      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.title}>ให้คะแนนเมนูที่คุณสั่ง</Text>

        {uniqueMenus.map((food, idx) => {
          const name = food.data?.foodName || `เมนูที่ ${idx + 1}`;
          const desc = food.data?.foodDescription || '';
          const key = `${name}_${desc}`.trim();

          return (
            <View style={styles.menuBox} key={idx}>
              <View style={styles.menuItem}>
                {(food.data?.foodImage || food.data?.foodImageUrl) && (
                  <Image
                    source={{ uri: food.data.foodImage || food.data.foodImageUrl }}
                    style={styles.foodImage}
                  />
                )}
                <View style={{ flex: 1 }}>
                  <Text style={styles.menuName}>{name}</Text>
                  <Text style={styles.menuDesc}>{desc}</Text>
                </View>
              </View>

              <Text style={styles.subTitle}>ให้คะแนน</Text>
              {renderStars(key)}

              <TextInput
                style={[styles.input, { height: 90 }]}
                placeholder="แสดงความคิดเห็นเกี่ยวกับเมนูนี้"
                multiline
                value={comments[key] || ''}
                onChangeText={(text) => updateComment(key, text)}
              />
            </View>
          );
        })}

        <TouchableOpacity style={styles.button} onPress={submitAllRatings}>
          <Text style={styles.buttonText}>ส่งรีวิวทั้งหมด</Text>
        </TouchableOpacity>
      </ScrollView>

      <AwesomeAlert
        show={alertVisible}
        title="ขอบคุณสำหรับรีวิว 🎉"
        message="เราจะนำความคิดเห็นของคุณไปปรับปรุงบริการ"
        closeOnTouchOutside={false}
        closeOnHardwareBackPress={false}
        showConfirmButton={true}
        confirmText="ตกลง"
        confirmButtonColor="#27ae60"
        onConfirmPressed={() => {
          setAlertVisible(false);
          navigation.goBack();
        }}
      />

      <AwesomeAlert
        show={alertErrorVisible}
        title="ไม่สามารถส่งรีวิวได้"
        message={alertErrorMessage}
        closeOnTouchOutside={true}
        closeOnHardwareBackPress={true}
        showConfirmButton={true}
        confirmText="ตกลง"
        confirmButtonColor="#e74c3c"
        onConfirmPressed={() => setAlertErrorVisible(false)}
      />
    </>
  );
};

export default RatingScreen;

const styles = StyleSheet.create({
  container: {
    padding: 20,
    backgroundColor: '#fff',
    alignItems: 'center',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center',
  },
  subTitle: {
    fontSize: 18,
    fontWeight: '500',
    marginBottom: 10,
    marginTop: 10,
  },
  starsContainer: {
    flexDirection: 'row',
    marginBottom: 15,
  },
  starSelected: {
    fontSize: 36,
    color: '#FFD700',
    marginHorizontal: 5,
  },
  starUnselected: {
    fontSize: 36,
    color: '#ccc',
    marginHorizontal: 5,
  },
  menuBox: {
    width: '100%',
    backgroundColor: '#f9f9f9',
    padding: 15,
    borderRadius: 12,
    marginBottom: 25,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 1,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  foodImage: {
    width: 60,
    height: 60,
    borderRadius: 10,
    marginRight: 12,
  },
  menuName: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  menuDesc: {
    fontSize: 14,
    color: '#666',
  },
  input: {
    width: '100%',
    borderWidth: 1,
    borderColor: '#ccc',
    padding: 10,
    borderRadius: 10,
    textAlignVertical: 'top',
    marginBottom: 10,
  },
  button: {
    backgroundColor: '#27ae60',
    padding: 15,
    borderRadius: 12,
    width: '100%',
    marginTop: 10,
  },
  buttonText: {
    color: '#fff',
    textAlign: 'center',
    fontSize: 16,
    fontWeight: 'bold',
  },
});
