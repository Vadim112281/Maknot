namespace Maknot.Api.Features.Clients;

public sealed record ClientResponse(Guid Id, string FullName, string? Phone, string? Email);
