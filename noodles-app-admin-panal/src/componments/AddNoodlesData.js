import React, { useState, useEffect } from 'react';
import './AddNoodlesData.css';
import { db, storage } from '../Firebase/FirebaseConfig';
import { addDoc, collection, getDocs, query, where } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import Navbar from './Navbar/Navbar';
import Swal from 'sweetalert2';
import { Link } from 'react-router-dom';


const AddNoodlesData = () => {
  const [foodName, setFoodName] = useState('');
  const [foodPrice, setFoodPrice] = useState('');
  const [foodImage, setFoodImage] = useState(null);
  const [foodDescription, setFoodDescription] = useState('');
  const [foodType, setFoodType] = useState('');
  const [addons, setAddons] = useState([]);

  const showAddons = foodType === 'veg';

  useEffect(() => {
    const fetchAddons = async () => {
      if (foodType === 'veg' && foodDescription) {
        const q = query(
          collection(db, 'FoodAddons'),
          where('foodType', '==', foodType),
          where('foodDescription', '==', foodDescription)
        );
        const snapshot = await getDocs(q);
        const doc = snapshot.docs[0];
        if (doc && doc.exists()) {
          const data = doc.data();
          setAddons(data.addons || []);
        } else {
          setAddons([]);
        }
      } else {
        setAddons([]);
      }
    };

    fetchAddons();
  }, [foodType, foodDescription]);

  const getFoodNameLabel = () => {
    if (foodType === 'veg') return 'ประเภทเส้น';
    if (foodType === 'non-veg') return 'ประเภทน้ำ';
    if (foodType === 'non1') return 'ชื่อขนม';
    return 'ชื่ออาหาร';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!foodName.trim()) return Swal.fire('กรุณาเลือกหรือกรอกชื่ออาหาร', '', 'warning');
    if (!foodPrice.trim()) return Swal.fire('กรุณากรอกราคาอาหาร', '', 'warning');
    if (!foodType || foodType === 'null') return Swal.fire('กรุณาเลือกประเภทอาหาร', '', 'warning');
    if (foodType === 'veg' && !foodDescription) return Swal.fire('กรุณาเลือกหมวดหมู่ก๋วยเตี๋ยว', '', 'warning');
    if (!foodImage) return Swal.fire('กรุณาอัปโหลดรูปภาพ', '', 'warning');

    try {
      const imageRef = ref(storage, `FoodImages/${foodImage.name}`);
      await uploadBytes(imageRef, foodImage);
      const url = await getDownloadURL(imageRef);

      const foodData = {
        foodName,
        foodPrice,
        foodImageUrl: url,
        foodDescription,
        foodType,
        addons,
        id: new Date().getTime().toString(),
      };

      await addDoc(collection(db, 'FoodData'), foodData);
      Swal.fire('เพิ่มข้อมูลสำเร็จ!', '', 'success');

      setFoodName('');
      setFoodPrice('');
      setFoodImage(null);
      setFoodDescription('');
      setFoodType('');
      setAddons([]);
    } catch (error) {
      Swal.fire('เกิดข้อผิดพลาด', error.message, 'error');
    }
  };

  return (
    <div>
      <Navbar />
      <div className="form-outer">
        <h1 className='fone-color'>เพิ่มรายการอาหาร</h1>
                  <Link to="/manage-addons">
                    <button className="edit-btn" style={{ fontSize: 20 }}>จัดการรายการเพิ่มเติม</button>
                  </Link>
        <form className="form-inner">
          <label>ประเภทอาหาร</label>
          <select value={foodType} onChange={(e) => setFoodType(e.target.value)}>
            <option value="null">เลือกประเภท</option>
            <option value="veg">ก๋วยเตี๋ยว</option>
            <option value="non-veg">น้ำ</option>
            <option value="non1">ขนมหวาน</option>
          </select>
          <br />

          <label>{getFoodNameLabel()}</label>
          {foodType === 'veg' ? (
            <select value={foodName} onChange={(e) => setFoodName(e.target.value)}>
              <option value="">เลือกประเภทเส้น</option>
              <option value="เส้นเล็ก">เส้นเล็ก</option>
              <option value="เส้นหมี่">เส้นหมี่</option>
              <option value="เส้นบะหมี่">เส้นบะหมี่</option>
              <option value="เส้นใหญ่">เส้นใหญ่</option>
              <option value="เส้นบะหมี่หยก">เส้นบะหมี่หยก</option>
              <option value="วุ้นเส้น">วุ้นเส้น</option>
              <option value="เกี้ยมอี๋">เกี้ยมอี๋</option>
              <option value="เซียงไฮ้">เซียงไฮ้</option>
              <option value="มาม่า">มาม่า</option>
            </select>
          ) : (
            <input type="text" value={foodName} onChange={(e) => setFoodName(e.target.value)} />
          )}
          <br />

          {foodType === 'veg' && (
            <>
              <label>หมวดหมู่ก๋วยเตี๋ยว</label>
              <select value={foodDescription} onChange={(e) => setFoodDescription(e.target.value)}>
                <option value="">เลือกหมวดหมู่</option>
                <option value="น้ำใส">น้ำใส</option>
                <option value="ต้มยำ">ต้มยำ</option>
                <option value="เย็นตาโฟ">เย็นตาโฟ</option>
                <option value="น้ำตก">น้ำตก</option>
                <option value="ต้มยำน้ำข้น">ต้มยำน้ำข้น</option>
                <option value="ไก่มะระ">ไก่มะระ</option>
                <option value="แห้ง">แห้ง</option>
                <option value="แห้งต้มยำ">แห้งต้มยำ</option>
              </select>
              <br />
            </>
          )}

          <label>ราคาอาหาร</label>
          <input type="number" value={foodPrice} onChange={(e) => setFoodPrice(e.target.value)} />
          <br />

          {showAddons && addons.length > 0 && (
            <>
              <label>รายการเพิ่มเติม</label>
              {addons.map((addon, index) => (
                <div className="form-row" key={index}>
                  <div className="form-col">
                    <input type="text" value={addon.name} readOnly />
                  </div>
                  <div className="form-col">
                    <input type="text" value={addon.price} readOnly />
                  </div>
                </div>
              ))}
              <br />
            </>
          )}

          <label>รูปภาพอาหาร</label>
          <input type="file" onChange={(e) => setFoodImage(e.target.files[0])} />
          <br />

          <button onClick={handleSubmit}>ยืนยัน รายการ</button>
        </form>
      </div>
    </div>
  );
};

export default AddNoodlesData;
