import React, { useState } from 'react';
import { auth, db } from './../Firebase/FirebaseConfig';
import { signInWithEmailAndPassword, signOut } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { useNavigate } from 'react-router-dom';
import Swal from 'sweetalert2';
import './LoginScreen.css';

function LoginScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const navigate = useNavigate();

  const handleLogin = async () => {
    const trimmedEmail = email.trim();
    const trimmedPassword = password.trim();

    if (!trimmedEmail || !trimmedPassword) {
      Swal.fire({
        icon: 'warning',
        title: 'ข้อมูลไม่ครบ',
        text: 'กรุณากรอกอีเมลและรหัสผ่าน',
      });
      return;
    }

    try {
      const userCredential = await signInWithEmailAndPassword(
        auth,
        trimmedEmail,
        trimmedPassword
      );
      const user = userCredential.user;

      const docRef = doc(db, 'admindata', user.uid);
      const docSnap = await getDoc(docRef);

      if (!docSnap.exists()) {
        await signOut(auth);
        Swal.fire({
          icon: 'error',
          title: 'ไม่มีสิทธิ์เข้าถึง',
          text: 'บัญชีนี้ไม่ได้รับอนุญาตให้เข้าระบบผู้ดูแล',
        });
        return;
      }

      const adminData = docSnap.data();

      if (adminData.rank === 'Superadmin') {
        Swal.fire({
          icon: 'success',
          title: 'ยินดีต้อนรับ Superadmin',
          showConfirmButton: false,
          timer: 1500,
        });
        navigate('/orders');
        return;
      }

      if (adminData.status !== 'active') {
        await signOut(auth);
        Swal.fire({
          icon: 'info',
          title: 'รอการอนุมัติ',
          text: 'บัญชีของคุณยังไม่ได้รับการอนุมัติจากผู้ดูแลระบบ',
        });
        return;
      }

      Swal.fire({
        icon: 'success',
        title: 'เข้าสู่ระบบสำเร็จ',
        showConfirmButton: false,
        timer: 1500,
      });
      navigate('/orders');
    } catch (error) {
      let message = 'เกิดข้อผิดพลาด';
      if (error.code === 'auth/wrong-password') {
        message = 'รหัสผ่านไม่ถูกต้อง';
      } else if (error.code === 'auth/user-not-found') {
        message = 'ไม่พบผู้ใช้งานนี้';
      } else if (error.code === 'auth/invalid-email') {
        message = 'รูปแบบอีเมลไม่ถูกต้อง';
      } else {
        message = error.message;
      }

      Swal.fire({
        icon: 'error',
        title: 'เข้าสู่ระบบล้มเหลว',
        text: message,
      });
    }
  };

  return (
    <div className="login-page-wrapper">
      <h1 className="brand-header">🍜 ก๋วยเตี๋ยวรัตนา</h1>
      <div className="login-container">
        <h2>เข้าสู่ระบบ</h2>
        <input
          type="email"
          placeholder="อีเมล"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <input
          type="password"
          placeholder="รหัสผ่าน"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <button onClick={handleLogin}>เข้าสู่ระบบ</button>
        <p>ยังไม่มีบัญชี? <a href="/signup">สมัครสมาชิก</a></p>
      </div>
    </div>
  );
}

export default LoginScreen;
