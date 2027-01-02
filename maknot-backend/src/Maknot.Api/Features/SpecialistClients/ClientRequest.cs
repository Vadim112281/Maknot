using FluentValidation;

namespace Maknot.Api.Features.SpecialistClients;

public sealed record ClientRequest(string FullName, string? Phone);

public sealed class ClientRequestValidator : AbstractValidator<ClientRequest>
{
    public ClientRequestValidator()
    {
        RuleFor(r => r.FullName).NotEmpty().MaximumLength(100);
        RuleFor(r => r.Phone).Matches(@"^(\+380[0-9]{9})?\z");
    }
}
