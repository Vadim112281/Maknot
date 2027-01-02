using FluentValidation;
using Maknot.Api.Common;
using Maknot.Api.Features.SpecialistClients.Create;
using Maknot.Api.Features.SpecialistClients.CreateInvite;
using Maknot.Api.Features.SpecialistClients.Delete;
using Maknot.Api.Features.SpecialistClients.List;
using Maknot.Api.Features.SpecialistClients.Update;
using Maknot.Infrastructure.Identity;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.IdentityModel.JsonWebTokens;

namespace Maknot.Api.Features.SpecialistClients;

[ApiController]
[Route("api/v1/specialist/clients")]
[Authorize(Roles = RoleNames.Specialist)]
public sealed class SpecialistClientsController : ControllerBase
{
    [HttpGet]
    public async Task<ActionResult<IReadOnlyList<ClientResponse>>> List(
        [FromServices] ListClientsHandler handler,
        CancellationToken cancellationToken)
    {
        return Ok(await handler.HandleAsync(CurrentUserId(), cancellationToken));
    }

    [HttpPost]
    public async Task<ActionResult<ClientResponse>> Create(
        ClientRequest request,
        [FromServices] IValidator<ClientRequest> validator,
        [FromServices] CreateClientHandler handler,
        CancellationToken cancellationToken)
    {
        var invalid = await this.ValidateAsync(validator, request, cancellationToken);
        if (invalid is not null)
        {
            return invalid;
        }

        var response = await handler.HandleAsync(CurrentUserId(), request, cancellationToken);

        return StatusCode(StatusCodes.Status201Created, response);
    }

    [HttpPut("{id:guid}")]
    public async Task<ActionResult<ClientResponse>> Update(
        Guid id,
        ClientRequest request,
        [FromServices] IValidator<ClientRequest> validator,
        [FromServices] UpdateClientHandler handler,
        CancellationToken cancellationToken)
    {
        var invalid = await this.ValidateAsync(validator, request, cancellationToken);
        if (invalid is not null)
        {
            return invalid;
        }

        var result = await handler.HandleAsync(CurrentUserId(), id, request, cancellationToken);
        if (result.Error is not null)
        {
            return this.ToProblem(result.Error);
        }

        return result.Value!;
    }

    [HttpDelete("{id:guid}")]
    public async Task<IActionResult> Delete(
        Guid id,
        [FromServices] DeleteClientHandler handler,
        CancellationToken cancellationToken)
    {
        var error = await handler.HandleAsync(CurrentUserId(), id, cancellationToken);
        if (error is not null)
        {
            return this.ToProblem(error);
        }

        return NoContent();
    }

    [HttpPost("{id:guid}/invite")]
    public async Task<ActionResult<CreateInviteResponse>> CreateInvite(
        Guid id,
        [FromServices] CreateInviteHandler handler,
        CancellationToken cancellationToken)
    {
        var result = await handler.HandleAsync(CurrentUserId(), id, cancellationToken);
        if (result.Error is not null)
        {
            return this.ToProblem(result.Error);
        }

        return StatusCode(StatusCodes.Status201Created, result.Value);
    }

    private Guid CurrentUserId() =>
        Guid.Parse(User.FindFirst(JwtRegisteredClaimNames.Sub)!.Value);
}
