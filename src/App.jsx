import { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import './App.css';
import { AuthProvider, useAuth } from './context/AuthContext';
import { movieService } from './services/movieService';
import { useTracker } from './hooks/useTracker';
import LoginPage from './pages/LoginPage';
import HomePage from './pages/HomePage';
import ProfilePage from './pages/ProfilePage';
import MyMoviesPage from './pages/MyMoviesPage';
import MovieDetails from './pages/MovieDetails';

function AppContent() {
  const { user, loading: authLoading } = useAuth();
  const [movies, setMovies] = useState([]);
  const [searchValue, setSearchValue] = useState('');
  const [isSearching, setIsSearching] = useState(false); // Renamed from loading to avoid conflict
  const [randomPage, setRandomPage] = useState(1);

  // Custom Hook for Tracker Logic (SRP)
  const {
    movieList,
    addToTracker,
    deleteFromTracker,
    updateStatus
  } = useTracker(user);

  // Wrappers for UI interactions to handle alerts
  const handleAddToTracker = async (movie) => {
    const result = await addToTracker(movie);
    if (result && !result.success) alert(result.error);
  };

  const handleDeleteFromTracker = async (id) => {
    const result = await deleteFromTracker(id);
    if (result && !result.success) alert(result.error);
  };

  const handleChangeStatus = async (id, newStatus) => {
    const result = await updateStatus(id, newStatus);
    if (result && !result.success) alert(result.error);
  };

  // Поиск фильмов или загрузка популярных
  const getMovies = async (searchTerm, randomPageNum = null) => {
    setIsSearching(true);
    try {
      let results = [];
      if (searchTerm.trim()) {
        results = await movieService.search(searchTerm);
      } else {
        const pageNum = randomPageNum || randomPage;
        results = await movieService.getPopular(pageNum);
      }
      setMovies(results);
    } catch (error) {
      console.error('Failed to fetch movies:', error);
      setMovies([]);
    } finally {
      setIsSearching(false);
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
                loading={isSearching}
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
