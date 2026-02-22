using Microsoft.EntityFrameworkCore;
using backend.Data;
using backend.DTOs;
using backend.Models;

namespace backend.Services;

public class ComplaintService : IComplaintService
{
    private readonly AppDbContext _context;

    public ComplaintService(AppDbContext context)
    {
        _context = context;
    }

    public async Task<List<Complaint>> GetAllComplaintsAsync()
    {
        return await _context.Complaints
            .Include(c => c.Comments)
            .OrderByDescending(c => c.CreatedAt)
            .ToListAsync();
    }

    public async Task<Complaint?> GetComplaintByIdAsync(string id)
    {
        return await _context.Complaints
            .Include(c => c.Comments)
            .FirstOrDefaultAsync(c => c.Id == id);
    }

    public async Task<Complaint> CreateComplaintAsync(CreateComplaintRequest request, string userId)
    {
        var user = await _context.Users.FindAsync(userId);
        if (user == null) throw new Exception("User not found");

        var complaint = new Complaint
        {
            Title = request.Title,
            Description = request.Description,
            Category = request.Category,
            Priority = request.Priority,
            Location = request.Location,
            RaisedBy = user.Name,
            RaisedByInitials = user.Initials,
            Status = ComplaintStatus.Open
        };

        _context.Complaints.Add(complaint);
        await _context.SaveChangesAsync();

        return complaint;
    }

    public async Task<bool> UpdateComplaintStatusAsync(string id, UpdateComplaintStatusRequest request)
    {
        var complaint = await _context.Complaints
            .Include(c => c.Comments)
            .FirstOrDefaultAsync(c => c.Id == id);
        
        if (complaint == null) return false;

        complaint.Status = request.Status;
        complaint.UpdatedAt = DateTime.UtcNow;

        var systemComment = new Comment
        {
            Author = "System",
            Role = CommentRole.System,
            Initials = "SY",
            Text = $"Status changed to {request.Status} by {request.AdminName}",
            ComplaintId = id
        };

        complaint.Comments.Insert(0, systemComment);
        await _context.SaveChangesAsync();

        return true;
    }

    public async Task<bool> AddCommentAsync(string id, AddCommentRequest request)
    {
        var complaint = await _context.Complaints.FindAsync(id);
        if (complaint == null) return false;

        var comment = new Comment
        {
            Author = request.Author,
            Role = request.Role,
            Initials = request.Initials,
            Text = request.Text,
            ComplaintId = id
        };

        _context.Comments.Add(comment);
        complaint.UpdatedAt = DateTime.UtcNow;
        await _context.SaveChangesAsync();

        return true;
    }

    public async Task<bool> AssignComplaintAsync(string id, AssignComplaintRequest request)
    {
        var complaint = await _context.Complaints.FindAsync(id);
        if (complaint == null) return false;

        complaint.AssignedTo = request.AssignedTo;
        complaint.UpdatedAt = DateTime.UtcNow;
        await _context.SaveChangesAsync();

        return true;
    }

    public async Task<ComplaintStatsResponse> GetStatsAsync()
    {
        var complaints = await _context.Complaints.ToListAsync();
        
        return new ComplaintStatsResponse(
            complaints.Count,
            complaints.Count(c => c.Status == ComplaintStatus.Open),
            complaints.Count(c => c.Status == ComplaintStatus.InProgress),
            complaints.Count(c => c.Status == ComplaintStatus.Resolved)
        );
    }

    public async Task<List<Complaint>> FilterComplaintsAsync(string? status, string? priority, string? search)
    {
        var query = _context.Complaints.Include(c => c.Comments).AsQueryable();

        if (!string.IsNullOrEmpty(status) && status != "all")
        {
            if (Enum.TryParse<ComplaintStatus>(status, true, out var statusEnum))
                query = query.Where(c => c.Status == statusEnum);
        }

        if (!string.IsNullOrEmpty(priority) && priority != "all")
        {
            if (Enum.TryParse<ComplaintPriority>(priority, true, out var priorityEnum))
                query = query.Where(c => c.Priority == priorityEnum);
        }

        if (!string.IsNullOrEmpty(search))
        {
            var searchLower = search.ToLower();
            query = query.Where(c =>
                c.Title.ToLower().Contains(searchLower) ||
                c.Id.ToLower().Contains(searchLower) ||
                c.Category.ToString().ToLower().Contains(searchLower)
            );
        }

        return await query.OrderByDescending(c => c.CreatedAt).ToListAsync();
    }
}
