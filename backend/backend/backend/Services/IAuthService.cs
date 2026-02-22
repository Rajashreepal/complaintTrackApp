using backend.DTOs;
using backend.Models;

namespace backend.Services;

public interface IAuthService
{
    Task<AuthResponse?> LoginAsync(LoginRequest request);
    Task<AuthResponse?> RegisterAsync(RegisterRequest request);
    Task<User?> GetUserByIdAsync(string userId);
    string GenerateJwtToken(User user);
}
