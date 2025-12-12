import React, { useState } from 'react';
import { Star, Plus, Check } from 'lucide-react';

const IMAGE_BASE = 'https://image.tmdb.org/t/p/w500';

const MovieCard = ({ movie, onAdd, isInTracker }) => {
    const [added, setAdded] = useState(false);
    const imageUrl = movie.poster_path
        ? `${IMAGE_BASE}${movie.poster_path}`
        : 'https://via.placeholder.com/300x450?text=No+Image';

    const handleAdd = (e) => {
        e.stopPropagation();
        if (!isInTracker && onAdd) {
            setAdded(true);
            onAdd(movie);
            setTimeout(() => setAdded(false), 2000);
        }
    };

    return (
        <div
            className="glass-panel"
            style={{
                cursor: 'pointer',
                overflow: 'hidden',
                transition: 'transform 0.3s ease, box-shadow 0.3s ease',
                display: 'flex',
                flexDirection: 'column',
                height: '100%',
                position: 'relative'
            }}
            onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-8px)';
                e.currentTarget.style.boxShadow = '0 12px 40px rgba(0,0,0,0.3)';
            }}
            onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = 'var(--glass-shadow)';
            }}
        >
            <div style={{ position: 'relative', paddingTop: '150%', overflow: 'hidden' }}>
                <img
                    src={imageUrl}
                    alt={movie.title}
                    style={{
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        width: '100%',
                        height: '100%',
                        objectFit: 'cover',
                        transition: 'transform 0.5s ease'
                    }}
                    loading="lazy"
                    onMouseEnter={(e) => e.currentTarget.style.transform = 'scale(1.05)'}
                    onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1)'}
                />
                <div style={{
                    position: 'absolute',
                    top: 10,
                    right: 10,
                    background: 'rgba(0,0,0,0.6)',
                    backdropFilter: 'blur(4px)',
                    padding: '4px 8px',
                    borderRadius: 8,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 4,
                    color: '#FFD700',
                    fontWeight: 600,
                    fontSize: '14px'
                }}>
                    <Star size={14} fill="currentColor" />
                    {movie.vote_average ? movie.vote_average.toFixed(1) : '0.0'}
                </div>
            </div>

            <div style={{ padding: '16px', flex: 1, display: 'flex', flexDirection: 'column' }}>
                <h3 style={{
                    fontSize: '18px',
                    fontWeight: 600,
                    marginBottom: '8px',
                    lineHeight: 1.3,
                    display: '-webkit-box',
                    WebkitLineClamp: 2,
                    WebkitBoxOrient: 'vertical',
                    overflow: 'hidden'
                }}>
                    {movie.title}
                </h3>
                <p style={{ fontSize: '14px', color: 'var(--text-secondary)', marginBottom: '16px' }}>
                    {movie.release_date ? movie.release_date.slice(0, 4) : '—'}
                </p>

                <div style={{ marginTop: 'auto' }}>
                    {isInTracker ? (
                        <div style={{
                            background: 'rgba(52, 199, 89, 0.2)',
                            color: '#34c759',
                            borderRadius: '12px',
                            padding: '10px',
                            fontWeight: 600,
                            fontSize: '14px',
                            textAlign: 'center',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '6px'
                        }}>
                            <Check size={16} />
                            В Трекере
                        </div>
                    ) : (
                        <button
                            style={{
                                width: '100%',
                                padding: '10px',
                                borderRadius: '12px',
                                background: added ? 'rgba(52, 199, 89, 0.2)' : 'rgba(255,255,255,0.1)',
                                color: added ? '#34c759' : 'white',
                                border: '1px solid rgba(255,255,255,0.2)',
                                cursor: added ? 'default' : 'pointer',
                                fontWeight: 600,
                                fontSize: '14px',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                gap: '6px',
                                transition: 'all 0.2s'
                            }}
                            onClick={handleAdd}
                            disabled={added}
                            onMouseEnter={(e) => !added && (e.currentTarget.style.background = 'rgba(255,255,255,0.2)')}
                            onMouseLeave={(e) => !added && (e.currentTarget.style.background = 'rgba(255,255,255,0.1)')}
                        >
                            {added ? <Check size={16} /> : <Plus size={16} />}
                            {added ? 'Добавлено!' : 'Добавить'}
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
};

export default MovieCard;
