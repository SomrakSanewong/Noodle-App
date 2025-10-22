import React, { useEffect, useState } from 'react';
import Navbar from '../Navbar/Navbar';
import './OrderSection.css';
import { collection, doc, onSnapshot, setDoc, getDoc } from "firebase/firestore";
import { db, auth } from '../../Firebase/FirebaseConfig';
import { Link } from 'react-router-dom';
import Swal from 'sweetalert2';

const OrderSection = () => {
  const [allorders, setAllOrders] = useState([]);
  const [allordersstatus, setAllOrdersStatus] = useState('');
  const [keyword, setKeyword] = useState('');
  const [deliveryList, setDeliveryList] = useState([]);
  const [selectedDeliveryMap, setSelectedDeliveryMap] = useState({});
  const [currentPage, setCurrentPage] = useState(1);
  const [adminInfo, setAdminInfo] = useState(null);
  const ordersPerPage = 10;

  // ✅ โหลดข้อมูลผู้ใช้แอดมินที่ล็อกอิน
  useEffect(() => {
    const fetchAdmin = async () => {
      const user = auth.currentUser;
      if (user) {
        const ref = doc(db, 'admindata', user.uid);
        const snap = await getDoc(ref);
        if (snap.exists()) {
          setAdminInfo(snap.data());
        }
      }
    };
    fetchAdmin();
  }, []);

  useEffect(() => {
    let firstLoad = true;
    let prevCount = 0;

    const unsubscribe = onSnapshot(collection(db, "UserOrders"), (snapshot) => {
      const ordersArray = snapshot.docs.map(doc => doc.data());
      const sortedOrders = ordersArray.sort((a, b) => (b.orderdate?.seconds || 0) - (a.orderdate?.seconds || 0));

      if (!firstLoad && snapshot.size > prevCount) {
        const newOrders = snapshot.size - prevCount;
        Swal.fire({
          title: `📦 มีคำสั่งซื้อใหม่ ${newOrders} รายการ`,
          icon: 'info',
          timer: 3000,
          showConfirmButton: false,
        });
      }

      prevCount = snapshot.size;
      firstLoad = false;
      setAllOrders(sortedOrders);
    });

    return () => unsubscribe();
  }, []);

  useEffect(() => {
    const unsub = onSnapshot(collection(db, 'DeliveryPersonnel'), (snapshot) => {
      const list = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setDeliveryList(list);
    });
    return () => unsub();
  }, []);

  const changeOrderStatus = (id, orderdata, status) => {
    if (!adminInfo) return;

    const docRef = doc(db, "UserOrders", id);
    const data = {
      ...orderdata,
      orderstatus: status,
      statusUpdatedBy: {
        name: adminInfo.name || 'ไม่ทราบชื่อ',
        uid: adminInfo.uid || '',
        role: adminInfo.role || '',
      },
      statusUpdatedAt: new Date()
    };

    setDoc(docRef, data)
      .then(() => {
        Swal.fire({
          title: 'อัปเดตสถานะสำเร็จ ✅',
          icon: 'success',
          timer: 2000,
          showConfirmButton: false,
        });
      })
      .catch((error) => {
        Swal.fire('เกิดข้อผิดพลาด', error.message, 'error');
      });
  };

  const assignDeliveryPerson = (id, orderdata, name, phone) => {
    const docRef = doc(db, "UserOrders", id);
    const data = {
      ...orderdata,
      deliveryboy_name: name,
      deliveryboy_phone: phone,
    };
    setDoc(docRef, data)
      .then(() => {
        Swal.fire({
          title: `มอบหมาย ${name} สำเร็จ`,
          text: `ให้คำสั่งซื้อ ${id}`,
          icon: 'success',
          timer: 2000,
          showConfirmButton: false,
        });
      })
      .catch((error) => {
        Swal.fire('❌ เกิดข้อผิดพลาด', error.message, 'error');
      });
  };

  const filteredOrders = allorders
    .filter(val => {
      if (allordersstatus === '') return true;
      return val.orderstatus?.toLowerCase().includes(allordersstatus.toLowerCase());
    })
    .filter(val => {
      if (keyword === '') return true;
      return (
        val.orderid?.toLowerCase().includes(keyword.toLowerCase()) ||
        val.orderstatus?.toLowerCase().includes(keyword.toLowerCase()) ||
        val.deliveryboy_name?.toLowerCase().includes(keyword.toLowerCase())
      );
    });

  const indexOfLastOrder = currentPage * ordersPerPage;
  const indexOfFirstOrder = indexOfLastOrder - ordersPerPage;
  const currentOrders = filteredOrders.slice(indexOfFirstOrder, indexOfLastOrder);
  const totalPages = Math.ceil(filteredOrders.length / ordersPerPage);

  return (
    <div className="order-section">
      <Navbar />
      <h1 className="order-head1">ส่วนการสั่งซื้อ</h1>

      <div className="order-s1-row">
        <input
          type="text"
          placeholder="ค้นหาด้วยรหัสคำสั่งซื้อ / สถานะ"
          className='searchbar'
          onChange={(e) => setKeyword(e.target.value)}
        />

        <div className="order-filter-wrap">
          <label htmlFor="status-select">เรียงตามสถานะ</label>
          <select
            id="status-select"
            className='order-status-filter'
            onChange={(e) => setAllOrdersStatus(e.target.value)}
          >
            <option value="">ทั้งหมด</option>
            <option value="pending">รอดำเนินการ</option>
            <option value="ontheway">ระหว่างทาง</option>
            <option value="delivered">จัดส่งแล้ว</option>
            <option value="cancelled">ยกเลิก</option>
          </select>
        </div>
      </div>

      <div className='order__container'>
        <div className="order-row_card1">
          <p className='ordertxt'>ชื่อผู้สั่งซื้อ</p>
          <p className='ordertxt'>รหัสคำสั่งซื้อ</p>
          <p className='ordertxt'>สถานะการจัดส่ง</p>
          <p className='ordertxt'>ชื่อเด็กส่งของ</p>
          <p className='ordertxt'>โทรศัพท์เด็กส่งของ</p>
          <p className='ordertxt'>ค่าใช้จ่าย</p>
          <p className='ordertxt'>วิธีชำระเงิน</p>
          <p className='ordertxt'>รายละเอียด</p>
        </div>

        {currentOrders.map((order) => (
          <div className="order-row_card" key={order.orderid}>
            <p className='ordertxt'>{order.ordername || 'ไม่ระบุชื่อ'}</p>
            <p className='ordertxt'>{order.orderid}</p>

            <div className="ordertxt">
              {order.orderstatus === 'cancelled' ? (
                <p className={`ordertxt status-${order.orderstatus}`}>
                  {order.orderstatus}
                </p>
              ) : (
                <select
                  className={`ordertxt status-${order.orderstatus}`}
                  value={order.orderstatus}
                  onChange={(e) => {
                    const newStatus = e.target.value;

                    if (
                      order.orderpayment === 'โอนเงิน' &&
                      order.paymentConfirmed !== true
                    ) {
                      Swal.fire({
                        title: 'ยังไม่ได้ยืนยันการโอน',
                        text: 'ไม่สามารถเปลี่ยนสถานะได้จนกว่าจะยืนยันการโอน',
                        icon: 'warning',
                      });
                      return;
                    }

                    changeOrderStatus(order.orderid, order, newStatus);
                  }}
                >
                  <option value="pending">รอดำเนินการ</option>
                  <option value="ontheway">ระหว่างทาง</option>
                  <option value="delivered">จัดส่งแล้ว</option>
                  <option value="cancelled">ยกเลิก</option>
                </select>
              )}
            </div>

            {order.deliveryboy_name ? (
              <>
                <p className='ordertxt'>{order.deliveryboy_name}</p>
                <p className='ordertxt'>{order.deliveryboy_phone}</p>
              </>
            ) : (
              <>
                <select
                  className='orderinput'
                  onChange={(e) => {
                    const selected = deliveryList.find(d => d.id === e.target.value);
                    if (selected) {
                      assignDeliveryPerson(order.orderid, order, selected.name, selected.phone);
                      setSelectedDeliveryMap(prev => ({
                        ...prev,
                        [order.orderid]: selected.phone
                      }));
                    }
                  }}
                >
                  <option value="">เลือกคนส่งของ</option>
                  {deliveryList.map((d) => (
                    <option key={d.id} value={d.id}>{d.name}</option>
                  ))}
                </select>
                <p className='ordertxt'>
                  {selectedDeliveryMap[order.orderid] || '—'}
                </p>
              </>
            )}

            <p className='ordertxt'>{order.ordercost}</p>
            <p className='ordertxt'>{order.orderpayment || '-'}</p>

            <Link to={`/orderdetails/${order.orderid}`}>
              <button>แสดงรายละเอียด</button>
            </Link>
          </div>
        ))}
      </div>

      <div className="pagination">
        <button
          onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
          disabled={currentPage === 1}
        >
          ย้อนหน้า
        </button>
        {Array.from({ length: totalPages }, (_, index) => (
          <button
            key={index + 1}
            className={currentPage === index + 1 ? 'active-page' : ''}
            onClick={() => setCurrentPage(index + 1)}
          >
            {index + 1}
          </button>
        ))}
        <button
          onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
          disabled={currentPage === totalPages}
        >
          ถัดไป
        </button>
      </div>
    </div>
  );
};

export default OrderSection;
