import { FlatList, Image, StyleSheet, Text, View, TouchableOpacity } from 'react-native';
import React, { useEffect, useState } from 'react';
import { colors } from '../globals/style';
import { firebase } from '../../Firebase/firebaseConfig';
import { collection, getDocs } from 'firebase/firestore';

const CarSliderrevil = ({ title, navigation }) => {
  const [topRated, setTopRated] = useState([]);

  // แปลง avgRating เป็นข้อความระดับคะแนน
  const getRatingLabel = (avgRating) => {
    if (avgRating >= 4.5) return 'ยอดเยี่ยม ⭐⭐⭐⭐⭐';
    if (avgRating >= 4.0) return 'ดีมาก ⭐⭐⭐⭐';
    if (avgRating >= 3.0) return 'ดี ⭐⭐⭐';
    if (avgRating >= 2.0) return 'พอใช้ ⭐⭐';
    return 'แย่ ⭐';
  };

  useEffect(() => {
    const fetchRatingsAndFoods = async () => {
      try {
        const foodSnapshot = await getDocs(collection(firebase.firestore(), 'FoodData'));
        const ratingsSnapshot = await getDocs(collection(firebase.firestore(), 'Ratings'));

        const foods = foodSnapshot.docs.map(doc => ({ ...doc.data(), id: doc.id }));
        const ratingsData = ratingsSnapshot.docs.map(doc => doc.data());

        // รวมรีวิวตาม foodName + foodDescription
        const grouped = {};

        ratingsData.forEach(rating => {
          const food = rating.foods?.[0];
          if (!food) return;

          const key = `${food.foodName}__${food.foodDescription}`;

          if (!grouped[key]) {
            grouped[key] = {
              foodName: food.foodName,
              foodDescription: food.foodDescription,
              foodImage: food.foodImage,
              foodType: food.foodType,
              totalRating: 0,
              count: 0,
            };
          }

          grouped[key].totalRating += parseFloat(rating.rating || 0);
          grouped[key].count += 1;
        });

        // รวม foodData กับค่า avgRating ที่ได้จาก Ratings
        const ratedFoods = [];

        Object.keys(grouped).forEach(key => {
          const g = grouped[key];
          const avgRating = g.totalRating / g.count;

          const matchedFood = foods.find(f =>
            f.foodName === g.foodName &&
            f.foodDescription === g.foodDescription &&
            f.isAvailable !== false
          );

          if (matchedFood) {
            ratedFoods.push({
              ...matchedFood,
              avgRating,
              totalReviews: g.count,
            });
          }
        });

        const top5 = ratedFoods
          .sort((a, b) => b.avgRating - a.avgRating)
          .slice(0, 5);

        setTopRated(top5);
      } catch (error) {
        console.error('Error fetching ratings:', error);
      }
    };

    fetchRatingsAndFoods();
  }, []);

  const openProducpage = (item) => {
    navigation.navigate('productpage', { data: item });
  };

  return (
    <View style={styles.container}>
      <Text style={styles.cardouthead}>{title}</Text>
      <FlatList
        style={styles.cardsout}
        horizontal
        showsHorizontalScrollIndicator={false}
        data={topRated}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <TouchableOpacity onPress={() => openProducpage(item)}>
            <View style={styles.card}>
              <View style={styles.s1}>
                <Image source={{ uri: item.foodImageUrl || item.foodImage }} style={styles.cardimgin} />
              </View>

              <View style={styles.s2}>
                <Text style={styles.txt1}>
                  {item.foodName} {item.foodDescription}
                </Text>
                <View style={styles.s2in}>
                  <Text style={styles.txt2}>ราคา {item.foodPrice} บาท</Text>
                </View>
              </View>

              <View style={styles.ratingRow}>
                <Text style={styles.ratingText}>⭐ {item.avgRating.toFixed(1)} / 5</Text>
                <Text style={styles.ratingLabel}>{getRatingLabel(item.avgRating)}</Text>
              </View>

              <View style={styles.actionRowFixed}>
                <TouchableOpacity
                  style={styles.reviewButtonFixed}
                  onPress={() => navigation.navigate('ReviewDetails', { food: item })}
                >
                  <Text style={styles.reviewButtonText}>ดูรีวิว</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.buyButtonFixed}
                  onPress={() => openProducpage(item)}
                >
                  <Text style={styles.buybtn}>ซื้อ</Text>
                </TouchableOpacity>
              </View>
            </View>
          </TouchableOpacity>
        )}
      />
    </View>
  );
};

export default CarSliderrevil;


const styles = StyleSheet.create({
  container: {
    marginVertical: 10,
  },
  cardouthead: {
    color: colors.text3,
    width: '90%',
    fontSize: 30,
    fontWeight: '200',
    borderRadius: 10,
    marginHorizontal: 10,
  },
  cardsout: {
    width: '100%',
  },
  card: {
    width: 300,
    height: 370,
    margin: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#e8e8e8',
    backgroundColor: colors.col1,
    paddingBottom: 10,
    justifyContent: 'space-between',
  },
  cardimgin: {
    width: '100%',
    height: 200,
    borderTopLeftRadius: 10,
    borderTopRightRadius: 10,
  },
  s2: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  txt1: {
    fontSize: 18,
    color: colors.text3,
    marginHorizontal: 10,
    width: 150,
    marginTop: 20,
  },
  txt2: {
    fontSize: 20,
    color: colors.text2,
    marginRight: 10,
  },
  s2in: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 10,
    marginTop: 18,
  },
  ratingRow: {
    alignItems: 'center',
    marginTop: 6,
  },
  ratingText: {
    fontSize: 16,
    color: '#555',
  },
  actionRowFixed: {
    flexDirection: 'row',
    justifyContent: 'space-evenly',
    marginTop: 10,
    paddingHorizontal: 10,
  },
  reviewButtonFixed: {
    backgroundColor: '#27ae60',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 8,
    width: '45%',
    alignItems: 'center',
  },
  buyButtonFixed: {
    backgroundColor: 'red',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 8,
    width: '45%',
    alignItems: 'center',
  },
  reviewButtonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  buybtn: {
    color: 'white',
    fontSize: 14,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  ratingLabel: {
  fontSize: 12,
  color: '#888',
  marginTop: 2,
  textAlign: 'center',
},

});
