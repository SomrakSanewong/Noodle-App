import React, { useState, useEffect, useRef } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, FlatList, KeyboardAvoidingView, Platform} from 'react-native';
import { firebase } from '../../Firebase/firebaseConfig';
import { collection, query, orderBy, onSnapshot, addDoc, serverTimestamp, } from 'firebase/firestore';
import AntDesign from 'react-native-vector-icons/AntDesign';
import { navbtn, navbtnin, navbtnout, colors } from '../globals/style';

const Chat = ({ navigation }) => {
  const [userLoggedUID, setUserLoggedUID] = useState(null);
  const [userData, setUserData] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const flatListRef = useRef(null);

  useEffect(() => {
    const unsubscribe = firebase.auth().onAuthStateChanged((user) => {
      if (user) {
        setUserLoggedUID(user.uid);
      }
    });
    return unsubscribe;
  }, []);

  useEffect(() => {
    if (!userLoggedUID) return;
    const userRef = firebase.firestore().collection('UserData').where('uid', '==', userLoggedUID);
    userRef.get().then((snapshot) => {
      if (!snapshot.empty) {
        snapshot.forEach((doc) => {
          setUserData(doc.data());
        });
      }
    });
  }, [userLoggedUID]);

  useEffect(() => {
    if (!userLoggedUID) return;
    const chatRef = collection(firebase.firestore(), 'Chats', userLoggedUID, 'Messages');
    const chatQuery = query(chatRef, orderBy('timestamp', 'asc'));
    const unsubscribe = onSnapshot(chatQuery, (snapshot) => {
      const fetchedMessages = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));
      setMessages(fetchedMessages);
      setTimeout(() => {
        flatListRef.current?.scrollToEnd({ animated: true });
      }, 100);
    });
    return unsubscribe;
  }, [userLoggedUID]);

  const sendMessage = async () => {
    if (newMessage.trim() === '') return;
    const chatRef = collection(firebase.firestore(), 'Chats', userLoggedUID, 'Messages');
    await addDoc(chatRef, {
      text: newMessage,
      sender: userData?.name || 'Anonymous',
      timestamp: serverTimestamp(),
    });
    setNewMessage('');
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={100}
    >
      <View style={styles.headerContainer}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={navbtnout}>
          <View style={navbtn}>
            <AntDesign name="back" size={24} color="black" style={navbtnin} />
          </View>
        </TouchableOpacity>
        <Text style={styles.header}>💬 ห้องแชท</Text>
      </View>

      <FlatList
        ref={flatListRef}
        data={messages}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View
            style={[
              styles.messageBubble,
              item.sender === userData?.name ? styles.myMessage : styles.theirMessage,
            ]}
          >
            <Text style={styles.sender}>{item.sender}</Text>
            <Text style={styles.messageText}>{item.text}</Text>
          </View>
        )}
        contentContainerStyle={{ paddingBottom: 90, paddingTop: 10 }}
      />

      <View style={styles.inputContainer}>
        <TextInput
          style={styles.input}
          placeholder="พิมพ์ข้อความ..."
          value={newMessage}
          onChangeText={setNewMessage}
          placeholderTextColor="#aaa"
        />
        <TouchableOpacity style={styles.sendButton} onPress={sendMessage}>
          <AntDesign name="arrowup" size={20} color="#fff" />
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
};

export default Chat;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f4f7f9',
  },
  headerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingTop: Platform.OS === 'android' ? 40 : 60,
    paddingBottom: 10,
    backgroundColor: '#fff',
    borderBottomColor: '#ddd',
    borderBottomWidth: 1,
  },
  header: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#b2569f',
    alignContent: 'center',
    justifyContent: 'center',
    textAlign: 'center',
    flex: 1,
  },
  messageBubble: {
    padding: 12,
    marginHorizontal: 15,
    marginVertical: 6,
    borderRadius: 16,
    maxWidth: '75%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
  },
  myMessage: {
    backgroundColor: '#ffe3f0',
    alignSelf: 'flex-end',
  },
  theirMessage: {
    backgroundColor: '#ffffff',
    borderColor: '#ddd',
    borderWidth: 1,
    alignSelf: 'flex-start',
  },
  sender: {
    fontSize: 12,
    fontWeight: '600',
    color: '#888',
    marginBottom: 2,
  },
  messageText: {
    fontSize: 16,
    color: '#333',
  },
  inputContainer: {
    flexDirection: 'row',
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 10,
    borderTopWidth: 1,
    borderTopColor: '#ccc',
    backgroundColor: '#fff',
  },
  input: {
    flex: 1,
    height: 45,
    borderRadius: 25,
    borderWidth: 1,
    borderColor: '#ccc',
    paddingHorizontal: 15,
    fontSize: 16,
    backgroundColor: '#f9f9f9',
  },
  sendButton: {
    marginLeft: 10,
    backgroundColor: '#b2569f',
    padding: 12,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    height: 45,
    width: 45,
  },
});
