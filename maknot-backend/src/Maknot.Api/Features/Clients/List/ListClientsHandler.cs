using System.Globalization;
using Maknot.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace Maknot.Api.Features.Clients.List;

public sealed class ListClientsHandler(AppDbContext db)
{
    // Sorted in memory: database collation depends on the environment.
    private static readonly StringComparer NameComparer =
        StringComparer.Create(new CultureInfo("uk-UA"), ignoreCase: true);

    public async Task<IReadOnlyList<ClientResponse>> HandleAsync(Guid specialistId, CancellationToken cancellationToken)
    {
        var clients = await db.Users
            .AsNoTracking()
            .Where(u => u.SpecialistId == specialistId)
            .Select(u => new ClientResponse(u.Id, u.FullName, u.PhoneNumber, u.Email!))
            .ToListAsync(cancellationToken);

        return clients
            .OrderBy(c => c.FullName, NameComparer)
            .ThenBy(c => c.Id)
            .ToList();
    }
}
