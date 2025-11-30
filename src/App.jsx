import { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import './App.css';
import { AuthProvider, useAuth } from './context/AuthContext';
import api from './api/axios';
import LoginPage from './pages/LoginPage';
import HomePage from './pages/HomePage';
import ProfilePage from './pages/ProfilePage';
import MyMoviesPage from './pages/MyMoviesPage';
import MovieDetails from './pages/MovieDetails';

function AppContent() {
  const { user, loading: authLoading } = useAuth();
  const [movies, setMovies] = useState([]);
  const [searchValue, setSearchValue] = useState('');
  const [loading, setLoading] = useState(false);
  const [movieList, setMovieList] = useState([]);
  const [randomPage, setRandomPage] = useState(1);

  // Загрузка фильмов из трекера при входе
  useEffect(() => {
    const fetchTrackerMovies = async () => {
      if (!user) {
        setMovieList([]);
        return;
      }
      try {
        const response = await api.get('/tracker');
        setMovieList(response.data.movies || []);
      } catch (error) {
        console.error('Failed to fetch tracker movies:', error);
      }
    };
    fetchTrackerMovies();
  }, [user]);

  // Добавить фильм в трекер
  const handleAddToTracker = async (movie) => {
    if (movieList.some(m => m.movie_id === movie.id)) return;
    try {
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
      setMovieList([...movieList, response.data.movie]);
    } catch (error) {
      console.error('Failed to add movie to tracker:', error);
      alert(error.response?.data?.error || 'Failed to add movie');
    }
  };

  // Удалить фильм из трекера
  const handleDeleteFromTracker = async (id) => {
    try {
      await api.delete(`/tracker/${id}`);
      setMovieList(movieList.filter(m => m.id !== id));
    } catch (error) {
      console.error('Failed to delete movie:', error);
      alert(error.response?.data?.error || 'Ошибка при удалении фильма');
    }
  };

  // Изменить статус фильма
  const handleChangeStatus = async (id, newStatus) => {
    try {
      const response = await api.patch(`/tracker/${id}`, { status: newStatus });
      setMovieList(movieList.map(m => m.id === id ? response.data.movie : m));
    } catch (error) {
      console.error('Failed to update movie status:', error);
      alert(error.response?.data?.error || 'Ошибка при обновлении статуса');
    }
  };

  // Поиск фильмов или загрузка популярных
  const getMovies = async (searchTerm, randomPageNum = null) => {
    setLoading(true);
    try {
      let results = [];
      if (searchTerm.trim()) {
        // Поиск по запросу
        const response = await api.get(`/search?query=${encodeURIComponent(searchTerm)}`);
        results = response.data.results ? response.data.results : [];
      } else {
        // Популярные фильмы
        const pageNum = randomPageNum || randomPage;
        const response = await api.get(`/popular?page=${pageNum}`);
        results = response.data.results ? response.data.results : [];
      }
      setMovies(results);
    } catch (error) {
      console.error('Failed to fetch movies:', error);
      setMovies([]);
    } finally {
      setLoading(false);
    }
  };

  // Обновление при изменении поиска или страницы
  useEffect(() => {
    if (user) {
      getMovies(searchValue, randomPage);
    }
  }, [searchValue, randomPage, user]);

  const updateRandomMovies = () => {
    const pageNum = Math.floor(Math.random() * 8) + 1;
    setRandomPage(pageNum);
  };

  const handleResetSearch = () => {
    setSearchValue('');
    const pageNum = Math.floor(Math.random() * 8) + 1;
    setRandomPage(pageNum);
  };

  if (authLoading) {
    return <div className="loading">Загрузка...</div>;
  }

  return (
    <div className="app-container">
      {user && (
        <header className="app-header">
          <nav>
          </nav>
        </header>
      )}

      <Routes>
        <Route path="/login" element={!user ? <LoginPage /> : <Navigate to="/" />} />

        <Route
          path="/"
          element={
            user ? (
              <HomePage
                movies={movies}
                searchValue={searchValue}
                setSearchValue={setSearchValue}
                loading={loading}
                onAddToTracker={handleAddToTracker}
                movieList={movieList}
                onResetSearch={handleResetSearch}
                updateRandomMovies={updateRandomMovies}
              />
            ) : (
              <Navigate to="/login" />
            )
          }
        />
        <Route
          path="/profile"
          element={
            user ? (
              <ProfilePage
                movieList={movieList}
                onAddToTracker={handleAddToTracker}
              />
            ) : (
              <Navigate to="/login" />
            )
          }
        />

        <Route
          path="/my-movies"
          element={
            user ? (
              <MyMoviesPage
                movieList={movieList}
                onDelete={handleDeleteFromTracker}
                onChangeStatus={handleChangeStatus}
                onAddToTracker={handleAddToTracker}
              />
            ) : (
              <Navigate to="/login" />
            )
          }
        />

        <Route
          path="/movie/:id"
          element={user ? <MovieDetails onAddToTracker={handleAddToTracker} movieList={movieList} /> : <Navigate to="/login" />}
        />

        <Route path="*" element={<Navigate to={user ? "/" : "/login"} />} />
      </Routes>
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <Router>
        <AppContent />
      </Router>
    </AuthProvider>
  );
}

export default App;
