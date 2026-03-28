# 🎬 MovieTracker

Веб-приложение для управления личным списком фильмов и сериалов. Позволяет добавлять фильмы, отслеживать статус просмотра, ставить оценки и вести статистику.

## 🚀 Технологии

### Frontend
- **React 18** - UI библиотека
- **React Router** - маршрутизация
- **Axios** - HTTP клиент
- **Vite** - сборщик проекта

### Backend
- **ASP.NET Core 10.0** - Web API
- **Entity Framework Core** - ORM
- **PostgreSQL** - база данных
- **BCrypt** - хеширование паролей

### External API
- **TMDB API** - информация о фильмах

## 📋 Функциональность

- ✅ Регистрация и авторизация (Basic Auth)
- ✅ Поиск фильмов через TMDB API
- ✅ Добавление фильмов в личный трекер
- ✅ Управление статусами (хочу посмотреть → смотрю → просмотрено)
- ✅ Статистика просмотров

## 🛠️ Установка и запуск

### Требования
- Node.js 18+
- .NET SDK 10.0+
- PostgreSQL 14+

### 1. Клонирование репозитория
```bash
git clone https://github.com/your-username/movie-tracker.git
cd movie-tracker
```

### 2. Настройка базы данных

Создайте базу данных PostgreSQL:
```sql
CREATE DATABASE movie_tracker;
CREATE USER movie_user WITH PASSWORD 'your_password';
GRANT ALL PRIVILEGES ON DATABASE movie_tracker TO movie_user;
```

Выполните SQL скрипты для создания таблиц (из `backend/setup_tables.sql` - если есть).

### 3. Настройка Backend

```bash
cd backend
cp .env.example .env
```

Отредактируйте `.env` файл:
```env
PGHOST=localhost
PGPORT=5432
PGDATABASE=movie_tracker
PGUSER=movie_user
PGPASSWORD=your_password
TMDB_API_KEY=your_tmdb_api_key
```

**Получение TMDB API Key:**
1. Зарегистрируйтесь на [TMDB](https://www.themoviedb.org/)
2. Перейдите в Settings → API
3. Создайте API ключ

Запуск backend:
```bash
dotnet run --urls=http://localhost:5000
```

### 4. Настройка Frontend

Вернитесь в корень проекта:
```bash
cd ..
npm install
npm run dev
```

Приложение откроется на `http://localhost:5173`

## 📁 Структура проекта

```
movie-tracker/
├── src/                    # Frontend (React)
│   ├── components/         # Компоненты
│   ├── pages/             # Страницы
│   ├── context/           # Context API
│   └── api/               # HTTP клиент
│
├── backend/               # Backend (ASP.NET Core)
│   ├── Controllers/       # API endpoints
│   ├── Models/            # Модели данных
│   ├── Data/              # EF Core контекст
│   └── Authentication/    # Basic Auth handler
│
├── business-logic.md      # Пользовательские истории
└── LAB_WORKS_REPORT.md   # Отчёт по лабораторным работам
```

## 🔐 Безопасность

- Пароли хешируются с использованием BCrypt
- Basic Authentication для API запросов
- Все запросы защищены от SQL Injection
- CORS настроен для локальной разработки

## 📝 API Endpoints

### Аутентификация
- `POST /api/register` - регистрация
- `POST /api/login` - вход
- `GET /api/user` - получить текущего пользователя

### Фильмы
- `GET /api/search?query=...` - поиск фильмов
- `GET /api/popular?page=1` - популярные фильмы

### Трекер
- `GET /api/tracker` - получить список
- `POST /api/tracker` - добавить фильм
- `PATCH /api/tracker/:id` - обновить статус/рейтинг
- `DELETE /api/tracker/:id` - удалить фильм
- `GET /api/tracker/stats` - статистика

## 👥 Автор

Студенческий проект по курсу "Разработка веб-приложений"

## 📄 Лицензия

Этот проект создан в образовательных целях.
