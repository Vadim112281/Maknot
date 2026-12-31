namespace Maknot.Domain.Entities;

// A client's card in a specialist's notebook, not a login account.
// UserId stays null until the client registers by the card's invite.
public sealed class Client
{
    public Guid Id { get; init; }
    public required Guid SpecialistId { get; init; }
    public required string FullName { get; set; }
    public string? Phone { get; set; }
    public Guid? UserId { get; set; }
}
