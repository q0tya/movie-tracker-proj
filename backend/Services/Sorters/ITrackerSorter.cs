using MovieTracker.Backend.Models;

namespace MovieTracker.Backend.Services.Sorters;

public interface ITrackerSorter
{
    bool CanSort(string sortBy);
    List<TrackerItem> Sort(List<TrackerItem> items);
}
