import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { db, storage } from '../../Firebase/FirebaseConfig';
import { doc, getDoc, updateDoc, collection, query, where, getDocs } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import Navbar from '../Navbar/Navbar';
import Swal from 'sweetalert2';
import '../AddNoodlesData.css';

const EditMenu = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [foodName, setFoodName] = useState('');
  const [foodPrice, setFoodPrice] = useState('');
  const [foodType, setFoodType] = useState('');
  const [foodDescription, setFoodDescription] = useState('');
  const [addons, setAddons] = useState([]);
  const [previewImg, setPreviewImg] = useState('');
  const [newImage, setNewImage] = useState(null);

  const showAddons = foodType === 'veg';

  useEffect(() => {
    const fetchData = async () => {
      const docRef = doc(db, 'FoodData', id);
      const snap = await getDoc(docRef);
      if (snap.exists()) {
        const data = snap.data();
        setFoodName(data.foodName);
        setFoodPrice(data.foodPrice);
        setFoodType(data.foodType);
        setFoodDescription(data.foodDescription);
        setPreviewImg(data.foodImageUrl);
        setAddons(data.addons || []);
      } else {
        Swal.fire('ไม่พบเมนูนี้', '', 'error');
        navigate('/menus');
      }
    };
    fetchData();
  }, [id, navigate]);

  useEffect(() => {
    const fetchAddons = async () => {
      if (foodType === 'veg' && foodDescription) {
        const q = query(
          collection(db, 'FoodAddons'),
          where('foodType', '==', foodType),
          where('foodDescription', '==', foodDescription)
        );
        const snapshot = await getDocs(q);
        const docSnap = snapshot.docs[0];
        if (docSnap?.exists()) {
          setAddons(docSnap.data().addons || []);
        } else {
          setAddons([]);
        }
      } else {
        setAddons([]);
      }
    };
    fetchAddons();
  }, [foodType, foodDescription]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!foodName.trim()) return Swal.fire('กรุณากรอกชื่ออาหาร', '', 'warning');
    if (!foodPrice.trim()) return Swal.fire('กรุณากรอกราคาอาหาร', '', 'warning');
    if (!foodType || foodType === 'null') return Swal.fire('กรุณาเลือกประเภทอาหาร', '', 'warning');
    if (foodType === 'veg' && !foodDescription) return Swal.fire('กรุณาเลือกหมวดหมู่ก๋วยเตี๋ยว', '', 'warning');

    try {
      let updatedImageUrl = previewImg;
      if (newImage) {
        const imageRef = ref(storage, `FoodImages/${newImage.name}`);
        await uploadBytes(imageRef, newImage);
        updatedImageUrl = await getDownloadURL(imageRef);
      }

      const docRef = doc(db, 'FoodData', id);
      await updateDoc(docRef, {
        foodName,
        foodPrice,
        foodType,
        foodDescription,
        addons,
        foodImageUrl: updatedImageUrl,
      });

      Swal.fire('บันทึกข้อมูลสำเร็จ!', '', 'success');
      navigate('/menus');
    } catch (error) {
      Swal.fire('เกิดข้อผิดพลาด', error.message, 'error');
    }
  };

  return (
    <div>
      <Navbar />
      <div className="form-outer">
        <h1 className="form-title">แก้ไขรายการอาหาร</h1>
        <form className="form-inner" onSubmit={handleSubmit}>
          <label>ประเภทอาหาร</label>
          <select value={foodType} onChange={(e) => setFoodType(e.target.value)}>
            <option value="null">เลือกประเภท</option>
            <option value="veg">ก๋วยเตี๋ยว</option>
            <option value="non-veg">น้ำ</option>
            <option value="non1">ขนมหวาน</option>
          </select>

          <label>ชื่ออาหาร</label>
          <input type="text" value={foodName} onChange={(e) => setFoodName(e.target.value)} />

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
            </>
          )}

          <div className="form-row">
            <div className="form-col">
              <label>ราคาอาหาร</label>
              <input type="number" value={foodPrice} onChange={(e) => setFoodPrice(e.target.value)} />
            </div>
            <div className="form-col">
              <label>รูปภาพอาหารใหม่ (ถ้ามี)</label>
              <input type="file" onChange={(e) => setNewImage(e.target.files[0])} />
            </div>
          </div>

          {previewImg && (
            <div style={{ marginBottom: '16px' }}>
              <label>รูปภาพเดิม</label>
              <img src={previewImg} alt="preview" style={{ width: '100%', maxWidth: '300px', borderRadius: '10px', marginTop: '10px' }} />
            </div>
          )}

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
            </>
          )}

          <button type="submit">บันทึกการแก้ไข</button>
        </form>
      </div>
    </div>
  );
};

export default EditMenu;
