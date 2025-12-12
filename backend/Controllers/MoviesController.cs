using DotNetEnv;
using Microsoft.AspNetCore.Mvc;

namespace MovieTracker.Backend.Controllers;

[ApiController]
[Route("api")]
public class MoviesController : ControllerBase
{
    private readonly HttpClient _httpClient;
    private readonly string _apiKey;

    public MoviesController()
    {
        _httpClient = new HttpClient();
        _apiKey = Env.GetString("TMDB_API_KEY");
    }

    [HttpGet("search")]
    public async Task<IActionResult> Search([FromQuery] string query)
    {
        if (string.IsNullOrWhiteSpace(query))
            return BadRequest(new { message = "Query parameter is required" });

        var url = $"https://api.themoviedb.org/3/search/movie?api_key={_apiKey}&language=ru-RU&query={Uri.EscapeDataString(query)}";
        var response = await _httpClient.GetAsync(url);

        if (!response.IsSuccessStatusCode)
            return StatusCode((int)response.StatusCode, "Error fetching data from TMDB");

        var content = await response.Content.ReadAsStringAsync();
        return Content(content, "application/json");
    }

    [HttpGet("popular")]
    public async Task<IActionResult> GetPopular([FromQuery] int page = 1)
    {
        var url = $"https://api.themoviedb.org/3/movie/popular?api_key={_apiKey}&language=ru-RU&page={page}";
        var response = await _httpClient.GetAsync(url);

        if (!response.IsSuccessStatusCode)
            return StatusCode((int)response.StatusCode, "Error fetching data from TMDB");

        var content = await response.Content.ReadAsStringAsync();
        return Content(content, "application/json");
    }
}
