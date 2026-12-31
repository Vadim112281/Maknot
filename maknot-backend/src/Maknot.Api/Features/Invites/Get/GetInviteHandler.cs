using Maknot.Api.Common;
using Maknot.Api.Features.Auth.Tokens;
using Maknot.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace Maknot.Api.Features.Invites.Get;

public sealed class GetInviteHandler(AppDbContext db)
{
    public async Task<Result<InviteResponse>> HandleAsync(string token, CancellationToken cancellationToken)
    {
        var tokenHash = TokenIssuer.Hash(token);
        var now = DateTimeOffset.UtcNow;

        var specialistName = await db.Invites
            .Where(i => i.TokenHash == tokenHash && i.UsedAt == null && i.ExpiresAt > now)
            .Where(i => db.Clients.Any(c => c.Id == i.ClientId && c.UserId == null))
            .Join(db.Users, i => i.SpecialistId, u => u.Id, (_, u) => u.FullName)
            .FirstOrDefaultAsync(cancellationToken);
        if (specialistName is null)
        {
            return InviteErrors.NotFound;
        }

        return new InviteResponse(specialistName);
    }
}
