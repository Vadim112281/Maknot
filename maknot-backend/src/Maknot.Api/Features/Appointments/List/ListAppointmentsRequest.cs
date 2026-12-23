using FluentValidation;

namespace Maknot.Api.Features.Appointments.List;

public sealed record ListAppointmentsRequest(DateTimeOffset From, DateTimeOffset To);

public sealed class ListAppointmentsRequestValidator : AbstractValidator<ListAppointmentsRequest>
{
    public ListAppointmentsRequestValidator()
    {
        RuleFor(r => r.From).NotEmpty();
        RuleFor(r => r.To).NotEmpty().GreaterThan(r => r.From);
    }
}
