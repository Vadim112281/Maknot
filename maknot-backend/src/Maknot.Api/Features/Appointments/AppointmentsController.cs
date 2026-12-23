using FluentValidation;
using Maknot.Api.Common;
using Maknot.Api.Features.Appointments.Create;
using Maknot.Api.Features.Appointments.Delete;
using Maknot.Api.Features.Appointments.List;
using Maknot.Api.Features.Appointments.Update;
using Maknot.Infrastructure.Identity;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.IdentityModel.JsonWebTokens;

namespace Maknot.Api.Features.Appointments;

[ApiController]
[Route("api/v1/specialist/appointments")]
[Authorize(Roles = RoleNames.Specialist)]
public sealed class AppointmentsController : ControllerBase
{
    [HttpGet]
    public async Task<ActionResult<IReadOnlyList<AppointmentResponse>>> List(
        [FromQuery] ListAppointmentsRequest request,
        [FromServices] IValidator<ListAppointmentsRequest> validator,
        [FromServices] ListAppointmentsHandler handler,
        CancellationToken cancellationToken)
    {
        var invalid = await this.ValidateAsync(validator, request, cancellationToken);
        if (invalid is not null)
        {
            return invalid;
        }

        return Ok(await handler.HandleAsync(CurrentUserId(), request, cancellationToken));
    }

    [HttpPost]
    public async Task<ActionResult<AppointmentResponse>> Create(
        AppointmentRequest request,
        [FromServices] IValidator<AppointmentRequest> validator,
        [FromServices] CreateAppointmentHandler handler,
        CancellationToken cancellationToken)
    {
        var invalid = await this.ValidateAsync(validator, request, cancellationToken);
        if (invalid is not null)
        {
            return invalid;
        }

        var result = await handler.HandleAsync(CurrentUserId(), request, cancellationToken);
        if (result.Error is not null)
        {
            return this.ToProblem(result.Error);
        }

        return StatusCode(StatusCodes.Status201Created, result.Value);
    }

    [HttpPut("{id:guid}")]
    public async Task<ActionResult<AppointmentResponse>> Update(
        Guid id,
        AppointmentRequest request,
        [FromServices] IValidator<AppointmentRequest> validator,
        [FromServices] UpdateAppointmentHandler handler,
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
        [FromServices] DeleteAppointmentHandler handler,
        CancellationToken cancellationToken)
    {
        var error = await handler.HandleAsync(CurrentUserId(), id, cancellationToken);
        if (error is not null)
        {
            return this.ToProblem(error);
        }

        return NoContent();
    }

    private Guid CurrentUserId() =>
        Guid.Parse(User.FindFirst(JwtRegisteredClaimNames.Sub)!.Value);
}
