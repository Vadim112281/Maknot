using System.Buffers.Text;
using System.Security.Cryptography;
using Maknot.Api.Common;
using Maknot.Api.Features.Auth.Tokens;
using Maknot.Domain.Entities;
using Maknot.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace Maknot.Api.Features.SpecialistClients.CreateInvite;

public sealed class CreateInviteHandler(AppDbContext db)
{
    public async Task<Result<CreateInviteResponse>> HandleAsync(
        Guid specialistId, Guid clientId, CancellationToken cancellationToken)
    {
        var client = await db.Clients
            .AsNoTracking()
            .SingleOrDefaultAsync(c => c.Id == clientId && c.SpecialistId == specialistId, cancellationToken);
        if (client is null)
        {
            return ClientErrors.NotFound;
        }

        if (client.UserId is not null)
        {
            return ClientErrors.HasAccount;
        }

        var token = Base64Url.EncodeToString(RandomNumberGenerator.GetBytes(32));
        var now = DateTimeOffset.UtcNow;
        var invite = new Invite
        {
            SpecialistId = specialistId,
            ClientId = clientId,
            TokenHash = TokenIssuer.Hash(token),
            CreatedAt = now,
            ExpiresAt = now.AddDays(7)
        };

        db.Invites.Add(invite);
        await db.SaveChangesAsync(cancellationToken);

        return new CreateInviteResponse(token, invite.ExpiresAt);
    }
}
