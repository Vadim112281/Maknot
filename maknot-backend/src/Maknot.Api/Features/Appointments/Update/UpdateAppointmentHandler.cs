using Maknot.Api.Common;
using Maknot.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace Maknot.Api.Features.Appointments.Update;

public sealed class UpdateAppointmentHandler(AppDbContext db)
{
    public async Task<Result<AppointmentResponse>> HandleAsync(
        Guid specialistId, Guid id, AppointmentRequest request, CancellationToken cancellationToken)
    {
        var appointment = await db.Appointments
            .SingleOrDefaultAsync(a => a.Id == id && a.SpecialistId == specialistId, cancellationToken);
        if (appointment is null)
        {
            return AppointmentErrors.NotFound;
        }

        if (appointment.StartsAt < DateTimeOffset.UtcNow)
        {
            return AppointmentErrors.PastAppointment;
        }

        var startsAt = request.StartsAt.ToUniversalTime();
        var endsAt = request.EndsAt.ToUniversalTime();

        var clientName = await db.Clients
            .Where(c => c.Id == request.ClientId && c.SpecialistId == specialistId)
            .Select(c => c.FullName)
            .SingleOrDefaultAsync(cancellationToken);
        if (clientName is null)
        {
            return AppointmentErrors.ClientNotFound;
        }

        // shortcut: concurrent writes can still overlap; use a database exclusion constraint
        // if several devices or assistants start writing at once.
        var overlaps = await db.Appointments.AnyAsync(
            a => a.SpecialistId == specialistId && a.Id != id && a.StartsAt < endsAt && a.EndsAt > startsAt,
            cancellationToken);
        if (overlaps)
        {
            return AppointmentErrors.Overlap;
        }

        appointment.ClientId = request.ClientId;
        appointment.StartsAt = startsAt;
        appointment.EndsAt = endsAt;
        await db.SaveChangesAsync(cancellationToken);

        return new AppointmentResponse(appointment.Id, appointment.ClientId, clientName, startsAt, endsAt);
    }
}
