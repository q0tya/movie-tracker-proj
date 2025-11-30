import React, { createContext, useState, useContext, useEffect } from 'react';
import api from '../api/axios';

const AuthContext = createContext(null);

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within AuthProvider');
    }
    return context;
};

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const checkAuth = async () => {
            const token = localStorage.getItem('token');
            if (token) {
                try {
                    const response = await api.get('/user');
                    setUser(response.data.user);
                } catch (error) {
                    console.error('Auth check failed:', error);
                    localStorage.removeItem('token');
                }
            }
            setLoading(false);
        };

        checkAuth();
    }, []);

    const register = async (nickname, password) => {
        try {
            const response = await api.post('/register', { nickname, password });
            const { user } = response.data;

            const token = btoa(`${nickname}:${password}`);
            localStorage.setItem('token', token);
            setUser(user);

            return { success: true };
        } catch (error) {
            const message = error.response?.data?.message || 'Ошибка регистрации';
            return { success: false, error: message };
        }
    };

    const login = async (nickname, password) => {
        try {
            const response = await api.post('/login', { nickname, password });
            const { user } = response.data;

            const token = btoa(`${nickname}:${password}`);
            localStorage.setItem('token', token);
            setUser(user);

            return { success: true };
        } catch (error) {
            const message = error.response?.data?.message || 'Ошибка авторизации';
            return { success: false, error: message };
        }
    };

    const logout = () => {
        localStorage.removeItem('token');
        setUser(null);
    };

    const value = {
        user,
        loading,
        register,
        login,
        logout,
        isAuthenticated: !!user,
    };

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export default AuthContext;
