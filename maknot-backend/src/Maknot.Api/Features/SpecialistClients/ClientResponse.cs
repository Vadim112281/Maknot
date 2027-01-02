namespace Maknot.Api.Features.SpecialistClients;

public sealed record ClientResponse(Guid Id, string FullName, string? Phone, string? Email);
