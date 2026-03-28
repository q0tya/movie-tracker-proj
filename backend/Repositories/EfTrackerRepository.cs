using Microsoft.EntityFrameworkCore;
using MovieTracker.Backend.Data;
using MovieTracker.Backend.Interfaces;
using MovieTracker.Backend.Models;

namespace MovieTracker.Backend.Repositories;

public class EfTrackerRepository : ITrackerRepository
{
    private readonly AppDbContext _context;

    public EfTrackerRepository(AppDbContext context)
    {
        _context = context;
    }

    public async Task<List<TrackerItem>> GetAllAsync(int userId)
    {
        return await _context.TrackerItems
            .Where(t => t.UserId == userId)
            .ToListAsync();
    }

    public async Task<TrackerItem?> GetByIdAsync(int id, int userId)
    {
        return await _context.TrackerItems
            .FirstOrDefaultAsync(t => t.Id == id && t.UserId == userId);
    }

    public async Task<TrackerItem> AddAsync(TrackerItem item)
    {
        item.CreatedAt = DateTime.UtcNow;
        _context.TrackerItems.Add(item);
        await _context.SaveChangesAsync();
        return item;
    }

    public async Task UpdateAsync(TrackerItem item)
    {
        _context.TrackerItems.Update(item);
        await _context.SaveChangesAsync();
    }

    public async Task DeleteAsync(int id, int userId)
    {
        var item = await GetByIdAsync(id, userId);
        if (item != null)
        {
            _context.TrackerItems.Remove(item);
            await _context.SaveChangesAsync();
        }
    }

    public async Task<bool> ExistsAsync(int userId, int movieId)
    {
        return await _context.TrackerItems
            .AnyAsync(t => t.UserId == userId && t.MovieId == movieId);
    }

    public async Task UpdateStatusAsync(int id, int userId, string status)
    {
        // Для Лабы 5 (EF) обновляем через сущность
        var item = await GetByIdAsync(id, userId);
        if (item != null)
        {
            item.Status = status;
            await _context.SaveChangesAsync();
        }
    }
}