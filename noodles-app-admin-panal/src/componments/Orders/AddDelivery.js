import React, { useEffect, useState } from 'react';
import { db } from '../../Firebase/FirebaseConfig';
import { collection, addDoc, onSnapshot, deleteDoc, doc } from 'firebase/firestore';
import './AddDelivery.css';
import Navbar from '../Navbar/Navbar';

const AddDelivery = () => {
    const [name, setName] = useState('');
    const [phone, setPhone] = useState('');
    const [deliveryList, setDeliveryList] = useState([]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!name || !phone) {
            alert("กรุณากรอกชื่อและเบอร์โทร");
            return;
        }
        if (!/^[0-9]{10}$/.test(phone)) {
            alert("เบอร์โทรต้องเป็นตัวเลข 10 หลักเท่านั้น");
            return;
        }
        try {
            await addDoc(collection(db, "DeliveryPersonnel"), {
                name,
                phone
            });
            alert("เพิ่มคนส่งของสำเร็จ");
            setName('');
            setPhone('');
        } catch (err) {
            alert("เกิดข้อผิดพลาดในการเพิ่มข้อมูล");
            console.error(err);
        }
    };
    const handleDelete = async (id) => {
        if (window.confirm("คุณแน่ใจหรือไม่ว่าต้องการลบคนส่งของนี้?")) {
            try {
                await deleteDoc(doc(db, "DeliveryPersonnel", id));
                alert("ลบคนส่งของสำเร็จ");
            } catch (err) {
                alert("เกิดข้อผิดพลาดในการลบข้อมูล");
                console.error(err);
            }
        }
    };
    

    useEffect(() => {
        const unsubscribe = onSnapshot(collection(db, "DeliveryPersonnel"), (snapshot) => {
            const list = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
            setDeliveryList(list);
        });
        return () => unsubscribe();
    }, []);

    return (
        <>
            <Navbar /> 
            <div className="add-delivery-page">
                <div className="add-delivery-container">
                    <h2 className="add-delivery-title">เพิ่มข้อมูลคนส่งของ</h2>
                    <form onSubmit={handleSubmit} className="add-delivery-form">
                        <label htmlFor="name">ชื่อ</label>
                        <input
                            id="name"
                            type="text"
                            placeholder="ชื่อ"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                        />

                        <label htmlFor="phone">เบอร์โทรศัพท์</label>
                        <input
                            id="phone"
                            type="text"
                            placeholder="เบอร์โทรศัพท์ (10 หลัก)"
                            value={phone}
                            onChange={(e) => {
                                const onlyNums = e.target.value.replace(/[^0-9]/g, '');
                                setPhone(onlyNums);
                            }}
                        />

                        <button type="submit" className="submit-button">บันทึก</button>
                    </form>
                </div>

                <div className="delivery-list-container">
                    <h3>รายชื่อคนส่งของ</h3>
                    <div className="delivery-list">
                        {deliveryList.map(delivery => (
                            <div key={delivery.id} className="delivery-list-item">
                                <span className="delivery-name">{delivery.name}</span>
                                <span className="delivery-phone">{delivery.phone}</span>
                                <button
                                    className="delete-button"
                                    onClick={() => handleDelete(delivery.id)}
                                >
                                    ลบ
                                </button>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </>
    );
};

export default AddDelivery;
