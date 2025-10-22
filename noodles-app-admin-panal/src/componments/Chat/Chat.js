import React, { useEffect, useState } from 'react';
import {collection, query, orderBy, onSnapshot, addDoc, serverTimestamp, getDocs, limit } from 'firebase/firestore';
import { db } from '../../Firebase/FirebaseConfig';
import './Chat.css';
import Navbar from '../Navbar/Navbar';

const badWords = [
  'ควย', 'เหี้ย', 'สัส', 'ห่า', 'แม่ง', 'ชิบหาย', 'ดอกทอง',
  'อีดอก', 'ไอ้เหี้ย', 'อีเหี้ย', 'ไอ้สัส', 'หี', 'แตด', 'เย็ด',
  'เห้', 'ไอสัตว์', 'ไม่อร่อย', 'ส้นตีน', 'เชี่ย', 'เชี้ย',
  'fuck', 'shit', 'bitch', 'asshole', 'dick', 'pussy', 'bastard'
];

const cleanText = (text) => {
  let cleaned = text;
  badWords.forEach(word => {
    const pattern = new RegExp(`${word}`, 'gi');
    cleaned = cleaned.replace(pattern, '***');
  });
  return cleaned;
};

const Chat = () => {
  const [users, setUsers] = useState([]);
  const [selectedUserId, setSelectedUserId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [selectedUserName, setSelectedUserName] = useState('');
  const [unreadCounts, setUnreadCounts] = useState({});
  const [lastMessageIdMap, setLastMessageIdMap] = useState({});

  const fetchUsers = async () => {
    try {
      const snapshot = await getDocs(collection(db, 'UserData'));
      const userList = snapshot.docs.map(doc => ({
        uid: doc.id,
        ...doc.data()
      }));
      setUsers(userList);
    } catch (error) {
      console.error('Error fetching users:', error);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  useEffect(() => {
    if (users.length === 0) return;

    const unsubscribers = [];

    users.forEach(user => {
      if (user.uid === selectedUserId) return;

      const messagesRef = collection(db, 'Chats', user.uid, 'Messages');
      const q = query(messagesRef, orderBy('timestamp', 'desc'), limit(1));

      const unsubscribe = onSnapshot(q, snapshot => {
        if (!snapshot.empty) {
          const doc = snapshot.docs[0];
          const lastMessage = doc.data();
          const messageId = doc.id;

          if (
            lastMessage.sender !== 'admin' &&
            lastMessageIdMap[user.uid] !== messageId
          ) {
            setUnreadCounts(prev => ({
              ...prev,
              [user.uid]: (prev[user.uid] || 0) + 1
            }));
            setLastMessageIdMap(prev => ({
              ...prev,
              [user.uid]: messageId
            }));
          }
        }
      });

      unsubscribers.push(unsubscribe);
    });

    return () => {
      unsubscribers.forEach(unsub => unsub());
    };
  }, [users, selectedUserId, lastMessageIdMap]);

  useEffect(() => {
    if (!selectedUserId) return;

    const messagesRef = collection(db, 'Chats', selectedUserId, 'Messages');
    const messagesQuery = query(messagesRef, orderBy('timestamp', 'asc'));

    const unsubscribe = onSnapshot(messagesQuery, (snapshot) => {
      const fetchedMessages = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setMessages(fetchedMessages);
    });

    return () => unsubscribe();
  }, [selectedUserId]);

  const sendMessage = async () => {
    if (!newMessage.trim() || !selectedUserId) return;

    try {
      const messagesRef = collection(db, 'Chats', selectedUserId, 'Messages');
      await addDoc(messagesRef, {
        text: cleanText(newMessage),
        sender: 'admin',
        timestamp: serverTimestamp()
      });
      setNewMessage('');
    } catch (error) {
      console.error('Error sending message:', error);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      sendMessage();
    }
  };

  return (
    <>
      <Navbar />
      <div className="chat-container">
        <div className="user-list">
          <h3>ผู้ใช้ทั้งหมด</h3>
          {users.map(user => (
            <div
              key={user.uid}
              className={`user-item ${selectedUserId === user.uid ? 'active' : ''}`}
              onClick={() => {
                setSelectedUserId(user.uid);
                setSelectedUserName(user.name || user.uid);
                setMessages([]);
                setUnreadCounts(prev => ({ ...prev, [user.uid]: 0 }));
                setLastMessageIdMap(prev => ({ ...prev, [user.uid]: null }));
              }}
            >
              {user.name || user.uid}
              {unreadCounts[user.uid] > 0 && (
                <span className="unread-badge">{unreadCounts[user.uid]}</span>
              )}
            </div>
          ))}
        </div>

        <div className="chat-box">
          {selectedUserId ? (
            <>
              <div className="chat-header">กำลังแชทกับ: {selectedUserName}</div>
              <div className="chat-messages">
                {messages.length > 0 ? (
                  messages.map(message => (
                    <div
                      key={message.id}
                      className={`message ${message.sender === 'admin' ? 'admin' : 'user'}`}
                    >
                      <strong>{message.sender === 'admin' ? 'Admin' : selectedUserName}<br /></strong>
                      {message.text}
                      <div className="timestamp">
                        {message.timestamp?.toDate?.().toLocaleString() || 'กำลังโหลด...'}
                      </div>
                    </div>
                  ))
                ) : (
                  <p>ไม่มีข้อความ</p>
                )}
              </div>

              <div className="chat-input">
                <input
                  type="text"
                  placeholder="พิมพ์ข้อความ..."
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  onKeyPress={handleKeyPress}
                />
                <button onClick={sendMessage}>ส่ง</button>
              </div>
            </>
          ) : (
            <div className="select-user">← กรุณาเลือกผู้ใช้ทางซ้ายเพื่อเริ่มแชท</div>
          )}
        </div>
      </div>
    </>
  );
};

export default Chat;
