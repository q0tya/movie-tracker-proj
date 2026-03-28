# MovieTracker Backend (ASP.NET Core)

## Описание

REST API для приложения MovieTracker, реализованный на ASP.NET Core 10.0 с использованием PostgreSQL и Entity Framework Core.

## Технологии

- **ASP.NET Core 10.0** - Web API Framework
- **Entity Framework Core** - ORM для работы с БД
- **PostgreSQL (Npgsql)** - База данных
- **BCrypt.Net** - Хеширование паролей
- **DotNetEnv** - Загрузка переменных окружения

## Структура

```
backend/
├── Program.cs                       # Точка входа приложения
├── MovieTracker.Backend.csproj      # Конфигурация проекта
│
├── Models/                          # Модели данных
│   ├── User.cs                      # Модель пользователя
│   └── TrackerItem.cs               # Модель фильма в трекере
│
├── Data/                            # Работа с БД
│   └── AppDbContext.cs              # EF Core контекст
│
├── Controllers/                     # REST API endpoints
│   ├── AuthController.cs            # Регистрация/Логин
│   ├── MoviesController.cs          # Поиск фильмов (TMDB)
│   └── TrackerController.cs         # CRUD операции
│
└── Authentication/                  # Аутентификация
    └── BasicAuthenticationHandler.cs
```

## Настройка

### 1. Переменные окружения

Скопируйте `.env.example` в `.env` и настройте:

```env
PGHOST=localhost
PGPORT=5432
PGDATABASE=movie_tracker
PGUSER=movie_user
PGPASSWORD=your_password
TMDB_API_KEY=your_tmdb_api_key
```

### 2. База данных

Создайте БД и выполните миграции (если есть) или SQL скрипты.

**Добавление недостающих колонок** (если обновляете со старой версии):
```sql
ALTER TABLE tracker 
ADD COLUMN IF NOT EXISTS overview TEXT,
ADD COLUMN IF NOT EXISTS backdrop_path VARCHAR(500),
ADD COLUMN IF NOT EXISTS original_language VARCHAR(10);
```

### 3. Запуск

```bash
dotnet restore
dotnet run --urls=http://localhost:5000
```

Backend будет доступен на `http://localhost:5000`

Swagger UI: `http://localhost:5000/swagger`

## Реализованные пользовательские истории

| User Story | Endpoint | Технология |
|-----------|----------|------------|
| US1: Добавление фильма | `POST /api/tracker` | Entity Framework Core |
| US2: Изменение статуса | `PATCH /api/tracker/{id}` | **Raw SQL** |
| US3: Выставление рейтинга | `PATCH /api/tracker/{id}` | Entity Framework Core |
| US4: Фильтрация/Сортировка | `GET /api/tracker?status=...` | Entity Framework Core |
| US5: Статистика | `GET /api/tracker/stats` | Entity Framework Core |

## Аутентификация

Использует Basic Authentication:
- Пароли хешируются через BCrypt
- Заголовок: `Authorization: Basic base64(nickname:password)`
- Защищённые endpoints требуют `[Authorize]` атрибут

## API Endpoints

### Auth
- `POST /api/register` - регистрация нового пользователя
- `POST /api/login` - вход (проверка учётных данных)
- `GET /api/user` - получить текущего пользователя [Auth required]

### Movies
- `GET /api/search?query=...` - поиск фильмов в TMDB
- `GET /api/popular?page=1` - популярные фильмы

### Tracker
- `GET /api/tracker` - получить фильмы пользователя [Auth required]
- `POST /api/tracker` - добавить фильм [Auth required]
- `PATCH /api/tracker/{id}` - обновить фильм [Auth required]
- `DELETE /api/tracker/{id}` - удалить фильм [Auth required]
- `GET /api/tracker/stats` - статистика [Auth required]

## Разработка

### Добавление пакетов
```bash
dotnet add package PackageName
```

### Восстановление зависимостей
```bash
dotnet restore
```

### Сборка проекта
```bash
dotnet build
```

## Безопасность

- ✅ Параметризованные SQL запросы (защита от SQL Injection)
- ✅ BCrypt хеширование паролей
- ✅ CORS настроен для frontend
- ✅ Basic Authentication для защищённых endpoint'ов

## Документация

Подробное объяснение всего кода находится в `BACKEND_EXPLANATION.md`
