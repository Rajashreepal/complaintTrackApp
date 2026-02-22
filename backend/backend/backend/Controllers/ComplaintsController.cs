using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;
using backend.DTOs;
using backend.Services;

namespace backend.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class ComplaintsController : ControllerBase
{
    private readonly IComplaintService _complaintService;

    public ComplaintsController(IComplaintService complaintService)
    {
        _complaintService = complaintService;
    }

    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        var complaints = await _complaintService.GetAllComplaintsAsync();
        return Ok(complaints);
    }

    [HttpGet("{id}")]
    public async Task<IActionResult> GetById(string id)
    {
        var complaint = await _complaintService.GetComplaintByIdAsync(id);
        
        if (complaint == null)
            return NotFound(new { message = "Complaint not found" });

        return Ok(complaint);
    }

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateComplaintRequest request)
    {
        var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        if (userId == null) return Unauthorized();

        var complaint = await _complaintService.CreateComplaintAsync(request, userId);
        return CreatedAtAction(nameof(GetById), new { id = complaint.Id }, complaint);
    }

    [HttpPut("{id}/status")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> UpdateStatus(string id, [FromBody] UpdateComplaintStatusRequest request)
    {
        var success = await _complaintService.UpdateComplaintStatusAsync(id, request);
        
        if (!success)
            return NotFound(new { message = "Complaint not found" });

        return NoContent();
    }

    [HttpPost("{id}/comments")]
    public async Task<IActionResult> AddComment(string id, [FromBody] AddCommentRequest request)
    {
        var success = await _complaintService.AddCommentAsync(id, request);
        
        if (!success)
            return NotFound(new { message = "Complaint not found" });

        return NoContent();
    }

    [HttpPut("{id}/assign")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> Assign(string id, [FromBody] AssignComplaintRequest request)
    {
        var success = await _complaintService.AssignComplaintAsync(id, request);
        
        if (!success)
            return NotFound(new { message = "Complaint not found" });

        return NoContent();
    }

    [HttpGet("stats")]
    public async Task<IActionResult> GetStats()
    {
        var stats = await _complaintService.GetStatsAsync();
        return Ok(stats);
    }

    [HttpGet("filter")]
    public async Task<IActionResult> Filter([FromQuery] string? status, [FromQuery] string? priority, [FromQuery] string? search)
    {
        var complaints = await _complaintService.FilterComplaintsAsync(status, priority, search);
        return Ok(complaints);
    }
}
