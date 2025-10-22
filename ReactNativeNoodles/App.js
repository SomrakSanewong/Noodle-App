import { StyleSheet, View, Text } from 'react-native'
import { StatusBar } from 'react-native'
import React from 'react'
import WelcomeScreen from './src/screens/LoginSingupScreen/WelcomeScreen'
import LoginScreen from './src/screens/LoginSingupScreen/LoginScreen'
import { NavigationContainer } from '@react-navigation/native'
import { createNativeStackNavigator } from '@react-navigation/native-stack'
import HomeScreen from './src/screens/HomeScreen'
import SingupScreen from './src/screens/LoginSingupScreen/SingupScreen'
import Userprofile from './src/screens/Userprofile'
import Productpage from './src/screens/Productpage'
import UserCart from './src/screens/UserCart'
import Placeorder from './src/screens/Placeorder'
import TrackOrder from './src/screens/TrackOrder'
import RewardPage from './src/screens/RewardPage'
import Chat from './src/screens/Chat'
import MyDiscountsPage from './src/screens/MyDiscountsPage';
import SearchPage from './src/screens/SearchPage'
import CategoryPage from './src/screens/CategoryPage'
import MenuByDescription from './src/screens/MenuByDescription';
import PaymentSlipUpload from './src/screens/PaymentSlipUpload';
import RatingScreen from './src/screens/RatingScreen'
import ReviewDetails from './src/screens/ReviewDetails'


const Stack = createNativeStackNavigator();
const App = () => {
  return (
    <NavigationContainer>
      <Stack.Navigator initialRouteName="Welcome">
        <Stack.Screen
          name="Welcome"
          component={WelcomeScreen}
          options={{
            headerShown: false,
          }}
        />
        <Stack.Screen
          name="Login"
          component={LoginScreen}
          options={{
            headerShown: false,
          }}
        />
        <Stack.Screen
          name="Signup"
          component={SingupScreen}
          options={{
            headerShown: false,
          }}
        />
        <Stack.Screen
          name="Home"
          component={HomeScreen}
          options={{
            headerShown: false,
          }}
        />
        <Stack.Screen
          name="userprofile"
          component={Userprofile}
          options={{
            headerShown: false,
          }}
        />
        <Stack.Screen
          name="productpage"
          component={Productpage}
          options={{
            headerShown: false,
          }}
        />
        <Stack.Screen
          name="cart"
          component={UserCart}
          options={{
            headerShown: false,
          }}
        />
        <Stack.Screen
          name="placeorder"
          component={Placeorder}
          options={{
            headerShown: false,
          }}
        />
        <Stack.Screen
          name="trackorders"
          component={TrackOrder}
          options={{
            headerShown: false,
          }}
        />
        <Stack.Screen
          name="rewardspage"
          component={RewardPage}
          options={{
            headerShown: false,
          }}
        />
        <Stack.Screen
          name="Chat"
          component={Chat}
          options={{
            headerShown: false,
          }}
        />
        <Stack.Screen
          name="MyDiscountsPage"
          component={MyDiscountsPage}
          options={{
            headerShown: false,
          }}
        />
        <Stack.Screen
          name="SearchPage"
          component={SearchPage}
          options={{
            headerShown: false,
          }}
        />
        <Stack.Screen
          name="CategoryPage"
          component={CategoryPage}
          options={{
            headerShown: false,
          }}
        />
        <Stack.Screen
          name="MenuByDescription"
          component={MenuByDescription}
          options={{
            headerShown: false,
          }}
        />
        <Stack.Screen
          name="PaymentSlipUpload"
          component={PaymentSlipUpload}
          options={{
            headerShown: false,
          }}
        />
        <Stack.Screen
          name="RatingScreen"
          component={RatingScreen}
          options={{
            headerShown: false,
          }}
        />
        <Stack.Screen
          name="ReviewDetails"
          component={ReviewDetails}
          options={{
            headerShown: false,
          }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  )
}

export default App
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
  },
})  