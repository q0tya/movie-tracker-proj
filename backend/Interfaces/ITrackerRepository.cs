using MovieTracker.Backend.Models;

namespace MovieTracker.Backend.Interfaces;

public interface ITrackerRepository
{
    Task<List<TrackerItem>> GetAllAsync(int userId);
    Task<TrackerItem?> GetByIdAsync(int id, int userId);
    Task<TrackerItem> AddAsync(TrackerItem item);
    Task UpdateAsync(TrackerItem item);
    Task DeleteAsync(int id, int userId);
    Task<bool> ExistsAsync(int userId, int movieId);
    Task UpdateStatusAsync(int id, int userId, string status);
}
