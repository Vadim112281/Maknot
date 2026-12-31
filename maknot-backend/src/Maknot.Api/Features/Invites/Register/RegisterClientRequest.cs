using FluentValidation;

namespace Maknot.Api.Features.Invites.Register;

public sealed record RegisterClientRequest(string FullName, string Email, string Password, string? Phone);

public sealed class RegisterClientRequestValidator : AbstractValidator<RegisterClientRequest>
{
    public RegisterClientRequestValidator()
    {
        RuleFor(r => r.FullName).NotEmpty().MaximumLength(100);
        RuleFor(r => r.Email.Trim()).NotEmpty().EmailAddress().MaximumLength(256)
            .OverridePropertyName(nameof(RegisterClientRequest.Email));
        RuleFor(r => r.Password).NotEmpty().MinimumLength(8);
        RuleFor(r => r.Phone).Matches(@"^(\+380[0-9]{9})?\z");
    }
}
