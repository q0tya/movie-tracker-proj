import { useState } from 'react';
import { Trash2, Eye } from 'lucide-react';
import Header from '../components/Header';
import MovieDetailsModal from '../components/MovieDetailsModal';

const STATUS_OPTIONS = [
    { value: 'wishlist', label: 'В Планах' },
    { value: 'watching', label: 'Смотрю' },
    { value: 'watched', label: 'Просмотрено' }
];

const IMAGE_BASE = 'https://image.tmdb.org/t/p/w300';

const MyMoviesPage = ({ movieList, onDelete, onChangeStatus, onAddToTracker }) => {
    const [selectedMovie, setSelectedMovie] = useState(null);
    const [hoveredId, setHoveredId] = useState(null);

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
        <div className="app-container" style={{ paddingBottom: '44px' }}>
            <Header />

            <div style={{ maxWidth: 1200, margin: '0 auto', padding: '0px 20px' }}>
                <h2 style={{ fontSize: 36, fontWeight: 800, marginBottom: 32, textAlign: 'center' }}>Мой Трекер Фильмов</h2>

                <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
                    gap: 24,
                }}>
                    {(!movieList || movieList.length === 0) && (
                        <div style={{
                            gridColumn: '1/-1',
                            textAlign: 'center',
                            padding: '60px',
                            color: 'var(--text-secondary)',
                            fontSize: 18
                        }}>
                            В вашем трекере пока нет фильмов. Добавьте несколько!
                        </div>
                    )}
                    {movieList.map((movie) => (
                        <div key={movie.id} className="glass-panel" style={{
                            padding: '16px',
                            display: 'flex',
                            gap: 16,
                            position: 'relative',
                            transition: 'transform 0.3s ease',
                            alignItems: 'start'
                        }}>
                            <div
                                style={{
                                    position: 'relative',
                                    cursor: 'pointer',
                                    width: 80
                                }}
                                onMouseEnter={() => setHoveredId(movie.id)}
                                onMouseLeave={() => setHoveredId(null)}
                                onClick={() => handleCardClick(movie)}
                            >
                                <img
                                    src={movie.poster_path ? `${IMAGE_BASE}${movie.poster_path}` : 'https://via.placeholder.com/90x130?text=No+Image'}
                                    alt={movie.title}
                                    style={{
                                        width: '100%',
                                        borderRadius: 'var(--radius-sm)',
                                        objectFit: 'cover',
                                        aspectRatio: '2/3',
                                        boxShadow: '0 4px 12px rgba(0,0,0,0.3)',
                                        filter: hoveredId === movie.id ? 'blur(2px)' : 'none',
                                        transition: 'filter 0.3s ease'
                                    }}
                                />
                                {hoveredId === movie.id && (
                                    <div style={{
                                        position: 'absolute',
                                        top: 0,
                                        left: 0,
                                        right: 0,
                                        bottom: 0,
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        background: 'rgba(0,0,0,0.3)',
                                        borderRadius: 'var(--radius-sm)'
                                    }}>
                                        <Eye size={32} color="white" strokeWidth={2} />
                                    </div>
                                )}
                            </div>

                            <div style={{ flex: 1, minWidth: 0 }}>
                                <h3 style={{
                                    fontSize: 16,
                                    fontWeight: 700,
                                    marginBottom: 4,
                                    lineHeight: 1.3,
                                    display: '-webkit-box',
                                    WebkitLineClamp: 2,
                                    WebkitBoxOrient: 'vertical',
                                    overflow: 'hidden'
                                }}>
                                    {movie.title}
                                </h3>
                                <div style={{ color: 'var(--text-secondary)', fontSize: 13, marginBottom: 12 }}>
                                    {movie.release_date ? movie.release_date.slice(0, 4) : '—'}
                                </div>

                                <select
                                    value={movie.status}
                                    onChange={e => onChangeStatus(movie.id, e.target.value)}
                                    className="glass-input"
                                    style={{
                                        padding: '8px 12px',
                                        fontSize: 14,
                                        width: '100%',
                                        cursor: 'pointer',
                                        appearance: 'none',
                                        backgroundImage: 'none'
                                    }}
                                >
                                    {STATUS_OPTIONS.map(opt => (
                                        <option key={opt.value} value={opt.value} style={{ color: 'black' }}>
                                            {opt.label}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <button
                                onClick={() => onDelete(movie.id)}
                                style={{
                                    background: 'rgba(255, 59, 48, 0.1)',
                                    color: '#ff3b30',
                                    border: 'none',
                                    padding: '8px',
                                    borderRadius: '8px',
                                    cursor: 'pointer',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    transition: 'background 0.2s'
                                }}
                                title="Удалить"
                                onMouseEnter={e => e.currentTarget.style.background = 'rgba(255, 59, 48, 0.2)'}
                                onMouseLeave={e => e.currentTarget.style.background = 'rgba(255, 59, 48, 0.1)'}
                            >
                                <Trash2 size={18} />
                            </button>
                        </div>
                    ))}
                </div>
            </div>

            {/* Modal */}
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

export default MyMoviesPage;
