import React, { useEffect, useState } from 'react';
import { db } from '../../Firebase/FirebaseConfig';
import {collection, doc, onSnapshot, orderBy, query, updateDoc
} from 'firebase/firestore';
import Swal from 'sweetalert2';
import './AdminSlipReview.css';
import Navbar from '../Navbar/Navbar';

const AdminSlipReview = () => {
  const [slips, setSlips] = useState([]);
  const [filterStatus, setFilterStatus] = useState('รอตรวจสอบ');

  useEffect(() => {
    const q = query(collection(db, 'SlipUploads'), orderBy('createdAt', 'desc'));

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs
        .map(doc => ({ id: doc.id, ...doc.data() }))
        .filter(item => item.status === filterStatus);
      setSlips(data);
    });

    return () => unsubscribe();
  }, [filterStatus]);

  const handleConfirm = async (item) => {
    const result = await Swal.fire({
      title: 'ยืนยันการชำระเงิน?',
      text: `คุณแน่ใจหรือไม่ที่จะอนุมัติคำสั่งซื้อของ ${item.name}?`,
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: '#27ae60',
      cancelButtonColor: '#d33',
      confirmButtonText: '✅ ยืนยัน',
      cancelButtonText: 'ยกเลิก'
    });

    if (result.isConfirmed) {
      try {
        await updateDoc(doc(db, 'SlipUploads', item.id), {
          status: 'อนุมัติแล้ว',
        });
        await updateDoc(doc(db, 'UserOrders', item.id), {
          paymentConfirmed: true,
        });

        Swal.fire({
          title: 'อนุมัติแล้ว!',
          text: 'ดำเนินการสำเร็จ',
          icon: 'success',
          timer: 1500,
          showConfirmButton: false,
        });
      } catch (err) {
        console.error(err);
        Swal.fire('เกิดข้อผิดพลาด', 'ไม่สามารถอัปเดตได้', 'error');
      }
    }
  };

  return (
    <>
      <Navbar />
      <div className="slip-container">
        <h2>รายการสลิป ({filterStatus})</h2>

        <div className="status-toggle">
          <button
            className={filterStatus === 'รอตรวจสอบ' ? 'active' : ''}
            onClick={() => setFilterStatus('รอตรวจสอบ')}
          >
            รอตรวจสอบ
          </button>
          <button
            className={filterStatus === 'อนุมัติแล้ว' ? 'active' : ''}
            onClick={() => setFilterStatus('อนุมัติแล้ว')}
          >
            อนุมัติแล้ว
          </button>
        </div>

        {slips.length === 0 ? (
          <p style={{ textAlign: 'center', color: 'gray' }}>ไม่มีรายการในหมวดนี้</p>
        ) : (
          <div className="slip-grid">
            {slips.map((item) => (
              <div className="slip-card" key={item.id}>
                <h3>{item.name} | {item.total} บาท</h3>
                <img src={item.slipUrl} alt="slip" className="slip-image" />
                <p>สถานะ: <strong>{item.status}</strong></p>
                <p>เลขออเดอร์: <span className="order-id">{item.orderid || item.id}</span></p>

                {item.status === 'รอตรวจสอบ' && (
                  <button className="confirm-button" onClick={() => handleConfirm(item)}>
                    ยืนยันการชำระเงิน
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  );
};

export default AdminSlipReview;
