import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { LogIn, UserPlus } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const LoginForm = () => {
    const [nickname, setNickname] = useState('');
    const [password, setPassword] = useState('');
    const [isRegister, setIsRegister] = useState(false);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const { login, register } = useAuth();
    const navigate = useNavigate();

    // Валидация пароля по стандартам безопасности
    const validatePassword = (password) => {
        if (password.length < 8) {
            return 'Пароль должен содержать минимум 8 символов';
        }
        if (!/[A-Z]/.test(password)) {
            return 'Пароль должен содержать хотя бы одну заглавную букву';
        }
        if (!/[a-z]/.test(password)) {
            return 'Пароль должен содержать хотя бы одну строчную букву';
        }
        if (!/[0-9]/.test(password)) {
            return 'Пароль должен содержать хотя бы одну цифру';
        }
        if (!/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)) {
            return 'Пароль должен содержать хотя бы один спецсимвол (!@#$%^&* и т.д.)';
        }
        return null;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!nickname.trim() || !password.trim()) {
            setError('Заполните все поля');
            return;
        }

        // Валидация пароля только при регистрации
        if (isRegister) {
            const passwordError = validatePassword(password);
            if (passwordError) {
                setError(passwordError);
                return;
            }
        }

        setLoading(true);
        setError('');

        try {
            const result = isRegister
                ? await register(nickname.trim(), password)
                : await login(nickname.trim(), password);

            if (result.success) {
                navigate('/');
            } else {
                setError(result.error);
            }
        } catch (err) {
            setError('Произошла ошибка. Попробуйте снова.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="glass-panel" style={{
            maxWidth: 400,
            width: '100%',
            margin: '0 auto',
            padding: '40px',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center'
        }}>
            <div style={{
                background: 'var(--accent-gradient)',
                padding: '16px',
                borderRadius: '50%',
                marginBottom: '24px',
                boxShadow: '0 10px 20px rgba(10, 132, 255, 0.3)'
            }}>
                {isRegister ? <UserPlus size={32} color="white" /> : <LogIn size={32} color="white" />}
            </div>

            <h2 style={{
                textAlign: 'center',
                marginBottom: '8px',
                color: 'var(--text-primary)',
                fontSize: '28px',
                fontWeight: 700
            }}>{isRegister ? 'Создать аккаунт' : 'Welcome Back'}</h2>

            <p style={{
                color: 'var(--text-secondary)',
                marginBottom: '32px',
                textAlign: 'center'
            }}>{isRegister ? 'Зарегистрируйтесь для создания трекера' : 'Войдите для доступа к трекеру'}</p>

            {error && (
                <div style={{
                    width: '100%',
                    padding: '12px',
                    marginBottom: '16px',
                    background: 'rgba(255, 59, 48, 0.1)',
                    border: '1px solid rgba(255, 59, 48, 0.3)',
                    borderRadius: '12px',
                    color: '#ff3b30',
                    fontSize: '14px',
                    textAlign: 'center'
                }}>
                    {error}
                </div>
            )}

            <input
                type="text"
                placeholder="Никнейм"
                value={nickname}
                onChange={(e) => setNickname(e.target.value)}
                className="glass-input"
                style={{ marginBottom: '16px' }}
                disabled={loading}
            />

            <input
                type="password"
                placeholder="Пароль"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="glass-input"
                style={{ marginBottom: isRegister ? '8px' : '24px' }}
                disabled={loading}
            />

            {isRegister && (
                <div style={{
                    width: '100%',
                    padding: '8px 12px',
                    marginBottom: '24px',
                    background: 'rgba(10, 132, 255, 0.1)',
                    border: '1px solid rgba(10, 132, 255, 0.3)',
                    borderRadius: '8px',
                    fontSize: '12px',
                    color: 'var(--text-secondary)',
                    lineHeight: '1.5'
                }}>
                    <strong style={{ color: 'var(--accent-color)' }}>Требования к паролю:</strong><br />
                    • Минимум 8 символов<br />
                    • Заглавная и строчная буквы<br />
                    • Хотя бы одна цифра<br />
                    • Хотя бы один спецсимвол (!@#$%^&*)
                </div>
            )}

            <button
                type="submit"
                className="glass-button"
                style={{
                    width: '100%',
                    background: 'var(--accent-color)',
                    border: 'none',
                    padding: '14px',
                    fontSize: '16px',
                    marginBottom: '16px',
                    opacity: loading ? 0.6 : 1,
                    cursor: loading ? 'not-allowed' : 'pointer'
                }}
                disabled={loading}
            >
                {loading ? 'Загрузка...' : (isRegister ? 'Зарегистрироваться' : 'Войти')}
            </button>

            <button
                type="button"
                onClick={() => {
                    setIsRegister(!isRegister);
                    setError('');
                }}
                style={{
                    background: 'transparent',
                    border: 'none',
                    color: 'var(--accent-color)',
                    fontSize: '14px',
                    cursor: 'pointer',
                    textDecoration: 'underline'
                }}
                disabled={loading}
            >
                {isRegister ? 'Уже есть аккаунт? Войти' : 'Нет аккаунта? Зарегистрироваться'}
            </button>
        </form>
    );
};

export default LoginForm;
