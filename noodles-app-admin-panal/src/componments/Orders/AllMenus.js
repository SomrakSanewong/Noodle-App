import React, { useEffect, useState } from 'react';
import { collection, getDocs, deleteDoc, doc, updateDoc } from 'firebase/firestore';
import { db } from '../../Firebase/FirebaseConfig';
import './AllMenus.css';
import Navbar from '../Navbar/Navbar';
import { Link } from 'react-router-dom';

const AllMenus = () => {
  const [noodles, setNoodles] = useState([]);
  const [drinks, setDrinks] = useState([]);
  const [desserts, setDesserts] = useState([]);

  const [showAll, setShowAll] = useState({
    noodles: false,
    drinks: false,
    desserts: false
  });

  useEffect(() => {
    const fetchFoodData = async () => {
      try {
        const snapshot = await getDocs(collection(db, 'FoodData'));
        const items = snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id }));
        setNoodles(items.filter(item => item.foodType === 'veg'));
        setDrinks(items.filter(item => item.foodType === 'non-veg'));
        setDesserts(items.filter(item => item.foodType === 'non1'));
      } catch (error) {
        console.error('Error fetching food data:', error);
      }
    };

    fetchFoodData();
  }, []);

  const handleDelete = async (id, typeKey) => {
    const confirm = window.confirm('คุณต้องการลบเมนูนี้หรือไม่?');
    if (!confirm) return;

    try {
      await deleteDoc(doc(db, 'FoodData', id));

      if (typeKey === 'noodles') {
        setNoodles(prev => prev.filter(item => item.id !== id));
      } else if (typeKey === 'drinks') {
        setDrinks(prev => prev.filter(item => item.id !== id));
      } else if (typeKey === 'desserts') {
        setDesserts(prev => prev.filter(item => item.id !== id));
      }

      alert('ลบเมนูสำเร็จแล้ว');
    } catch (err) {
      alert('เกิดข้อผิดพลาดในการลบ');
      console.error(err);
    }
  };

  const toggleAvailability = async (id, currentStatus, typeKey) => {
    try {
      const itemRef = doc(db, 'FoodData', id);
      await updateDoc(itemRef, { isAvailable: !currentStatus });

      const updateStatus = (setList, list) => {
        setList(list.map(item =>
          item.id === id ? { ...item, isAvailable: !currentStatus } : item
        ));
      };

      if (typeKey === 'noodles') updateStatus(setNoodles, noodles);
      if (typeKey === 'drinks') updateStatus(setDrinks, drinks);
      if (typeKey === 'desserts') updateStatus(setDesserts, desserts);

      alert('อัปเดตสถานะรายการสำเร็จแล้ว');
    } catch (error) {
      alert('เกิดข้อผิดพลาดในการอัปเดตสถานะ');
      console.error(error);
    }
  };

  const renderSection = (title, data, typeKey) => {
    const displayData = showAll[typeKey] ? data : data.slice(0, 4);

    return (
      <div className="menu-section">
        <h2>{title}</h2>
        <div className="menu-list">
          {displayData.length > 0 ? (
            displayData.map((item, index) => (
              <div className="menu-card" key={index}>
                <img src={item.foodImageUrl} alt={item.foodName} className="menu-img" />
                <h3>
                  {item.foodName} {item.foodDescription}
                  {!item.isAvailable && <span className="soldout-tag"> (ปิดการขาย)</span>}
                </h3>
                <p>ราคา: {item.foodPrice} บาท</p>
                <div className="menu-actions">
                  <Link to={`/editmenu/${item.id}`}>
                    <button className="edit-btn">แก้ไข</button>
                  </Link>
                  <button
                    className="delete-btn"
                    onClick={() => handleDelete(item.id, typeKey)}
                  >
                    ลบ
                  </button>
                  <button
                    className={`toggle-btn ${item.isAvailable ? 'close' : 'open'}`}
                    onClick={() => toggleAvailability(item.id, item.isAvailable, typeKey)}
                  >
                    {item.isAvailable ? 'ปิดรายการ' : 'เปิดรายการ'}
                  </button>
                </div>
              </div>
            ))
          ) : (
            <p>ไม่มีข้อมูลในหมวดนี้</p>
          )}
        </div>

        {data.length > 4 && (
          <button
            className="view-all-btn"
            onClick={() =>
              setShowAll(prev => ({ ...prev, [typeKey]: !prev[typeKey] }))
            }
          >
            {showAll[typeKey] ? 'แสดงน้อยลง' : 'ดูทั้งหมด'}
          </button>
        )}
      </div>
    );
  };

  return (
    <div>
      <Navbar />
      <div className="menus-container">
        <h1 className="font-color">เมนูทั้งหมด</h1>

        <div className="top-buttons">
          <Link to="/ratings">
            <button className="edit-btn" style={{ fontSize: 20 }}>ดูรีวิว</button>
          </Link>
        </div>

        {renderSection('🍜 ก๋วยเตี๋ยว', noodles, 'noodles')}
        {renderSection('🥤 น้ำ', drinks, 'drinks')}
        {renderSection('🍰 ขนมหวาน', desserts, 'desserts')}
      </div>
    </div>
  );
};

export default AllMenus;
