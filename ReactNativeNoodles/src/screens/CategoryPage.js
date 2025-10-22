import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Image,
} from 'react-native';
import { firebase } from '../../Firebase/firebaseConfig';
import { colors, navbtn, navbtnin, navbtnout } from '../globals/style';
import AntDesign from 'react-native-vector-icons/AntDesign';

const CategoryPage = ({ route, navigation }) => {
  const { category } = route.params;
  const [menuItems, setMenuItems] = useState([]);
  const [search, setSearch] = useState('');
  const [ratingsMap, setRatingsMap] = useState({});

  const isDirectMenuCategory = category === 'น้ำ' || category === 'ขนมหวาน';

  const mapCategoryToType = (name) => {
    if (name === 'ก๋วยเตี๋ยว') return 'veg';
    if (name === 'น้ำ') return 'non-veg';
    if (name === 'ขนมหวาน') return 'non1';
    return '';
  };

  useEffect(() => {
    const unsubscribe = firebase.firestore().collection('FoodData')
      .onSnapshot(snapshot => {
        const data = snapshot.docs
          .map(doc => doc.data())
          .filter(item => item.foodType === mapCategoryToType(category));
        setMenuItems(data);
      });
    return unsubscribe;
  }, [category]);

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

  const filteredDescriptions = [
    ...new Set(
      menuItems
        .map(item => item.foodDescription)
        .filter(desc => desc && desc.toLowerCase().includes(search.toLowerCase()))
    ),
  ];

  const filteredMenuItems = menuItems.filter(item =>
    item.foodName.toLowerCase().includes(search.toLowerCase())
  );

  const handleOpenMenu = (item) => {
    navigation.navigate('productpage', { data: item });
  };

  return (
    <View style={styles.container}>
<TouchableOpacity
  onPress={() => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    } else {
      navigation.popToTop();
    }
  }}
  style={navbtnout}
>
  <View style={navbtn}>
    <AntDesign name="back" size={24} color="black" style={navbtnin} />
  </View>
</TouchableOpacity>


      <Text style={styles.head}>{category}</Text>

      {isDirectMenuCategory && (
        <View style={styles.searchbox}>
          <AntDesign name="search1" size={22} style={styles.searchicon} />
          <TextInput
            style={styles.input}
            placeholder="ค้นหาเมนู"
            value={search}
            onChangeText={setSearch}
          />
        </View>
      )}

      <FlatList
        data={isDirectMenuCategory ? filteredMenuItems : filteredDescriptions}
        keyExtractor={(item) =>
          isDirectMenuCategory
            ? `${item.foodName}-${item.foodDescription || ''}`
            : item
        }
        removeClippedSubviews={false}
        contentContainerStyle={{ paddingBottom: 30 }}
        renderItem={({ item }) =>
          isDirectMenuCategory ? (
            <TouchableOpacity
              style={[styles.item, !item.isAvailable && { opacity: 0.6 }]}
              disabled={!item.isAvailable}
              onPress={() => handleOpenMenu(item)}
            >
              {(item.foodImageUrl || item.imageUrl) ? (
                <Image
                  source={{ uri: item.foodImageUrl || item.imageUrl }}
                  style={styles.image}
                />
              ) : null}
              <View style={styles.textContainer}>
                <Text style={styles.name}>{item.foodName}</Text>
                <Text style={styles.price}>ราคา: {item.foodPrice} บาท</Text>
                <Text style={styles.rating}>
                  ⭐{' '}
                  {(() => {
                    const key = `${item.foodName}-${item.foodDescription}`;
                    const rating = ratingsMap[key];
                    return rating ? (rating.total / rating.count).toFixed(1) : '—';
                  })()}{' '}
                  / 5
                </Text>
                {!item.isAvailable && (
                  <Text style={styles.soldout}>❌ สินค้าหมด</Text>
                )}
              </View>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity
              style={styles.card}
              onPress={() =>
                navigation.navigate('MenuByDescription', {
                  foodDescription: item,
                  category: category,
                })
              }
            >
              <Text style={styles.cardText}>{item}</Text>
            </TouchableOpacity>
          )
        }
      />
    </View>
  );
};

export default CategoryPage;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.col1,
    padding: 15,
  },
  head: {
    fontSize: 26,
    fontWeight: 'bold',
    color: colors.text4,
    textAlign: 'center',
    marginBottom: 15,
    borderBottomColor: colors.text1,
    borderBottomWidth: 1.5,
    paddingBottom: 5,
  },
  searchbox: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderRadius: 30,
    alignItems: 'center',
    paddingHorizontal: 15,
    paddingVertical: 8,
    marginBottom: 15,
    elevation: 3,
  },
  searchicon: {
    color: colors.text1,
    marginRight: 8,
  },
  input: {
    flex: 1,
    fontSize: 16,
    color: colors.text1,
  },
  card: {
    backgroundColor: '#fff',
    paddingVertical: 20,
    paddingHorizontal: 20,
    marginVertical: 6,
    borderRadius: 15,
    elevation: 3,
    alignItems: 'center',
  },
  cardText: {
    fontSize: 18,
    color: colors.text3,
    fontWeight: '600',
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
