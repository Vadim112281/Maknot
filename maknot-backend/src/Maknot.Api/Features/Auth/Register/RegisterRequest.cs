using FluentValidation;

namespace Maknot.Api.Features.Auth.Register;

public sealed record RegisterRequest(string FullName, string Email, string Password);

public sealed class RegisterRequestValidator : AbstractValidator<RegisterRequest>
{
    public RegisterRequestValidator()
    {
        RuleFor(r => r.FullName).NotEmpty().MaximumLength(100);
        RuleFor(r => r.Email.Trim()).NotEmpty().EmailAddress().MaximumLength(256)
            .OverridePropertyName(nameof(RegisterRequest.Email));
        RuleFor(r => r.Password).NotEmpty().MinimumLength(8);
    }
}
