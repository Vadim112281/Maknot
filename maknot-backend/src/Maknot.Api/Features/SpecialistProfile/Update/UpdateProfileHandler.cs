using Maknot.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace Maknot.Api.Features.SpecialistProfile.Update;

public sealed class UpdateProfileHandler(AppDbContext db)
{
    public async Task<ProfileResponse?> HandleAsync(
        Guid userId, UpdateProfileRequest request, CancellationToken cancellationToken)
    {
        var profile = new ProfileResponse(
            request.FullName.Trim(),
            NullIfEmpty(request.Description),
            NullIfEmpty(request.Phone));

        var updated = await db.Users
            .Where(u => u.Id == userId)
            .ExecuteUpdateAsync(s => s
                .SetProperty(u => u.FullName, profile.FullName)
                .SetProperty(u => u.Description, profile.Description)
                .SetProperty(u => u.PhoneNumber, profile.Phone),
                cancellationToken);

        return updated == 0 ? null : profile;
    }

    private static string? NullIfEmpty(string? value)
    {
        var trimmed = value?.Trim();
        return string.IsNullOrEmpty(trimmed) ? null : trimmed;
    }
}
