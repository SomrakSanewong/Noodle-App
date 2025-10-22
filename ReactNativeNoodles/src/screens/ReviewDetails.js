import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity, ScrollView } from 'react-native';
import { firebase } from '../../Firebase/firebaseConfig';
import AntDesign from 'react-native-vector-icons/AntDesign';
import { navbtnout, navbtn, navbtnin } from '../globals/style';

const ReviewDetails = ({ route, navigation }) => {
  const { food } = route.params;
  const [reviews, setReviews] = useState([]);
  const [averageRating, setAverageRating] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const ratingSnap = await firebase.firestore().collection('Ratings').get();
        const allRatings = ratingSnap.docs.map(doc => doc.data());

        const foodReviews = allRatings.filter(doc =>
          doc.foods.some(f => f.foodName === food.foodName && f.foodDescription === food.foodDescription)
        );
        setReviews(foodReviews);

        const key = `${food.foodName}-${food.foodDescription}`;
        const avgSnapshot = await firebase.firestore().collection('FoodAverageRatings').get();
        const avgData = avgSnapshot.docs.map(doc => doc.data());
        const match = avgData.find(d => `${d.foodName}-${d.foodDescription}` === key);
        if (match) {
          setAverageRating(match.avgRating.toFixed(1));
        }
      } catch (err) {
        console.error('Error fetching review or average:', err);
      }
    };

    fetchData();
  }, [food]);

  return (
    <>
      <TouchableOpacity onPress={() => navigation.goBack()} style={navbtnout}>
        <View style={navbtn}>
          <AntDesign name="back" size={24} color="black" style={navbtnin} />
        </View>
      </TouchableOpacity>

      <ScrollView style={styles.container}>
        <View style={styles.foodBox}>
          {food.foodImageUrl && (
            <Image source={{ uri: food.foodImageUrl }} style={styles.foodImage} />
          )}
          <Text style={styles.foodName}>{food.foodName}</Text>

          {averageRating && (
            <Text style={styles.averageRating}>
              ⭐ {averageRating} / 5  ({reviews.length} รีวิว)
            </Text>
          )}

          <Text style={styles.foodDesc}>{food.foodDescription}</Text>
          <Text style={styles.foodPrice}>ราคา: {food.foodPrice} บาท</Text>
          <Text style={styles.sectionTitle}>รีวิวทั้งหมด</Text>
        </View>

        <View style={styles.reviewContainer}>
          <ScrollView style={styles.reviewScroll} nestedScrollEnabled>
            {reviews.length === 0 ? (
              <Text style={styles.noReview}>ยังไม่มีรีวิวสำหรับเมนูนี้</Text>
            ) : (
              reviews.map((item, index) => (
                <View style={styles.reviewCard} key={index}>
                  <Text style={styles.rating}>⭐ {item.rating} / 5</Text>
                  <Text style={styles.comment}>{item.comment || 'ไม่มีข้อความ'}</Text>
                  <Text style={styles.user}>โดย: {item.userName}</Text>
                </View>
              ))
            )}
          </ScrollView>
        </View>

        <TouchableOpacity
          style={styles.buyButton}
          onPress={() => navigation.navigate('productpage', { data: food })}
        >
          <Text style={styles.buyButtonText}>ซื้อเลย</Text>
        </TouchableOpacity>
      </ScrollView>
    </>
  );
};

export default ReviewDetails;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    paddingHorizontal: 16,
  },
  foodBox: {
    alignItems: 'center',
    marginVertical: 20,
  },
  foodImage: {
    width: '100%',
    height: 200,
    borderRadius: 12,
    marginBottom: 10,
  },
  foodName: {
    fontSize: 22,
    fontWeight: 'bold',
  },
  averageRating: {
    fontSize: 18,
    color: '#f39c12',
    marginTop: 4,
  },
  foodDesc: {
    fontSize: 16,
    color: '#666',
    marginVertical: 4,
  },
  foodPrice: {
    fontSize: 18,
    color: '#333',
    marginTop: 4,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginTop: 16,
    marginBottom: 10,
  },
  reviewContainer: {
    maxHeight: 300,
    marginBottom: 20,
  },
  reviewScroll: {
    paddingHorizontal: 4,
  },
  noReview: {
    fontSize: 16,
    textAlign: 'center',
    color: '#999',
    marginTop: 20,
  },
  reviewCard: {
    backgroundColor: '#f4f4f4',
    borderRadius: 10,
    padding: 16,
    marginBottom: 12,
  },
  rating: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  comment: {
    marginTop: 4,
    fontSize: 14,
    color: '#555',
  },
  user: {
    marginTop: 6,
    fontSize: 12,
    color: '#999',
  },
  buyButton: {
    backgroundColor: '#e74c3c',
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 10,
    marginBottom: 30,
  },
  buyButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
});
