using MovieTracker.Backend.DTOs;
using MovieTracker.Backend.Models;

namespace MovieTracker.Backend.Interfaces;

public interface IAuthService
{
    Task<(bool success, string message, AuthResponseDto? user)> RegisterAsync(RegisterRequestDto request);
    Task<(bool success, string message, AuthResponseDto? user)> LoginAsync(LoginRequestDto request);
    Task<AuthResponseDto?> GetUserAsync(int userId);
}
