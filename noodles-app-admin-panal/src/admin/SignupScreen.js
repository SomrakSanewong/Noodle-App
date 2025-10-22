import React, { useState } from 'react';
import { auth, db } from './../Firebase/FirebaseConfig';
import { createUserWithEmailAndPassword, signOut } from 'firebase/auth';
import { doc, setDoc } from 'firebase/firestore';
import { useNavigate } from 'react-router-dom';
import Swal from 'sweetalert2';
import './SignupScreen.css';

function SignupScreen() {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const navigate = useNavigate();

  const validatePassword = (pass) =>
    pass.length >= 8 && /[0-9]/.test(pass) && /[a-z]/.test(pass);

  const handleSignup = async () => {
    const trimmedName = name.trim();
    const trimmedPhone = phone.trim();
    const trimmedEmail = email.trim();
    const trimmedPassword = password.trim();
    const trimmedConfirm = confirm.trim();

    if (!trimmedName || !trimmedPhone || !trimmedEmail || !trimmedPassword || !trimmedConfirm) {
      Swal.fire({
        icon: 'warning',
        title: 'กรุณากรอกข้อมูลให้ครบ',
      });
      return;
    }

    if (trimmedPassword !== trimmedConfirm) {
      Swal.fire({
        icon: 'error',
        title: 'รหัสผ่านไม่ตรงกัน',
      });
      return;
    }

    if (!validatePassword(trimmedPassword)) {
      Swal.fire({
        icon: 'warning',
        title: 'รหัสผ่านไม่ปลอดภัย',
        text: 'ควรมีอย่างน้อย 8 ตัวอักษร และมีตัวพิมพ์เล็กและตัวเลข',
      });
      return;
    }

    try {
      const userCredential = await createUserWithEmailAndPassword(
        auth,
        trimmedEmail,
        trimmedPassword
      );
      const user = userCredential.user;

      await setDoc(doc(db, 'admindata', user.uid), {
        uid: user.uid,
        email: user.email,
        name: trimmedName,
        phone: trimmedPhone,
        role: 'admin',
        rank: 'admin',
        status: 'pending',
        createdAt: new Date(),
      });

      await signOut(auth);

      Swal.fire({
        icon: 'success',
        title: 'สมัครสมาชิกสำเร็จ',
        text: 'กรุณารอการยืนยันจากผู้ดูแลระบบระดับสูง',
        confirmButtonText: 'ตกลง',
      }).then(() => {
        navigate('/login');
      });
    } catch (error) {
      if (error.code === 'auth/email-already-in-use') {
        Swal.fire({
          icon: 'error',
          title: 'อีเมลนี้ถูกใช้ไปแล้ว',
          text: 'กรุณาใช้อีเมลอื่น',
        });
      } else {
        Swal.fire({
          icon: 'error',
          title: 'เกิดข้อผิดพลาด',
          text: error.message,
        });
      }
    }
  };

  return (
    <div className="signup-page-wrapper">
      <h1 className="brand-header">🍜 ก๋วยเตี๋ยวรัตนา</h1>
      <div className="signup-container">
        <h2>สมัครสมาชิก</h2>
        <input
          type="text"
          placeholder="ชื่อ - นามสกุล"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <input
          type="tel"
          placeholder="เบอร์โทรศัพท์"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
        />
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
        <input
          type="password"
          placeholder="ยืนยันรหัสผ่าน"
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
        />
        <button onClick={handleSignup}>สมัครสมาชิก</button>
        <p>มีบัญชีแล้ว? <a href="/login">เข้าสู่ระบบ</a></p>
      </div>
    </div>
  );
}

export default SignupScreen;
