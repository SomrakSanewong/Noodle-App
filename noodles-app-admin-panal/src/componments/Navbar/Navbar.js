import React, { useEffect, useState } from 'react';
import './Navbar.css';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { signOut } from 'firebase/auth';
import { auth, db } from './../../Firebase/FirebaseConfig';
import { doc, getDoc } from 'firebase/firestore';
import Swal from 'sweetalert2';

const Navbar = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [showMenu, setShowMenu] = useState(false);
  const [rank, setRank] = useState(null);

  useEffect(() => {
    const fetchRank = async () => {
      const user = auth.currentUser;
      if (user) {
        const docRef = doc(db, 'admindata', user.uid);
        const snapshot = await getDoc(docRef);
        if (snapshot.exists()) {
          setRank(snapshot.data().rank);
        }
      }
    };

    fetchRank();
  }, []);

  const handleLogout = async () => {
    try {
      await signOut(auth);
      Swal.fire({
        icon: 'success',
        title: 'ออกจากระบบแล้ว',
        timer: 1500,
        showConfirmButton: false,
      });
      navigate('/login');
    } catch (error) {
      Swal.fire({
        icon: 'error',
        title: 'เกิดข้อผิดพลาดในการออกจากระบบ',
        text: error.message,
      });
    }
  };

  const isSuperadmin = rank === 'Superadmin';

  const navItems = [
    { path: '/orders', label: 'คำสั่งซื้อ' },
    isSuperadmin && { path: '/addfood', label: 'เพิ่มอาหาร' },
    { path: '/chat', label: 'ติดต่อกับลูกค้า' },
    { path: '/menus', label: 'เมนูทั้งหมด' },
    isSuperadmin && { path: '/adddelivery', label: 'เพิ่มคนส่งของ' },
    { path: '/slips', label: 'ตรวจสอบสลิป' },
    isSuperadmin && { path: '/calendar', label: 'ปฏิทิน' },
  ].filter(Boolean); // กรอง false/null ออก

  return (
    <div className="navbar">
      <div className="nav-left">
        <div className="menu-toggle" onClick={() => setShowMenu(!showMenu)}>
          ☰
        </div>
        {showMenu && (
          <div className="dropdown-profile">
            <Link to="/profile">โปรไฟล์</Link>
            {isSuperadmin && <Link to="/access">สิทธิ์การเข้าถึง</Link>}
            <button onClick={handleLogout}>ออกจากระบบ</button>
          </div>
        )}
      </div>

      <div className="nav-right">
        {navItems.map((item) => (
          <Link
            key={item.path}
            to={item.path}
            className={`nav-link ${location.pathname === item.path ? 'active' : ''}`}
          >
            {item.label}
          </Link>
        ))}
      </div>
    </div>
  );
};

export default Navbar;
