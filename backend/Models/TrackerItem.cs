using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace MovieTracker.Backend.Models;

[Table("tracker")]
public class TrackerItem
{
    [Key]
    [Column("id")]
    public int Id { get; set; }

    [Column("user_id")]
    public int UserId { get; set; }

    [ForeignKey("UserId")]
    public User? User { get; set; }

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
