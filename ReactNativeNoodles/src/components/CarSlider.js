import { FlatList, Image, StyleSheet, Text, View, TouchableOpacity } from 'react-native';
import React, { useMemo } from 'react';
import { colors } from '../globals/style';

const CarSlider = ({ title, data, navigation }) => {
  const openProducpage = (item) => {
    navigation.navigate('productpage', { data: item });
  };

  // ✅ ใช้ useMemo เพื่อสุ่มแค่ครั้งเดียวเมื่อ data เปลี่ยน
  const randomData = useMemo(() => {
    const availableItems = data.filter(item => item.isAvailable !== false);
    const shuffled = availableItems.sort(() => 0.5 - Math.random());
    return shuffled.slice(0, 5); // จำกัดแค่ 5 เมนู
  }, [data]);

  return (
    <View style={styles.container}>
      <Text style={styles.cardouthead}>{title}</Text>
      <FlatList
        style={styles.cardsout}
        horizontal
        showsHorizontalScrollIndicator={false}
        data={randomData}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <TouchableOpacity onPress={() => openProducpage(item)}>
            <View style={styles.card}>
              <View style={styles.s1}>
                <Image source={{ uri: item.foodImageUrl }} style={styles.cardimgin} />
              </View>
              <View style={styles.s2}>
                <Text style={styles.txt1}>
                  {item.foodName} {item.foodDescription}
                </Text>
                <View style={styles.s2in}>
                  <Text style={styles.txt2}>ราคา {item.foodPrice} บาท</Text>
                </View>
              </View>
              <View style={styles.s3}>
                <Text style={styles.buybtn}>ซื้อ</Text>
              </View>
            </View>
          </TouchableOpacity>
        )}
      />
    </View>
  );
};

export default CarSlider;

// ✅ Styles เหมือนเดิม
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
    height: 300,
    margin: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#e8e8e8',
    backgroundColor: colors.col1,
  },
  cardimgin: {
    width: '100%',
    height: 200,
    borderRadius: 10,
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
  s3: {
    alignItems: 'center',
    position: 'absolute',
    bottom: 1,
    width: '100%',
  },
  buybtn: {
    backgroundColor: colors.text1,
    color: colors.col1,
    paddingHorizontal: 10,
    paddingVertical: 5,
    fontSize: 20,
    borderRadius: 10,
    width: '90%',
    textAlign: 'center',
  },
});
