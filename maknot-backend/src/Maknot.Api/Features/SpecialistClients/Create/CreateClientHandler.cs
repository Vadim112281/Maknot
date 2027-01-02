using Maknot.Domain.Entities;
using Maknot.Infrastructure.Persistence;

namespace Maknot.Api.Features.SpecialistClients.Create;

public sealed class CreateClientHandler(AppDbContext db)
{
    public async Task<ClientResponse> HandleAsync(
        Guid specialistId, ClientRequest request, CancellationToken cancellationToken)
    {
        var client = new Client
        {
            SpecialistId = specialistId,
            FullName = request.FullName.Trim(),
            Phone = string.IsNullOrEmpty(request.Phone) ? null : request.Phone
        };

        db.Clients.Add(client);
        await db.SaveChangesAsync(cancellationToken);

        return new ClientResponse(client.Id, client.FullName, client.Phone, null);
    }
}
