import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Film, User, Home, Heart } from 'lucide-react';

const Header = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const isActive = (path) => location.pathname === path;

    // Логика полного сброса для Логотипа и Главной
    const handleReset = (e) => {
        e.preventDefault();
        if (location.pathname !== '/') {
            navigate('/');
        }
        // Небольшая задержка, чтобы navigate успел отработать, если мы не на главной
        setTimeout(() => {
            window.location.reload();
        }, 10);
    };

    return (
        <header
            className="glass-panel"
            style={{
                position: 'sticky',
                top: 20,
                zIndex: 100,
                margin: '0 auto 30px auto',
                padding: '15px 30px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                borderRadius: 'var(--radius-lg)'
            }}
        >
            {/* ЛОГОТИП - сбрасывает поиск (перезагружает) */}
            <a
                href="/"
                onClick={handleReset}
                style={{ cursor: 'pointer', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 12 }}
            >
                <div style={{
                    background: 'linear-gradient(135deg, #0a84ff 0%, #5e5ce6 100%)',
                    padding: 8,
                    borderRadius: 12,
                    display: 'flex'
                }}>
                    <Film size={24} color="white" strokeWidth={2.5} />
                </div>
                <h1 style={{
                    fontSize: '24px',
                    fontWeight: 700,
                    color: 'var(--text-primary)',
                    letterSpacing: '-0.5px',
                    margin: 0 // Добавил сброс margin для h1
                }}>
                    Movie Tracker
                </h1>
            </a>

            <nav style={{ display: 'flex', gap: 20 }}>
                {/* ГЛАВНАЯ - сбрасывает поиск (перезагружает) */}
                <a
                    href="/"
                    onClick={handleReset}
                    style={{
                        color: isActive('/') ? 'var(--accent-color)' : 'var(--text-secondary)',
                        textDecoration: 'none',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 8,
                        fontWeight: 500,
                        transition: 'color 0.3s',
                        cursor: 'pointer'
                    }}
                >
                    <Home size={20} />
                    <span>Главная</span>
                </a>

                {/* МОЙ СПИСОК - БЕЗ перезагрузки (исправил путь на /my-movies) */}
                <Link
                    to="/my-movies"
                    style={{
                        color: isActive('/my-movies') ? 'var(--accent-color)' : 'var(--text-secondary)',
                        textDecoration: 'none',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 8,
                        fontWeight: 500,
                        transition: 'color 0.3s'
                    }}
                >
                    <Heart size={20} />
                    <span>Мой список</span>
                </Link>
            </nav>

            {/* ПРОФИЛЬ - БЕЗ перезагрузки */}
            <Link to="/profile" style={{ textDecoration: 'none' }}>
                <div
                    style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 12,
                        padding: '6px 12px',
                        background: 'rgba(255,255,255,0.1)',
                        borderRadius: 20,
                        border: '1px solid rgba(255,255,255,0.1)',
                        transition: 'all 0.3s'
                    }}
                    onMouseOver={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.2)'}
                    onMouseOut={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.1)'}
                >
                    <span style={{ fontSize: 14, fontWeight: 600, color: 'white' }}>Профиль</span>
                    <div style={{
                        background: 'var(--accent-gradient)',
                        borderRadius: '50%',
                        padding: 6,
                        display: 'flex'
                    }}>
                        <User size={16} color="white" />
                    </div>
                </div>
            </Link>
        </header>
    );
};

export default Header;
