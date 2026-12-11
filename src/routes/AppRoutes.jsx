import React, { Suspense } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import Home from '../pages/home/Home';
import ProductDetails from '../pages/products/ProductDetails';
import CategoryProducts from '../pages/products/CategoryProducts';
import SearchResults from '../pages/search/SearchResults';
import CartPage from '../pages/cart/CartPage';
import Checkout from '../pages/checkout/Checkout';
import OrderSuccess from '../pages/checkout/OrderSuccess';
import PaymentSuccess from '../pages/checkout/PaymentSuccess';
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
import PageLoader from '../components/common/PageLoader';
import { lazyPage } from './lazyPage';
import PermissionRoute from './PermissionRoute';

// Admin code (and its charts) is downloaded only when staff open /admin
const AdminLayout = lazyPage(() => import('../components/layout/AdminLayout'));
const Dashboard = lazyPage(() => import('../pages/Dashboard'));
const CategoryManage = lazyPage(() => import('../pages/admin/CategoryManage'));
const BrandManage = lazyPage(() => import('../pages/admin/BrandManage'));
const ProductListAdmin = lazyPage(() => import('../pages/admin/ProductListAdmin'));
const OrderListAdmin = lazyPage(() => import('../pages/admin/OrderListAdmin'));
const OrderDetailAdmin = lazyPage(() => import('../pages/admin/OrderDetailAdmin'));
const BannerManage = lazyPage(() => import('../pages/admin/BannerManage'));
const CouponManage = lazyPage(() => import('../pages/admin/CouponManage'));
const ReviewsAdmin = lazyPage(() => import('../pages/admin/ReviewsAdmin'));
const QuestionsAdmin = lazyPage(() => import('../pages/admin/QuestionsAdmin'));
const MessagesAdmin = lazyPage(() => import('../pages/admin/MessagesAdmin'));
const StockAlertsAdmin = lazyPage(() => import('../pages/admin/StockAlertsAdmin'));
const UsersAdmin = lazyPage(() => import('../pages/admin/UsersAdmin'));
const ActivityLogAdmin = lazyPage(() => import('../pages/admin/ActivityLogAdmin'));
const ReportsAdmin = lazyPage(() => import('../pages/admin/ReportsAdmin'));
const SettingsAdmin = lazyPage(() => import('../pages/admin/SettingsAdmin'));
const AdminComingSoon = lazyPage(() => import('../pages/admin/AdminComingSoon'));
const OrderPrint = lazyPage(() => import('../pages/admin/OrderPrint'));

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
      <Route path='/payment-success/:orderNumber' element={<ProtectedRoute><PaymentSuccess /></ProtectedRoute>} />
      <Route path='/orders' element={<ProtectedRoute><OrderHistory /></ProtectedRoute>} />
      <Route path='/orders/:orderNumber' element={<ProtectedRoute><OrderDetails /></ProtectedRoute>} />
      <Route path='/orders/:orderNumber/invoice' element={<ProtectedRoute><Invoice /></ProtectedRoute>} />
      <Route path='/favorites' element={<ProtectedRoute><Favorites /></ProtectedRoute>} />
      <Route path='/settings' element={<ProtectedRoute><Settings /></ProtectedRoute>} />

      {/* Invoices / packing slips: full page, no admin sidebar */}
      <Route
        path='/admin/orders/print'
        element={<AdminRoute><Suspense fallback={<PageLoader full />}><OrderPrint /></Suspense></AdminRoute>}
      />

            {/* Admin: only signed-in users with an admin role */}
      <Route
        path='/admin'
        element={<AdminRoute><Suspense fallback={<PageLoader full />}><AdminLayout /></Suspense></AdminRoute>}
      >
        <Route index element={<Dashboard />} />

        <Route path='products' element={<ProductListAdmin />} />
        <Route path='products/new' element={<ProductListAdmin startWithForm />} />

        <Route path='categories' element={<CategoryManage />} />
        <Route path='categories/new' element={<CategoryManage startWithForm />} />

        <Route path='brands' element={<BrandManage />} />
        <Route path='brands/new' element={<BrandManage startWithForm />} />

        <Route path='orders' element={<OrderListAdmin />} />
        <Route path='orders/:number' element={<OrderDetailAdmin />} />

        <Route path='banners' element={<BannerManage />} />
        <Route path='banners/new' element={<BannerManage startWithForm />} />

        <Route path='coupons' element={<PermissionRoute need='coupon.view'><CouponManage /></PermissionRoute>} />
        <Route path='coupons/new' element={<PermissionRoute need='coupon.create'><CouponManage startWithForm /></PermissionRoute>} />

        <Route path='reviews' element={<ReviewsAdmin />} />
        <Route path='questions' element={<QuestionsAdmin />} />
        <Route path='messages' element={<MessagesAdmin />} />
        <Route path='stock-alerts' element={<StockAlertsAdmin />} />

        <Route path='activity' element={<PermissionRoute need='activity.view'><ActivityLogAdmin /></PermissionRoute>} />
        <Route path='users' element={<PermissionRoute need='user.view'><UsersAdmin /></PermissionRoute>} />
        <Route path='reports' element={<PermissionRoute need='report.view'><ReportsAdmin /></PermissionRoute>} />
        <Route path='settings' element={<PermissionRoute need='setting.view'><SettingsAdmin /></PermissionRoute>} />

        {/* Old "contact message" notifications pointed to /admin/contacts */}
        <Route path='contacts' element={<Navigate to='/admin/messages' replace />} />

        {/* Menu pages not built yet */}
        <Route path='*' element={<AdminComingSoon />} />
      </Route>

      <Route path='*' element={<NotFound />} />
    </Routes>
  );
};

export default AppRoutes;