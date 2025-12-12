namespace MovieTracker.Backend.DTOs;

public class TrackerItemDto
{
    public int MovieId { get; set; }
    public string Title { get; set; } = string.Empty;
    public string? PosterPath { get; set; }
    public string? ReleaseDate { get; set; }
    public decimal? VoteAverage { get; set; }
    public string? Overview { get; set; }
    public string? BackdropPath { get; set; }
    public string? OriginalLanguage { get; set; }
    public string? Status { get; set; }
    public int? UserRating { get; set; }
    public string? UserNote { get; set; }
}

public class UpdateTrackerItemDto
{
    public string? Status { get; set; }
    public int? UserRating { get; set; }
    public string? UserNote { get; set; }
}