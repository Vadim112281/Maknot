using Maknot.Api.Common;
using Maknot.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace Maknot.Api.Features.Appointments.Delete;

public sealed class DeleteAppointmentHandler(AppDbContext db)
{
    // Returns null when the appointment is deleted.
    public async Task<Error?> HandleAsync(Guid specialistId, Guid id, CancellationToken cancellationToken)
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

        db.Appointments.Remove(appointment);
        await db.SaveChangesAsync(cancellationToken);

        return null;
    }
}
