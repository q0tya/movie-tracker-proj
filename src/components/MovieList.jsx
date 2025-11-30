import React from 'react';
import MovieCard from './MovieCard';

const MovieList = ({ movies, onAdd, movieList }) => {
    return (
        <div className="movies-grid">
            {movies.map((movie, index) => (
                <MovieCard
                    key={`${movie.id}-${index}`}
                    movie={movie}
                    onAdd={onAdd}
                    isInTracker={!!movieList?.find(m => m.id === movie.id)}
                />
            ))}
        </div>
    );
};

export default MovieList;
