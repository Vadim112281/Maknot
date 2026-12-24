namespace Maknot.Api.Features.ClientView.ListAppointments;

public sealed record ClientAppointmentResponse(
    DateTimeOffset StartsAt,
    DateTimeOffset EndsAt,
    bool IsMine);
