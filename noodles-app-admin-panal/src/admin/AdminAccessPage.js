import React, { useEffect, useState } from 'react';
import { auth, db } from './../Firebase/FirebaseConfig';
import {
  collection,
  getDocs,
  updateDoc,
  deleteDoc,
  doc,
  getDoc
} from 'firebase/firestore';
import { useNavigate } from 'react-router-dom';
import Swal from 'sweetalert2';

function AdminAccessPage() {
  const [admins, setAdmins] = useState([]);
  const [isSuperadmin, setIsSuperadmin] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const checkAccess = async () => {
      const user = auth.currentUser;
      if (!user) return navigate('/login');
      const userRef = doc(db, 'admindata', user.uid);
      const snap = await getDoc(userRef);
      if (!snap.exists()) return navigate('/login');
      const data = snap.data();
      if (data.rank !== 'Superadmin') return navigate('/orders');
      setIsSuperadmin(true);
    };

    const fetchAdmins = async () => {
      const snapshot = await getDocs(collection(db, 'admindata'));
      const result = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setAdmins(result);
    };

    checkAccess();
    fetchAdmins();
  }, [navigate]);

  const handleUpdateStatus = async (id, newStatus) => {
    await updateDoc(doc(db, 'admindata', id), { status: newStatus });
    setAdmins(prev =>
      prev.map(admin =>
        admin.id === id ? { ...admin, status: newStatus } : admin
      )
    );
    Swal.fire({
      icon: 'success',
      title: newStatus === 'ยืนยันแล้ว' ? '✅ ยืนยันแล้ว' : '🚫 ปิดการใช้งานแล้ว',
      timer: 2000,
      showConfirmButton: false,
    });
  };

  const handleDelete = async (id) => {
    const confirm = await Swal.fire({
      title: 'คุณแน่ใจหรือไม่?',
      text: 'คุณต้องการลบบัญชีแอดมินนี้ใช่หรือไม่',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'ลบเลย',
      cancelButtonText: 'ยกเลิก'
    });

    if (confirm.isConfirmed) {
      await deleteDoc(doc(db, 'admindata', id));
      setAdmins(prev => prev.filter(admin => admin.id !== id));
      Swal.fire('ลบสำเร็จ', '', 'success');
    }
  };

  return (
    <div style={{ padding: '30px' }}>
      {/* ปุ่มย้อนกลับ */}
      <button
        onClick={() => navigate(-1)}
        style={{
          marginBottom: '20px',
          backgroundColor: '#7f8c8d',
          color: '#fff',
          padding: '8px 20px',
          border: 'none',
          borderRadius: '8px',
          cursor: 'pointer'
        }}
      >
        ← ย้อนกลับ
      </button>

      <h2>สิทธิ์การเข้าถึงผู้ดูแลระบบ</h2>

      {isSuperadmin ? (
        <div style={{ overflowX: 'auto' }}>
          <table style={{ borderCollapse: 'collapse', width: '100%' }}>
            <thead>
              <tr style={{ backgroundColor: '#f1f1f1' }}>
                <th style={thStyle}>ชื่อ</th>
                <th style={thStyle}>อีเมล</th>
                <th style={thStyle}>เบอร์โทร</th>
                <th style={thStyle}>Role</th>
                <th style={thStyle}>Rank</th>
                <th style={thStyle}>สถานะ</th>
                <th style={thStyle}>การจัดการ</th>
              </tr>
            </thead>
            <tbody>
              {admins.map((admin) => (
                <tr key={admin.id}>
                  <td style={tdStyle}>{admin.name}</td>
                  <td style={tdStyle}>{admin.email}</td>
                  <td style={tdStyle}>{admin.phone}</td>
                  <td style={tdStyle}>{admin.role}</td>
                  <td style={tdStyle}>{admin.rank}</td>
                  <td style={tdStyle}>{admin.status || 'รอดำเนินการ'}</td>
                  <td style={tdActionStyle}>
                    {admin.status !== 'ยืนยันแล้ว' && (
                      <button
                        onClick={() => handleUpdateStatus(admin.id, 'ยืนยันแล้ว')}
                        style={btnSuccess}
                      >
                        ยืนยัน
                      </button>
                    )}
                    {admin.status === 'ยืนยันแล้ว' && (
                      <button
                        onClick={() => handleUpdateStatus(admin.id, 'ปิดการใช้งาน')}
                        style={btnWarning}
                      >
                        ปิดการใช้งาน
                      </button>
                    )}
                    <button
                      onClick={() => handleDelete(admin.id)}
                      style={btnDanger}
                    >
                      🗑 ลบ
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p>กำลังตรวจสอบสิทธิ์...</p>
      )}
    </div>
  );
}

const thStyle = {
  padding: '10px',
  borderBottom: '2px solid #ddd',
  textAlign: 'left'
};

const tdStyle = {
  padding: '8px',
  borderBottom: '1px solid #eee'
};

const tdActionStyle = {
  padding: '8px',
  borderBottom: '1px solid #eee',
  display: 'flex',
  gap: '8px',
  flexWrap: 'wrap',
  justifyContent: 'flex-start'
};

const btnBase = {
  minWidth: '100px',
  padding: '6px 10px',
  fontSize: '14px',
  borderRadius: '6px',
  border: 'none',
  color: '#fff',
  cursor: 'pointer',
};

const btnSuccess = {
  ...btnBase,
  backgroundColor: '#2ecc71',
};

const btnWarning = {
  ...btnBase,
  backgroundColor: '#f39c12',
};

const btnDanger = {
  ...btnBase,
  backgroundColor: '#e74c3c',
};

export default AdminAccessPage;
