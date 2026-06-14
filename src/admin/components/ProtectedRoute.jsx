import { Navigate } from 'react-router-dom';
import { isAuthenticated, getCurrentUser } from '../services/auth';

const ProtectedRoute = ({ children, allowedRoles }) => {
    if (!isAuthenticated()) {
        return <Navigate to="/admin/login" replace />;
    }

    const user = getCurrentUser();
    // Default role is 'admin', in a real role-based system this would be decoded from token or user profile
    const userRole = user?.role || 'admin';

    if (allowedRoles && !allowedRoles.includes(userRole)) {
        return <Navigate to="/admin" replace />;
    }

    return children;
};

export default ProtectedRoute;
