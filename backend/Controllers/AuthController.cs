using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using MovieTracker.Backend.DTOs;
using MovieTracker.Backend.Interfaces;
using System.Security.Claims;

namespace MovieTracker.Backend.Controllers;

[ApiController]
[Route("api")]
public class AuthController : ControllerBase
{
    private readonly IAuthService _authService;

    public AuthController(IAuthService authService)
    {
        _authService = authService;
    }

    [HttpPost("register")]
    public async Task<IActionResult> Register([FromBody] RegisterRequestDto request)
    {
        var (success, message, user) = await _authService.RegisterAsync(request);

        if (!success)
        {
            return BadRequest(new { message });
        }

        return Ok(new
        {
            message,
            user
        });
    }

    [HttpPost("login")]
    public async Task<IActionResult> Login([FromBody] LoginRequestDto request)
    {
        var (success, message, user) = await _authService.LoginAsync(request);

        if (!success)
        {
            return Unauthorized(new { message });
        }

        return Ok(new
        {
            message,
            user
        });
    }

    [Authorize]
    [HttpGet("user")]
    public async Task<IActionResult> GetCurrentUser()
    {
        var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier);
        if (userIdClaim == null)
        {
            return Unauthorized(new { message = "Не авторизован" });
        }

        if (!int.TryParse(userIdClaim.Value, out int userId))
        {
             return Unauthorized(new { message = "Invalid User ID" });
        }

        var user = await _authService.GetUserAsync(userId);

        if (user == null)
        {
            return NotFound(new { message = "Пользователь не найден" });
        }

        return Ok(new { user });
    }
}
