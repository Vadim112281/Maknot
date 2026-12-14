using Maknot.Infrastructure.Identity;

namespace Maknot.Api.Features.Auth;

public sealed record UserResponse(Guid Id, string FullName, string Email, string Role)
{
    public static UserResponse FromUser(User user, string role) =>
        new(user.Id, user.FullName, user.Email!, role);
}

public sealed record AuthResponse(string AccessToken, string RefreshToken, UserResponse User);
