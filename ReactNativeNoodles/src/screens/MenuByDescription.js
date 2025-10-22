import React, { useEffect, useState } from 'react';
import {
  View, Text, FlatList, StyleSheet, Image, TextInput, TouchableOpacity
} from 'react-native';
import { firebase } from '../../Firebase/firebaseConfig';
import { colors, navbtn, navbtnin, navbtnout } from '../globals/style';
import AntDesign from 'react-native-vector-icons/AntDesign';

const MenuByDescription = ({ route, navigation }) => {
  const { foodDescription, category } = route.params;
  const [menuItems, setMenuItems] = useState([]);
  const [search, setSearch] = useState('');
  const [ratingsMap, setRatingsMap] = useState({});

  const mapCategoryToType = (name) => {
    if (name === 'ก๋วยเตี๋ยว') return 'veg';
    if (name === 'น้ำ') return 'non-veg';
    if (name === 'ขนมหวาน') return 'non1';
    return '';
  };

  useEffect(() => {
    const type = mapCategoryToType(category);
    if (!type || !foodDescription) return;

    const unsubscribe = firebase.firestore()
      .collection('FoodData')
      .where('foodType', '==', type)
      .where('foodDescription', '==', foodDescription)
      .onSnapshot(snapshot => {
        const data = snapshot.docs.map(doc => doc.data());
        setMenuItems(data);
      });

    return unsubscribe;
  }, [category, foodDescription]);

  useEffect(() => {
    const fetchRatings = async () => {
      const snapshot = await firebase.firestore().collection('Ratings').get();
      const data = snapshot.docs.map(doc => doc.data());
      const tempMap = {};

      data.forEach(doc => {
        doc.foods.forEach(food => {
          const key = `${food.foodName}-${food.foodDescription}`;
          const rating = parseFloat(doc.rating);
          if (!isNaN(rating)) {
            if (!tempMap[key]) {
              tempMap[key] = { total: 0, count: 0 };
            }
            tempMap[key].total += rating;
            tempMap[key].count += 1;
          }
        });
      });

      setRatingsMap(tempMap);
    };
    fetchRatings();
  }, []);

  const filteredItems = menuItems.filter(item =>
    item.foodName.toLowerCase().includes(search.toLowerCase())
  );

  const handleOpenMenu = (item) => {
    navigation.navigate('productpage', {
      data: item,
      fromPage: {
        name: 'MenuByDescription',
        foodDescription,
        category,
      },
    });
  };

  return (
    <View style={styles.container}>
      <TouchableOpacity onPress={() => navigation.goBack()} style={navbtnout}>
        <View style={navbtn}>
          <AntDesign name="back" size={24} color="black" style={navbtnin} />
        </View>
      </TouchableOpacity>

      <Text style={styles.head}>{foodDescription}</Text>

      <View style={styles.searchbox}>
        <AntDesign name="search1" size={24} style={styles.searchicon} />
        <TextInput
          style={styles.input}
          placeholder="ค้นหา"
          value={search}
          onChangeText={setSearch}
          returnKeyType="search"
        />
      </View>

      <FlatList
        data={filteredItems}
        keyExtractor={(item) => `${item.foodName}-${item.foodDescription}`}
        renderItem={({ item }) => {
          const key = `${item.foodName}-${item.foodDescription}`;
          const rating = ratingsMap[key];
          const avg = rating ? (rating.total / rating.count).toFixed(1) : '—';

          return (
            <TouchableOpacity
              style={[styles.item, !item.isAvailable && { opacity: 0.6 }]}
              onPress={() => handleOpenMenu(item)}
              disabled={!item.isAvailable}
            >
              <Image source={{ uri: item.foodImageUrl }} style={styles.image} />
              <View style={styles.textContainer}>
                <Text style={styles.name}>{item.foodName}</Text>
                <Text style={styles.price}>ราคา: {item.foodPrice} บาท</Text>
                <Text style={styles.rating}>⭐ {avg} / 5</Text>
                {!item.isAvailable && (
                  <Text style={styles.soldout}>❌ สินค้าหมด</Text>
                )}
              </View>
            </TouchableOpacity>
          );
        }}
      />
    </View>
  );
};

export default MenuByDescription;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.col1,
    padding: 10,
  },
  head: {
    fontSize: 28,
    fontWeight: 'bold',
    color: colors.text4,
    marginBottom: 10,
    textAlign: 'center',
    borderBottomColor: colors.text1,
    borderBottomWidth: 2,
    paddingBottom: 5,
    marginHorizontal: 20,
  },
  searchbox: {
    flexDirection: 'row',
    width: '100%',
    backgroundColor: '#fff',
    borderRadius: 30,
    alignItems: 'center',
    paddingHorizontal: 15,
    paddingVertical: 8,
    marginBottom: 10,
    elevation: 5,
  },
  searchicon: {
    color: colors.text1,
    marginRight: 10,
  },
  input: {
    flex: 1,
    fontSize: 16,
    color: colors.text1,
  },
  item: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    marginVertical: 6,
    padding: 10,
    borderRadius: 10,
    elevation: 3,
    alignItems: 'center',
  },
  image: {
    width: 100,
    height: 100,
    borderRadius: 10,
    marginRight: 15,
  },
  textContainer: {
    flexShrink: 1,
  },
  name: {
    fontSize: 18,
    color: colors.text3,
    fontWeight: 'bold',
    marginBottom: 5,
  },
  price: {
    fontSize: 16,
    color: colors.text2,
  },
  rating: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
  },
  soldout: {
    marginTop: 5,
    fontSize: 14,
    color: 'red',
    fontWeight: 'bold',
  },
});
