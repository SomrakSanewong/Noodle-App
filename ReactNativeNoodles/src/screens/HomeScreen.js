import {
  StyleSheet,
  View,
  Text,
  StatusBar,
  TextInput,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import React, { useEffect, useState } from 'react';
import HomeheadNav from '../components/HomeHeadNav';
import Categories from '../components/Categories';
import OfferSider from '../components/OfferSider';
import AntDesign from 'react-native-vector-icons/AntDesign';
import style, { colors } from '../globals/style';
import CarSlider from '../components/CarSlider';
import CarSliderrevil from '../components/CarSliderrevil';
import { firebase } from '../../Firebase/firebaseConfig';
import Buttomnav from '../components/Buttomnav';

const HomeScreen = ({ navigation }) => {
  const [foodData, setFoodData] = useState([]);
  const [VegData, setVegData] = useState([]);
  const [NonVegData, setNonVegData] = useState([]);
  const [Non1Data, setNon1Data] = useState([]);
  const [search, setSearch] = useState('');
  const [ratingsMap, setRatingsMap] = useState({});

  const foodRef = firebase.firestore().collection('FoodData');

  useEffect(() => {
    const unsubscribe = foodRef.onSnapshot(snapshot => {
      const data = snapshot.docs.map(doc => doc.data());
      setFoodData(data);
    });
    return unsubscribe;
  }, []);

  useEffect(() => {
    setVegData(foodData.filter(item => item.foodType === 'veg'));
    setNonVegData(foodData.filter(item => item.foodType === 'non-veg'));
    setNon1Data(foodData.filter(item => item.foodType === 'non1'));
  }, [foodData]);

  useEffect(() => {
    const fetchRatings = async () => {
      const snapshot = await firebase.firestore().collection('Ratings').get();
      const map = {};

      snapshot.docs.forEach(doc => {
        const { foods, rating } = doc.data();
        const score = parseFloat(rating);
        if (!Array.isArray(foods) || isNaN(score)) return;

        foods.forEach(food => {
          const key = `${food.foodName}-${food.foodDescription}`;
          if (!map[key]) map[key] = { total: 0, count: 0 };
          map[key].total += score;
          map[key].count += 1;
        });
      });

      setRatingsMap(map);
    };

    fetchRatings();
  }, []);

  const onSearchSubmit = () => {
    if (search.trim() !== '') {
      navigation.navigate('SearchPage', { keyword: search });
      setSearch('');
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar />
      <HomeheadNav navigation={navigation} />

      <ScrollView contentContainerStyle={styles.scrollContainer} keyboardShouldPersistTaps="handled">
        <View style={styles.searchbox}>
          <AntDesign name="search1" size={24} style={styles.searchicon} />
          <TextInput
            style={styles.input}
            placeholder="ค้นหา"
            value={search}
            onChangeText={setSearch}
            onSubmitEditing={onSearchSubmit}
            returnKeyType="search"
          />
        </View>

        {search !== '' && (
          <View style={styles.suggestionBox}>
            {foodData
              .filter(item =>
                item.foodName.toLowerCase().includes(search.toLowerCase()) ||
                (item.foodDescription &&
                  item.foodDescription.toLowerCase().includes(search.toLowerCase()))
              )
              .slice(0, 6)
              .map((item, index) => (
                <TouchableOpacity
                  key={`${item.foodName}-${index}`}
                  style={styles.suggestionItem}
                  onPress={() => {
                    navigation.navigate('productpage', { data: item });
                    setSearch('');
                  }}
                >
                  <AntDesign name="search1" size={18} color={colors.text3} style={{ marginTop: 2 }} />
                  <Text style={styles.suggestionText}>
                    {item.foodDescription
                      ? `${item.foodName} - ${item.foodDescription}`
                      : item.foodName}
                  </Text>
                </TouchableOpacity>
              ))}

            <TouchableOpacity onPress={onSearchSubmit}>
              <Text style={styles.viewAll}>
                ดูผลลัพธ์การค้นหา <Text style={{ fontWeight: 'bold' }}>{search}</Text>
              </Text>
            </TouchableOpacity>
          </View>
        )}

        <Categories />
        <OfferSider />
        <View style={styles.divider} />
        <CarSliderrevil
          title={'รายการแนะนำ'}
          data={foodData}
          navigation={navigation}
          ratingsMap={ratingsMap}
        />
        <View style={styles.divider} />
        <CarSlider title={'ก๋วยเตี๋ยว'} data={VegData} navigation={navigation} />
        <View style={styles.divider} />
        <CarSlider title={'ขนมหวาน'} data={Non1Data} navigation={navigation} />
        <View style={styles.divider} />
        <CarSlider title={'น้ำ'} data={NonVegData} navigation={navigation} />
      </ScrollView>
      <View style={styles.bottomnav}>
        <Buttomnav navigation={navigation} />
      </View>
    </View>
  );
};

export default HomeScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.col1,
    width: '100%',
    height: '100%',
  },
  scrollContainer: {
    paddingBottom: 80,
  },
  searchbox: {
    flexDirection: 'row',
    width: '90%',
    backgroundColor: colors.col1,
    borderRadius: 30,
    alignItems: 'center',
    padding: 10,
    margin: 20,
    elevation: 10,
  },
  input: {
    marginLeft: 10,
    width: '90%',
    fontSize: 18,
    color: colors.text1,
  },
  searchicon: {
    color: colors.text1,
  },
  suggestionBox: {
    width: '90%',
    alignSelf: 'center',
    backgroundColor: colors.col1,
    borderRadius: 10,
    padding: 10,
    elevation: 5,
    marginTop: -10,
    marginBottom: 10,
  },
  suggestionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 6,
  },
  suggestionText: {
    fontSize: 16,
    marginLeft: 10,
    color: colors.text1,
  },
  viewAll: {
    marginTop: 10,
    fontSize: 16,
    color: 'blue',
    textAlign: 'left',
  },
  bottomnav: {
    position: 'absolute',
    bottom: 0,
    width: '100%',
    backgroundColor: colors.col1,
    zIndex: 20,
  },
  divider: {
    height: 1,
    backgroundColor: '#ccc',
    marginVertical: 10,
    marginHorizontal: 20,
  },
});
