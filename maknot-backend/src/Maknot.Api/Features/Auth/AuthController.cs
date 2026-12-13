using FluentValidation;
using Maknot.Api.Common;
using Maknot.Api.Features.Auth.CurrentUser;
using Maknot.Api.Features.Auth.Login;
using Maknot.Api.Features.Auth.Register;
using Maknot.Api.Features.Auth.Session;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.IdentityModel.JsonWebTokens;

namespace Maknot.Api.Features.Auth;

[ApiController]
[Route("api/v1/auth")]
public sealed class AuthController : ControllerBase
{
    [HttpPost("register")]
    public async Task<ActionResult<AuthResponse>> Register(
        RegisterRequest request,
        [FromServices] IValidator<RegisterRequest> validator,
        [FromServices] RegisterHandler handler,
        CancellationToken cancellationToken)
    {
        var invalid = await this.ValidateAsync(validator, request, cancellationToken);
        if (invalid is not null)
        {
            return invalid;
        }

        var result = await handler.HandleAsync(request, cancellationToken);
        if (result.Error is not null)
        {
            return this.ToProblem(result.Error);
        }

        return result.Value!;
    }

    [HttpPost("login")]
    public async Task<ActionResult<AuthResponse>> Login(
        LoginRequest request,
        [FromServices] IValidator<LoginRequest> validator,
        [FromServices] LoginHandler handler,
        CancellationToken cancellationToken)
    {
        var invalid = await this.ValidateAsync(validator, request, cancellationToken);
        if (invalid is not null)
        {
            return invalid;
        }

        var result = await handler.HandleAsync(request, cancellationToken);
        if (result.Error is not null)
        {
            return this.ToProblem(result.Error);
        }

        return result.Value!;
    }

    [HttpPost("refresh")]
    public async Task<ActionResult<AuthResponse>> Refresh(
        RefreshTokenRequest request,
        [FromServices] IValidator<RefreshTokenRequest> validator,
        [FromServices] RefreshHandler handler,
        CancellationToken cancellationToken)
    {
        var invalid = await this.ValidateAsync(validator, request, cancellationToken);
        if (invalid is not null)
        {
            return invalid;
        }

        var result = await handler.RefreshAsync(request, cancellationToken);
        if (result.Error is not null)
        {
            return this.ToProblem(result.Error);
        }

        return result.Value!;
    }

    [HttpPost("logout")]
    public async Task<ActionResult> Logout(
        RefreshTokenRequest request,
        [FromServices] IValidator<RefreshTokenRequest> validator,
        [FromServices] RefreshHandler handler,
        CancellationToken cancellationToken)
    {
        var invalid = await this.ValidateAsync(validator, request, cancellationToken);
        if (invalid is not null)
        {
            return invalid;
        }

        await handler.LogoutAsync(request, cancellationToken);
        return NoContent();
    }

    [Authorize]
    [HttpGet("me")]
    public async Task<ActionResult<UserResponse>> Me([FromServices] CurrentUserHandler handler)
    {
        var userId = User.FindFirst(JwtRegisteredClaimNames.Sub)!.Value;
        var user = await handler.HandleAsync(userId);
        if (user is null)
        {
            return Unauthorized();
        }

        return user;
    }
}
