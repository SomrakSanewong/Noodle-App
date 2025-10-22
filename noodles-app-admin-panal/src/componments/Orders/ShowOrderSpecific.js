import { doc, getDoc } from 'firebase/firestore';
import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { db } from '../../Firebase/FirebaseConfig';
import Navbar from '../Navbar/Navbar';
import './ShowOrderSpecific.css';

const ShowOrderSpecific = () => {
    const { orderid } = useParams();

    const [orderdata, setOrderData] = useState({});
    const [items, setItems] = useState([]);
    const [totalCost, setTotalCost] = useState(0);

    const getOrderData = async () => {
        const docRef = doc(db, "UserOrders", orderid);
        const docSnap = await getDoc(docRef);

        if (docSnap.exists()) {
            const orderInfo = docSnap.data();
            setOrderData({
                orderid: docSnap.id,
                ...orderInfo
            });

            if (Array.isArray(orderInfo.orderdata)) {
                setItems(orderInfo.orderdata);
                calculateTotal(orderInfo.orderdata);
            }
        } else {
            console.log("❌ ไม่พบคำสั่งซื้อใน UserOrders");
        }
    };

    const calculateTotal = (orderItems) => {
        let sum = 0;

        orderItems.forEach(item => {
            const basePrice = parseFloat(item.data?.foodPrice || 0);
            const quantity = parseInt(item.Foodquantity || 0);

            const addonsPrice = (item.Addons || []).reduce((addonSum, addon) => {
                return addonSum + parseFloat(addon.price || 0) * parseInt(addon.quantity || 0);
            }, 0);

            const specialAdd = parseFloat(item.SpecialAddPrice || 0);
            const itemTotal = (basePrice + addonsPrice + specialAdd) * quantity;
            sum += itemTotal;
        });

        setTotalCost(sum.toFixed(2));
    };

    // ตรวจสอบว่ารายการอาหารเป็นเมนูก๋วยเตี๋ยวหรือไม่
    const isNoodleCategory = (desc) => {
        const noodleCategories = ['น้ำใส', 'ต้มยำ', 'เย็นตาโฟ', 'น้ำตก', 'ต้มยำน้ำข้น', 'ไก่มะระ'];
        return noodleCategories.includes(desc);
    };

    useEffect(() => {
        getOrderData();
    }, []);

    return (
        <div className="order-section">
            <Navbar />
            <Link to='/orders'>
                <button className='goback-btn'>กลับไป</button>
            </Link>
            <h1 className='order-head1'>รายละเอียดการสั่งซื้อ</h1>

            <div className="order-details-container">
                <div className='orderdetails-form'>
                    <div className="orderetails_row">
                        <p>ชื่อลูกค้า</p>
                        <p>{orderdata.ordername}</p>
                    </div>
                    <div className="orderetails_row">
                        <p>ที่อยู่การสั่งซื้อ</p>
                        <p>{orderdata.orderaddress}</p>
                    </div>
                    <div className="orderetails_row">
                        <p>โทรศัพท์ลูกค้า</p>
                        <p>{orderdata.orderphone}</p>
                    </div>
                    <div className="orderetails_row">
                        <p>ราคารวมทั้งหมด</p>
                        <p>{totalCost} บาท</p>
                    </div>
                </div>

                <div className="cart-items">
                    <h2 className='order-head2'>รายการอาหารที่สั่ง</h2>
                    {items.length > 0 ? (
                        items.map((item, index) => {
                            const data = item.data || {};
                            const basePrice = parseFloat(data.foodPrice || 0);
                            const quantity = parseInt(item.Foodquantity || 0);

                            const addonsPrice = (item.Addons || []).reduce((sum, addon) => {
                                return sum + parseFloat(addon.price || 0) * parseInt(addon.quantity || 0);
                            }, 0);

                            const specialAdd = parseFloat(item.SpecialAddPrice || 0);
                            const itemTotal = (basePrice + addonsPrice + specialAdd) * quantity;

                            return (
                                <div key={index} className='cart-item-row'>
                                    <p><strong>ชื่ออาหาร:</strong> {data.foodName}</p>
                                    <p><strong>หมวดหมู่:</strong> {data.foodDescription}</p>
                                    <p><strong>จำนวน:</strong> {item.Foodquantity}</p>

                                    {(item.Addons || []).map((addon, idx) =>
                                        addon.quantity > 0 ? (
                                            <p key={idx}>
                                                <strong>เพิ่มเติม:</strong> {addon.name} × {addon.quantity}
                                            </p>
                                        ) : null
                                    )}

                                    {item.SpecialType && isNoodleCategory(data.foodDescription) && (
                                        <p><strong>ประเภท:</strong> {item.SpecialType}</p>
                                    )}

                                    {item.VegetableOption && isNoodleCategory(data.foodDescription) && (
                                        <p><strong>ผัก:</strong> {item.VegetableOption}</p>
                                    )}

                                    {item.ExtraNote?.trim() !== '' && (
                                        <p><strong>รายละเอียดเพิ่มเติม:</strong> {item.ExtraNote}</p>
                                    )}

                                    <p><strong>ราคารวมรายการนี้:</strong> {itemTotal.toFixed(2)} บาท</p>
                                    <hr />
                                </div>
                            );
                        })
                    ) : (
                        <p>ไม่มีรายการอาหารในคำสั่งซื้อนี้</p>
                    )}

                    {orderdata.freeGift && (
                        <div className='freegift-banner'>
                            <p><strong>🎁 ของแถม:</strong> {orderdata.freeGift}</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default ShowOrderSpecific;
