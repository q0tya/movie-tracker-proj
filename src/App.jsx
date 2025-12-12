import { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import './App.css';
import { AuthProvider, useAuth } from './context/AuthContext';
import { movieService } from './services/movieService';
import { trackerService } from './services/trackerService';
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
        const items = await trackerService.getAll();
        setMovieList(items);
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
      const newItem = await trackerService.add(movie);
      setMovieList([...movieList, newItem]);
    } catch (error) {
      console.error('Failed to add movie to tracker:', error);
      alert(error.response?.data?.error || 'Failed to add movie');
    }
  };

  // Удалить фильм из трекера
  const handleDeleteFromTracker = async (id) => {
    try {
      await trackerService.delete(id);
      setMovieList(movieList.filter(m => m.id !== id));
    } catch (error) {
      console.error('Failed to delete movie:', error);
      alert(error.response?.data?.error || 'Ошибка при удалении фильма');
    }
  };

  // Изменить статус фильма
  const handleChangeStatus = async (id, newStatus) => {
    try {
      const updatedItem = await trackerService.update(id, { status: newStatus });
      setMovieList(movieList.map(m => m.id === id ? updatedItem : m));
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
        results = await movieService.search(searchTerm);
      } else {
        // Популярные фильмы
        const pageNum = randomPageNum || randomPage;
        results = await movieService.getPopular(pageNum);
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
