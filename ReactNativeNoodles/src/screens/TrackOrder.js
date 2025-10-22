import { ScrollView, StatusBar, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import React, { useEffect, useState } from 'react';
import HomeheadNav from '../components/HomeHeadNav';
import Bottomnav from '../components/Buttomnav';
import { colors } from '../globals/style';
import { firebase } from '../../Firebase/firebaseConfig';
import { useIsFocused } from '@react-navigation/native';

const TrackOrder = ({ navigation }) => {
  const [order, setOrders] = useState([]);
  const isFocused = useIsFocused();

  const getorders = async () => {
    const ordersRef = firebase.firestore()
      .collection('UserOrders')
      .where('orderuseruid', '==', firebase.auth().currentUser.uid);

    ordersRef.onSnapshot((snapshot) => {
      setOrders(snapshot.docs.map((doc) => doc.data()));
    });
  };

  useEffect(() => {
    if (isFocused) getorders();
  }, [isFocused]);

  useEffect(() => {
    const addPointsForDeliveredOrders = async () => {
      for (const item of order) {
        if (item.orderstatus === 'delivered' && !item.rewardAdded) {
          try {
            const userId = firebase.auth().currentUser.uid;
            const userRewardsRef = firebase.firestore().collection('UserRewards').doc(userId);
            const orderRef = firebase.firestore().collection('UserOrders').doc(item.orderid);
            const userCartRef = firebase.firestore().collection('UserCart').doc(userId);

            let totalBowls = 0;
            item.orderdata?.forEach(food => {
              totalBowls += parseInt(food.Foodquantity || 0);
            });

            if (totalBowls > 0) {
              await userRewardsRef.set(
                { points: firebase.firestore.FieldValue.increment(totalBowls) },
                { merge: true }
              );
              await userCartRef.set({ cart: [] }, { merge: true });
              await orderRef.update({ rewardAdded: true });

              console.log(`✅ เพิ่ม ${totalBowls} แต้ม และลบตะกร้า สำหรับ order: ${item.orderid}`);
            }
          } catch (error) {
            console.error('❌ ไม่สามารถเพิ่มแต้มหรือลบตะกร้าได้:', error);
          }
        }
      }
    };

    if (order.length > 0) addPointsForDeliveredOrders();
  }, [order]);

  const convertDate = (data) => {
    if (!data || !data.seconds) return 'Invalid Date';
    let newDate = new Date(data.seconds * 1000);
    return newDate.toDateString();
  };

  const cancelOrder = async (id) => {
    try {
      const orderRef = firebase.firestore().collection('UserOrders').doc(id);
      await orderRef.update({
        orderstatus: 'cancelled',
        cancelledAt: firebase.firestore.FieldValue.serverTimestamp(),
        cancelledBy: firebase.auth().currentUser.uid
      });
      console.log('Order cancelled:', id);
    } catch (error) {
      console.error('Error cancelling order:', error);
    }
  };
  return (
    <View style={styles.container}>
      <StatusBar />
      <HomeheadNav navigation={navigation} />
      <View style={styles.bottomnav}><Bottomnav navigation={navigation} /></View>

      <ScrollView style={styles.containerin}>
        {order.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>ยังไม่มีรายการย้อนหลัง</Text>
          </View>
        ) : (
          order.sort((a, b) => (b.orderdate?.seconds || 0) - (a.orderdate?.seconds || 0))
            .map((item, index) => (
              <View style={styles.ordercard} key={index}>
                <Text style={styles.orderindex}>{index + 1}</Text>
                <Text style={styles.ordertxt2}>รหัสคำสั่งซื้อ: {item.orderid || 'N/A'}</Text>
                <Text style={styles.ordertxt2}>วันที่สั่งซื้อ: {convertDate(item.orderdate)}</Text>

                {item.orderstatus === 'ontheway' && <Text style={styles.orderotw}>คำสั่งซื้อ อยู่ในระหว่างการจัดส่ง</Text>}
                {item.orderstatus === 'delivered' && (
                  <>
                    <Text style={styles.orderdelivered}>คำสั่งซื้อ ถูกส่งแล้ว</Text>
                  </>
                )}
                {item.orderstatus === 'cancelled' && <Text style={styles.ordercancelled}>คำสั่งซื้อถูกยกเลิก</Text>}
                {item.orderstatus === 'pending' && <Text style={styles.orderpending}>คำสั่งซื้ออยู่ระหว่างรอดำเนินการ</Text>}

                <View style={styles.row1}>
                  <Text style={styles.ordertxt1}>พนักงานจัดส่ง</Text>
                  <Text style={styles.ordertxt2}>
                    {`${item.deliveryboy_name || 'ไม่ระบุชื่อ'} | ${item.deliveryboy_phone || 'ไม่ระบุเบอร์'}`}
                  </Text>
                </View>

                <View style={styles.menulist}>
                  <Text style={styles.menulistTitle}>🍜 รายการที่สั่ง:</Text>
                  {item.orderdata?.map((food, idx) => (
                    <View key={idx} style={styles.menuItem}>
                      <Text style={styles.menuText}>
                        • {food.data?.foodName}
                        {food.data?.foodDescription ? ` (${food.data.foodDescription})` : ''}
                      </Text>
                    </View>
                  ))}
                </View>

                <Text style={styles.total}>ทั้งหมด : {item.ordercost || '0'} บาท</Text>
                {item.freeGift && (
                  <Text style={styles.freeGift}>🎁 ของแถม: {item.freeGift}</Text>
                )}
                {item.orderstatus === 'delivered' && <Text style={styles.ordertxt3}>ขอบคุณสำหรับการสั่งซื้อ</Text>}
                {item.orderstatus === 'cancelled' && <Text style={styles.ordertxt3}>ขออภัยในความไม่สะดวก</Text>}
                {item.orderstatus === 'pending' && (
                  <TouchableOpacity style={styles.cancelbtn} onPress={() => cancelOrder(item.orderid)}>
                    <Text style={styles.cencelbtnin}>ยกเลิกคำสั่งซื้อ</Text>
                  </TouchableOpacity>
                )}
              {item.orderstatus === 'delivered' && (
                <TouchableOpacity
                  style={styles.feedbackBtn}
                  onPress={() => {
                    navigation.navigate('RatingScreen', {
                      orderId: item.orderid,
                      orderItems: item.orderdata.map(food => ({
                        ...food,
                        data: {
                          ...food.data,
                          foodType: food.data?.foodType || '' 
                        }
                      })),
                    });
                  }}>
                  <Text style={styles.feedbackBtnText}>ให้คะแนนคำสั่งซื้อ</Text>
                </TouchableOpacity>
              )}

              </View>
            ))
        )}
      </ScrollView>
    </View>
  );
};

export default TrackOrder;

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.col1,
        width: '100%',
        height: '100%',
    },
    bottomnav: {
        position: 'absolute',
        bottom: 0,
        width: '100%',
        backgroundColor: colors.col1,
        zIndex: 20,
    },
    containerin: {
        marginTop: 10,
        flex: 1,
        backgroundColor: colors.col1,
        width: '100%',
        height: '100%',
        marginBottom: 100,
    },
    head1: {
        fontSize: 30,
        color: colors.text1,
        textAlign: 'center',
        marginVertical: 20,
    },
    row: {
        flexDirection: 'row',
        alignItems: 'center',
        marginVertical: 5,
        justifyContent: 'space-between',
    },
    rowout: {
        flexDirection: 'column',
        margin: 10,
        elevation: 10,
        backgroundColor: colors.col1,
        padding: 10,
        borderRadius: 10,
    },
    row1: {
        flexDirection: 'column',
        margin: 10,
        elevation: 10,
        backgroundColor: colors.col1,
        padding: 10,
        borderRadius: 10,
        justifyContent: 'center',
        alignItems: 'center',
    },
    left: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    right: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    qty: {
        fontSize: 20,
        color: colors.text1,
        marginRight: 10,

    },
    title: {
        fontSize: 17,
        color: colors.text1,
        marginRight: 10,

    },
    price1: {
        fontSize: 17,
        color: colors.text1,
        marginRight: 10,
    },
    totalprice: {
        fontSize: 20,
        marginRight: 10,

    },
    total: {
        fontSize: 20,
        color: colors.text3,
        textAlign: 'right',
        marginVertical: 10,
        marginRight: 20,
    },
    order: {
        margin: 10,
        elevation: 10,
        backgroundColor: colors.col1,
        padding: 10,
        borderRadius: 10,

    },
    ordertxt1: {
        fontSize: 20,
        color: colors.text4,
        textAlign: 'center',
        marginVertical: 10,
        fontWeight: '700',

    },
    ordertxt2: {
        fontSize: 17,
        color: colors.text3,
        textAlign: 'center',
        marginVertical: 5,
        fontWeight: 'bold',
    },
    orderindex: {
      fontSize: 16,
      color: colors.col1,
      backgroundColor: colors.text1,
      textAlign: 'center',
      textAlignVertical: 'center',
      borderRadius: 20,
      width: 40,
      height: 40,
      lineHeight: 40,
      position: 'absolute',
      top: 5,
      left: 5,
      fontWeight: 'bold',
      elevation: 3,
      overflow: 'hidden',
    },
    ordertxt3: {
        fontSize: 17,
        color: colors.text3,
        textAlign: 'center',
        marginVertical: 5,
        borderColor: colors.text1,
        borderWidth: 1,
        borderRadius: 10,
        padding: 5,
    },
    cancelbtn: {
        backgroundColor: colors.text1,
        padding: 10,
        borderRadius: 10,
        marginVertical: 10,
        alignSelf: 'center',

    },
    cencelbtnin: {
        fontSize: 20,
        color: colors.col1,
        textAlign: 'center',
        fontWeight: 'bold',
    },
    orderstatus: {
        // fontSize: 20,
    },
    orderstatusin: {},
    orderotw: {
        fontSize: 20,
        backgroundColor: 'orange',
        color: 'white',
        textAlign: 'center',
        borderRadius: 10,
        padding: 5,
        marginVertical: 10,
        paddingHorizontal: 20,
        alignSelf: 'center',
    },
    orderdelivered: {
        fontSize: 20,
        backgroundColor: 'green',
        color: 'white',
        textAlign: 'center',
        borderRadius: 10,
        padding: 5,
        marginVertical: 10,
        paddingHorizontal: 20,
        alignSelf: 'center',
    },
    ordercancelled: {
        fontSize: 20,
        backgroundColor: 'red',
        color: 'white',
        textAlign: 'center',
        borderRadius: 10,
        padding: 5,
        marginVertical: 10,
        paddingHorizontal: 20,
        alignSelf: 'center',
    },
    orderpending: {
        fontSize: 20,
        backgroundColor: 'yellow',
        color: 'grey',
        textAlign: 'center',
        borderRadius: 10,
        padding: 5,
        marginVertical: 10,
        paddingHorizontal: 20,
        alignSelf: 'center',
    },
    ordercard: {
      marginHorizontal: 10,
      marginTop: 10,
      marginBottom: 20,
      padding: 15,  
      backgroundColor: colors.col1,
      borderRadius: 10,
      elevation: 5,
      borderWidth: 1,
      borderColor: '#ccc',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    height: 500, 
  },
  emptyText: {
    fontSize: 18,
    color: '#888',
    textAlign: 'center',
  },
  menulist: {
    backgroundColor: '#f5f5f5',
    borderRadius: 8,
    padding: 10,
    marginTop: 10,
    marginHorizontal: 5,
  },
  menulistTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: colors.text3,
    marginBottom: 5,
  },
  menuItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 3,
  },
  menuText: {
    fontSize: 15,
    color: colors.text4,
  },
  menuCategory: {
    fontSize: 14,
    color: '#999',
    fontStyle: 'italic',
  },
  feedbackBtn: {
    backgroundColor: '#ffd700',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 10,
    alignSelf: 'center',
    margin: 10,
  },
  feedbackBtnText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    textAlign: 'center',
  },
  freeGift: {
    fontSize: 16,
    color: '#2c3e50',
    fontWeight: 'bold',
    backgroundColor: '#e6f7ff',
    padding: 8,
    marginHorizontal: 10,
    marginTop: 5,
    borderRadius: 8,
    textAlign: 'center',
  },
})