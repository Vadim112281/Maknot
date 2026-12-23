namespace Maknot.Api.Features.Appointments;

public sealed record AppointmentResponse(
    Guid Id,
    Guid ClientId,
    string ClientName,
    DateTimeOffset StartsAt,
    DateTimeOffset EndsAt);
