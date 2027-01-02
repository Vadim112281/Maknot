using Maknot.Api.Common;
using Maknot.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace Maknot.Api.Features.SpecialistClients.Delete;

public sealed class DeleteClientHandler(AppDbContext db)
{
    // Returns null when the client is deleted.
    public async Task<Error?> HandleAsync(Guid specialistId, Guid id, CancellationToken cancellationToken)
    {
        var client = db.Clients.Where(c => c.Id == id && c.SpecialistId == specialistId);

        // One conditional delete, so a concurrent registration cannot leave an account without a client.
        // Can deadlock with that registration (one request gets 500, data stays intact);
        // revisit if it shows up in logs.
        var deleted = await client.Where(c => c.UserId == null).ExecuteDeleteAsync(cancellationToken);
        if (deleted > 0)
        {
            return null;
        }

        return await client.AnyAsync(cancellationToken) ? ClientErrors.HasAccount : ClientErrors.NotFound;
    }
}
