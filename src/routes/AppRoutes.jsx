import React from 'react';
import { Route, Routes } from 'react-router-dom';
import Home from '../pages/home/Home';
import ProductDetails from '../pages/products/ProductDetails';
import CategoryProducts from '../pages/products/CategoryProducts';
import SearchResults from '../pages/search/SearchResults';
import CartPage from '../pages/cart/CartPage';
import Checkout from '../pages/checkout/Checkout';
import OrderSuccess from '../pages/checkout/OrderSuccess';
import OrderHistory from '../pages/orders/OrderHistory';
import OrderDetails from '../pages/orders/OrderDetails';
import BuildPC from '../pages/build-pc/BuildPC';
import FAQs from '../pages/company/FAQs';
import Contact from '../pages/company/Contact';
import About from '../pages/company/About';
import Login from '../pages/auth/Login';
import Register from '../pages/auth/Register';
import ForgotPassword from '../pages/auth/ForgotPassword';
import ResetPassword from '../pages/auth/ResetPassword';
import VerifyEmail from '../pages/auth/VerifyEmail';
import Invoice from '../pages/orders/Invoice';
import Favorites from '../pages/favorites/Favorites';
import Settings from '../pages/account/Settings';
import NotFound from '../pages/NotFound';
import ProtectedRoute from './ProtectedRoute';
import AdminRoute from './AdminRoute';
import Deals from '../pages/deals/Deals';
import Terms from '../pages/company/Terms';
import Privacy from '../pages/company/Privacy';
import AdminLayout from '../components/layout/AdminLayout';
import Dashboard from '../pages/Dashboard';
import CategoryManage from '../pages/admin/CategoryManage';
import ProductListAdmin from '../pages/admin/ProductListAdmin';
import OrderListAdmin from '../pages/admin/OrderListAdmin';
import OrderDetailAdmin from '../pages/admin/OrderDetailAdmin';
import BannerManage from '../pages/admin/BannerManage';
import CouponManage from '../pages/admin/CouponManage';
import ReviewsAdmin from '../pages/admin/ReviewsAdmin';
import QuestionsAdmin from '../pages/admin/QuestionsAdmin';
import MessagesAdmin from '../pages/admin/MessagesAdmin';
import UsersAdmin from '../pages/admin/UsersAdmin';
import ReportsAdmin from '../pages/admin/ReportsAdmin';
import SettingsAdmin from '../pages/admin/SettingsAdmin';
import AdminComingSoon from '../pages/admin/AdminComingSoon';
import OrderPrint from '../pages/admin/OrderPrint';
const AppRoutes = () => {
  return (
    <Routes>
      <Route path='/' element={<Home />} />
      <Route path='/category/:slug' element={<CategoryProducts />} />
      <Route path='/search' element={<SearchResults />} />
      <Route path='/deals' element={<Deals />} />
      <Route path='/build-pc' element={<BuildPC />} />
      <Route path='/faqs' element={<FAQs />} />
      <Route path='/contact' element={<Contact />} />
      <Route path='/terms' element={<Terms />} />
      <Route path='/privacy' element={<Privacy />} />
      <Route path='/about' element={<About />} />
      <Route path='/product/:slug' element={<ProductDetails />} />
      <Route path='/login' element={<Login />} />
      <Route path='/register' element={<Register />} />
      <Route path='/forgot-password' element={<ForgotPassword />} />
      <Route path='/reset-password' element={<ResetPassword />} />
      <Route path='/verify-email/:id/:hash' element={<VerifyEmail />} />
      <Route path='/cart' element={<CartPage />} />
      <Route path='/checkout' element={<ProtectedRoute><Checkout /></ProtectedRoute>} />
      <Route path='/order-success/:orderNumber' element={<ProtectedRoute><OrderSuccess /></ProtectedRoute>} />
      <Route path='/orders' element={<ProtectedRoute><OrderHistory /></ProtectedRoute>} />
      <Route path='/orders/:orderNumber' element={<ProtectedRoute><OrderDetails /></ProtectedRoute>} />
      <Route path='/orders/:orderNumber/invoice' element={<ProtectedRoute><Invoice /></ProtectedRoute>} />
      <Route path='/favorites' element={<ProtectedRoute><Favorites /></ProtectedRoute>} />
      <Route path='/settings' element={<ProtectedRoute><Settings /></ProtectedRoute>} />


      {/* Invoices / packing slips: full page, no admin sidebar */}
      <Route path='/admin/orders/print' element={<AdminRoute><OrderPrint /></AdminRoute>} />

      {/* Admin: only signed-in users with an admin role */}
      <Route path='/admin' element={<AdminRoute><AdminLayout /></AdminRoute>}>
        <Route index element={<Dashboard />} />

        <Route path='products' element={<ProductListAdmin />} />
        <Route path='products/new' element={<ProductListAdmin startWithForm />} />

        <Route path='categories' element={<CategoryManage />} />
        <Route path='categories/new' element={<CategoryManage startWithForm />} />

        <Route path='orders' element={<OrderListAdmin />} />
        <Route path='orders/:number' element={<OrderDetailAdmin />} />

        <Route path='banners' element={<BannerManage />} />
        <Route path='banners/new' element={<BannerManage startWithForm />} />

        <Route path='coupons' element={<CouponManage />} />
        <Route path='reviews' element={<ReviewsAdmin />} />
        <Route path='questions' element={<QuestionsAdmin />} />
        <Route path='messages' element={<MessagesAdmin />} />
        <Route path='users' element={<UsersAdmin />} />
        <Route path='reports' element={<ReportsAdmin />} />
        <Route path='coupons/new' element={<CouponManage startWithForm />} />

        <Route path='settings' element={<SettingsAdmin />} />

        {/* Menu pages not built yet */}
        <Route path='*' element={<AdminComingSoon />} />
      </Route>

      <Route path='*' element={<NotFound />} />
    </Routes>
  );
};

export default AppRoutes;