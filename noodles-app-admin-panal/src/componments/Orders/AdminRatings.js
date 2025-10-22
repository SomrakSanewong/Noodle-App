import React, { useEffect, useState } from 'react';
import { db } from '../../Firebase/FirebaseConfig';
import { collection, getDocs, setDoc, doc } from 'firebase/firestore';
import './AdminRatings.css';
import Navbar from '../Navbar/Navbar';

const AdminRatings = () => {
  const [ratingsData, setRatingsData] = useState([]);
  const [averagedFoods, setAveragedFoods] = useState([]);
  const [groupedComments, setGroupedComments] = useState({});
  const [modalComments, setModalComments] = useState([]);
  const [modalFoodName, setModalFoodName] = useState('');
  const [modalFoodDescription, setModalFoodDescription] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [activeType, setActiveType] = useState('veg');

  useEffect(() => {
    const fetchRatings = async () => {
      const ratingsRef = collection(db, 'Ratings');
      const snapshot = await getDocs(ratingsRef);
      const ratings = snapshot.docs.map(docSnap => ({
        id: docSnap.id,
        ...docSnap.data()
      }));
      setRatingsData(ratings);
    };

    fetchRatings();
  }, []);

  useEffect(() => {
    const foodMap = {};
    const commentsMap = {};

    ratingsData.forEach(docSnap => {
      const { foods, rating, comment, userId, userName } = docSnap;

      if (!Array.isArray(foods)) return;

      foods.forEach(food => {
        const key = `${food.foodName}-${food.foodDescription}`;

        if (!foodMap[key]) {
          foodMap[key] = {
            key,
            foodName: food.foodName || 'ไม่ทราบชื่อเมนู',
            foodDescription: food.foodDescription || '',
            foodImage: food.foodImage || '',
            foodType: food.foodType || 'unknown',
            totalRating: 0,
            count: 0,
          };
        }

        const score = parseInt(rating, 10);
        if (!isNaN(score)) {
          foodMap[key].totalRating += score;
          foodMap[key].count += 1;
        }

        if (comment?.trim()) {
          if (!commentsMap[key]) commentsMap[key] = [];
          commentsMap[key].push({
            user: userName || userId || 'ไม่ทราบผู้ใช้',
            text: comment,
          });
        }
      });
    });

    const averaged = Object.values(foodMap).map(food => {
      const avgRating = (food.totalRating / food.count).toFixed(1);

      const avgRef = doc(db, 'FoodAverageRatings', food.key);
      setDoc(avgRef, {
        foodName: food.foodName,
        foodDescription: food.foodDescription,
        avgRating: parseFloat(avgRating),
        totalReviews: food.count,
        foodType: food.foodType || '',
        updatedAt: new Date()
      });

      return {
        ...food,
        avgRating,
      };
    });

    setAveragedFoods(averaged);
    setGroupedComments(commentsMap);
  }, [ratingsData]);

  const openModal = (foodName, foodDescription, comments) => {
    setModalFoodName(foodName);
    setModalFoodDescription(foodDescription);
    setModalComments(comments);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setModalComments([]);
    setModalFoodName('');
    setModalFoodDescription('');
  };

  return (
    <>
      <Navbar />
      <div className="ratings-container">
        <h1 className="ratings-title">รายการรีวิวเมนู</h1>

        <div className="ratings-type-toggle">
          <button onClick={() => setActiveType('veg')} className={activeType === 'veg' ? 'active' : ''}>
            ก๋วยเตี๋ยว
          </button>
          <button onClick={() => setActiveType('non-veg')} className={activeType === 'non-veg' ? 'active' : ''}>
            น้ำ
          </button>
          <button onClick={() => setActiveType('non1')} className={activeType === 'non1' ? 'active' : ''}>
            ขนมหวาน
          </button>
        </div>

        <div className="ratings-list">
          {averagedFoods.filter(item => item.foodType?.toLowerCase() === activeType).length === 0 ? (
            <p className="no-data-msg">😢 ไม่มีรีวิวสำหรับหมวดหมู่นี้</p>
          ) : (
            averagedFoods
              .filter(item => item.foodType?.toLowerCase() === activeType)
              .map((item, index) => {
                const comments = groupedComments[item.key] || [];
                const previewComments = comments.slice(0, 2);

                return (
                  <div className="rating-card" key={index}>
                    <div className="col-image">
                      {item.foodImage && (
                        <img src={item.foodImage} alt={item.foodName} className="food-image" />
                      )}
                    </div>

                    <div className="col-info">
                      <h3>{item.foodName}</h3>
                      <p className="desc">{item.foodDescription}</p>
                      <p>⭐ เฉลี่ย: {item.avgRating} / 5</p>
                      <p>จำนวนรีวิว: {item.count}</p>
                    </div>

                    <div className="col-comments">
                      {comments.length > 0 ? (
                        <>
                          <h4>ความคิดเห็น:</h4>
                          <ul>
                            {previewComments.map((c, i) => (
                              <li key={i} className="comment-item">
                                <strong>{c.user}:</strong> {c.text}
                              </li>
                            ))}
                          </ul>

                          {comments.length > 2 && (
                            <button
                              className="show-more-btn"
                              onClick={() => openModal(item.foodName, item.foodDescription, comments)}
                            >
                              ดูความคิดเห็นทั้งหมด
                            </button>
                          )}
                        </>
                      ) : (
                        <p>ไม่มีความคิดเห็น</p>
                      )}
                    </div>
                  </div>
                );
              })
          )}
        </div>
      </div>

      {isModalOpen && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h3 className="modal-title">
              ความคิดเห็นทั้งหมดสำหรับ:
              <span style={{ fontWeight: 'bold', fontSize: '18px', marginLeft: '6px' }}>{modalFoodName}</span>
              {modalFoodDescription && (
                <span style={{ fontSize: '16px', color: 'gray', marginLeft: '4px' }}>
                  ({modalFoodDescription})
                </span>
              )}
            </h3>
            <hr className="modal-divider" />

            <div className="modal-comments">
              {modalComments.map((c, i) => (
                <div key={i} className="comment-card">
                  <p className="comment-user">ชื่อ: {c.user}</p>
                  <p className="comment-text">ความคิดเห็น: {c.text}</p>
                </div>
              ))}
            </div>

            <button onClick={closeModal} className="close-btn">ปิด</button>
          </div>
        </div>
      )}
    </>
  );
};

export default AdminRatings;
