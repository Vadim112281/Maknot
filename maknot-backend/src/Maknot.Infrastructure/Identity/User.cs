using Microsoft.AspNetCore.Identity;

namespace Maknot.Infrastructure.Identity;

public sealed class User : IdentityUser<Guid>
{
    public required string FullName { get; set; }

    public string? Description { get; set; }

    public Guid? SpecialistId { get; set; }
}
