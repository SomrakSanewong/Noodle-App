import React, { useState, useEffect } from 'react';
import { db } from '../../Firebase/FirebaseConfig';
import {collection, query, where, getDocs, addDoc, updateDoc, doc
} from 'firebase/firestore';
import Swal from 'sweetalert2';
import './ManageAddons.css';
import Navbar from '../Navbar/Navbar';

const categories = ['น้ำใส', 'ต้มยำ', 'เย็นตาโฟ', 'น้ำตก', 'ต้มยำน้ำข้น', 'ไก่มะระ', 'แห้ง', 'แห้งต้มยำ'];

const ManageAddons = () => {
  const [foodType] = useState('veg'); 
  const [foodDescription, setFoodDescription] = useState('');
  const [addonName, setAddonName] = useState('');
  const [addonPrice, setAddonPrice] = useState('');
  const [addons, setAddons] = useState([]);
  const [docId, setDocId] = useState(null);
  const [editingIndex, setEditingIndex] = useState(null);

  useEffect(() => {
    const fetchAddons = async () => {
      if (foodDescription) {
        const q = query(
          collection(db, 'FoodAddons'),
          where('foodType', '==', foodType),
          where('foodDescription', '==', foodDescription)
        );
        const snap = await getDocs(q);
        if (!snap.empty) {
          const data = snap.docs[0].data();
          setAddons(data.addons || []);
          setDocId(snap.docs[0].id);
        } else {
          setAddons([]);
          setDocId(null);
        }
      }
    };
    fetchAddons();
  }, [foodDescription, foodType]);

  const handleAddOrUpdateAddon = async () => {
    if (!addonName || !addonPrice) {
      return Swal.fire('กรุณากรอกชื่อและราคา', '', 'warning');
    }

    let updatedAddons = [...addons];

    if (editingIndex !== null) {
      // แก้ไขรายการเดิม
      updatedAddons[editingIndex] = {
        ...updatedAddons[editingIndex],
        name: addonName,
        price: addonPrice
      };
    } else {
      if (addons.length >= 7) {
        return Swal.fire('จำกัดไม่เกิน 7 รายการต่อหมวดหมู่', '', 'info');
      }
      updatedAddons.push({ name: addonName, price: addonPrice, isAvailable: true });
    }

    try {
      // 🔄 อัปเดตหรือเพิ่มใน FoodAddons
      if (docId) {
        const ref = doc(db, 'FoodAddons', docId);
        await updateDoc(ref, { addons: updatedAddons });
      } else {
        await addDoc(collection(db, 'FoodAddons'), {
          foodType,
          foodDescription,
          addons: updatedAddons
        });
      }

      // 🟢 อัปเดตใน FoodData ทุกเมนูที่ตรงกับประเภทและหมวดหมู่
      const foodQuery = query(
        collection(db, 'FoodData'),
        where('foodType', '==', foodType),
        where('foodDescription', '==', foodDescription)
      );
      const foodSnap = await getDocs(foodQuery);
      const updatePromises = [];

      foodSnap.forEach((docSnap) => {
        const updateRef = doc(db, 'FoodData', docSnap.id);
        updatePromises.push(updateDoc(updateRef, { addons: updatedAddons }));
      });

      await Promise.all(updatePromises);

      // 🧹 รีเซ็ตฟอร์ม
      setAddons(updatedAddons);
      setAddonName('');
      setAddonPrice('');
      setEditingIndex(null);

      Swal.fire(editingIndex !== null ? 'แก้ไขสำเร็จ' : 'เพิ่มสำเร็จ', '', 'success');
    } catch (error) {
      Swal.fire('เกิดข้อผิดพลาด', error.message, 'error');
    }
  };

  const handleEditAddon = (index) => {
    setAddonName(addons[index].name);
    setAddonPrice(addons[index].price);
    setEditingIndex(index);
  };

  const handleDeleteAddon = async (index) => {
    const updatedAddons = addons.filter((_, i) => i !== index);
    if (!docId) return;

    try {
      const ref = doc(db, 'FoodAddons', docId);
      await updateDoc(ref, { addons: updatedAddons });
      setAddons(updatedAddons);
      setEditingIndex(null);
      setAddonName('');
      setAddonPrice('');

      // อัปเดต FoodData ด้วย
      const foodQuery = query(
        collection(db, 'FoodData'),
        where('foodType', '==', foodType),
        where('foodDescription', '==', foodDescription)
      );
      const foodSnap = await getDocs(foodQuery);
      const updatePromises = [];

      foodSnap.forEach((docSnap) => {
        const updateRef = doc(db, 'FoodData', docSnap.id);
        updatePromises.push(updateDoc(updateRef, { addons: updatedAddons }));
      });

      await Promise.all(updatePromises);

      Swal.fire('ลบสำเร็จ', '', 'success');
    } catch (error) {
      Swal.fire('ลบไม่สำเร็จ', error.message, 'error');
    }
  };

  const toggleAvailability = async (index) => {
    const updatedAddons = [...addons];
    const addonToUpdate = updatedAddons[index];
    addonToUpdate.isAvailable = !addonToUpdate.isAvailable;

    try {
      const ref = doc(db, 'FoodAddons', docId);
      await updateDoc(ref, { addons: updatedAddons });
      setAddons(updatedAddons);

      // 🔄 อัปเดตสถานะใน FoodData ด้วย
      const q = query(
        collection(db, 'FoodData'),
        where('foodType', '==', foodType),
        where('foodDescription', '==', foodDescription)
      );
      const foodDataSnap = await getDocs(q);

      const updatePromises = [];
      foodDataSnap.forEach((docSnap) => {
        const data = docSnap.data();
        const updatedAddonsList = data.addons?.map((a) => {
          if (a.name === addonToUpdate.name) {
            return { ...a, isAvailable: addonToUpdate.isAvailable };
          }
          return a;
        });

        const updateRef = doc(db, 'FoodData', docSnap.id);
        updatePromises.push(updateDoc(updateRef, { addons: updatedAddonsList }));
      });

      await Promise.all(updatePromises);
    } catch (error) {
      Swal.fire('ไม่สามารถอัปเดตสถานะได้', error.message, 'error');
    }
  };

  return (
    <>
      <Navbar />
      <div className="top-back-button">
        <button onClick={() => window.history.back()} className="back-btn">
        กลับ
        </button>
      </div>
      <div className="manage-addons-container">
        <h2>🍜 จัดการรายการเพิ่มเติม (เฉพาะก๋วยเตี๋ยว)</h2>

        <div className="category-buttons">
          {categories.map((cat, i) => (
            <button
              key={i}
              className={`category-btn ${foodDescription === cat ? 'active' : ''}`}
              onClick={() => {
                setFoodDescription(cat);
                setAddonName('');
                setAddonPrice('');
                setEditingIndex(null);
              }}
            >
              {cat}
            </button>
          ))}
        </div>

        {foodDescription && (
          <>
            <div className="form-row">
              <input
                type="text"
                placeholder="ชื่อรายการเพิ่มเติม"
                value={addonName}
                onChange={(e) => setAddonName(e.target.value)}
              />
              <input
                type="number"
                placeholder="ราคา"
                value={addonPrice}
                onChange={(e) => setAddonPrice(e.target.value)}
              />
              <button onClick={handleAddOrUpdateAddon}>
                {editingIndex !== null ? '💾 บันทึก' : '➕ เพิ่ม'}
              </button>
              {editingIndex !== null && (
                <button
                  onClick={() => {
                    setEditingIndex(null);
                    setAddonName('');
                    setAddonPrice('');
                  }}
                  className="cancel-btn"
                >
                  ยกเลิก
                </button>
              )}
            </div>

            <div className="addons-list">
              <h3>รายการเพิ่มเติม: <u>{foodDescription}</u></h3>
              <ul>
                {addons.map((addon, index) => (
                  <li key={index}>
                    <span>
                      {addon.name} - {addon.price} บาท
                      {addon.isAvailable === false && (
                        <span className="out-of-stock"> (สินค้าหมด)</span>
                      )}
                    </span>
                    <div>
                      <button onClick={() => handleEditAddon(index)}>แก้ไข</button>
                      <button className="delete-btn" onClick={() => handleDeleteAddon(index)}>ลบ</button>
                      <button onClick={() => toggleAvailability(index)}>
                        {addon.isAvailable === false ? 'เปิดการขาย' : 'ปิดการขาย'}
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
              <p>รวม: {addons.length} / 7 รายการ</p>
            </div>
          </>
        )}
      </div>
    </>
  );
};

export default ManageAddons;
