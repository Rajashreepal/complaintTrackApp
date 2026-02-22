using backend.DTOs;
using backend.Models;

namespace backend.Services;

public interface IComplaintService
{
    Task<List<Complaint>> GetAllComplaintsAsync();
    Task<Complaint?> GetComplaintByIdAsync(string id);
    Task<Complaint> CreateComplaintAsync(CreateComplaintRequest request, string userId);
    Task<bool> UpdateComplaintStatusAsync(string id, UpdateComplaintStatusRequest request);
    Task<bool> AddCommentAsync(string id, AddCommentRequest request);
    Task<bool> AssignComplaintAsync(string id, AssignComplaintRequest request);
    Task<ComplaintStatsResponse> GetStatsAsync();
    Task<List<Complaint>> FilterComplaintsAsync(string? status, string? priority, string? search);
}
