import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Sidebar from './components/header';
import ProductsPage from './pages/products';
import OrdersPage from './pages/orderspage';
import DashboardPage from './pages/dashboard';
import CircularsPage from './pages/circulars'; // Add this import
import { NotificationProvider } from './context/notificationContext';
import NotificationsPage from './pages/notificationpage';
import Login from './pages/login';

function App() {
  const [expanded, setExpanded] = useState(false);
  const [authChecked, setAuthChecked] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  // Determine base path based on environment
  const basename = process.env.NODE_ENV === 'development' ? '' : '/admin';

  // Handle auth check
  useEffect(() => {
    const token = localStorage.getItem('token');
    setIsAuthenticated(!!token);
    setAuthChecked(true);
  }, []);

  // Generate correct path for redirects
  const getPath = (path) => {
    return process.env.NODE_ENV === 'development' ? path : `/admin${path}`;
  };

  if (!authChecked) {
    return null;
  }

  return (
    <NotificationProvider>
      <BrowserRouter basename={basename}>
        <Routes>
          {/* Root and login handling */}
          <Route
            path="/login"
            element={
              isAuthenticated ? 
                <Navigate to="/dashboard" /> :
                <Login getPath={getPath} />
            }
          />
          
          <Route
            path="/"
            element={
              isAuthenticated ? 
                <Navigate to="/dashboard" /> :
                <Navigate to="/login" />
            }
          />

          {/* Protected routes */}
          <Route
            path="/*"
            element={
              isAuthenticated ? (
                <div className="flex">
                  <Sidebar expanded={expanded} setExpanded={setExpanded} />
                  <main className={`flex-1 min-h-screen bg-gray-50 p-6 transition-all duration-300 ${expanded ? 'ml-64' : 'ml-16'}`}>
                    <Routes>
                      <Route path="dashboard" element={<DashboardPage />} />
                      <Route path="products" element={<ProductsPage />} />
                      <Route path="orders" element={<OrdersPage />} />
                      <Route path="notifications" element={<NotificationsPage />} />
                      <Route path="circulars" element={<CircularsPage />} /> {/* Add this route */}
                      <Route path="*" element={<Navigate to="/dashboard" />} />
                    </Routes>
                  </main>
                </div>
              ) : (
                <Navigate to="/login" />
              )
            }
          />
        </Routes>
      </BrowserRouter>
    </NotificationProvider>
  );
}

export default App;