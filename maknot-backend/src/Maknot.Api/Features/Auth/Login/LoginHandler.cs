using Maknot.Api.Common;
using Maknot.Api.Features.Auth.Tokens;
using Maknot.Infrastructure.Identity;
using Maknot.Infrastructure.Persistence;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;

namespace Maknot.Api.Features.Auth.Login;

public sealed class LoginHandler(AppDbContext db, UserManager<User> userManager, TokenIssuer tokenIssuer)
{
    private static readonly Error InvalidCredentials =
        new(ErrorType.Unauthorized, "Invalid email or password.");

    public async Task<Result<AuthResponse>> HandleAsync(
        LoginRequest request, CancellationToken cancellationToken)
    {
        await using var transaction = await db.Database.BeginTransactionAsync(cancellationToken);

        // Locks the user row until commit, so parallel logins run one at a time.
        var email = request.Email.Trim();
        var normalizedEmail = userManager.NormalizeEmail(email);
        await db.Users
            .Where(u => u.NormalizedEmail == normalizedEmail)
            .ExecuteUpdateAsync(
                s => s.SetProperty(u => u.AccessFailedCount, u => u.AccessFailedCount),
                cancellationToken);

        var user = await userManager.FindByEmailAsync(email);
        if (user is null || await userManager.IsLockedOutAsync(user))
        {
            return InvalidCredentials;
        }

        if (!await userManager.CheckPasswordAsync(user, request.Password))
        {
            await userManager.AccessFailedAsync(user);
            // The failed attempt must be saved.
            await transaction.CommitAsync(cancellationToken);
            return InvalidCredentials;
        }

        await userManager.ResetAccessFailedCountAsync(user);
        var response = await tokenIssuer.IssueAsync(user, cancellationToken);
        await transaction.CommitAsync(cancellationToken);

        return response;
    }
}
