import axios from 'axios';

// Создание axios instance с базовым URL бэкенда
const api = axios.create({
    baseURL: 'http://localhost:5000/api',
    headers: {
        'Content-Type': 'application/json',
    },
});

// Interceptor для автоматического добавления JWT токена
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('token');
        if (token) {
            config.headers.Authorization = `Basic ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// Interceptor для обработки ошибок авторизации
api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401) {
            // Не редиректить на /login если это ошибка при логине/регистрации
            const isAuthEndpoint = error.config?.url?.includes('/login') ||
                error.config?.url?.includes('/register');

            if (!isAuthEndpoint) {
                // Токен невалиден или истёк - только для защищённых роутов
                localStorage.removeItem('token');
                window.location.href = '/login';
            }
        }
        return Promise.reject(error);
    }
);

export default api;
