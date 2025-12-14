using System.ComponentModel.DataAnnotations;

namespace MovieTracker.Backend.DTOs;

public class RegisterRequestDto
{
    [Required]
    public string Nickname { get; set; } = string.Empty;

    [Required]
    [MinLength(8)]
    public string Password { get; set; } = string.Empty;
}

public class LoginRequestDto
{
    [Required]
    public string Nickname { get; set; } = string.Empty;

    [Required]
    public string Password { get; set; } = string.Empty;
}

public class AuthResponseDto
{
    public int Id { get; set; }
    public string Nickname { get; set; } = string.Empty;
    public DateTime CreatedAt { get; set; }
}
