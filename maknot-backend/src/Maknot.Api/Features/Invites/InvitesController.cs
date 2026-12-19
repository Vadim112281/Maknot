using FluentValidation;
using Maknot.Api.Common;
using Maknot.Api.Features.Auth;
using Maknot.Api.Features.Invites.Create;
using Maknot.Api.Features.Invites.Get;
using Maknot.Api.Features.Invites.Register;
using Maknot.Infrastructure.Identity;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.IdentityModel.JsonWebTokens;

namespace Maknot.Api.Features.Invites;

[ApiController]
[Route("api/v1")]
public sealed class InvitesController : ControllerBase
{
    [Authorize(Roles = RoleNames.Specialist)]
    [HttpPost("specialist/invites")]
    public async Task<ActionResult<CreateInviteResponse>> Create(
        [FromServices] CreateInviteHandler handler,
        CancellationToken cancellationToken)
    {
        var specialistId = Guid.Parse(User.FindFirst(JwtRegisteredClaimNames.Sub)!.Value);
        var response = await handler.HandleAsync(specialistId, cancellationToken);

        return StatusCode(StatusCodes.Status201Created, response);
    }

    [HttpGet("invites/{token}")]
    public async Task<ActionResult<InviteResponse>> Get(
        string token,
        [FromServices] GetInviteHandler handler,
        CancellationToken cancellationToken)
    {
        var result = await handler.HandleAsync(token, cancellationToken);
        if (result.Error is not null)
        {
            return this.ToProblem(result.Error);
        }

        return result.Value!;
    }

    [HttpPost("invites/{token}/register")]
    public async Task<ActionResult<AuthResponse>> Register(
        string token,
        RegisterClientRequest request,
        [FromServices] IValidator<RegisterClientRequest> validator,
        [FromServices] RegisterClientHandler handler,
        CancellationToken cancellationToken)
    {
        var invalid = await this.ValidateAsync(validator, request, cancellationToken);
        if (invalid is not null)
        {
            return invalid;
        }

        var result = await handler.HandleAsync(token, request, cancellationToken);
        if (result.Error is not null)
        {
            return this.ToProblem(result.Error);
        }

        return result.Value!;
    }
}
