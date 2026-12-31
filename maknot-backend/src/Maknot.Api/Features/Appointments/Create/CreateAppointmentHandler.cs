using Maknot.Api.Common;
using Maknot.Domain.Entities;
using Maknot.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace Maknot.Api.Features.Appointments.Create;

public sealed class CreateAppointmentHandler(AppDbContext db)
{
    public async Task<Result<AppointmentResponse>> HandleAsync(
        Guid specialistId, AppointmentRequest request, CancellationToken cancellationToken)
    {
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
            a => a.SpecialistId == specialistId && a.StartsAt < endsAt && a.EndsAt > startsAt,
            cancellationToken);
        if (overlaps)
        {
            return AppointmentErrors.Overlap;
        }

        var appointment = new Appointment
        {
            SpecialistId = specialistId,
            ClientId = request.ClientId,
            StartsAt = startsAt,
            EndsAt = endsAt
        };

        db.Appointments.Add(appointment);
        await db.SaveChangesAsync(cancellationToken);

        return new AppointmentResponse(appointment.Id, appointment.ClientId, clientName, startsAt, endsAt);
    }
}
