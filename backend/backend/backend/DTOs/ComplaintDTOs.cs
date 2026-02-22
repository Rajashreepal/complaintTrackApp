using backend.Models;

namespace backend.DTOs;

public record CreateComplaintRequest(
    string Title,
    string Description,
    ComplaintCategory Category,
    ComplaintPriority Priority,
    string? Location
);

public record UpdateComplaintStatusRequest(
    ComplaintStatus Status,
    string AdminName
);

public record AddCommentRequest(
    string Text,
    string Author,
    CommentRole Role,
    string Initials
);

public record AssignComplaintRequest(string AssignedTo);

public record ComplaintStatsResponse(
    int Total,
    int Open,
    int InProgress,
    int Resolved
);
