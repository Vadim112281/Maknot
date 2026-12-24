using Maknot.Api.Features.Appointments.List;
using Maknot.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace Maknot.Api.Features.ClientView.ListAppointments;

public sealed class ListClientAppointmentsHandler(AppDbContext db)
{
    public async Task<IReadOnlyList<ClientAppointmentResponse>> HandleAsync(
        Guid specialistId, Guid clientId, ListAppointmentsRequest request, CancellationToken cancellationToken)
    {
        var from = request.From.ToUniversalTime();
        var to = request.To.ToUniversalTime();

        return await db.Appointments
            .AsNoTracking()
            .Where(a => a.SpecialistId == specialistId && a.StartsAt >= from && a.StartsAt < to)
            .OrderBy(a => a.StartsAt)
            .Select(a => new ClientAppointmentResponse(a.StartsAt, a.EndsAt, a.ClientId == clientId))
            .ToListAsync(cancellationToken);
    }
}
