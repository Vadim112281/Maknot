using FluentValidation;
using Maknot.Api.Common;
using Maknot.Api.Features.SpecialistProfile.Get;
using Maknot.Api.Features.SpecialistProfile.Update;
using Maknot.Infrastructure.Identity;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.IdentityModel.JsonWebTokens;

namespace Maknot.Api.Features.SpecialistProfile;

[ApiController]
[Route("api/v1/specialist/profile")]
[Authorize(Roles = RoleNames.Specialist)]
public sealed class SpecialistProfileController : ControllerBase
{
    [HttpGet]
    public async Task<ActionResult<ProfileResponse>> Get(
        [FromServices] GetProfileHandler handler,
        CancellationToken cancellationToken)
    {
        var profile = await handler.HandleAsync(CurrentUserId(), cancellationToken);
        if (profile is null)
        {
            return Unauthorized();
        }

        return profile;
    }

    [HttpPut]
    public async Task<ActionResult<ProfileResponse>> Update(
        UpdateProfileRequest request,
        [FromServices] IValidator<UpdateProfileRequest> validator,
        [FromServices] UpdateProfileHandler handler,
        CancellationToken cancellationToken)
    {
        var invalid = await this.ValidateAsync(validator, request, cancellationToken);
        if (invalid is not null)
        {
            return invalid;
        }

        var profile = await handler.HandleAsync(CurrentUserId(), request, cancellationToken);
        if (profile is null)
        {
            return Unauthorized();
        }

        return profile;
    }

    private Guid CurrentUserId() =>
        Guid.Parse(User.FindFirst(JwtRegisteredClaimNames.Sub)!.Value);
}
