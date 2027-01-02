namespace Maknot.Api.Features.SpecialistClients.CreateInvite;

public sealed record CreateInviteResponse(string Token, DateTimeOffset ExpiresAt);
