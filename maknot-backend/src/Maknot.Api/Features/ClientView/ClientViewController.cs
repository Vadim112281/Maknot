using FluentValidation;
using Maknot.Api.Common;
using Maknot.Api.Features.Appointments.List;
using Maknot.Api.Features.ClientView.ListAppointments;
using Maknot.Api.Features.SpecialistProfile;
using Maknot.Api.Features.SpecialistProfile.Get;
using Maknot.Infrastructure.Identity;
using Maknot.Infrastructure.Persistence;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.JsonWebTokens;

namespace Maknot.Api.Features.ClientView;

[ApiController]
[Route("api/v1/client")]
[Authorize(Roles = RoleNames.Client)]
public sealed class ClientViewController(AppDbContext db) : ControllerBase
{
    [HttpGet("specialist")]
    public async Task<ActionResult<ProfileResponse>> GetSpecialist(
        [FromServices] GetProfileHandler handler,
        CancellationToken cancellationToken)
    {
        var specialistId = await FindSpecialistIdAsync(cancellationToken);
        if (specialistId is null)
        {
            return Unauthorized();
        }

        var profile = await handler.HandleAsync(specialistId.Value, cancellationToken);
        if (profile is null)
        {
            return Unauthorized();
        }

        return profile;
    }

    [HttpGet("appointments")]
    public async Task<ActionResult<IReadOnlyList<ClientAppointmentResponse>>> ListAppointments(
        [FromQuery] ListAppointmentsRequest request,
        [FromServices] IValidator<ListAppointmentsRequest> validator,
        [FromServices] ListClientAppointmentsHandler handler,
        CancellationToken cancellationToken)
    {
        var invalid = await this.ValidateAsync(validator, request, cancellationToken);
        if (invalid is not null)
        {
            return invalid;
        }

        var specialistId = await FindSpecialistIdAsync(cancellationToken);
        if (specialistId is null)
        {
            return Unauthorized();
        }

        return Ok(await handler.HandleAsync(specialistId.Value, CurrentUserId(), request, cancellationToken));
    }

    // Read from the database, not from the request, so a client can't access another specialist's data.
    private Task<Guid?> FindSpecialistIdAsync(CancellationToken cancellationToken)
    {
        var clientId = CurrentUserId();
        return db.Users
            .Where(u => u.Id == clientId)
            .Select(u => u.SpecialistId)
            .FirstOrDefaultAsync(cancellationToken);
    }

    private Guid CurrentUserId() =>
        Guid.Parse(User.FindFirst(JwtRegisteredClaimNames.Sub)!.Value);
}
