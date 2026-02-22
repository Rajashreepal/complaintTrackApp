namespace backend.Models;

public enum ComplaintStatus
{
    Open,
    InProgress,
    Resolved
}

public enum ComplaintPriority
{
    Low,
    Medium,
    High
}

public enum ComplaintCategory
{
    ITInfrastructure,
    Facilities,
    Academic,
    Hostel,
    Security,
    Other
}

public class Complaint
{
    public string Id { get; set; } = $"CMP-{DateTime.UtcNow.Year}-{new Random().Next(100, 999)}";
    public string Title { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public ComplaintCategory Category { get; set; }
    public ComplaintPriority Priority { get; set; }
    public ComplaintStatus Status { get; set; } = ComplaintStatus.Open;
    public string? Location { get; set; }
    public string RaisedBy { get; set; } = string.Empty;
    public string RaisedByInitials { get; set; } = string.Empty;
    public string? AssignedTo { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
    public int? Attachments { get; set; }
    public List<Comment> Comments { get; set; } = new();
}
