using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using MovieTracker.Backend.Data;
using MovieTracker.Backend.Models;

namespace MovieTracker.Backend.Controllers;

[Authorize]
[ApiController]
[Route("api/tracker")]
public class TrackerController : ControllerBase
{
    private readonly AppDbContext _context;

    public TrackerController(AppDbContext context)
    {
        _context = context;
    }

    private int GetUserId()
    {
        return int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)!.Value);
    }

    // Получить все фильмы пользователя с фильтрацией и сортировкой
    [HttpGet]
    public async Task<IActionResult> GetTrackerItems([FromQuery] string? status, [FromQuery] string? sortBy)
    {
        var userId = GetUserId();
        var query = _context.TrackerItems.Where(t => t.UserId == userId);

        // Фильтр по статусу
        if (!string.IsNullOrEmpty(status))
        {
            query = query.Where(t => t.Status == status);
        }

        // Сортировка
        query = sortBy switch
        {
            "rating" => query.OrderByDescending(t => t.UserRating),
            "date" => query.OrderByDescending(t => t.CreatedAt),
            _ => query.OrderByDescending(t => t.CreatedAt)
        };

        var items = await query.ToListAsync();
        return Ok(new { movies = items });
    }

    // Добавить фильм в трекер
    [HttpPost]
    public async Task<IActionResult> AddTrackerItem([FromBody] TrackerItemDto dto)
    {
        var userId = GetUserId();

        if (await _context.TrackerItems.AnyAsync(t => t.UserId == userId && t.MovieId == dto.MovieId))
        {
            return BadRequest(new { message = "Фильм уже добавлен" });
        }

        var item = new TrackerItem
        {
            UserId = userId,
            MovieId = dto.MovieId,
            Title = dto.Title,
            PosterPath = dto.PosterPath,
            ReleaseDate = dto.ReleaseDate,
            VoteAverage = dto.VoteAverage,
            Overview = dto.Overview,
            BackdropPath = dto.BackdropPath,
            OriginalLanguage = dto.OriginalLanguage,
            Status = dto.Status ?? "wishlist",
            UserRating = dto.UserRating,
            UserNote = dto.UserNote,
            CreatedAt = DateTime.UtcNow
        };

        _context.TrackerItems.Add(item);
        await _context.SaveChangesAsync();

        return Ok(new { message = "Фильм успешно добавлен в трекер", movie = item });
    }

    // Обновить статус/рейтинг фильма
    [HttpPatch("{id}")]
    public async Task<IActionResult> UpdateTrackerItem(int id, [FromBody] UpdateTrackerItemDto dto)
    {
        var userId = GetUserId();
        var item = await _context.TrackerItems.FirstOrDefaultAsync(t => t.Id == id && t.UserId == userId);

        if (item == null)
            return NotFound(new { message = "Фильм не найден" });

        // Обновление статуса через Raw SQL (требование лабы)
        if (dto.Status != null)
        {
            await _context.Database.ExecuteSqlInterpolatedAsync(
                $"UPDATE tracker SET status = {dto.Status} WHERE id = {id} AND user_id = {userId}");
            
            await _context.Entry(item).ReloadAsync();
        }

        if (dto.UserRating.HasValue)
        {
            item.UserRating = dto.UserRating.Value;
            await _context.SaveChangesAsync();
        }
        
        if (dto.UserNote != null)
        {
            item.UserNote = dto.UserNote;
            await _context.SaveChangesAsync();
        }

        return Ok(new { message = "Фильм успешно обновлён", movie = item });
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> DeleteTrackerItem(int id)
    {
        var userId = GetUserId();
        var item = await _context.TrackerItems.FirstOrDefaultAsync(t => t.Id == id && t.UserId == userId);

        if (item == null)
            return NotFound(new { message = "Фильм не найден" });

        _context.TrackerItems.Remove(item);
        await _context.SaveChangesAsync();

        return Ok(new { message = "Фильм успешно удалён из трекера" });
    }

    [HttpGet("stats")]
    public async Task<IActionResult> GetStats()
    {
        var userId = GetUserId();
        var items = await _context.TrackerItems.Where(t => t.UserId == userId).ToListAsync();

        var watchedCount = items.Count(t => t.Status == "watched");
        var averageRating = items.Where(t => t.UserRating.HasValue).Average(t => (double?)t.UserRating) ?? 0;
        
        return Ok(new
        {
            watchedCount,
            averageRating = Math.Round(averageRating, 1)
        });
    }
}

public class TrackerItemDto
{
    public int MovieId { get; set; }
    public string Title { get; set; } = string.Empty;
    public string? PosterPath { get; set; }
    public string? ReleaseDate { get; set; }
    public decimal? VoteAverage { get; set; }
    public string? Overview { get; set; }
    public string? BackdropPath { get; set; }
    public string? OriginalLanguage { get; set; }
    public string? Status { get; set; }
    public int? UserRating { get; set; }
    public string? UserNote { get; set; }
}

public class UpdateTrackerItemDto
{
    public string? Status { get; set; }
    public int? UserRating { get; set; }
    public string? UserNote { get; set; }
}
