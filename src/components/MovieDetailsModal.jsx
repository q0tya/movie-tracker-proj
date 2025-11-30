import { X, Calendar, Star, Globe, Plus, Check } from 'lucide-react';

function MovieDetailsModal({ movie, onClose, onAddToTracker, isInTracker }) {
    if (!movie) return null;

    const getPosterUrl = (path) => {
        return path
            ? `https://image.tmdb.org/t/p/w780${path}`
            : 'https://via.placeholder.com/500x750?text=No+Poster';
    };

    const getBackdropUrl = (path) => {
        return path
            ? `https://image.tmdb.org/t/p/w1280${path}`
            : null;
    };

    return (
        <div
            className="modal-overlay"
            onClick={onClose}
        >
            <div
                className="glass-panel modal-content"
                onClick={(e) => e.stopPropagation()}
            >
                {/* Header Image Area */}
                <div style={{
                    position: 'relative',
                    height: '300px',
                    width: '100%',
                    backgroundImage: `url(${getBackdropUrl(movie.backdrop_path) || getPosterUrl(movie.poster_path)})`,
                    backgroundSize: 'cover',
                    backgroundPosition: 'center',
                }}>
                    <div style={{
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        right: 0,
                        bottom: 0,
                        background: 'linear-gradient(to bottom, rgba(0,0,0,0.2), rgba(20, 20, 20, 1))'
                    }} />

                    <button
                        onClick={onClose}
                        className="glass-button"
                        style={{
                            position: 'absolute',
                            top: '20px',
                            right: '20px',
                            width: '40px',
                            height: '40px',
                            padding: 0,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            borderRadius: '50%',
                            zIndex: 10
                        }}
                    >
                        <X size={20} />
                    </button>
                </div>

                {/* Content Area */}
                <div style={{ padding: '32px', marginTop: '-60px', position: 'relative', zIndex: 2 }}>
                    <div style={{ display: 'flex', gap: '32px', flexDirection: 'row', alignItems: 'flex-start' }}>

                        {/* Poster */}
                        <div style={{ flexShrink: 0, width: '200px', borderRadius: '16px', overflow: 'hidden', boxShadow: '0 20px 40px rgba(0,0,0,0.5)' }}>
                            <img
                                src={getPosterUrl(movie.poster_path)}
                                alt={movie.title}
                                style={{ width: '100%', height: 'auto', display: 'block' }}
                            />
                        </div>

                        {/* Info */}
                        <div style={{ flex: 1 }}>
                            <h2 style={{
                                fontSize: '32px',
                                fontWeight: 700,
                                marginBottom: '16px',
                                lineHeight: 1.2,
                                textShadow: '0 2px 4px rgba(0,0,0,0.5)'
                            }}>
                                {movie.title}
                            </h2>

                            <div style={{ display: 'flex', gap: '16px', marginBottom: '24px', flexWrap: 'wrap' }}>
                                {movie.release_date && (
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', background: 'rgba(255,255,255,0.1)', padding: '6px 12px', borderRadius: '20px' }}>
                                        <Calendar size={16} />
                                        <span style={{ fontSize: '14px' }}>{movie.release_date.split('-')[0]}</span>
                                    </div>
                                )}
                                {movie.vote_average && (
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', background: 'rgba(255,255,255,0.1)', padding: '6px 12px', borderRadius: '20px' }}>
                                        <Star size={16} color="#FFD700" fill="#FFD700" />
                                        <span style={{ fontSize: '14px', fontWeight: 600 }}>{Number(movie.vote_average).toFixed(1)}</span>
                                    </div>
                                )}
                                {movie.original_language && (
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', background: 'rgba(255,255,255,0.1)', padding: '6px 12px', borderRadius: '20px' }}>
                                        <Globe size={16} />
                                        <span style={{ fontSize: '14px' }}>{movie.original_language.toUpperCase()}</span>
                                    </div>
                                )}
                            </div>

                            <p style={{
                                fontSize: '16px',
                                lineHeight: 1.6,
                                color: 'var(--text-secondary)',
                                marginBottom: '32px'
                            }}>
                                {movie.overview || 'Описание отсутствует.'}
                            </p>

                            {onAddToTracker && (
                                <button
                                    className="glass-button"
                                    onClick={() => onAddToTracker && onAddToTracker(movie)}
                                    disabled={isInTracker}
                                    style={{
                                        background: isInTracker ? 'rgba(46, 204, 113, 0.2)' : 'var(--accent-color)',
                                        borderColor: isInTracker ? 'rgba(46, 204, 113, 0.5)' : 'transparent',
                                        width: '100%',
                                        justifyContent: 'center',
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '8px',
                                        cursor: isInTracker ? 'default' : 'pointer'
                                    }}
                                >
                                    {isInTracker ? (
                                        <>
                                            <Check size={20} />
                                            <span>В трекере</span>
                                        </>
                                    ) : (
                                        <>
                                            <Plus size={20} />
                                            <span>Добавить в трекер</span>
                                        </>
                                    )}
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default MovieDetailsModal;
