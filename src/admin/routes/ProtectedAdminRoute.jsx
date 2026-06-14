import React from 'react';
import { Navigate } from 'react-router-dom';
import { isAuthenticated, getCurrentUser } from '../services/auth';

const ProtectedAdminRoute = ({ children, allowedRoles }) => {
    if (!isAuthenticated()) {
        return <Navigate to="/admin/login" replace />;
    }

    const user = getCurrentUser();
    // Default role is 'admin' unless specified
    const userRole = user?.role || 'admin';

    if (allowedRoles && !allowedRoles.includes(userRole)) {
        return <Navigate to="/admin/login" replace />;
    }

    return children;
};

export default ProtectedAdminRoute;
