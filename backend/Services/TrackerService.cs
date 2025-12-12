using MovieTracker.Backend.DTOs;
using MovieTracker.Backend.Interfaces;
using MovieTracker.Backend.Models;

namespace MovieTracker.Backend.Services;

public class TrackerService
{
    private readonly ITrackerRepository _repository;

    public TrackerService(ITrackerRepository repository)
    {
        _repository = repository;
    }

    public async Task<List<TrackerItem>> GetItemsAsync(int userId, string? status, string? sortBy)
    {
        var items = await _repository.GetAllAsync(userId);

        if (!string.IsNullOrEmpty(status))
        {
            items = items.Where(t => t.Status == status).ToList();
        }

        return sortBy switch
        {
            "rating" => items.OrderByDescending(t => t.UserRating).ToList(),
            "date" => items.OrderByDescending(t => t.CreatedAt).ToList(),
            _ => items.OrderByDescending(t => t.CreatedAt).ToList()
        };
    }

    public async Task<(bool success, string message, TrackerItem? item)> AddItemAsync(int userId, TrackerItemDto dto)
    {
        if (await _repository.ExistsAsync(userId, dto.MovieId))
        {
            return (false, "Фильм уже добавлен", null);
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
            UserNote = dto.UserNote
        };

        var addedItem = await _repository.AddAsync(item);
        return (true, "Фильм успешно добавлен в трекер", addedItem);
    }

    public async Task<(bool success, string message, TrackerItem? item)> UpdateItemAsync(int id, int userId, UpdateTrackerItemDto dto)
    {
        var item = await _repository.GetByIdAsync(id, userId);
        if (item == null)
        {
            return (false, "Фильм не найден", null);
        }

        if (dto.Status != null)
        {
            await _repository.UpdateStatusAsync(id, userId, dto.Status);
            // Обновляем объект в памяти для возврата
            item.Status = dto.Status;
        }

        bool needsUpdate = false;
        if (dto.UserRating.HasValue)
        {
            item.UserRating = dto.UserRating.Value;
            needsUpdate = true;
        }

        if (dto.UserNote != null)
        {
            item.UserNote = dto.UserNote;
            needsUpdate = true;
        }

        if (needsUpdate)
        {
            await _repository.UpdateAsync(item);
        }

        return (true, "Фильм успешно обновлён", item);
    }

    public async Task<(bool success, string message)> DeleteItemAsync(int id, int userId)
    {
        var item = await _repository.GetByIdAsync(id, userId);
        if (item == null)
        {
            return (false, "Фильм не найден");
        }

        await _repository.DeleteAsync(id, userId);
        return (true, "Фильм успешно удалён из трекера");
    }

    public async Task<(int watchedCount, double averageRating)> GetStatsAsync(int userId)
    {
        var items = await _repository.GetAllAsync(userId);

        var watchedCount = items.Count(t => t.Status == "watched");
        var averageRating = items.Where(t => t.UserRating.HasValue).Average(t => (double?)t.UserRating) ?? 0;

        return (watchedCount, Math.Round(averageRating, 1));
    }
}
