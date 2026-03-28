import api from '../api/axios';

export const movieService = {
  // Поиск фильмов
  search: async (query) => {
    const response = await api.get(`/search?query=${encodeURIComponent(query)}`);
    return response.data.results || [];
  },

  // Получить популярные фильмы
  getPopular: async (page = 1) => {
    const response = await api.get(`/popular?page=${page}`);
    return response.data.results || [];
  }
};
