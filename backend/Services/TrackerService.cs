using MovieTracker.Backend.Common;
using MovieTracker.Backend.DTOs;
using MovieTracker.Backend.Interfaces;
using MovieTracker.Backend.Models;
using MovieTracker.Backend.Services.Sorters;

namespace MovieTracker.Backend.Services;

public class TrackerService : ITrackerService
{
    private readonly ITrackerRepository _repository;
    private readonly IEnumerable<ITrackerSorter> _sorters;

    public TrackerService(ITrackerRepository repository, IEnumerable<ITrackerSorter> sorters)
    {
        _repository = repository;
        _sorters = sorters;
    }

    public async Task<Result<List<TrackerItem>>> GetItemsAsync(int userId, string? status, string? sortBy)
    {
        var items = await _repository.GetAllAsync(userId);

        if (!string.IsNullOrEmpty(status))
        {
            items = items.Where(t => t.Status == status).ToList();
        }

        var sorter = _sorters.FirstOrDefault(s => s.CanSort(sortBy)) 
                     ?? _sorters.First(s => s is DefaultSorter);

        items = sorter.Sort(items);

        return Result<List<TrackerItem>>.Success(items);
    }

    public async Task<Result<TrackerItem>> AddItemAsync(int userId, TrackerItemDto dto)
    {
        if (await _repository.ExistsAsync(userId, dto.MovieId))
        {
            return Result<TrackerItem>.Failure("Фильм уже добавлен");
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
        return Result<TrackerItem>.Success(addedItem, "Фильм успешно добавлен в трекер");
    }

    public async Task<Result<TrackerItem>> UpdateItemAsync(int id, int userId, UpdateTrackerItemDto dto)
    {
        var item = await _repository.GetByIdAsync(id, userId);
        if (item == null)
        {
            return Result<TrackerItem>.Failure("Фильм не найден");
        }

        if (dto.Status != null)
        {
            await _repository.UpdateStatusAsync(id, userId, dto.Status);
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

        return Result<TrackerItem>.Success(item, "Фильм успешно обновлён");
    }

    public async Task<Result> DeleteItemAsync(int id, int userId)
    {
        var item = await _repository.GetByIdAsync(id, userId);
        if (item == null)
        {
            return Result.Failure("Фильм не найден");
        }

        await _repository.DeleteAsync(id, userId);
        return Result.Success("Фильм успешно удалён из трекера");
    }

    public async Task<(int watchedCount, double averageRating)> GetStatsAsync(int userId)
    {
        var items = await _repository.GetAllAsync(userId);

        var watchedCount = items.Count(t => t.Status == "watched");
        var averageRating = items.Where(t => t.UserRating.HasValue).Average(t => (double?)t.UserRating) ?? 0;

        return (watchedCount, Math.Round(averageRating, 1));
    }
}
