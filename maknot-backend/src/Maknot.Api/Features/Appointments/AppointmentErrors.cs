using Maknot.Api.Common;

namespace Maknot.Api.Features.Appointments;

public static class AppointmentErrors
{
    public static readonly Error NotFound = new(ErrorType.NotFound, "Appointment not found.");
    public static readonly Error ClientNotFound = new(ErrorType.NotFound, "Client not found.");
    public static readonly Error Overlap = new(ErrorType.Conflict, "Appointment overlaps with another one.");
    public static readonly Error PastAppointment = new(ErrorType.Conflict, "Past appointment cannot be changed.");
}
