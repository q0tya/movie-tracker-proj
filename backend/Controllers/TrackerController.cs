using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using MovieTracker.Backend.DTOs;
using MovieTracker.Backend.Services;

namespace MovieTracker.Backend.Controllers;

[Authorize]
[ApiController]
[Route("api/tracker")]
public class TrackerController : ControllerBase
{
    private readonly TrackerService _service;

    public TrackerController(TrackerService service)
    {
        _service = service;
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
        var items = await _service.GetItemsAsync(userId, status, sortBy);
        return Ok(new { movies = items });
    }

    // Добавить фильм в трекер
    [HttpPost]
    public async Task<IActionResult> AddTrackerItem([FromBody] TrackerItemDto dto)
    {
        var userId = GetUserId();
        var (success, message, item) = await _service.AddItemAsync(userId, dto);

        if (!success)
        {
            return BadRequest(new { message });
        }

        return Ok(new { message, movie = item });
    }

    // Обновить статус/рейтинг фильма
    [HttpPatch("{id}")]
    public async Task<IActionResult> UpdateTrackerItem(int id, [FromBody] UpdateTrackerItemDto dto)
    {
        var userId = GetUserId();
        var (success, message, item) = await _service.UpdateItemAsync(id, userId, dto);

        if (!success)
        {
            return NotFound(new { message });
        }

        return Ok(new { message, movie = item });
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> DeleteTrackerItem(int id)
    {
        var userId = GetUserId();
        var (success, message) = await _service.DeleteItemAsync(id, userId);

        if (!success)
        {
            return NotFound(new { message });
        }

        return Ok(new { message });
    }

    [HttpGet("stats")]
    public async Task<IActionResult> GetStats()
    {
        var userId = GetUserId();
        var (watchedCount, averageRating) = await _service.GetStatsAsync(userId);

        return Ok(new
        {
            watchedCount,
            averageRating
        });
    }
}