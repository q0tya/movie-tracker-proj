using DotNetEnv;
using Microsoft.AspNetCore.Authentication;
using Microsoft.EntityFrameworkCore;
using Microsoft.OpenApi.Models;
using MovieTracker.Backend.Authentication;
using MovieTracker.Backend.Data;
using MovieTracker.Backend.Interfaces;
using MovieTracker.Backend.Repositories;
using MovieTracker.Backend.Services;
using MovieTracker.Backend.Services.Sorters;

var builder = WebApplication.CreateBuilder(args);

// Загрузка переменных окружения из .env
Env.Load();

Console.WriteLine($"DEBUG: PGHOST={Env.GetString("PGHOST")}");
Console.WriteLine($"DEBUG: PGDATABASE={Env.GetString("PGDATABASE")}");

if (string.IsNullOrEmpty(Env.GetString("PGHOST")))
{
    Console.WriteLine("ERROR: .env file not loaded! Check file path.");
}

// Подключение к PostgreSQL
var connectionString = $"Host={Env.GetString("PGHOST")};Port={Env.GetString("PGPORT")};Database={Env.GetString("PGDATABASE")};Username={Env.GetString("PGUSER")};Password={Env.GetString("PGPASSWORD")}";

// Регистрируем строку подключения в конфигурации для SqlTrackerRepository
builder.Configuration["ConnectionStrings:DefaultConnection"] = connectionString;

builder.Services.AddDbContext<AppDbContext>(options =>
    options.UseNpgsql(connectionString));

// --- РЕГИСТРАЦИЯ ЗАВИСИМОСТЕЙ (DI) ---

// 1. Репозитории
builder.Services.AddScoped<IUserRepository, EfUserRepository>();

// Используем EfTrackerRepository по умолчанию для Лабы 5 (EF)
// Если нужно протестировать Лабу 4 (SQL) - поменять коменты местами EfTrackerRepository и SqlTrackerRepository
builder.Services.AddScoped<ITrackerRepository, EfTrackerRepository>();
// builder.Services.AddScoped<ITrackerRepository, SqlTrackerRepository>();

// 2. Сервисы
builder.Services.AddScoped<IAuthService, AuthService>();
builder.Services.AddScoped<ITrackerService, TrackerService>();
builder.Services.AddHttpClient<ITmdbService, TmdbService>();

// Sorters (Strategy Pattern)
builder.Services.AddScoped<ITrackerSorter, RatingSorter>();
builder.Services.AddScoped<ITrackerSorter, DateSorter>();
builder.Services.AddScoped<ITrackerSorter, DefaultSorter>();

// CORS для фронтенда
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowFrontend", policy =>
    {
        policy.WithOrigins("http://localhost:5173")
              .AllowAnyMethod()
              .AllowAnyHeader();
    });
});

// Basic Authentication
builder.Services.AddAuthentication("BasicAuthentication")
    .AddScheme<AuthenticationSchemeOptions, BasicAuthenticationHandler>("BasicAuthentication", null);

// JSON в snake_case для совместимости с фронтом
builder.Services.AddControllers()
    .AddJsonOptions(options =>
    {
        options.JsonSerializerOptions.PropertyNamingPolicy = System.Text.Json.JsonNamingPolicy.SnakeCaseLower;
    });

builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen(c =>
{
    c.SwaggerDoc("v1", new OpenApiInfo { Title = "MovieTracker API", Version = "v1" });
    c.AddSecurityDefinition("Basic", new OpenApiSecurityScheme
    {
        Name = "Authorization",
        Type = SecuritySchemeType.Http,
        Scheme = "basic",
        In = ParameterLocation.Header,
        Description = "Basic Authorization header."
    });
    c.AddSecurityRequirement(new OpenApiSecurityRequirement
    {
        {
            new OpenApiSecurityScheme
            {
                Reference = new OpenApiReference
                {
                    Type = ReferenceType.SecurityScheme,
                    Id = "Basic"
                }
            },
            new string[] {}
        }
    });
});

var app = builder.Build();

if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseCors("AllowFrontend");

app.UseAuthentication();
app.UseAuthorization();

app.MapControllers();

app.Run();
