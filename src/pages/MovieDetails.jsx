import { useParams, useNavigate } from 'react-router-dom';
import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { ArrowLeftCircle, Plus, Check, Star, Calendar, Globe, Film } from 'lucide-react';

const IMAGE_BASE = 'https://image.tmdb.org/t/p/w500';
const TMDB_API_KEY = 'd37c3f09cd734fb9309da2d4012f155c';

const MovieDetails = ({ movieList, onAddToTracker }) => {
    const { id } = useParams();
    const [movie, setMovie] = useState(null);
    const [loading, setLoading] = useState(true);
    const [added, setAdded] = useState(false);
    const navigate = useNavigate();

    const isInTracker = movieList?.some(m => m.id === Number(id));

    useEffect(() => {
        async function fetchDetails() {
            setLoading(true);
            try {
                const resp = await axios.get(
                    `https://api.themoviedb.org/3/movie/${id}?api_key=${TMDB_API_KEY}&language=ru-RU`
                );
                setMovie(resp.data);
            } catch {
                setMovie(null);
            } finally {
                setLoading(false);
            }
        }
        fetchDetails();
    }, [id]);

    const handleAdd = () => {
        if (!isInTracker && movie) {
            setAdded(true);
            onAddToTracker(movie);
            setTimeout(() => setAdded(false), 1200);
        }
    };

    if (loading) return <div style={{ marginTop: 60, textAlign: "center", fontSize: 20, color: "var(--text-secondary)" }}>Loading details...</div>;
    if (!movie) return <div style={{ marginTop: 60, textAlign: "center", fontSize: 20, color: "#ff6168" }}>Movie not found.</div>;

    return (
        <div className="app-container" style={{ paddingBottom: '44px' }}>
            <div className="glass-panel" style={{
                maxWidth: 900,
                margin: '40px auto',
                padding: '40px',
                position: 'relative',
                overflow: 'hidden'
            }}>
                <button
                    onClick={() => navigate(-1)}
                    className="glass-button"
                    style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 8,
                        marginBottom: 30,
                        padding: '10px 20px'
                    }}>
                    <ArrowLeftCircle size={20} />
                    Back
                </button>

                <div style={{ display: 'flex', gap: 40, flexWrap: 'wrap' }}>
                    <div style={{ flexShrink: 0 }}>
                        <img
                            src={movie.poster_path ? `${IMAGE_BASE}${movie.poster_path}` : 'https://via.placeholder.com/300x450?text=No+Image'}
                            alt={movie.title}
                            style={{
                                width: 300,
                                borderRadius: 'var(--radius-md)',
                                objectFit: 'cover',
                                boxShadow: '0 20px 40px rgba(0,0,0,0.4)'
                            }}
                        />
                    </div>

                    <div style={{ flex: 1, minWidth: 300 }}>
                        <h1 style={{
                            fontSize: 36,
                            fontWeight: 800,
                            marginBottom: 16,
                            lineHeight: 1.2
                        }}>{movie.title}</h1>

                        <div style={{ display: 'flex', gap: 16, marginBottom: 24, flexWrap: 'wrap' }}>
                            {movie.release_date && (
                                <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'var(--text-secondary)' }}>
                                    <Calendar size={18} />
                                    {movie.release_date.slice(0, 4)}
                                </div>
                            )}
                            {movie.vote_average > 0 && (
                                <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: '#FFD700' }}>
                                    <Star size={18} fill="currentColor" />
                                    {movie.vote_average.toFixed(1)}
                                </div>
                            )}
                        </div>

                        <div style={{ display: 'flex', gap: 10, marginBottom: 24, flexWrap: 'wrap' }}>
                            {movie.genres?.map(g => (
                                <span key={g.id} style={{
                                    background: 'rgba(255,255,255,0.1)',
                                    padding: '6px 12px',
                                    borderRadius: 20,
                                    fontSize: 14,
                                    fontWeight: 500
                                }}>
                                    {g.name}
                                </span>
                            ))}
                        </div>

                        <p style={{
                            fontSize: 16,
                            lineHeight: 1.6,
                            color: 'var(--text-secondary)',
                            marginBottom: 30
                        }}>
                            {movie.overview || 'No description available.'}
                        </p>

                        <div style={{ display: 'flex', gap: 16, alignItems: 'center', flexWrap: 'wrap' }}>
                            {!isInTracker ? (
                                <button
                                    onClick={handleAdd}
                                    disabled={added}
                                    style={{
                                        background: added ? 'var(--glass-bg)' : 'var(--accent-color)',
                                        color: 'white',
                                        border: 'none',
                                        padding: '14px 28px',
                                        borderRadius: 'var(--radius-md)',
                                        fontSize: 16,
                                        fontWeight: 600,
                                        cursor: added ? 'default' : 'pointer',
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: 8,
                                        transition: 'all 0.3s ease',
                                        boxShadow: added ? 'none' : '0 4px 15px rgba(10, 132, 255, 0.4)'
                                    }}
                                >
                                    {added ? <Check size={20} /> : <Plus size={20} />}
                                    {added ? 'Added to List' : 'Add to My List'}
                                </button>
                            ) : (
                                <div style={{
                                    background: 'rgba(52, 199, 89, 0.2)',
                                    color: '#34c759',
                                    padding: '14px 28px',
                                    borderRadius: 'var(--radius-md)',
                                    fontSize: 16,
                                    fontWeight: 600,
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: 8
                                }}>
                                    <Check size={20} />
                                    In Your List
                                </div>
                            )}

                            {movie.homepage && (
                                <a
                                    href={movie.homepage}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="glass-button"
                                    style={{
                                        textDecoration: 'none',
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: 8,
                                        padding: '14px 24px'
                                    }}
                                >
                                    <Globe size={18} />
                                    Website
                                </a>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default MovieDetails;
