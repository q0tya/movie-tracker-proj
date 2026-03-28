import { useState, useEffect, useCallback } from 'react';
import { trackerService } from '../services/trackerService';

export const useTracker = (user) => {
  const [movieList, setMovieList] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchTrackerMovies = useCallback(async () => {
    if (!user) {
      setMovieList([]);
      return;
    }
    setLoading(true);
    try {
      const items = await trackerService.getAll();
      setMovieList(items);
      setError(null);
    } catch (err) {
      console.error('Failed to fetch tracker movies:', err);
      setError('Не удалось загрузить список фильмов');
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    fetchTrackerMovies();
  }, [fetchTrackerMovies]);

  const addToTracker = async (movie) => {
    if (movieList.some(m => m.movie_id === movie.id)) return;
    try {
      const newItem = await trackerService.add(movie);
      setMovieList(prev => [...prev, newItem]);
      return { success: true };
    } catch (err) {
      console.error('Failed to add movie to tracker:', err);
      return { success: false, error: err.response?.data?.error || 'Failed to add movie' };
    }
  };

  const deleteFromTracker = async (id) => {
    try {
      await trackerService.delete(id);
      setMovieList(prev => prev.filter(m => m.id !== id));
      return { success: true };
    } catch (err) {
      console.error('Failed to delete movie:', err);
      return { success: false, error: err.response?.data?.error || 'Ошибка при удалении фильма' };
    }
  };

  const updateStatus = async (id, newStatus) => {
    try {
      const updatedItem = await trackerService.update(id, { status: newStatus });
      setMovieList(prev => prev.map(m => m.id === id ? updatedItem : m));
      return { success: true };
    } catch (err) {
      console.error('Failed to update movie status:', err);
      return { success: false, error: err.response?.data?.error || 'Ошибка при обновлении статуса' };
    }
  };

  return {
    movieList,
    loading,
    error,
    addToTracker,
    deleteFromTracker,
    updateStatus,
    refreshTracker: fetchTrackerMovies
  };
};
