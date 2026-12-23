using FluentValidation;

namespace Maknot.Api.Features.Appointments;

public sealed record AppointmentRequest(Guid ClientId, DateTimeOffset StartsAt, DateTimeOffset EndsAt);

public sealed class AppointmentRequestValidator : AbstractValidator<AppointmentRequest>
{
    private static readonly TimeSpan DayStart = TimeSpan.FromHours(8);
    private static readonly TimeSpan DayEnd = TimeSpan.FromHours(21);

    public AppointmentRequestValidator()
    {
        RuleFor(r => r.ClientId).NotEmpty();
        RuleFor(r => r.StartsAt)
            .Cascade(CascadeMode.Stop)
            .NotEmpty()
            .Must(start => start >= DateTimeOffset.UtcNow).WithMessage("Start time cannot be in the past.")
            .Must(start => start.TimeOfDay >= DayStart).WithMessage("Start time cannot be earlier than 08:00.");
        RuleFor(r => r.EndsAt)
            .Cascade(CascadeMode.Stop)
            .NotEmpty()
            .GreaterThan(r => r.StartsAt)
            // EndsAt may arrive with another UTC offset than StartsAt (e.g. 20:30+00:00 is 22:30+02:00),
            // so convert it to the offset of StartsAt before checking its date and time.
            .Must((r, end) => end.ToOffset(r.StartsAt.Offset).Date == r.StartsAt.Date)
            .WithMessage("Appointment must start and end on the same day.")
            .Must((r, end) => end.ToOffset(r.StartsAt.Offset).TimeOfDay <= DayEnd)
            .WithMessage("End time cannot be later than 21:00.");
    }
}
