using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using MovieTracker.Backend.Data;
using MovieTracker.Backend.Models;

namespace MovieTracker.Backend.Controllers;

[ApiController]
[Route("api")]
public class AuthController : ControllerBase
{
    private readonly AppDbContext _context;

    public AuthController(AppDbContext context)
    {
        _context = context;
    }

    [HttpPost("register")]
    public async Task<IActionResult> Register([FromBody] RegisterRequest request)
    {
        // Валидация никнейма
        if (string.IsNullOrWhiteSpace(request.Nickname))
        {
            return BadRequest(new { message = "Никнейм не может быть пустым" });
        }

        // Валидация пароля по стандартам безопасности
        if (request.Password.Length < 8)
        {
            return BadRequest(new { message = "Пароль должен содержать минимум 8 символов" });
        }

        if (!System.Text.RegularExpressions.Regex.IsMatch(request.Password, @"[A-Z]"))
        {
            return BadRequest(new { message = "Пароль должен содержать хотя бы одну заглавную букву" });
        }

        if (!System.Text.RegularExpressions.Regex.IsMatch(request.Password, @"[a-z]"))
        {
            return BadRequest(new { message = "Пароль должен содержать хотя бы одну строчную букву" });
        }

        if (!System.Text.RegularExpressions.Regex.IsMatch(request.Password, @"[0-9]"))
        {
            return BadRequest(new { message = "Пароль должен содержать хотя бы одну цифру" });
        }

        if (!System.Text.RegularExpressions.Regex.IsMatch(request.Password, @"[!@#$%^&*()_+\-=\[\]{};':""\\|,.<>\/?]"))
        {
            return BadRequest(new { message = "Пароль должен содержать хотя бы один спецсимвол (!@#$%^&* и т.д.)" });
        }

        // Проверка на существующего пользователя
        if (await _context.Users.AnyAsync(u => u.Nickname == request.Nickname))
        {
            return BadRequest(new { message = "Пользователь с таким никнеймом уже существует" });
        }

        var user = new User
        {
            Nickname = request.Nickname,
            PasswordHash = BCrypt.Net.BCrypt.HashPassword(request.Password),
            CreatedAt = DateTime.UtcNow
        };

        _context.Users.Add(user);
        await _context.SaveChangesAsync();

        return Ok(new
        {
            message = "Пользователь успешно зарегистрирован",
            user = new { user.Id, user.Nickname, user.CreatedAt }
        });
    }

    [HttpPost("login")]
    public async Task<IActionResult> Login([FromBody] LoginRequest request)
    {
        var user = await _context.Users.SingleOrDefaultAsync(u => u.Nickname == request.Nickname);

        if (user == null || !BCrypt.Net.BCrypt.Verify(request.Password, user.PasswordHash))
        {
            return Unauthorized(new { message = "Неверный никнейм или пароль" });
        }

        return Ok(new
        {
            message = "Авторизация успешна",
            user = new { user.Id, user.Nickname, user.CreatedAt }
        });
    }

    [Authorize]
    [HttpGet("user")]
    public async Task<IActionResult> GetCurrentUser()
    {
        var userIdClaim = User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier);
        if (userIdClaim == null)
        {
            return Unauthorized(new { message = "Не авторизован" });
        }

        var userId = int.Parse(userIdClaim.Value);
        var user = await _context.Users.FindAsync(userId);

        if (user == null)
        {
            return NotFound(new { message = "Пользователь не найден" });
        }

        return Ok(new
        {
            user = new { user.Id, user.Nickname, user.CreatedAt }
        });
    }
}

public class RegisterRequest
{
    public string Nickname { get; set; } = string.Empty;
    public string Password { get; set; } = string.Empty;
}

public class LoginRequest
{
    public string Nickname { get; set; } = string.Empty;
    public string Password { get; set; } = string.Empty;
}
