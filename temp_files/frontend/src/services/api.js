import axios from 'axios';

const axiosInstance = axios.create({
    // Dynamically set Base URL based on environment
    // Vercel automatically sets VITE_API_BASE_URL if configured in dashboard
    baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api',
    headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
    },
});

// Interceptor for Auth (Bearer Token)
axiosInstance.interceptors.request.use((config) => {
    const token = localStorage.getItem('auth_token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

export default axiosInstance;
