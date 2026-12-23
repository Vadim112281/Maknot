using Maknot.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace Maknot.Api.Features.Appointments.List;

public sealed class ListAppointmentsHandler(AppDbContext db)
{
    public async Task<IReadOnlyList<AppointmentResponse>> HandleAsync(
        Guid specialistId, ListAppointmentsRequest request, CancellationToken cancellationToken)
    {
        var from = request.From.ToUniversalTime();
        var to = request.To.ToUniversalTime();

        return await db.Appointments
            .AsNoTracking()
            .Where(a => a.SpecialistId == specialistId && a.StartsAt >= from && a.StartsAt < to)
            .OrderBy(a => a.StartsAt)
            .Join(db.Users, a => a.ClientId, u => u.Id,
                (a, u) => new AppointmentResponse(a.Id, a.ClientId, u.FullName, a.StartsAt, a.EndsAt))
            .ToListAsync(cancellationToken);
    }
}
