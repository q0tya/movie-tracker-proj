using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using MovieTracker.Backend.DTOs;
using MovieTracker.Backend.Interfaces;

namespace MovieTracker.Backend.Controllers;

[Authorize]
[ApiController]
[Route("api/tracker")]
public class TrackerController : ControllerBase
{
    private readonly ITrackerService _service;

    public TrackerController(ITrackerService service)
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
        var result = await _service.GetItemsAsync(userId, status, sortBy);
        
        // Even if empty, it's a success
        return Ok(new { movies = result.Data });
    }

    // Добавить фильм в трекер
    [HttpPost]
    public async Task<IActionResult> AddTrackerItem([FromBody] TrackerItemDto dto)
    {
        var userId = GetUserId();
        var result = await _service.AddItemAsync(userId, dto);

        if (!result.IsSuccess)
        {
            return BadRequest(new { message = result.Message });
        }

        return Ok(new { message = result.Message, movie = result.Data });
    }

    // Обновить статус/рейтинг фильма
    [HttpPatch("{id}")]
    public async Task<IActionResult> UpdateTrackerItem(int id, [FromBody] UpdateTrackerItemDto dto)
    {
        var userId = GetUserId();
        var result = await _service.UpdateItemAsync(id, userId, dto);

        if (!result.IsSuccess)
        {
            return NotFound(new { message = result.Message });
        }

        return Ok(new { message = result.Message, movie = result.Data });
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> DeleteTrackerItem(int id)
    {
        var userId = GetUserId();
        var result = await _service.DeleteItemAsync(id, userId);

        if (!result.IsSuccess)
        {
            return NotFound(new { message = result.Message });
        }

        return Ok(new { message = result.Message });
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