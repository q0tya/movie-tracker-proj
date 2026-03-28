using MovieTracker.Backend.Interfaces;
using MovieTracker.Backend.Models;

namespace MovieTracker.Backend.Repositories;

public class MockTrackerRepository : ITrackerRepository
{
    // Статический список для имитации базы данных в памяти
    private static readonly List<TrackerItem> _items = new();
    private static int _currentId = 1;

    public Task<List<TrackerItem>> GetAllAsync(int userId)
    {
        return Task.FromResult(_items.Where(i => i.UserId == userId).ToList());
    }

    public Task<TrackerItem?> GetByIdAsync(int id, int userId)
    {
        var item = _items.FirstOrDefault(i => i.Id == id && i.UserId == userId);
        return Task.FromResult(item);
    }

    public Task<TrackerItem> AddAsync(TrackerItem item)
    {
        item.Id = _currentId++;
        item.CreatedAt = DateTime.UtcNow;
        _items.Add(item);
        return Task.FromResult(item);
    }

    public Task UpdateAsync(TrackerItem item)
    {
        var existingItem = _items.FirstOrDefault(i => i.Id == item.Id && i.UserId == item.UserId);
        if (existingItem != null)
        {
            // Обновляем поля
            existingItem.Status = item.Status;
            existingItem.UserRating = item.UserRating;
            existingItem.UserNote = item.UserNote;
            existingItem.VoteAverage = item.VoteAverage;
            // Остальные поля по необходимости...
        }
        return Task.CompletedTask;
    }

    public Task DeleteAsync(int id, int userId)
    {
        var item = _items.FirstOrDefault(i => i.Id == id && i.UserId == userId);
        if (item != null)
        {
            _items.Remove(item);
        }
        return Task.CompletedTask;
    }

    public Task<bool> ExistsAsync(int userId, int movieId)
    {
        return Task.FromResult(_items.Any(i => i.UserId == userId && i.MovieId == movieId));
    }

    public Task UpdateStatusAsync(int id, int userId, string status)
    {
        var item = _items.FirstOrDefault(i => i.Id == id && i.UserId == userId);
        if (item != null)
        {
            item.Status = status;
        }
        return Task.CompletedTask;
    }
}