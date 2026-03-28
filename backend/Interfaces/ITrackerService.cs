using MovieTracker.Backend.Common;
using MovieTracker.Backend.DTOs;
using MovieTracker.Backend.Models;

namespace MovieTracker.Backend.Interfaces;

public interface ITrackerService
{
    Task<Result<List<TrackerItem>>> GetItemsAsync(int userId, string? status, string? sortBy);
    Task<Result<TrackerItem>> AddItemAsync(int userId, TrackerItemDto dto);
    Task<Result<TrackerItem>> UpdateItemAsync(int id, int userId, UpdateTrackerItemDto dto);
    Task<Result> DeleteItemAsync(int id, int userId);
    Task<(int watchedCount, double averageRating)> GetStatsAsync(int userId); // Stats is simple enough
}
