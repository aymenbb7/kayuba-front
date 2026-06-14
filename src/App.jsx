import React, { Suspense, lazy } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation, Navigate } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { Toaster } from 'react-hot-toast';
import { CartProvider } from './context/CartContext';
import ProtectedAdminRoute from './admin/routes/ProtectedAdminRoute';
import { isAuthenticated } from './admin/services/auth';

// Lazy load customer pages for performance
const Home = lazy(() => import('./pages/Home'));
const Menu = lazy(() => import('./pages/Menu'));

// Lazy load admin pages
const Login = lazy(() => import('./admin/pages/Login'));
const Dashboard = lazy(() => import('./admin/pages/Dashboard'));
const MenuManager = lazy(() => import('./admin/pages/MenuManager'));
const OrderManager = lazy(() => import('./admin/pages/OrderManager'));
const RatingManager = lazy(() => import('./admin/pages/RatingManager'));

// Lazy load new customer pages
const Reservation = lazy(() => import('./pages/Reservation'));
const TrackOrder = lazy(() => import('./pages/TrackOrder'));

// Lazy load new admin pages
const ReservationManager = lazy(() => import('./admin/pages/ReservationManager'));
const HomepageManager = lazy(() => import('./admin/pages/HomepageManager'));
const BlockedClients = lazy(() => import('./admin/pages/BlockedClients'));

// Loading Fallback
const PageLoader = () => (
    <div className="min-h-screen bg-kayuba-black flex justify-center items-center">
        <div className="w-12 h-12 border-2 border-kayuba-gold border-t-transparent rounded-full animate-spin"></div>
    </div>
);

// Admin Redirect Component
const AdminRedirect = () => {
    return <Navigate to={isAuthenticated() ? "/admin/dashboard" : "/admin/login"} replace />;
};

// Wrapper for AnimatePresence to work with React Router
const AnimatedRoutes = () => {
    const location = useLocation();
    return (
        <AnimatePresence mode="wait">
            <Routes location={location} key={location.pathname}>
                {/* Customer Routes */}
                <Route path="/" element={<Home />} />
                <Route path="/menu" element={<Menu />} />
                <Route path="/reservation" element={<Reservation />} />
                <Route path="/track-order" element={<TrackOrder />} />
                <Route path="/track-order/:trackingCode" element={<TrackOrder />} />

                {/* Admin Auth Route */}
                <Route path="/admin/login" element={<Login />} />

                {/* Admin Redirect */}
                <Route path="/admin" element={<AdminRedirect />} />

                {/* Protected Admin Routes */}
                <Route path="/admin/dashboard" element={
                    <ProtectedAdminRoute allowedRoles={['admin', 'manager']}>
                        <Dashboard />
                    </ProtectedAdminRoute>
                } />
                <Route path="/admin/menu" element={
                    <ProtectedAdminRoute allowedRoles={['admin', 'manager']}>
                        <MenuManager />
                    </ProtectedAdminRoute>
                } />
                <Route path="/admin/orders" element={
                    <ProtectedAdminRoute allowedRoles={['admin', 'manager', 'staff']}>
                        <OrderManager />
                    </ProtectedAdminRoute>
                } />
                <Route path="/admin/ratings" element={
                    <ProtectedAdminRoute allowedRoles={['admin', 'manager']}>
                        <RatingManager />
                    </ProtectedAdminRoute>
                } />
                <Route path="/admin/reservations" element={
                    <ProtectedAdminRoute allowedRoles={['admin', 'manager', 'staff']}>
                        <ReservationManager />
                    </ProtectedAdminRoute>
                } />
                <Route path="/admin/blocked-clients" element={
                    <ProtectedAdminRoute allowedRoles={['admin', 'manager']}>
                        <BlockedClients />
                    </ProtectedAdminRoute>
                } />
                <Route path="/admin/homepage" element={
                    <ProtectedAdminRoute allowedRoles={['admin', 'manager']}>
                        <HomepageManager />
                    </ProtectedAdminRoute>
                } />
            </Routes>
        </AnimatePresence>
    );
};

function App() {
    return (
        <CartProvider>
            {/* Cinematic global overlays */}
            <div className="film-grain"></div>
            <div className="vignette"></div>
            
            <Toaster 
                position="top-right"
                toastOptions={{
                    style: {
                        background: '#06100b',
                        color: '#f5efe4',
                        border: '1px solid rgba(212, 175, 55, 0.2)',
                        borderRadius: '0px',
                        fontSize: '12px',
                        textTransform: 'uppercase',
                        letterSpacing: '0.05em'
                    },
                    success: {
                        iconTheme: {
                            primary: '#d4af37',
                            secondary: '#06100b',
                        },
                    },
                }}
            />
            <Router>
                <Suspense fallback={<PageLoader />}>
                    <AnimatedRoutes />
                </Suspense>
            </Router>
        </CartProvider>
    );
}

export default App;
