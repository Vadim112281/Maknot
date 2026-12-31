namespace Maknot.Domain.Entities;

public sealed class Invite
{
    public Guid Id { get; init; }
    public required Guid SpecialistId { get; init; }
    public required Guid ClientId { get; init; }
    public required string TokenHash { get; init; }
    public required DateTimeOffset CreatedAt { get; init; }
    public required DateTimeOffset ExpiresAt { get; init; }
    public DateTimeOffset? UsedAt { get; set; }
}
