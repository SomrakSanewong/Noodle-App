import './App.css';
import { BrowserRouter, Routes, Route } from 'react-router-dom'

import AddNoodlesData from './componments/AddNoodlesData';
import OrderSection from './componments/Orders/OrderSection';
import ShowOrderSpecific from './componments/Orders/ShowOrderSpecific';
import Chat from './componments/Chat/Chat';
import AllMenus from './componments/Orders/AllMenus';
import AddDelivery from './componments/Orders/AddDelivery';
import EditMenu from './componments/Orders/EditMenu';
import ManageAddons from './componments/Orders/ManageAddons';
import AdminSlipReview from './componments/Orders/AdminSlipReview';
import AdminRatings from './componments/Orders/AdminRatings';
import CalendarStats from './componments/Orders/CalendarStats';

import LoginScreen from './admin/LoginScreen';
import SignupScreen from './admin/SignupScreen';
import UserProfile from './admin/UserProfile';
import AdminAccessPage from './admin/AdminAccessPage';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LoginScreen />} />
        <Route path="/orders" element={<OrderSection />} />
        <Route path="/addfood" element={<AddNoodlesData />} />
        <Route path="/orderdetails/:orderid" element={<ShowOrderSpecific />} />
        <Route path="/chat" element={<Chat />} />
        <Route path="/menus" element={<AllMenus />} />
        <Route path="/adddelivery" element={<AddDelivery />} />
        <Route path="/editmenu/:id" element={<EditMenu />} />
        <Route path="/manage-addons" element={<ManageAddons />} />
        <Route path="/slips" element={<AdminSlipReview />} />
        <Route path="/ratings" element={<AdminRatings />} />
        <Route path="/calendar" element={<CalendarStats />} />
        <Route path="/profile" element={<UserProfile />} />
        <Route path="/access" element={<AdminAccessPage />} />
        <Route path="/login" element={<LoginScreen />} />
        <Route path="/signup" element={<SignupScreen />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
