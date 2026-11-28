import React from 'react';
import { BrowserRouter, useLocation } from 'react-router-dom';
import { Provider } from 'react-redux';
import { store } from './app/store';
import MainLayout from './components/layout/MainLayout';
import AppRoutes from './routes/AppRoutes';
import ScrollToTop from './components/common/ScrollToTop';
import ErrorBoundary from './components/common/ErrorBoundary';
import RefreshUser from './components/common/RefreshUser';
import PageMeta from './components/common/PageMeta';

// Boundary sits inside the layout, so Navbar/Footer keep working if a page crashes
const AppContent = () => {
  const { pathname } = useLocation();
  const isAdminPage = pathname.startsWith('/admin');

  const content = (
    <ErrorBoundary resetKey={pathname}>
      <AppRoutes />
    </ErrorBoundary>
  );

  // Admin has its own layout (sidebar + header), so skip the storefront layout
  return isAdminPage ? content : <MainLayout>{content}</MainLayout>;
};

const App = () => {
  return (
    <Provider store={store}>
      <BrowserRouter>
        <ScrollToTop />
        <RefreshUser />
        <PageMeta />
        <AppContent />
      </BrowserRouter>
    </Provider>
  );
};

export default App;