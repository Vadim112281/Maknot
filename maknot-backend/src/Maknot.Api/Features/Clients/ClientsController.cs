using Maknot.Api.Features.Clients.List;
using Maknot.Infrastructure.Identity;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.IdentityModel.JsonWebTokens;

namespace Maknot.Api.Features.Clients;

[ApiController]
[Route("api/v1/specialist/clients")]
[Authorize(Roles = RoleNames.Specialist)]
public sealed class ClientsController : ControllerBase
{
    [HttpGet]
    public async Task<ActionResult<IReadOnlyList<ClientResponse>>> List(
        [FromServices] ListClientsHandler handler,
        CancellationToken cancellationToken)
    {
        var specialistId = Guid.Parse(User.FindFirst(JwtRegisteredClaimNames.Sub)!.Value);

        return Ok(await handler.HandleAsync(specialistId, cancellationToken));
    }
}
