using Maknot.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace Maknot.Api.Features.SpecialistProfile.Get;

public sealed class GetProfileHandler(AppDbContext db)
{
    public Task<ProfileResponse?> HandleAsync(Guid userId, CancellationToken cancellationToken) =>
        db.Users
            .AsNoTracking()
            .Where(u => u.Id == userId)
            .Select(u => new ProfileResponse(u.FullName, u.Description, u.PhoneNumber))
            .FirstOrDefaultAsync(cancellationToken);
}
