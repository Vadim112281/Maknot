namespace Maknot.Api.Features.Invites.Create;

public sealed record CreateInviteResponse(string Token, DateTimeOffset ExpiresAt);
