using System.Buffers.Text;
using System.Security.Cryptography;
using Maknot.Api.Features.Auth.Tokens;
using Maknot.Domain.Entities;
using Maknot.Infrastructure.Persistence;

namespace Maknot.Api.Features.Invites.Create;

public sealed class CreateInviteHandler(AppDbContext db)
{
    public async Task<CreateInviteResponse> HandleAsync(Guid specialistId, CancellationToken cancellationToken)
    {
        var token = Base64Url.EncodeToString(RandomNumberGenerator.GetBytes(32));
        var now = DateTimeOffset.UtcNow;
        var invite = new Invite
        {
            SpecialistId = specialistId,
            TokenHash = TokenIssuer.Hash(token),
            CreatedAt = now,
            ExpiresAt = now.AddDays(7)
        };

        db.Invites.Add(invite);
        await db.SaveChangesAsync(cancellationToken);

        return new CreateInviteResponse(token, invite.ExpiresAt);
    }
}
