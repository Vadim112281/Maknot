using FluentValidation;

namespace Maknot.Api.Features.SpecialistProfile.Update;

public sealed record UpdateProfileRequest(string FullName, string? Description, string? Phone);

public sealed class UpdateProfileRequestValidator : AbstractValidator<UpdateProfileRequest>
{
    public UpdateProfileRequestValidator()
    {
        RuleFor(r => r.FullName).NotEmpty().MaximumLength(100);
        RuleFor(r => r.Description).MaximumLength(1000);
        RuleFor(r => r.Phone).Matches(@"^(\+380[0-9]{9})?\z");
    }
}
