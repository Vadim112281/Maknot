namespace Maknot.Domain.Entities;

public sealed class Appointment
{
    public Guid Id { get; init; }
    public required Guid SpecialistId { get; init; }
    public required Guid ClientId { get; set; }
    public required DateTimeOffset StartsAt { get; set; }
    public required DateTimeOffset EndsAt { get; set; }
}
