namespace backend.Models;

public enum CommentRole
{
    User,
    Admin,
    System
}

public class Comment
{
    public string Id { get; set; } = Guid.NewGuid().ToString();
    public string Author { get; set; } = string.Empty;
    public CommentRole Role { get; set; }
    public string Text { get; set; } = string.Empty;
    public DateTime Timestamp { get; set; } = DateTime.UtcNow;
    public string Initials { get; set; } = string.Empty;
    public string ComplaintId { get; set; } = string.Empty;
}
