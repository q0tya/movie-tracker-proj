using System.Text.RegularExpressions;
using MovieTracker.Backend.DTOs;
using MovieTracker.Backend.Interfaces;
using MovieTracker.Backend.Models;

namespace MovieTracker.Backend.Services;

public class AuthService : IAuthService
{
    private readonly IUserRepository _repository;

    public AuthService(IUserRepository repository)
    {
        _repository = repository;
    }

    public async Task<(bool success, string message, AuthResponseDto? user)> RegisterAsync(RegisterRequestDto request)
    {
        // 1. Validation
        if (string.IsNullOrWhiteSpace(request.Nickname))
            return (false, "Никнейм не может быть пустым", null);

        if (request.Password.Length < 8)
            return (false, "Пароль должен содержать минимум 8 символов", null);

        if (!Regex.IsMatch(request.Password, @"[A-Z]"))
            return (false, "Пароль должен содержать хотя бы одну заглавную букву", null);

        if (!Regex.IsMatch(request.Password, @"[a-z]"))
            return (false, "Пароль должен содержать хотя бы одну строчную букву", null);

        if (!Regex.IsMatch(request.Password, @"[0-9]"))
            return (false, "Пароль должен содержать хотя бы одну цифру", null);

        if (!Regex.IsMatch(request.Password, @"[!@#$%^&*()_+\-=\[\]{};':""\\|,.<>\/?]"))
            return (false, "Пароль должен содержать хотя бы один спецсимвол (!@#$%^&* и т.д.)", null);

        if (await _repository.ExistsAsync(request.Nickname))
            return (false, "Пользователь с таким никнеймом уже существует", null);

        // 2. Creation
        var user = new User
        {
            Nickname = request.Nickname,
            PasswordHash = BCrypt.Net.BCrypt.HashPassword(request.Password),
            CreatedAt = DateTime.UtcNow
        };

        var createdUser = await _repository.AddAsync(user);

        return (true, "Пользователь успешно зарегистрирован", MapToDto(createdUser));
    }

    public async Task<(bool success, string message, AuthResponseDto? user)> LoginAsync(LoginRequestDto request)
    {
        var user = await _repository.GetByNicknameAsync(request.Nickname);

        if (user == null || !BCrypt.Net.BCrypt.Verify(request.Password, user.PasswordHash))
        {
            return (false, "Неверный никнейм или пароль", null);
        }

        return (true, "Авторизация успешна", MapToDto(user));
    }

    public async Task<AuthResponseDto?> GetUserAsync(int userId)
    {
        var user = await _repository.GetByIdAsync(userId);
        return user == null ? null : MapToDto(user);
    }

    private static AuthResponseDto MapToDto(User user)
    {
        return new AuthResponseDto
        {
            Id = user.Id,
            Nickname = user.Nickname,
            CreatedAt = user.CreatedAt
        };
    }
}
