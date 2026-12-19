using Maknot.Api.Common;
using Maknot.Api.Features.Auth;
using Maknot.Api.Features.Auth.Tokens;
using Maknot.Infrastructure.Identity;
using Maknot.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace Maknot.Api.Features.Invites.Register;

public sealed class RegisterClientHandler(AppDbContext db, AccountCreator accountCreator, TokenIssuer tokenIssuer)
{
    public async Task<Result<AuthResponse>> HandleAsync(
        string token, RegisterClientRequest request, CancellationToken cancellationToken)
    {
        var tokenHash = TokenIssuer.Hash(token);
        var now = DateTimeOffset.UtcNow;
        await using var transaction = await db.Database.BeginTransactionAsync(cancellationToken);

        // Claiming the invite first locks its row, so a parallel registration cannot use it too.
        var validInviteCount = await db.Invites
            .Where(i => i.TokenHash == tokenHash && i.UsedAt == null && i.ExpiresAt > now)
            .ExecuteUpdateAsync(s => s.SetProperty(i => i.UsedAt, now), cancellationToken);
        if (validInviteCount == 0)
        {
            return InviteErrors.NotFound;
        }

        var specialistId = await db.Invites
            .Where(i => i.TokenHash == tokenHash)
            .Select(i => i.SpecialistId)
            .SingleAsync(cancellationToken);

        var user = new User
        {
            FullName = request.FullName,
            Email = request.Email,
            PhoneNumber = request.Phone,
            SpecialistId = specialistId
        };
        var account = await accountCreator.CreateAsync(user, request.Password, RoleNames.Client);
        if (account.Error is not null)
        {
            return account.Error;
        }

        var response = await tokenIssuer.IssueAsync(account.Value!, cancellationToken);
        await transaction.CommitAsync(cancellationToken);

        return response;
    }
}
