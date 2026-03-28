using MovieTracker.Backend.Models;

namespace MovieTracker.Backend.Services.Sorters;

public class RatingSorter : ITrackerSorter
{
    public bool CanSort(string sortBy) => sortBy?.ToLower() == "rating";

    public List<TrackerItem> Sort(List<TrackerItem> items)
    {
        return items.OrderByDescending(t => t.UserRating).ToList();
    }
}

public class DateSorter : ITrackerSorter
{
    public bool CanSort(string sortBy) => sortBy?.ToLower() == "date";

    public List<TrackerItem> Sort(List<TrackerItem> items)
    {
        return items.OrderByDescending(t => t.CreatedAt).ToList();
    }
}

public class DefaultSorter : ITrackerSorter
{
    public bool CanSort(string sortBy) => true; // Fallback

    public List<TrackerItem> Sort(List<TrackerItem> items)
    {
        return items.OrderByDescending(t => t.CreatedAt).ToList();
    }
}
