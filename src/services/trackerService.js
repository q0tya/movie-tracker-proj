import api from '../api/axios';

export const trackerService = {
  // Получить все фильмы пользователя
  getAll: async () => {
    const response = await api.get('/tracker');
    return response.data.movies || [];
  },

  // Добавить фильм
  add: async (movie) => {
    const response = await api.post('/tracker', {
      movie_id: movie.id,
      title: movie.title,
      poster_path: movie.poster_path,
      release_date: movie.release_date,
      vote_average: movie.vote_average,
      overview: movie.overview,
      backdrop_path: movie.backdrop_path,
      original_language: movie.original_language,
      status: 'wishlist'
    });
    return response.data.movie;
  },

  // Обновить статус/рейтинг
  update: async (id, data) => {
    const response = await api.patch(`/tracker/${id}`, data);
    return response.data.movie;
  },

  // Удалить фильм
  delete: async (id) => {
    await api.delete(`/tracker/${id}`);
    return id;
  },

  // Получить статистику
  getStats: async () => {
    const response = await api.get('/tracker/stats');
    return response.data;
  }
};
