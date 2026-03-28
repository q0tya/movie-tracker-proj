import { useState } from 'react';
import Header from '../components/Header';
import SearchBar from '../components/SearchBar';
import MovieCard from '../components/MovieCard';
import MovieDetailsModal from '../components/MovieDetailsModal';
import { Shuffle } from 'lucide-react';

const HomePage = ({ movies, searchValue, setSearchValue, loading, onAddToTracker, movieList, updateRandomMovies, randomPage, onResetSearch }) => {
    const [selectedMovie, setSelectedMovie] = useState(null);

    const handleCardClick = (movie) => {
        setSelectedMovie(movie);
    };

    const handleCloseModal = () => {
        setSelectedMovie(null);
    };

    return (
        <div style={{ paddingBottom: '40px' }}>
            <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '0 20px' }}>
                <Header />

                <SearchBar searchValue={searchValue} setSearchValue={setSearchValue} />

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px', flexWrap: 'wrap', gap: '16px' }}>
                    <h2 style={{
                        fontSize: '28px',
                        fontWeight: 700,
                        background: 'var(--accent-gradient)',
                        WebkitBackgroundClip: 'text',
                        WebkitTextFillColor: 'transparent'
                    }}>
                        {searchValue ? `Результаты поиска: "${searchValue}"` : 'Популярные Фильмы'}
                    </h2>
                    {!searchValue && (
                        <button onClick={updateRandomMovies} className="glass-button" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <Shuffle size={18} />
                            <span>Ещё подборку (Стр. {randomPage})</span>
                        </button>
                    )}
                </div>

                {loading ? (
                    <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-secondary)' }}>
                        Загружаем фильмы...
                    </div>
                ) : (
                    <div className="movies-grid">
                        {movies.map((movie) => (
                            <div key={movie.id} onClick={() => handleCardClick(movie)} style={{ cursor: 'pointer' }}>
                                <MovieCard
                                    movie={movie}
                                    onAdd={onAddToTracker}
                                    isInTracker={movieList.some(m => m.movie_id === movie.id)}
                                />
                            </div>
                        ))}
                    </div>
                )}

                {!loading && movies.length === 0 && (
                    <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-secondary)' }}>
                        {searchValue ? 'Ничего не найдено. Попробуй другой запрос!' : 'Нет доступных фильмов.'}
                    </div>
                )}
            </div>

            {selectedMovie && (
                <MovieDetailsModal
                    movie={selectedMovie}
                    onClose={handleCloseModal}
                    onAddToTracker={onAddToTracker}
                    isInTracker={movieList.some(m => m.movie_id === selectedMovie.id)}
                />
            )}
        </div>
    );
};

export default HomePage;
