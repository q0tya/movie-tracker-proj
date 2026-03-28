using DotNetEnv;
using MovieTracker.Backend.Interfaces;

namespace MovieTracker.Backend.Services;

public class TmdbService : ITmdbService
{
    private readonly HttpClient _httpClient;
    private readonly string _apiKey;

    public TmdbService(HttpClient httpClient)
    {
        _httpClient = httpClient;
        _apiKey = Env.GetString("TMDB_API_KEY");
    }

    public async Task<string> SearchMoviesAsync(string query)
    {
        if (string.IsNullOrWhiteSpace(query))
             throw new ArgumentException("Query parameter is required");

        var url = $"https://api.themoviedb.org/3/search/movie?api_key={_apiKey}&language=ru-RU&query={Uri.EscapeDataString(query)}";
        var response = await _httpClient.GetAsync(url);

        response.EnsureSuccessStatusCode();

        return await response.Content.ReadAsStringAsync();
    }

    public async Task<string> GetPopularMoviesAsync(int page)
    {
        var url = $"https://api.themoviedb.org/3/movie/popular?api_key={_apiKey}&language=ru-RU&page={page}";
        var response = await _httpClient.GetAsync(url);

        response.EnsureSuccessStatusCode();

        return await response.Content.ReadAsStringAsync();
    }
}
