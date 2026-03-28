using Microsoft.EntityFrameworkCore;
using MovieTracker.Backend.Data;
using MovieTracker.Backend.Interfaces;
using MovieTracker.Backend.Models;
using Npgsql;

namespace MovieTracker.Backend.Repositories;

public class SqlTrackerRepository : ITrackerRepository
{
    private readonly string _connectionString;

    public SqlTrackerRepository(IConfiguration configuration)
    {
        _connectionString = configuration.GetConnectionString("DefaultConnection") 
                            ?? throw new InvalidOperationException("Connection string 'DefaultConnection' not found.");
    }

    private NpgsqlConnection CreateConnection()
    {
        return new NpgsqlConnection(_connectionString);
    }

    public async Task<List<TrackerItem>> GetAllAsync(int userId)
    {
        var result = new List<TrackerItem>();
        using var conn = CreateConnection();
        await conn.OpenAsync();

        using var cmd = new NpgsqlCommand(
            "SELECT id, user_id, movie_id, title, poster_path, release_date, vote_average, overview, backdrop_path, original_language, status, user_rating, user_note, created_at FROM tracker WHERE user_id = @userId", 
            conn);
        cmd.Parameters.AddWithValue("userId", userId);

        using var reader = await cmd.ExecuteReaderAsync();
        while (await reader.ReadAsync())
        {
            result.Add(MapReaderToItem(reader));
        }

        return result;
    }

    public async Task<TrackerItem?> GetByIdAsync(int id, int userId)
    {
        using var conn = CreateConnection();
        await conn.OpenAsync();

        using var cmd = new NpgsqlCommand(
            "SELECT id, user_id, movie_id, title, poster_path, release_date, vote_average, overview, backdrop_path, original_language, status, user_rating, user_note, created_at FROM tracker WHERE id = @id AND user_id = @userId", 
            conn);
        cmd.Parameters.AddWithValue("id", id);
        cmd.Parameters.AddWithValue("userId", userId);

        using var reader = await cmd.ExecuteReaderAsync();
        if (await reader.ReadAsync())
        {
            return MapReaderToItem(reader);
        }

        return null;
    }

    public async Task<TrackerItem> AddAsync(TrackerItem item)
    {
        using var conn = CreateConnection();
        await conn.OpenAsync();

        var sql = @"
            INSERT INTO tracker (user_id, movie_id, title, poster_path, release_date, vote_average, overview, backdrop_path, original_language, status, user_rating, user_note, created_at)
            VALUES (@userId, @movieId, @title, @posterPath, @releaseDate, @voteAverage, @overview, @backdropPath, @originalLanguage, @status, @userRating, @userNote, @createdAt)
            RETURNING id";

        using var cmd = new NpgsqlCommand(sql, conn);
        
        item.CreatedAt = DateTime.UtcNow;

        cmd.Parameters.AddWithValue("userId", item.UserId);
        cmd.Parameters.AddWithValue("movieId", item.MovieId);
        cmd.Parameters.AddWithValue("title", item.Title);
        cmd.Parameters.AddWithValue("posterPath", (object)item.PosterPath ?? DBNull.Value);
        cmd.Parameters.AddWithValue("releaseDate", (object)item.ReleaseDate ?? DBNull.Value);
        cmd.Parameters.AddWithValue("voteAverage", (object)item.VoteAverage ?? DBNull.Value);
        cmd.Parameters.AddWithValue("overview", (object)item.Overview ?? DBNull.Value);
        cmd.Parameters.AddWithValue("backdropPath", (object)item.BackdropPath ?? DBNull.Value);
        cmd.Parameters.AddWithValue("originalLanguage", (object)item.OriginalLanguage ?? DBNull.Value);
        cmd.Parameters.AddWithValue("status", item.Status ?? "wishlist");
        cmd.Parameters.AddWithValue("userRating", (object)item.UserRating ?? DBNull.Value);
        cmd.Parameters.AddWithValue("userNote", (object)item.UserNote ?? DBNull.Value);
        cmd.Parameters.AddWithValue("createdAt", item.CreatedAt);

        var id = await cmd.ExecuteScalarAsync();
        item.Id = Convert.ToInt32(id);

        return item;
    }

    public async Task UpdateAsync(TrackerItem item)
    {
        using var conn = CreateConnection();
        await conn.OpenAsync();

        var sql = @"
            UPDATE tracker 
            SET status = @status, user_rating = @userRating, user_note = @userNote 
            WHERE id = @id AND user_id = @userId";

        using var cmd = new NpgsqlCommand(sql, conn);
        cmd.Parameters.AddWithValue("status", item.Status ?? "wishlist");
        cmd.Parameters.AddWithValue("userRating", (object)item.UserRating ?? DBNull.Value);
        cmd.Parameters.AddWithValue("userNote", (object)item.UserNote ?? DBNull.Value);
        cmd.Parameters.AddWithValue("id", item.Id);
        cmd.Parameters.AddWithValue("userId", item.UserId);

        await cmd.ExecuteNonQueryAsync();
    }

    public async Task DeleteAsync(int id, int userId)
    {
        using var conn = CreateConnection();
        await conn.OpenAsync();

        using var cmd = new NpgsqlCommand("DELETE FROM tracker WHERE id = @id AND user_id = @userId", conn);
        cmd.Parameters.AddWithValue("id", id);
        cmd.Parameters.AddWithValue("userId", userId);

        await cmd.ExecuteNonQueryAsync();
    }

    public async Task<bool> ExistsAsync(int userId, int movieId)
    {
        using var conn = CreateConnection();
        await conn.OpenAsync();

        using var cmd = new NpgsqlCommand("SELECT COUNT(1) FROM tracker WHERE user_id = @userId AND movie_id = @movieId", conn);
        cmd.Parameters.AddWithValue("userId", userId);
        cmd.Parameters.AddWithValue("movieId", movieId);

        var count = Convert.ToInt64(await cmd.ExecuteScalarAsync());
        return count > 0;
    }

    public async Task UpdateStatusAsync(int id, int userId, string status)
    {
        using var conn = CreateConnection();
        await conn.OpenAsync();

        // Raw SQL обновление статуса
        using var cmd = new NpgsqlCommand("UPDATE tracker SET status = @status WHERE id = @id AND user_id = @userId", conn);
        cmd.Parameters.AddWithValue("status", status);
        cmd.Parameters.AddWithValue("id", id);
        cmd.Parameters.AddWithValue("userId", userId);

        await cmd.ExecuteNonQueryAsync();
    }

    private TrackerItem MapReaderToItem(NpgsqlDataReader reader)
    {
        return new TrackerItem
        {
            Id = reader.GetInt32(0),
            UserId = reader.GetInt32(1),
            MovieId = reader.GetInt32(2),
            Title = reader.GetString(3),
            PosterPath = reader.IsDBNull(4) ? null : reader.GetString(4),
            ReleaseDate = reader.IsDBNull(5) ? null : reader.GetString(5),
            VoteAverage = reader.IsDBNull(6) ? null : reader.GetDecimal(6),
            Overview = reader.IsDBNull(7) ? null : reader.GetString(7),
            BackdropPath = reader.IsDBNull(8) ? null : reader.GetString(8),
            OriginalLanguage = reader.IsDBNull(9) ? null : reader.GetString(9),
            Status = reader.IsDBNull(10) ? "wishlist" : reader.GetString(10),
            UserRating = reader.IsDBNull(11) ? null : reader.GetInt32(11),
            UserNote = reader.IsDBNull(12) ? null : reader.GetString(12),
            CreatedAt = reader.GetDateTime(13)
        };
    }
}