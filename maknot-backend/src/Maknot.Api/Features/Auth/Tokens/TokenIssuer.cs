using System.Security.Cryptography;
using System.Text;
using Maknot.Infrastructure.Identity;
using Maknot.Infrastructure.Persistence;
using Microsoft.AspNetCore.Identity;
using Microsoft.IdentityModel.JsonWebTokens;
using Microsoft.IdentityModel.Tokens;

namespace Maknot.Api.Features.Auth.Tokens;

public sealed class TokenIssuer(AppDbContext db, UserManager<User> userManager, JwtOptions jwt)
{
    public async Task<AuthResponse> IssueAsync(User user, CancellationToken cancellationToken)
    {
        var role = (await userManager.GetRolesAsync(user)).Single();
        var now = DateTimeOffset.UtcNow;
        var refreshToken = Convert.ToHexString(RandomNumberGenerator.GetBytes(32));

        db.RefreshTokens.Add(new RefreshToken
        {
            UserId = user.Id,
            TokenHash = Hash(refreshToken),
            CreatedAt = now,
            ExpiresAt = now.AddDays(30)
        });
        await db.SaveChangesAsync(cancellationToken);

        var accessToken = new JsonWebTokenHandler().CreateToken(new SecurityTokenDescriptor
        {
            Issuer = jwt.Issuer,
            Audience = jwt.Audience,
            Expires = now.AddMinutes(15).UtcDateTime,
            Claims = new Dictionary<string, object>
            {
                [JwtRegisteredClaimNames.Sub] = user.Id.ToString(),
                ["role"] = role
            },
            SigningCredentials = new SigningCredentials(
                new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwt.Key)),
                SecurityAlgorithms.HmacSha256)
        });

        return new AuthResponse(
            accessToken,
            refreshToken,
            UserResponse.FromUser(user, role));
    }

    public static string Hash(string refreshToken) =>
        Convert.ToHexString(SHA256.HashData(Encoding.UTF8.GetBytes(refreshToken)));
}
