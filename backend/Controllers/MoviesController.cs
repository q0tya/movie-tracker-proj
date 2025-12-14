using Microsoft.AspNetCore.Mvc;
using MovieTracker.Backend.Interfaces;

namespace MovieTracker.Backend.Controllers;

[ApiController]
[Route("api")]
public class MoviesController : ControllerBase
{
    private readonly ITmdbService _tmdbService;

    public MoviesController(ITmdbService tmdbService)
    {
        _tmdbService = tmdbService;
    }

    [HttpGet("search")]
    public async Task<IActionResult> Search([FromQuery] string query)
    {
        try
        {
            var content = await _tmdbService.SearchMoviesAsync(query);
            return Content(content, "application/json");
        }
        catch (ArgumentException ex)
        {
             return BadRequest(new { message = ex.Message });
        }
        catch (Exception)
        {
            return StatusCode(500, "Error fetching data from TMDB");
        }
    }

    [HttpGet("popular")]
    public async Task<IActionResult> GetPopular([FromQuery] int page = 1)
    {
        try
        {
            var content = await _tmdbService.GetPopularMoviesAsync(page);
            return Content(content, "application/json");
        }
        catch (Exception)
        {
             return StatusCode(500, "Error fetching data from TMDB");
        }
    }
}
