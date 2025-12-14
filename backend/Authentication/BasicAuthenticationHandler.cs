using System.Net.Http.Headers;
using System.Security.Claims;
using System.Text;
using System.Text.Encodings.Web;
using Microsoft.AspNetCore.Authentication;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Options;
using MovieTracker.Backend.Interfaces;
using MovieTracker.Backend.Models;

namespace MovieTracker.Backend.Authentication;

public class BasicAuthenticationHandler : AuthenticationHandler<AuthenticationSchemeOptions>
{
    private readonly IUserRepository _repository;
    private readonly ILogger<BasicAuthenticationHandler> _logger;

    public BasicAuthenticationHandler(
        IOptionsMonitor<AuthenticationSchemeOptions> options,
        ILoggerFactory logger,
        UrlEncoder encoder,
        IUserRepository repository)
        : base(options, logger, encoder)
    {
        _repository = repository;
        _logger = logger.CreateLogger<BasicAuthenticationHandler>();
    }

    protected override async Task<AuthenticateResult> HandleAuthenticateAsync()
    {
        if (!Request.Headers.ContainsKey("Authorization"))
            return AuthenticateResult.Fail("Missing Authorization Header");

        try
        {
            var authHeaderValue = Request.Headers["Authorization"].ToString();
            if (string.IsNullOrEmpty(authHeaderValue))
                return AuthenticateResult.Fail("Empty Authorization Header");

            var authHeader = AuthenticationHeaderValue.Parse(authHeaderValue);

            if (authHeader.Parameter == null)
                return AuthenticateResult.Fail("Invalid Authorization Header Parameter");

            var credentialBytes = Convert.FromBase64String(authHeader.Parameter);
            var credentials = Encoding.UTF8.GetString(credentialBytes).Split(new[] { ':' }, 2);
            var username = credentials[0];
            var password = credentials[1];

            _logger.LogInformation($"Attempting login for user: {username}");

            User? user = await _repository.GetByNicknameAsync(username);

            if (user == null)
            {
                _logger.LogWarning($"User not found: {username}");
                return AuthenticateResult.Fail("Invalid Username or Password");
            }

            if (!BCrypt.Net.BCrypt.Verify(password, user.PasswordHash))
            {
                _logger.LogWarning($"Invalid password for user: {username}");
                return AuthenticateResult.Fail("Invalid Username or Password");
            }

            var claims = new[] {
                new Claim(ClaimTypes.NameIdentifier, user.Id.ToString()),
                new Claim(ClaimTypes.Name, user.Nickname),
            };
            var identity = new ClaimsIdentity(claims, Scheme.Name);
            var principal = new ClaimsPrincipal(identity);
            var ticket = new AuthenticationTicket(principal, Scheme.Name);

            return AuthenticateResult.Success(ticket);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Authentication failed due to an exception");
            return AuthenticateResult.Fail($"Authentication logic failed: {ex.Message}");
        }
    }
}
