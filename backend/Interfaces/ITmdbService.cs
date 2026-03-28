namespace MovieTracker.Backend.Interfaces;

public interface ITmdbService
{
    Task<string> SearchMoviesAsync(string query);
    Task<string> GetPopularMoviesAsync(int page);
}
