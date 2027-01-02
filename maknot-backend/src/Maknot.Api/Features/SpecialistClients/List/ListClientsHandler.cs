using System.Globalization;
using Maknot.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace Maknot.Api.Features.SpecialistClients.List;

public sealed class ListClientsHandler(AppDbContext db)
{
    // Sorted in memory: database collation depends on the environment.
    private static readonly StringComparer NameComparer =
        StringComparer.Create(new CultureInfo("uk-UA"), ignoreCase: true);

    public async Task<IReadOnlyList<ClientResponse>> HandleAsync(Guid specialistId, CancellationToken cancellationToken)
    {
        var clients = await db.Clients
            .AsNoTracking()
            .Where(c => c.SpecialistId == specialistId)
            .Select(c => new ClientResponse(
                c.Id,
                c.FullName,
                c.Phone,
                db.Users.Where(u => u.Id == c.UserId).Select(u => u.Email).FirstOrDefault()))
            .ToListAsync(cancellationToken);

        return clients
            .OrderBy(c => c.FullName, NameComparer)
            .ThenBy(c => c.Id)
            .ToList();
    }
}
