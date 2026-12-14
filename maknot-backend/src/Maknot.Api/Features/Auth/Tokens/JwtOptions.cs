namespace Maknot.Api.Features.Auth.Tokens;

public sealed record JwtOptions(string Issuer, string Audience, string Key);
