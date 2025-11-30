# 🎓 Полное объяснение Backend на C# для защиты проекта

## 📚 Содержание
1. [Общая архитектура](#общая-архитектура)
2. [Структура проекта](#структура-проекта)
3. [Program.cs - Точка входа](#programcs---точка-входа)
4. [Модели данных](#модели-данных)
5. [База данных и Entity Framework](#база-данных-и-entity-framework)
6. [Аутентификация](#аутентификация)
7. [Контроллеры](#контроллеры)
8. [Как всё работает вместе](#как-всё-работает-вместе)

---

## 🏗️ Общая архитектура

### Что такое ASP.NET Core?
**ASP.NET Core** - это фреймворк от Microsoft для создания веб-приложений и API на языке C#. Он работает по принципу **MVC** (Model-View-Controller), но для API используется только **MC** (Model-Controller).

### Основные компоненты проекта:
```
┌─────────────────────────────────────────┐
│         Браузер (Frontend)              │
│         React приложение                │
└──────────────┬──────────────────────────┘
               │ HTTP запросы
               ▼
┌─────────────────────────────────────────┐
│         ASP.NET Core Backend            │
│  ┌───────────────────────────────────┐  │
│  │    Controllers (Контроллеры)      │  │ ← Обрабатывают запросы
│  └───────────────┬───────────────────┘  │
│                  │                       │
│  ┌───────────────▼───────────────────┐  │
│  │    Models (Модели данных)         │  │ ← Описывают структуру данных
│  └───────────────┬───────────────────┘  │
│                  │                       │
│  ┌───────────────▼───────────────────┐  │
│  │  Entity Framework Core (EF Core)  │  │ ← ORM для работы с БД
│  └───────────────┬───────────────────┘  │
└──────────────────┼───────────────────────┘
                   │
                   ▼
           ┌───────────────┐
           │  PostgreSQL   │ ← База данных
           │   Database    │
           └───────────────┘
```

---

## 📁 Структура проекта

```
backend_csharp/
│
├── Program.cs                     ← Главный файл (точка входа)
├── MovieTracker.Backend.csproj    ← Конфигурация проекта
│
├── Models/                        ← Модели данных
│   ├── User.cs                    ← Модель пользователя
│   └── TrackerItem.cs             ← Модель фильма в трекере
│
├── Data/                          ← Работа с БД
│   └── AppDbContext.cs            ← Контекст EF Core
│
├── Controllers/                   ← REST API endpoints
│   ├── AuthController.cs          ← Регистрация/Логин
│   ├── MoviesController.cs        ← Поиск фильмов (TMDB)
│   └── TrackerController.cs       ← CRUD операции с трекером
│
└── Authentication/                ← Аутентификация
    └── BasicAuthenticationHandler.cs
```

---

## 🚀 Program.cs - Точка входа

### Что это?
`Program.cs` - это **главный файл**, который запускается первым при старте сервера. Здесь настраивается всё приложение.

### Разбор по частям:

#### 1️⃣ Загрузка переменных окружения (.env файл)
```csharp
Env.Load(Path.Combine(Directory.GetCurrentDirectory(), "..", "backend", ".env"));
```
**Что делает:**
- Загружает файл `.env` из папки `backend/` (там хранятся пароли от БД, API ключи)
- Это нужно, чтобы не хранить секреты в коде

**Простыми словами:** Берёт пароли и ключи из отдельного файла, чтобы их не было видно в коде на GitHub.

---

#### 2️⃣ Подключение к PostgreSQL
```csharp
var connectionString = $"Host={Env.GetString("PGHOST")};Port={Env.GetString("PGPORT")};Database={Env.GetString("PGDATABASE")};Username={Env.GetString("PGUSER")};Password={Env.GetString("PGPASSWORD")}";

builder.Services.AddDbContext<AppDbContext>(options =>
    options.UseNpgsql(connectionString));
```

**Что делает:**
- Создаёт строку подключения к PostgreSQL из переменных в `.env`
- Регистрирует `AppDbContext` - это "мост" между C# кодом и базой данных

**Простыми словами:** Говорит приложению, как подключиться к базе данных PostgreSQL.

---

#### 3️⃣ Настройка CORS (Cross-Origin Resource Sharing)
```csharp
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowFrontend", policy =>
    {
        policy.WithOrigins("http://localhost:5173")
              .AllowAnyMethod()
              .AllowAnyHeader();
    });
});
```

**Что делает:**
- Разрешает фронтенду (React, который работает на порту 5173) делать запросы к бэкенду (порт 5000)
- Без этого браузер блокирует запросы из соображений безопасности

**Простыми словами:** Позволяет React-приложению общаться с C# сервером, несмотря на то что они на разных портах.

---

#### 4️⃣ Аутентификация (Basic Auth)
```csharp
builder.Services.AddAuthentication("BasicAuthentication")
    .AddScheme<AuthenticationSchemeOptions, BasicAuthenticationHandler>("BasicAuthentication", null);
```

**Что делает:**
- Подключает Basic Authentication - метод проверки пользователя по логину/паролю
- `BasicAuthenticationHandler` - наш кастомный класс, который проверяет данные

**Простыми словами:** Настраивает проверку: "Кто ты?" перед тем как дать доступ к защищённым endpoint'ам.

---

#### 5️⃣ Регистрация контроллеров и JSON формат
```csharp
builder.Services.AddControllers()
    .AddJsonOptions(options =>
    {
        options.JsonSerializerOptions.PropertyNamingPolicy = System.Text.Json.JsonNamingPolicy.SnakeCaseLower;
    });
```

**Что делает:**
- Регистрирует все контроллеры (классы с `[ApiController]`)
- Настраивает JSON: все поля будут в `snake_case` (например, `user_id` вместо `userId`)

**Простыми словами:** Говорит серверу: "Используй все контроллеры" и "Переводи C# имена в формат snake_case для фронтенда".

---

#### 6️⃣ Swagger (документация API)
```csharp
builder.Services.AddSwaggerGen(c =>
{
    c.SwaggerDoc("v1", new OpenApiInfo { Title = "MovieTracker API", Version = "v1" });
    // ... настройки Basic Auth для Swagger
});
```

**Что делает:**
- Генерирует интерактивную документацию API
- Можно открыть в браузере: `http://localhost:5000/swagger`

**Простыми словами:** Создаёт красивую страничку, где можно посмотреть все endpoint'ы и потестировать их.

---

#### 7️⃣ Middleware Pipeline (конвейер обработки запросов)
```csharp
app.UseCors("AllowFrontend");     // 1. Проверяет CORS
app.UseAuthentication();          // 2. Проверяет аутентификацию
app.UseAuthorization();           // 3. Проверяет права доступа
app.MapControllers();             // 4. Направляет запрос в нужный контроллер
```

**Что делает:**
- Каждый HTTP запрос проходит через эти "фильтры" по порядку

**Простыми словами:** 
1. Разрешён ли запрос с этого домена? (CORS)
2. Кто ты? (Authentication)
3. Можешь ли ты это делать? (Authorization)
4. Передать в контроллер для обработки

---

## 🗃️ Модели данных

### User.cs - Модель пользователя

```csharp
[Table("users")]
public class User
{
    [Key]
    [Column("id")]
    public int Id { get; set; }

    [Required]
    [Column("nickname")]
    public string Nickname { get; set; } = string.Empty;

    [Required]
    [Column("password_hash")]
    public string PasswordHash { get; set; } = string.Empty;

    [Column("created_at")]
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}
```

**Разбор атрибутов:**
- `[Table("users")]` - эта модель соответствует таблице `users` в PostgreSQL
- `[Key]` - это первичный ключ (PRIMARY KEY)
- `[Column("id")]` - это поле соответствует колонке `id` в БД
- `[Required]` - поле обязательное для заполнения
- `public int Id { get; set; }` - свойство с геттером и сеттером

**Простыми словами:** 
Это описание таблицы `users` в виде C# класса. EF Core автоматически преобразует объекты этого класса в SQL запросы.

---

### TrackerItem.cs - Модель фильма в трекере

```csharp
[Table("tracker")]
public class TrackerItem
{
    [Key]
    [Column("id")]
    public int Id { get; set; }

    [Column("user_id")]
    public int UserId { get; set; }

    [ForeignKey("UserId")]
    public User? User { get; set; }  // Связь с пользователем

    [Required]
    [Column("movie_id")]
    public int MovieId { get; set; }

    [Required]
    [Column("title")]
    public string Title { get; set; } = string.Empty;

    [Column("poster_path")]
    public string? PosterPath { get; set; }

    [Column("release_date")]
    public string? ReleaseDate { get; set; }

    [Column("vote_average")]
    public decimal? VoteAverage { get; set; }

    [Column("overview")]
    public string? Overview { get; set; }

    [Column("backdrop_path")]
    public string? BackdropPath { get; set; }

    [Column("original_language")]
    public string? OriginalLanguage { get; set; }

    [Column("status")]
    public string Status { get; set; } = "wishlist";

    [Column("user_rating")]
    public int? UserRating { get; set; }

    [Column("user_note")]
    public string? UserNote { get; set; }

    [Column("created_at")]
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}
```

**Важные моменты:**
- `string?` - знак `?` означает, что поле может быть `null` (пустым)
- `[ForeignKey("UserId")]` - это внешний ключ, связь с таблицей `users`
- `decimal?` - десятичное число с плавающей точкой (для рейтинга)

**Простыми словами:**
Это описание фильма в трекере пользователя. Содержит всю информацию о фильме + статус просмотра + личные заметки.

---

## 💾 База данных и Entity Framework

### AppDbContext.cs - Контекст базы данных

```csharp
public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options)
    {
    }

    public DbSet<User> Users { get; set; }
    public DbSet<TrackerItem> TrackerItems { get; set; }

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<User>()
            .HasIndex(u => u.Nickname)
            .IsUnique();
    }
}
```

**Что такое DbContext?**
- Это "мост" между C# кодом и базой данных
- `DbSet<User>` - это "набор" всех пользователей (таблица users)
- `DbSet<TrackerItem>` - это "набор" всех фильмов (таблица tracker)

**Что делает `OnModelCreating`?**
- Настраивает индекс на поле `Nickname` (для быстрого поиска)
- `IsUnique()` - гарантирует, что никакие два пользователя не могут иметь одинаковый nickname

**Простыми словами:**
Это главный класс для работы с БД. Через него мы делаем все запросы:
- `_context.Users.ToListAsync()` - получить всех пользователей
- `_context.TrackerItems.Add(item)` - добавить фильм
- `_context.SaveChangesAsync()` - сохранить изменения в БД

---

## 🔐 Аутентификация

### BasicAuthenticationHandler.cs

```csharp
public class BasicAuthenticationHandler : AuthenticationHandler<AuthenticationSchemeOptions>
{
    private readonly AppDbContext _context;

    public BasicAuthenticationHandler(
        IOptionsMonitor<AuthenticationSchemeOptions> options,
        ILoggerFactory logger,
        UrlEncoder encoder,
        AppDbContext context)
        : base(options, logger, encoder)
    {
        _context = context;
    }

    protected override async Task<AuthenticateResult> HandleAuthenticateAsync()
    {
        // 1. Проверяем наличие заголовка Authorization
        if (!Request.Headers.ContainsKey("Authorization"))
            return AuthenticateResult.Fail("Missing Authorization Header");

        User? user = null;
        try
        {
            // 2. Парсим заголовок "Authorization: Basic base64(login:password)"
            var authHeader = AuthenticationHeaderValue.Parse(Request.Headers["Authorization"]);
            var credentialBytes = Convert.FromBase64String(authHeader.Parameter);
            var credentials = Encoding.UTF8.GetString(credentialBytes).Split(new[] { ':' }, 2);
            var username = credentials[0];
            var password = credentials[1];

            // 3. Ищем пользователя в БД
            user = await _context.Users.SingleOrDefaultAsync(x => x.Nickname == username);

            // 4. Проверяем пароль через BCrypt
            if (user == null || !BCrypt.Net.BCrypt.Verify(password, user.PasswordHash))
                return AuthenticateResult.Fail("Invalid Username or Password");
        }
        catch
        {
            return AuthenticateResult.Fail("Invalid Authorization Header");
        }

        // 5. Создаём "Claims" - утверждения о пользователе
        var claims = new[] {
            new Claim(ClaimTypes.NameIdentifier, user.Id.ToString()),
            new Claim(ClaimTypes.Name, user.Nickname),
        };
        
        // 6. Создаём "Principal" - объект аутентифицированного пользователя
        var identity = new ClaimsIdentity(claims, Scheme.Name);
        var principal = new ClaimsPrincipal(identity);
        var ticket = new AuthenticationTicket(principal, Scheme.Name);

        return AuthenticateResult.Success(ticket);
    }
}
```

**Как работает Basic Auth?**

1. **Фронтенд** отправляет заголовок:
   ```
   Authorization: Basic dGVzdDp0ZXN0MTIz
   ```
   Где `dGVzdDp0ZXN0MTIz` - это `base64(test:test123)`

2. **Backend** декодирует:
   - Расшифровывает base64 → получает `test:test123`
   - Разбивает на логин (`test`) и пароль (`test123`)

3. **Проверка:**
   - Ищет пользователя `test` в БД
   - Сравнивает хеш пароля через `BCrypt.Verify()`

4. **Если успешно:**
   - Создаёт `Claims` (утверждения): кто этот пользователь
   - ASP.NET Core запоминает пользователя для всех последующих запросов в рамках сессии

**Простыми словами:**
Это "охранник на входе". При каждом запросе к защищённому endpoint'у (с атрибутом `[Authorize]`) проверяет: "А ты точно тот, за кого себя выдаёшь?"

---

## 🎮 Контроллеры

### 1. AuthController.cs - Регистрация и логин

#### POST /api/register - Регистрация

```csharp
[HttpPost("register")]
public async Task<IActionResult> Register([FromBody] RegisterRequest request)
{
    // 1. Проверяем, существует ли пользователь
    if (await _context.Users.AnyAsync(u => u.Nickname == request.Nickname))
    {
        return BadRequest(new { message = "Пользователь с таким никнеймом уже существует" });
    }

    // 2. Создаём нового пользователя
    var user = new User
    {
        Nickname = request.Nickname,
        PasswordHash = BCrypt.Net.BCrypt.HashPassword(request.Password), // Хешируем пароль!
        CreatedAt = DateTime.UtcNow
    };

    // 3. Добавляем в БД
    _context.Users.Add(user);
    await _context.SaveChangesAsync();

    // 4. Возвращаем успех
    return Ok(new
    {
        message = "Пользователь успешно зарегистрирован",
        user = new { user.Id, user.Nickname, user.CreatedAt }
    });
}
```

**Разбор по шагам:**

1. **Проверка на дубликаты:**
   ```csharp
   _context.Users.AnyAsync(u => u.Nickname == request.Nickname)
   ```
   SQL: `SELECT COUNT(*) FROM users WHERE nickname = 'test'`
   
2. **Хеширование пароля:**
   ```csharp
   BCrypt.Net.BCrypt.HashPassword(request.Password)
   ```
   Преобразует `"pass123"` → `"$2a$11$..."` (необратимо!)
   
3. **Добавление в БД:**
   ```csharp
   _context.Users.Add(user);
   await _context.SaveChangesAsync();
   ```
   SQL: `INSERT INTO users (nickname, password_hash, created_at) VALUES (...)`

**Простыми словами:**
1. Проверяет, что такого пользователя ещё нет
2. Шифрует пароль (чтобы его никто не узнал, даже если украдут БД)
3. Сохраняет пользователя в базу
4. Возвращает сообщение "Успех"

---

#### POST /api/login - Вход

```csharp
[HttpPost("login")]
public async Task<IActionResult> Login([FromBody] LoginRequest request)
{
    // 1. Ищем пользователя
    var user = await _context.Users.SingleOrDefaultAsync(u => u.Nickname == request.Nickname);

    // 2. Проверяем пароль
    if (user == null || !BCrypt.Net.BCrypt.Verify(request.Password, user.PasswordHash))
    {
        return Unauthorized(new { message = "Неверный никнейм или пароль" });
    }

    // 3. Возвращаем данные пользователя
    return Ok(new
    {
        message = "Авторизация успешна",
        user = new { user.Id, user.Nickname, user.CreatedAt }
    });
}
```

**Простыми словами:**
1. Находит пользователя по никнейму
2. Проверяет пароль (сравнивает хеш)
3. Если всё ОК - возвращает данные пользователя
4. Фронтенд сохраняет `nickname:password` в base64 для дальнейших запросов

---

#### GET /api/user - Получить текущего пользователя

```csharp
[Authorize]  // Требует аутентификации!
[HttpGet("user")]
public async Task<IActionResult> GetCurrentUser()
{
    // 1. Получаем ID из Claims (установлен в BasicAuthenticationHandler)
    var userIdClaim = User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier);
    if (userIdClaim == null)
    {
        return Unauthorized(new { message = "Не авторизован" });
    }

    // 2. Получаем пользователя из БД
    var userId = int.Parse(userIdClaim.Value);
    var user = await _context.Users.FindAsync(userId);

    if (user == null)
    {
        return NotFound(new { message = "Пользователь не найден" });
    }

    // 3. Возвращаем данные
    return Ok(new
    {
        user = new { user.Id, user.Nickname, user.CreatedAt }
    });
}
```

**Простыми словами:**
Используется фронтендом при загрузке страницы, чтобы проверить: "А я ещё залогинен?". Если да - получает данные юзера.

---

### 2. MoviesController.cs - Интеграция с TMDB API

#### GET /api/search?query=... - Поиск фильмов

```csharp
[HttpGet("search")]
public async Task<IActionResult> Search([FromQuery] string query)
{
    if (string.IsNullOrWhiteSpace(query))
        return BadRequest(new { message = "Query parameter is required" });

    // Формируем URL для TMDB API
    var url = $"https://api.themoviedb.org/3/search/movie?api_key={_apiKey}&language=ru-RU&query={Uri.EscapeDataString(query)}";
    
    // Делаем HTTP запрос к TMDB
    var response = await _httpClient.GetAsync(url);

    if (!response.IsSuccessStatusCode)
        return StatusCode((int)response.StatusCode, "Error fetching data from TMDB");

    // Возвращаем JSON ответ от TMDB как есть
    var content = await response.Content.ReadAsStringAsync();
    return Content(content, "application/json");
}
```

**Что происходит:**
1. Принимает запрос от фронтенда: `/api/search?query=Матрица`
2. Делает запрос к TMDB API: `https://api.themoviedb.org/3/search/movie?api_key=...&language=ru-RU&query=Матрица`
3. Получает JSON с фильмами от TMDB
4. Возвращает этот JSON фронтенду без изменений

**Простыми словами:**
Backend работает как "прокси" между фронтендом и TMDB API. Это нужно, чтобы API ключ не светился во фронтенде (его могут украсть).

---

#### GET /api/popular?page=1 - Популярные фильмы

```csharp
[HttpGet("popular")]
public async Task<IActionResult> GetPopular([FromQuery] int page = 1)
{
    var url = $"https://api.themoviedb.org/3/movie/popular?api_key={_apiKey}&language=ru-RU&page={page}";
    var response = await _httpClient.GetAsync(url);

    if (!response.IsSuccessStatusCode)
        return StatusCode((int)response.StatusCode, "Error fetching data from TMDB");

    var content = await response.Content.ReadAsStringAsync();
    return Content(content, "application/json");
}
```

**Простыми словами:**
То же самое, но для популярных фильмов. Поддерживает пагинацию (страницы).

---

### 3. TrackerController.cs - CRUD операции с трекером

Все методы требуют аутентификации: `[Authorize]`

#### GET /api/tracker?status=...&sortBy=... - Получить фильмы

```csharp
[HttpGet]
public async Task<IActionResult> GetTrackerItems([FromQuery] string? status, [FromQuery] string? sortBy)
{
    // 1. Получаем ID текущего пользователя из Claims
    var userId = GetUserId();
    
    // 2. Строим запрос: фильтруем по пользователю
    var query = _context.TrackerItems.Where(t => t.UserId == userId);

    // 3. Фильтр по статусу (если указан)
    if (!string.IsNullOrEmpty(status))
    {
        query = query.Where(t => t.Status == status);
    }

    // 4. Сортировка
    query = sortBy switch
    {
        "rating" => query.OrderByDescending(t => t.UserRating),
        "date" => query.OrderByDescending(t => t.CreatedAt),
        _ => query.OrderByDescending(t => t.CreatedAt) // По умолчанию
    };

    // 5. Выполняем запрос к БД
    var items = await query.ToListAsync();
    
    // 6. Возвращаем результат
    return Ok(new { movies = items });
}
```

**SQL который генерируется EF Core:**
```sql
SELECT * FROM tracker 
WHERE user_id = 1 
  AND status = 'watched'  -- если фильтр указан
ORDER BY created_at DESC
```

**Простыми словами:**
1. Берёт ID пользователя из токена
2. Строит запрос к БД с фильтрами
3. Возвращает список фильмов этого пользователя

**Пользовательская история:** US4 - Фильтрация и сортировка (EF Core)

---

#### POST /api/tracker - Добавить фильм

```csharp
[HttpPost]
public async Task<IActionResult> AddTrackerItem([FromBody] TrackerItemDto dto)
{
    var userId = GetUserId();

    // 1. Проверяем, нет ли уже такого фильма
    if (await _context.TrackerItems.AnyAsync(t => t.UserId == userId && t.MovieId == dto.MovieId))
    {
        return BadRequest(new { message = "Фильм уже добавлен" });
    }

    // 2. Создаём объект TrackerItem
    var item = new TrackerItem
    {
        UserId = userId,
        MovieId = dto.MovieId,
        Title = dto.Title,
        PosterPath = dto.PosterPath,
        ReleaseDate = dto.ReleaseDate,
        VoteAverage = dto.VoteAverage,
        Overview = dto.Overview,
        BackdropPath = dto.BackdropPath,
        OriginalLanguage = dto.OriginalLanguage,
        Status = dto.Status ?? "wishlist",
        UserRating = dto.UserRating,
        UserNote = dto.UserNote,
        CreatedAt = DateTime.UtcNow
    };

    // 3. Добавляем в БД через EF Core
    _context.TrackerItems.Add(item);
    await _context.SaveChangesAsync();

    // 4. Возвращаем добавленный фильм
    return Ok(new { message = "Фильм успешно добавлен в трекер", movie = item });
}
```

**SQL который генерируется:**
```sql
INSERT INTO tracker (user_id, movie_id, title, poster_path, ...) 
VALUES (1, 550, 'Fight Club', '/poster.jpg', ...)
RETURNING id;
```

**Простыми словами:**
1. Проверяет, что фильм ещё не добавлен
2. Создаёт новую запись в БД
3. Возвращает добавленный фильм (уже с ID)

**Пользовательская история:** US1 - Добавление фильма (EF Core)

---

#### PATCH /api/tracker/{id} - Обновить фильм

```csharp
[HttpPatch("{id}")]
public async Task<IActionResult> UpdateTrackerItem(int id, [FromBody] UpdateTrackerItemDto dto)
{
    var userId = GetUserId();
    var item = await _context.TrackerItems.FirstOrDefaultAsync(t => t.Id == id && t.UserId == userId);

    if (item == null)
        return NotFound(new { message = "Фильм не найден" });

    // US2: Изменение статуса через RAW SQL
    if (dto.Status != null)
    {
        await _context.Database.ExecuteSqlInterpolatedAsync(
            $"UPDATE tracker SET status = {dto.Status} WHERE id = {id} AND user_id = {userId}");
        
        await _context.Entry(item).ReloadAsync();
    }

    // US3: Изменение рейтинга через EF Core
    if (dto.UserRating.HasValue)
    {
        item.UserRating = dto.UserRating.Value;
        await _context.SaveChangesAsync();
    }
    
    // Обновление заметки через EF Core
    if (dto.UserNote != null)
    {
        item.UserNote = dto.UserNote;
        await _context.SaveChangesAsync();
    }

    return Ok(new { message = "Фильм успешно обновлён", movie = item });
}
```

**Важно!** Здесь используются **ДВА способа** работы с БД:

1. **Raw SQL** (для статуса):
   ```csharp
   _context.Database.ExecuteSqlInterpolatedAsync(
       $"UPDATE tracker SET status = {dto.Status} WHERE id = {id} AND user_id = {userId}");
   ```
   Это прямой SQL запрос, но безопасный (параметризованный).

2. **EF Core** (для рейтинга):
   ```csharp
   item.UserRating = dto.UserRating.Value;
   await _context.SaveChangesAsync();
   ```
   EF Core сам генерирует SQL.

**Простыми словами:**
Это выполнение **требования задания**: одна User Story через Raw SQL, другая через EF Core.

**Пользовательские истории:**
- US2 - Изменение статуса (Raw SQL)
- US3 - Выставление рейтинга (EF Core)

---

#### DELETE /api/tracker/{id} - Удалить фильм

```csharp
[HttpDelete("{id}")]
public async Task<IActionResult> DeleteTrackerItem(int id)
{
    var userId = GetUserId();
    var item = await _context.TrackerItems.FirstOrDefaultAsync(t => t.Id == id && t.UserId == userId);

    if (item == null)
        return NotFound(new { message = "Фильм не найден" });

    _context.TrackerItems.Remove(item);
    await _context.SaveChangesAsync();

    return Ok(new { message = "Фильм успешно удалён из трекера" });
}
```

**SQL:**
```sql
DELETE FROM tracker WHERE id = 5 AND user_id = 1;
```

**Простыми словами:**
Находит фильм по ID (только если он принадлежит текущему пользователю) и удаляет его.

---

#### GET /api/tracker/stats - Статистика

```csharp
[HttpGet("stats")]
public async Task<IActionResult> GetStats()
{
    var userId = GetUserId();
    
    // Получаем все фильмы пользователя
    var items = await _context.TrackerItems.Where(t => t.UserId == userId).ToListAsync();

    // Считаем статистику в C# коде
    var watchedCount = items.Count(t => t.Status == "watched");
    var averageRating = items.Where(t => t.UserRating.HasValue).Average(t => (double?)t.UserRating) ?? 0;
    
    return Ok(new
    {
        watchedCount,
        averageRating = Math.Round(averageRating, 1)
    });
}
```

**SQL:**
```sql
SELECT * FROM tracker WHERE user_id = 1;
```

Затем подсчёт происходит в C# коде (не в БД).

**Простыми словами:**
1. Загружает все фильмы пользователя
2. Считает, сколько просмотрено
3. Считает среднюю оценку
4. Возвращает статистику

**Пользовательская история:** US5 - Статистика (EF Core)

---

## 🔄 Как всё работает вместе

### Пример 1: Регистрация пользователя

```
1. Фронтенд отправляет:
   POST http://localhost:5000/api/register
   Body: { "nickname": "ivan", "password": "pass123" }

2. ASP.NET получает запрос
   ↓
3. Middleware проверяет CORS (разрешён ли localhost:5173?) ✅
   ↓
4. Запрос попадает в AuthController.Register()
   ↓
5. Проверка: есть ли уже пользователь "ivan"?
   SQL: SELECT * FROM users WHERE nickname = 'ivan'
   ↓
6. Хеширование пароля: "pass123" → "$2a$11$abcd..."
   ↓
7. Вставка в БД:
   SQL: INSERT INTO users (nickname, password_hash, created_at) VALUES (...)
   ↓
8. Возврат ответа:
   { "message": "Пользователь успешно зарегистрирован", "user": {...} }
   ↓
9. Фронтенд получает успех и показывает сообщение
```

---

### Пример 2: Добавление фильма в трекер

```
1. Пользователь залогинен, нажимает "Добавить в трекер"
   ↓
2. Фронтенд отправляет:
   POST http://localhost:5000/api/tracker
   Headers: Authorization: Basic aXZhbjpwYXNzMTIz  (ivan:pass123 в base64)
   Body: { "movie_id": 550, "title": "Fight Club", ... }
   ↓
3. Middleware: CORS ✅ → Authentication → Authorization
   ↓
4. BasicAuthenticationHandler срабатывает:
   - Декодирует base64 → получает "ivan:pass123"
   - Ищет пользователя "ivan" в БД
   - Проверяет пароль через BCrypt
   - Устанавливает User.Claims (ID = 5, Name = ivan)
   ↓
5. Запрос попадает в TrackerController.AddTrackerItem()
   Метод помечен [Authorize], поэтому без аутентификации сюда не попасть
   ↓
6. GetUserId() возвращает 5 (из Claims)
   ↓
7. Проверка дубликата:
   SQL: SELECT COUNT(*) FROM tracker WHERE user_id = 5 AND movie_id = 550
   ↓
8. Создание TrackerItem и вставка в БД:
   SQL: INSERT INTO tracker (...) VALUES (...)
   ↓
9. Возврат ответа с добавленным фильмом
   ↓
10. Фронтенд обновляет список фильмов
```

---

### Пример 3: Обновление статуса фильма

```
1. Пользователь меняет статус фильма на "Просмотрено"
   ↓
2. Фронтенд отправляет:
   PATCH http://localhost:5000/api/tracker/23
   Headers: Authorization: Basic ...
   Body: { "status": "watched" }
   ↓
3. Аутентификация проходит успешно (User ID = 5)
   ↓
4. TrackerController.UpdateTrackerItem(id: 23, dto: {status: "watched"})
   ↓
5. Проверка: принадлежит ли фильм #23 пользователю #5?
   SQL: SELECT * FROM tracker WHERE id = 23 AND user_id = 5
   ↓
6. Обновление через RAW SQL (требование задания):
   SQL: UPDATE tracker SET status = 'watched' WHERE id = 23 AND user_id = 5
   ↓
7. Перезагрузка объекта из БД, чтобы получить актуальные данные
   ↓
8. Возврат обновлённого фильма
   ↓
9. Фронтенд обновляет UI
```

---

## 📊 Сводная таблица реализации User Stories

| User Story | Метод | Описание | Технология |
|-----------|-------|----------|------------|
| US1: Добавление фильма | `POST /api/tracker` | Добавить фильм в трекер | **EF Core** |
| US2: Изменение статуса | `PATCH /api/tracker/{id}` | Поменять статус (wishlist/watching/watched) | **Raw SQL** |
| US3: Выставление рейтинга | `PATCH /api/tracker/{id}` | Поставить оценку фильму | **EF Core** |
| US4: Фильтрация/Сортировка | `GET /api/tracker?status=...&sortBy=...` | Фильтровать по статусу, сортировать | **EF Core** |
| US5: Статистика | `GET /api/tracker/stats` | Показать количество просмотренных и средний рейтинг | **EF Core** |

**Требование выполнено:** ✅ Минимум 1 US через Raw SQL (US2) ✅ Остальные через EF Core

---

## 🔒 Безопасность

### 1. Хеширование паролей (BCrypt)

**Что такое хеш?**
- Это **односторонняя функция**: можно превратить пароль в хеш, но нельзя обратно
- Один и тот же пароль → разные хеши (благодаря "соли")

**Пример:**
```
Пароль: "mypass123"
Хеш 1:  "$2a$11$N0tRe4lPa55w0rdH45h..."
Хеш 2:  "$2a$11$Diff3r3ntS4ltV4lu3..."  ← другой хеш!
```

**Почему это важно?**
Если хакер украдёт базу данных, он не сможет узнать пароли пользователей.

**Код:**
```csharp
// Регистрация:
PasswordHash = BCrypt.Net.BCrypt.HashPassword(request.Password)

// Логин (проверка):
BCrypt.Net.BCrypt.Verify(request.Password, user.PasswordHash)
```

---

### 2. Basic Authentication

**Как работает:**
```
Frontend:                       Backend:
┌─────────────┐                ┌──────────────────┐
│ Логин: ivan │                │                  │
│ Пароль: 123 │                │                  │
└──────┬──────┘                └──────────────────┘
       │
       │ 1. Base64 кодирование
       │    "ivan:123" → "aXZhbjoxMjM="
       │
       │ 2. Отправка заголовка
       │    Authorization: Basic aXZhbjoxMjM=
       ▼
┌──────────────────────────────────────────────┐
│           BasicAuthenticationHandler         │
│                                              │
│  1. Декодирует: aXZhbjoxMjM= → "ivan:123"  │
│  2. Разбивает: ivan, 123                    │
│  3. SQL: SELECT * FROM users WHERE          │
│          nickname = 'ivan'                   │
│  4. BCrypt.Verify("123", db_hash)          │
│  5. Если ОК → устанавливает Claims         │
└──────────────────────────────────────────────┘
       │
       │ 3. Запрос обрабатывается
       ▼
┌──────────────────┐
│  Controller      │
│  [Authorize]     │
│  GetUserId() = 5 │
└──────────────────┘
```

**Важно:**
- Basic Auth передаётся **с каждым запросом**
- База64 - это **НЕ шифрование**, это просто кодирование
- Поэтому ОБЯЗАТЕЛЬНО использовать **HTTPS** в продакшене!

---

### 3. SQL Injection защита

**Опасный код (НЕ используется в проекте!):**
```csharp
// ❌ ОПАСНО!
var sql = $"SELECT * FROM users WHERE nickname = '{nickname}'";
```

Хакер может ввести: `' OR '1'='1`
Получится: `SELECT * FROM users WHERE nickname = '' OR '1'='1'` → вернёт ВСЕХ пользователей!

**Безопасный код (используется в проекте):**

1. **EF Core** (автоматическая параметризация):
```csharp
_context.Users.Where(u => u.Nickname == nickname)
```
→ SQL: `SELECT * FROM users WHERE nickname = @p0` (параметр @p0 = "ivan")

2. **Raw SQL** (ручная параметризация):
```csharp
_context.Database.ExecuteSqlInterpolatedAsync(
    $"UPDATE tracker SET status = {status} WHERE id = {id}")
```
→ SQL: `UPDATE tracker SET status = @p0 WHERE id = @p1`

**Вывод:** Все запросы **параметризованы**, SQL Injection невозможна.

---

## 🎯 Ключевые концепции для защиты

### 1. REST API
- **REST** = Representational State Transfer
- Набор правил для веб-сервисов
- Используются HTTP методы: GET, POST, PATCH, DELETE
- URL = ресурс, метод = действие

**Примеры:**
- `GET /api/tracker` - получить список
- `POST /api/tracker` - создать новый
- `PATCH /api/tracker/5` - обновить #5
- `DELETE /api/tracker/5` - удалить #5

---

### 2. Dependency Injection (DI)

```csharp
public class TrackerController : ControllerBase
{
    private readonly AppDbContext _context;

    public TrackerController(AppDbContext context)  // ← DI
    {
        _context = context;
    }
}
```

**Что происходит:**
1. ASP.NET видит, что конструктор требует `AppDbContext`
2. Смотрит в `Program.cs` → там зарегистрирован `AddDbContext<AppDbContext>`
3. Создаёт экземпляр и передаёт в контроллер

**Простыми словами:**
Не нужно вручную создавать объекты (`new AppDbContext()`). Фреймворк сам всё создаст и подаст.

---

### 3. async/await

```csharp
public async Task<IActionResult> GetTrackerItems()
{
    var items = await _context.TrackerItems.ToListAsync();
    return Ok(items);
}
```

**Зачем нужно:**
- `await` = "подожди результата, но не блокируй поток"
- Пока БД выполняет запрос, сервер может обработать другие запросы
- Увеличивает производительность

**Простыми словами:**
Асинхронность позволяет серверу одновременно обслуживать много пользователей, не застревая на долгих операциях.

---

### 4. ORM (Object-Relational Mapping)

**Entity Framework Core** - это ORM.

**Что делает:**
Преобразует C# объекты ⟷ SQL таблицы

```csharp
// C# код:
var user = new User { Nickname = "ivan", PasswordHash = "..." };
_context.Users.Add(user);
await _context.SaveChangesAsync();

// SQL который генерируется автоматически:
INSERT INTO users (nickname, password_hash, created_at) VALUES ('ivan', '...', NOW());
```

**Преимущества:**
- Не нужно писать SQL вручную (95% случаев)
- Защита от SQL Injection
- Проще рефакторинг

**Недостатки:**
- Иногда генерирует неоптимальные запросы
- Для сложных запросов нужен Raw SQL

---

## 📝 Глоссарий терминов

| Термин | Объяснение |
|--------|------------|
| **API** | Application Programming Interface - набор методов для взаимодействия с сервером |
| **Endpoint** | Конкретный URL с методом (например, `POST /api/register`) |
| **Controller** | Класс, который обрабатывает HTTP запросы |
| **Model** | Класс, описывающий структуру данных (таблицу БД) |
| **DTO** | Data Transfer Object - объект для передачи данных между слоями |
| **Middleware** | "Прослойка" между запросом и контроллером (CORS, Auth и т.д.) |
| **Claims** | Утверждения о пользователе (ID, никнейм, роли) |
| **DbContext** | Контекст БД в EF Core, через него делаются все запросы |
| **IActionResult** | Результат действия контроллера (OK, BadRequest, NotFound и т.д.) |
| **async/await** | Асинхронное программирование |
| **Dependency Injection** | Автоматическое внедрение зависимостей |

---

## 🚀 Команды для запуска

### Запуск backend:
```bash
cd backend_csharp
dotnet run --urls=http://localhost:5000
```

### Проверка работы:
```bash
# Регистрация
curl -X POST http://localhost:5000/api/register \
  -H "Content-Type: application/json" \
  -d '{"nickname":"test","password":"test123"}'

# Логин
curl -X POST http://localhost:5000/api/login \
  -H "Content-Type: application/json" \
  -d '{"nickname":"test","password":"test123"}'

# Получить фильмы (с Basic Auth)
curl http://localhost:5000/api/tracker \
  -H "Authorization: Basic dGVzdDp0ZXN0MTIz"
```

### Swagger UI:
Открыть в браузере: `http://localhost:5000/swagger`

---

## ✅ Чек-лист для защиты

### Вопросы, которые могут задать:

**1. Что такое ASP.NET Core?**
> Фреймворк от Microsoft для создания веб-приложений и API на C#.

**2. Чем отличается EF Core от Raw SQL?**
> EF Core - ORM, автоматически генерирует SQL из C# кода. Raw SQL - пишем SQL вручную. В проекте использованы оба подхода по требованию.

**3. Как работает Basic Authentication?**
> Логин:пароль кодируются в base64 и отправляются в заголовке Authorization. Backend декодирует и проверяет через BCrypt.

**4. Зачем хешировать пароли?**
> Чтобы даже при утечке БД невозможно было узнать настоящие пароли пользователей. BCrypt - односторонняя функция.

**5. Что такое CORS и зачем он нужен?**
> Cross-Origin Resource Sharing. Разрешает фронтенду (localhost:5173) делать запросы к бэкенду (localhost:5000), несмотря на разные порты.

**6. Какие User Stories реализованы?**
> 5 историй: добавление фильма (EF Core), изменение статуса (Raw SQL), рейтинг (EF Core), фильтрация (EF Core), статистика (EF Core).

**7. Как защищены запросы от SQL Injection?**
> Все запросы параметризованы: EF Core делает это автоматически, в Raw SQL использован ExecuteSqlInterpolatedAsync.

**8. Что такое Dependency Injection?**
> ASP.NET автоматически создаёт и передаёт зависимости (например, AppDbContext) в конструкторы контроллеров.

**9. Зачем async/await?**
> Для асинхронной работы. Пока один запрос ждёт ответа от БД, сервер может обработать другие запросы.

**10. Как проверяется пользователь?**
> BasicAuthenticationHandler декодирует заголовок Authorization, проверяет пароль через BCrypt, устанавливает Claims с ID пользователя.

---

## 🎓 Итоговая схема

```
HTTP запрос
    ↓
┌─────────────────────────────────────────────┐
│             MIDDLEWARE PIPELINE             │
├─────────────────────────────────────────────┤
│  1. CORS          → Разрешён ли домен?      │
│  2. Authentication → Кто ты?                │
│  3. Authorization  → Можешь ли ты?          │
└──────────────────┬──────────────────────────┘
                   ↓
           ┌───────────────┐
           │  Controller   │
           │   [Authorize] │
           └───────┬───────┘
                   ↓
          ┌────────────────┐
          │  AppDbContext  │
          │  (EF Core)     │
          └────────┬───────┘
                   ↓
           ┌───────────────┐
           │  PostgreSQL   │
           │   Database    │
           └───────────────┘
```

**Удачи на защите! 🎉**
