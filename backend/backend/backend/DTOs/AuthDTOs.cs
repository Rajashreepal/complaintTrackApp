using backend.Models;

namespace backend.DTOs;

public record LoginRequest(string Email, string Password, UserRole Role);

public record RegisterRequest(
    string FirstName,
    string LastName,
    string Email,
    string Password,
    string? RollNo,
    string? Department,
    UserRole Role
);

public record AuthResponse(
    string Id,
    string Name,
    string Email,
    UserRole Role,
    string Initials,
    string? Department,
    string? RollNo,
    string Token
);
