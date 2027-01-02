using Maknot.Api.Common;

namespace Maknot.Api.Features.SpecialistClients;

public static class ClientErrors
{
    public static readonly Error NotFound = new(ErrorType.NotFound, "Client not found.");
    public static readonly Error HasAccount = new(ErrorType.Conflict, "Client already has an account.");
}
