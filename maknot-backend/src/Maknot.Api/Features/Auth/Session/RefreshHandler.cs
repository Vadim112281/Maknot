using Maknot.Api.Common;
using Maknot.Api.Features.Auth.Tokens;
using Maknot.Infrastructure.Identity;
using Maknot.Infrastructure.Persistence;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;

namespace Maknot.Api.Features.Auth.Session;

public sealed class RefreshHandler(AppDbContext db, UserManager<User> userManager, TokenIssuer tokenIssuer)
{
    public async Task<Result<AuthResponse>> RefreshAsync(
        RefreshTokenRequest request, CancellationToken cancellationToken)
    {
        await using var transaction = await db.Database.BeginTransactionAsync(cancellationToken);
        var hash = TokenIssuer.Hash(request.RefreshToken);

        if (await RevokeAsync(hash, cancellationToken) == 0)
        {
            return new Error(ErrorType.Unauthorized, "Invalid refresh token.");
        }

        var userId = await db.RefreshTokens
            .Where(t => t.TokenHash == hash)
            .Select(t => t.UserId)
            .SingleAsync(cancellationToken);
        var user = await userManager.FindByIdAsync(userId.ToString());

        var response = await tokenIssuer.IssueAsync(user!, cancellationToken);
        await transaction.CommitAsync(cancellationToken);
        
        return response;
    }

    public Task LogoutAsync(RefreshTokenRequest request, CancellationToken cancellationToken) =>
        RevokeAsync(TokenIssuer.Hash(request.RefreshToken), cancellationToken);

    // One conditional update, so parallel requests cannot both use a token.
    private Task<int> RevokeAsync(string hash, CancellationToken cancellationToken)
    {
        var now = DateTimeOffset.UtcNow;
        return db.RefreshTokens
            .Where(t => t.TokenHash == hash && t.RevokedAt == null && t.ExpiresAt > now)
            .ExecuteUpdateAsync(s => s.SetProperty(t => t.RevokedAt, now), cancellationToken);
    }
}
