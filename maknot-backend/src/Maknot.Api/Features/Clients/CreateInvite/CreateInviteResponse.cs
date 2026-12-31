namespace Maknot.Api.Features.Clients.CreateInvite;

public sealed record CreateInviteResponse(string Token, DateTimeOffset ExpiresAt);
