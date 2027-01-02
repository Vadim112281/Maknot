using Maknot.Api.Common;
using Maknot.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace Maknot.Api.Features.SpecialistClients.Update;

public sealed class UpdateClientHandler(AppDbContext db)
{
    public async Task<Result<ClientResponse>> HandleAsync(
        Guid specialistId, Guid id, ClientRequest request, CancellationToken cancellationToken)
    {
        var client = await db.Clients
            .SingleOrDefaultAsync(c => c.Id == id && c.SpecialistId == specialistId, cancellationToken);
        if (client is null)
        {
            return ClientErrors.NotFound;
        }

        client.FullName = request.FullName.Trim();
        client.Phone = string.IsNullOrEmpty(request.Phone) ? null : request.Phone;
        await db.SaveChangesAsync(cancellationToken);

        var email = await db.Users
            .Where(u => u.Id == client.UserId)
            .Select(u => u.Email)
            .FirstOrDefaultAsync(cancellationToken);

        return new ClientResponse(client.Id, client.FullName, client.Phone, email);
    }
}
