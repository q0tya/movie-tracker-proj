using Microsoft.EntityFrameworkCore;
using MovieTracker.Backend.Data;
using MovieTracker.Backend.Interfaces;
using MovieTracker.Backend.Models;

namespace MovieTracker.Backend.Repositories;

public class EfUserRepository : IUserRepository
{
    private readonly AppDbContext _context;

    public EfUserRepository(AppDbContext context)
    {
        _context = context;
    }

    public async Task<User?> GetByNicknameAsync(string nickname)
    {
        return await _context.Users.SingleOrDefaultAsync(u => u.Nickname == nickname);
    }

    public async Task<User?> GetByIdAsync(int id)
    {
        return await _context.Users.FindAsync(id);
    }

    public async Task<User> AddAsync(User user)
    {
        _context.Users.Add(user);
        await _context.SaveChangesAsync();
        return user;
    }

    public async Task<bool> ExistsAsync(string nickname)
    {
        return await _context.Users.AnyAsync(u => u.Nickname == nickname);
    }
}
