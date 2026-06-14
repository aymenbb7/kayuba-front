import axios from 'axios';

const adminApi = axios.create({
    baseURL: 'http://127.0.0.1:8000/api/',
    headers: {
        'Content-Type': 'application/json',
    },
});

// Interceptor to attach the JWT access token to every request
adminApi.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('kayuba_admin_access_token');
        if (token) {
            config.headers['Authorization'] = `Bearer ${token}`;
        }
        return config;
    },
    (error) => Promise.reject(error)
);

// Interceptor to handle JWT token expiration (401 Unauthorized)
adminApi.interceptors.response.use(
    (response) => response,
    async (error) => {
        const originalRequest = error.config;
        if (error.response?.status === 401 && !originalRequest._retry) {
            originalRequest._retry = true;
            try {
                const refresh = localStorage.getItem('kayuba_admin_refresh_token');
                if (refresh) {
                    const res = await axios.post('http://127.0.0.1:8000/api/token/refresh/', { refresh });
                    const newAccess = res.data.access;
                    localStorage.setItem('kayuba_admin_access_token', newAccess);
                    adminApi.defaults.headers.common['Authorization'] = `Bearer ${newAccess}`;
                    originalRequest.headers['Authorization'] = `Bearer ${newAccess}`;
                    return adminApi(originalRequest);
                }
            } catch (refreshError) {
                // If refreshing fails, log out the user
                logout();
                window.location.href = '/admin/login';
            }
        }
        return Promise.reject(error);
    }
);

export const login = async (username, password) => {
    const response = await axios.post('http://127.0.0.1:8000/api/token/', { username, password });
    if (response.data.access) {
        localStorage.setItem('kayuba_admin_access_token', response.data.access);
        localStorage.setItem('kayuba_admin_refresh_token', response.data.refresh);
        localStorage.setItem('kayuba_admin_user', JSON.stringify({ username }));
    }
    return response.data;
};

export const logout = () => {
    localStorage.removeItem('kayuba_admin_access_token');
    localStorage.removeItem('kayuba_admin_refresh_token');
    localStorage.removeItem('kayuba_admin_user');
};

export const isAuthenticated = () => {
    const token = localStorage.getItem('kayuba_admin_access_token');
    if (!token) return false;
    
    try {
        const payload = JSON.parse(atob(token.split('.')[1]));
        if (payload.exp * 1000 < Date.now()) {
            const refresh = localStorage.getItem('kayuba_admin_refresh_token');
            if (!refresh) {
                logout();
                return false;
            }
            const refreshPayload = JSON.parse(atob(refresh.split('.')[1]));
            if (refreshPayload.exp * 1000 < Date.now()) {
                logout();
                return false;
            }
        }
        return true;
    } catch (e) {
        logout();
        return false;
    }
};

export const getCurrentUser = () => {
    const userStr = localStorage.getItem('kayuba_admin_user');
    return userStr ? JSON.parse(userStr) : null;
};

export default adminApi;
