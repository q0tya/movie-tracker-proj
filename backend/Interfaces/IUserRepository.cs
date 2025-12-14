using MovieTracker.Backend.Models;

namespace MovieTracker.Backend.Interfaces;

public interface IUserRepository
{
    Task<User?> GetByNicknameAsync(string nickname);
    Task<User?> GetByIdAsync(int id);
    Task<User> AddAsync(User user);
    Task<bool> ExistsAsync(string nickname);
}
