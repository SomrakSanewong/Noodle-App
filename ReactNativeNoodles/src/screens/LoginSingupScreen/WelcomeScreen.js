import React, { useEffect, useState } from 'react'
import { StyleSheet, Text, View, Image, TouchableOpacity } from 'react-native'
import logo from '../../../assets/logo.png'
import { firebase } from '../../../Firebase/firebaseConfig'

const WelcomeScreen = ({ navigation }) => {
    const [userlogged, setUserlogged] = useState(null)

    useEffect(() => {
        const checklogin = () => {
            firebase.auth().onAuthStateChanged((user) => {
                if (user) {
                    setUserlogged(user)
                } else {
                    console.log('no user')
                }
            })
        }
        checklogin()
    }, [])

    const handlelogout = () => {
        firebase.auth().signOut().then(() => {
            setUserlogged(null)
            console.log('signed out')
        }).catch((error) => {
            console.log(error)
        })
    }

    return (
        <View style={styles.container}>
            <Text style={styles.title}>ก๋วยเตี๋ยวรัตนา</Text>

            <View style={styles.logoWrapper}>
                <Image source={logo} style={styles.logo} />
            </View>

            {userlogged === null ? (
                <View style={styles.btnRow}>
                    <TouchableOpacity onPress={() => navigation.navigate('Signup')}>
                        <Text style={styles.btn}>ลงทะเบียน</Text>
                    </TouchableOpacity>
                    <TouchableOpacity onPress={() => navigation.navigate('Login')}>
                        <Text style={styles.btn}>เข้าสู่ระบบ</Text>
                    </TouchableOpacity>
                </View>
            ) : (
                <View style={styles.logged}>
                    <Text style={styles.txtlog}>
                        ลงชื่อเข้าใช้ <Text style={styles.txtlogin}>{userlogged.email}</Text>
                    </Text>
                    <View style={styles.btnRow}>
                        <TouchableOpacity onPress={() => navigation.navigate('Home')}>
                            <Text style={styles.btn}>หน้าหลัก</Text>
                        </TouchableOpacity>
                        <TouchableOpacity onPress={handlelogout}>
                            <Text style={styles.btn}>ออกจากระบบ</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            )}
        </View>
    )
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#ff4242',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 20,
    },
    title: {
        fontSize: 42,
        fontWeight: 'bold',
        color: '#fff',
        marginBottom: 20,
    },
    logoWrapper: {
        width: 280,
        height: 280,
        borderRadius: 300,
        backgroundColor: '#fff',
        justifyContent: 'center',
        alignItems: 'center',
        overflow: 'hidden',
        marginBottom: 30,
    },
    logo: {
        width: '100%',
        height: '100%',
        resizeMode: 'contain',
    },
    welcomeText: {
        fontSize: 25,
        color: '#fff',
        textAlign: 'center',
        marginBottom: 30,
    },
    btnRow: {
        flexDirection: 'row',
        justifyContent: 'center',
        gap: 20,
        marginTop: 10,
    },
    btn: {
        fontSize: 20,
        backgroundColor: '#fff',
        color: 'black',
        paddingHorizontal: 20,
        paddingVertical: 10,
        borderRadius: 25,
        fontWeight: '500',
        overflow: 'hidden',
        elevation: 2,
        marginHorizontal: 10,
    },
    logged: {
        alignItems: 'center',
        marginTop: 20,
    },
    txtlog: {
        fontSize: 16,
        color: '#fff',
        marginBottom: 10,
    },
    txtlogin: {
        fontWeight: 'bold',
        textDecorationLine: 'underline',
    },
})

export default WelcomeScreen
