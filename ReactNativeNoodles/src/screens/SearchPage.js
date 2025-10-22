import { View, Text, FlatList, StyleSheet, TouchableOpacity, Image } from 'react-native';
import React, { useEffect, useState } from 'react';
import { firebase } from '../../Firebase/firebaseConfig';
import { colors, navbtn, navbtnin, navbtnout } from '../globals/style';
import AntDesign from 'react-native-vector-icons/AntDesign';

const SearchPage = ({ route, navigation }) => {
  const { keyword } = route.params;
  const [results, setResults] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      const snapshot = await firebase.firestore().collection('FoodData').get();
      const data = snapshot.docs.map(doc => doc.data());
      const filtered = data.filter(item =>
        item.foodName.toLowerCase().includes(keyword.toLowerCase()) ||
        (item.foodDescription &&
          item.foodDescription.toLowerCase().includes(keyword.toLowerCase()))
      );
      setResults(filtered);
    };
    fetchData();
  }, [keyword]);

  return (
    <View style={styles.container}>
      {/* ปุ่มย้อนกลับ */}
      <TouchableOpacity
        onPress={() => {
          console.log('Back pressed');
          if (navigation.canGoBack()) {
            navigation.goBack();
          } else {
            navigation.navigate('HomeScreen');
          }
        }}
        style={navbtnout}
      >
        <View style={navbtn}>
          <AntDesign name="back" size={24} color="black" style={navbtnin} />
        </View>
      </TouchableOpacity>

      <Text style={styles.header}>ผลการค้นหา: "{keyword}"</Text>

      {results.length === 0 ? (
        <Text style={styles.noResult}>ไม่พบรายการที่ตรงกับคำค้น</Text>
      ) : (
        <FlatList
          data={results}
          keyExtractor={(item, index) => index.toString()}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={[styles.card, !item.isAvailable && { opacity: 0.6 }]}
              onPress={() => navigation.navigate('productpage', { data: item })}
              disabled={!item.isAvailable}
            >
              <Image
                source={{ uri: item.foodImageUrl || item.imageUrl || '' }}
                style={styles.image}
              />
              <View style={styles.info}>
                <Text style={styles.name}>
                  {item.foodDescription
                    ? `${item.foodName} - ${item.foodDescription}`
                    : item.foodName}
                </Text>
                <Text style={styles.price}>{item.foodPrice} บาท</Text>
                {!item.isAvailable && (
                  <Text style={styles.soldout}>❌ สินค้าหมด</Text>
                )}
              </View>
            </TouchableOpacity>
          )}
        />
      )}
    </View>
  );
};

export default SearchPage;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.col1,
    paddingTop: 40,
  },
  header: {
    fontSize: 20,
    textAlign: 'center',
    marginBottom: 10,
    color: colors.text4,
    fontWeight: 'bold',
  },
  noResult: {
    textAlign: 'center',
    color: colors.text3,
    marginTop: 20,
  },
  card: {
    flexDirection: 'row',
    backgroundColor: colors.col1,
    padding: 10,
    margin: 10,
    borderRadius: 10,
    elevation: 3,
    alignItems: 'center',
  },
  image: {
    width: 80,
    height: 80,
    borderRadius: 10,
    marginRight: 10,
  },
  info: {
    flex: 1,
  },
  name: {
    fontSize: 18,
    color: colors.text4,
    fontWeight: 'bold',
  },
  price: {
    fontSize: 16,
    color: colors.text3,
    marginTop: 5,
  },
  soldout: {
    marginTop: 5,
    fontSize: 14,
    color: 'red',
    fontWeight: 'bold',
  },
});