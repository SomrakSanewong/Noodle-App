import React, { useEffect, useState } from 'react';
import { auth, db, storage } from './../Firebase/FirebaseConfig';
import { doc, getDoc, updateDoc } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import Swal from 'sweetalert2';
import { useNavigate } from 'react-router-dom';

function UserProfile() {
  const [userData, setUserData] = useState(null);
  const [editMode, setEditMode] = useState(false);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [image, setImage] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const fetchProfile = async () => {
      const user = auth.currentUser;
      if (user) {
        const refDoc = doc(db, 'admindata', user.uid);
        const snapshot = await getDoc(refDoc);
        if (snapshot.exists()) {
          const data = snapshot.data();
          setUserData(data);
          setName(data.name || '');
          setPhone(data.phone || '');
          setPreviewUrl(data.imageUrl || '');
        }
      }
    };

    fetchProfile();
  }, []);

  const handleSave = async () => {
    const user = auth.currentUser;
    if (!user || name.trim() === '' || phone.trim() === '') {
      Swal.fire('โปรดกรอกข้อมูลให้ครบ', '', 'warning');
      return;
    }

    try {
      const refDoc = doc(db, 'admindata', user.uid);
      let imageUrl = userData?.imageUrl || '';

      // ⬆️ อัปโหลดรูปไปยัง Firebase Storage ถ้ามีการเลือกรูป
      if (image) {
        const storageRef = ref(storage, `profileImages/${user.uid}`);
        await uploadBytes(storageRef, image);
        imageUrl = await getDownloadURL(storageRef);
      }

      await updateDoc(refDoc, {
        name: name.trim(),
        phone: phone.trim(),
        imageUrl: imageUrl
      });

      Swal.fire('อัปเดตข้อมูลสำเร็จ ✅', '', 'success');
      setUserData((prev) => ({
        ...prev,
        name: name.trim(),
        phone: phone.trim(),
        imageUrl: imageUrl
      }));
      setPreviewUrl(imageUrl);
      setEditMode(false);
    } catch (error) {
      Swal.fire('เกิดข้อผิดพลาด', error.message, 'error');
    }
  };

  return (
    <>
      <div style={{ padding: '20px' }}>
        <button style={buttonStyleBack} onClick={() => navigate(-1)}>← ย้อนกลับ</button>
      </div>

      <div style={{
        padding: '30px',
        maxWidth: '500px',
        margin: 'auto',
        background: '#fff',
        borderRadius: '12px',
        boxShadow: '0 0 10px rgba(0,0,0,0.1)'
      }}>
        <h2 style={{ textAlign: 'center', marginBottom: '20px' }}>โปรไฟล์ของฉัน</h2>

        {userData ? (
          <div style={{ fontSize: '16px' }}>
            {/* ✅ แสดงภาพ */}
            {previewUrl && (
              <img
                src={previewUrl}
                alt="โปรไฟล์"
                style={{
                  width: '120px',
                  height: '120px',
                  objectFit: 'cover',
                  borderRadius: '50%',
                  marginBottom: '20px',
                  display: 'block',
                  marginInline: 'auto'
                }}
              />
            )}

            {editMode && (
              <input
                type="file"
                accept="image/*"
                onChange={(e) => {
                  const file = e.target.files[0];
                  if (file) {
                    setImage(file);
                    setPreviewUrl(URL.createObjectURL(file));
                  }
                }}
                style={{ marginBottom: '15px' }}
              />
            )}

            <div style={{ marginBottom: '15px' }}>
              <strong>ชื่อ:</strong><br />
              {editMode ? (
                <input type="text" value={name} onChange={(e) => setName(e.target.value)} style={inputStyle} />
              ) : (
                <div>{userData.name}</div>
              )}
            </div>

            <div style={{ marginBottom: '15px' }}>
              <strong>อีเมล:</strong><br />
              <div>{userData.email}</div>
            </div>

            <div style={{ marginBottom: '15px' }}>
              <strong>เบอร์โทร:</strong><br />
              {editMode ? (
                <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} style={inputStyle} />
              ) : (
                <div>{userData.phone}</div>
              )}
            </div>

            <div style={{ marginBottom: '15px' }}>
              <strong>บทบาท:</strong><br />
              <div>{userData.role}</div>
            </div>

            <div style={{ marginTop: '20px', display: 'flex', gap: '10px' }}>
              {editMode ? (
                <>
                  <button style={buttonStyleSave} onClick={handleSave}>บันทึก</button>
                  <button style={buttonStyleCancel} onClick={() => setEditMode(false)}>ยกเลิก</button>
                </>
              ) : (
                <button style={buttonStyleEdit} onClick={() => setEditMode(true)}>แก้ไขข้อมูล</button>
              )}
            </div>
          </div>
        ) : (
          <p style={{ textAlign: 'center' }}>กำลังโหลดข้อมูล...</p>
        )}
      </div>
    </>
  );
}

const inputStyle = {
  width: '100%',
  padding: '8px 12px',
  marginTop: '5px',
  borderRadius: '6px',
  border: '1px solid #ccc'
};

const buttonStyleEdit = {
  backgroundColor: '#3498db',
  color: '#fff',
  padding: '8px 16px',
  border: 'none',
  borderRadius: '8px',
  cursor: 'pointer'
};

const buttonStyleSave = {
  backgroundColor: '#2ecc71',
  color: '#fff',
  padding: '8px 16px',
  border: 'none',
  borderRadius: '8px',
  cursor: 'pointer'
};

const buttonStyleCancel = {
  backgroundColor: '#e67e22',
  color: '#fff',
  padding: '8px 16px',
  border: 'none',
  borderRadius: '8px',
  cursor: 'pointer'
};

const buttonStyleBack = {
  backgroundColor: '#7f8c8d',
  color: '#fff',
  padding: '8px 20px',
  border: 'none',
  borderRadius: '8px',
  cursor: 'pointer'
};

export default UserProfile;
