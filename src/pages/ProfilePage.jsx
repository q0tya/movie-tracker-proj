import { useState } from 'react';
import { LogOut, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import Header from '../components/Header';
import MovieDetailsModal from '../components/MovieDetailsModal';

const IMAGE_BASE = 'https://image.tmdb.org/t/p/w300';

const ProfilePage = ({ movieList, onAddToTracker }) => {
    const { user, logout } = useAuth();
    const [selectedMovie, setSelectedMovie] = useState(null);

    const handleLogout = () => {
        logout();
    };

    const validRatings = movieList.filter(m => typeof m.vote_average === 'number').map(m => m.vote_average);
    const avg = validRatings.length
        ? (validRatings.reduce((acc, cur) => acc + cur, 0) / validRatings.length).toFixed(2)
        : 0;

    const recentMovies = movieList.filter(m => m.title && m.poster_path).slice(-3).reverse();

    const handleCardClick = (movie) => {
        const normalizedMovie = {
            id: movie.id || movie.movie_id,
            movie_id: movie.movie_id || movie.id,
            title: movie.title,
            overview: movie.overview,
            poster_path: movie.poster_path,
            backdrop_path: movie.backdrop_path,
            release_date: movie.release_date,
            vote_average: movie.vote_average,
            original_language: movie.original_language,
            status: movie.status
        };
        setSelectedMovie(normalizedMovie);
    };

    const handleCloseModal = () => {
        setSelectedMovie(null);
    };

    return (
        <div style={{ paddingBottom: '44px' }}>
            <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '0 20px' }}>
                <Header />

                <div className="glass-panel" style={{
                    maxWidth: 800,
                    margin: '0 auto',
                    padding: '40px',
                    position: 'relative'
                }}>
                    <div style={{ textAlign: 'center', marginBottom: 40 }}>
                        <div style={{
                            width: 80,
                            height: 80,
                            background: 'var(--accent-gradient)',
                            borderRadius: '50%',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            margin: '0 auto 20px auto',
                            boxShadow: '0 10px 20px rgba(10, 132, 255, 0.3)'
                        }}>
                            <User size={40} color="white" />
                        </div>
                        <h2 style={{ fontSize: 32, fontWeight: 700, marginBottom: 8 }}>{user?.nickname || 'User'}</h2>
                        <p style={{ color: 'var(--text-secondary)', fontSize: 16 }}>Личный Дашборд</p>
                    </div>

                    <div className="stats-container" style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                        gap: 20,
                        marginBottom: 40
                    }}>
                        <div className="glass-panel" style={{ padding: '20px', textAlign: 'center', background: 'rgba(255,255,255,0.05)' }}>
                            <div style={{ fontSize: 36, fontWeight: 800, marginBottom: 8 }}>{movieList.length}</div>
                            <div style={{ color: 'var(--text-secondary)', fontSize: 14, textTransform: 'uppercase', letterSpacing: 1 }}>Фильмов Отслеживается</div>
                        </div>
                        <div className="glass-panel" style={{ padding: '20px', textAlign: 'center', background: 'rgba(255,255,255,0.05)' }}>
                            <div style={{ fontSize: 36, fontWeight: 800, marginBottom: 8 }}>{avg}</div>
                            <div style={{ color: 'var(--text-secondary)', fontSize: 14, textTransform: 'uppercase', letterSpacing: 1 }}>Средн. Рейтинг</div>
                        </div>
                    </div>

                    <h3 style={{ fontSize: 20, fontWeight: 600, marginBottom: 20, paddingLeft: 10 }}>Недавно Добавленные</h3>
                    <div style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))',
                        gap: 20,
                        marginBottom: 40
                    }}>
                        {recentMovies.length ? recentMovies.map(film => (
                            <div
                                key={film.id}
                                onClick={() => handleCardClick(film)}
                                style={{
                                    textAlign: 'center',
                                    cursor: 'pointer',
                                    transition: 'transform 0.3s ease'
                                }}
                                onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-4px)'}
                                onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}
                            >
                                <img
                                    src={`${IMAGE_BASE}${film.poster_path}`}
                                    alt={film.title}
                                    style={{
                                        width: '100%',
                                        aspectRatio: '2/3',
                                        borderRadius: 'var(--radius-sm)',
                                        objectFit: 'cover',
                                        marginBottom: 10,
                                        boxShadow: '0 8px 16px rgba(0,0,0,0.2)'
                                    }}
                                />
                                <div style={{ fontSize: 14, fontWeight: 600, lineHeight: 1.4, height: '2.8em', overflow: 'hidden' }}>
                                    {film.title}
                                </div>
                            </div>
                        )) : (
                            <div style={{ gridColumn: '1/-1', textAlign: 'center', color: 'var(--text-secondary)', padding: 20 }}>
                                Фильмы еще не добавлены
                            </div>
                        )}
                    </div>

                    <div style={{ textAlign: 'center' }}>
                        <button
                            onClick={handleLogout}
                            style={{
                                background: 'rgba(255, 59, 48, 0.2)',
                                color: '#ff3b30',
                                border: '1px solid rgba(255, 59, 48, 0.3)',
                                padding: '12px 30px',
                                borderRadius: 'var(--radius-md)',
                                fontSize: 16,
                                fontWeight: 600,
                                cursor: 'pointer',
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: 8,
                                transition: 'all 0.3s ease'
                            }}
                            onMouseEnter={e => e.currentTarget.style.background = 'rgba(255, 59, 48, 0.3)'}
                            onMouseLeave={e => e.currentTarget.style.background = 'rgba(255, 59, 48, 0.2)'}
                        >
                            <LogOut size={18} />
                            Выйти
                        </button>
                    </div>
                </div>
            </div>

            {selectedMovie && (
                <MovieDetailsModal
                    movie={selectedMovie}
                    onClose={handleCloseModal}
                    onAddToTracker={onAddToTracker}
                    isInTracker={true}
                />
            )}
        </div>
    );
};

export default ProfilePage;
