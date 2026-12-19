using Maknot.Infrastructure.Identity;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Maknot.Infrastructure.Persistence.Configurations;

public sealed class IdentityConfiguration
    : IEntityTypeConfiguration<User>, IEntityTypeConfiguration<IdentityRole<Guid>>
{
    public void Configure(EntityTypeBuilder<User> builder)
    {
        builder.HasIndex(u => u.NormalizedEmail).HasDatabaseName("EmailIndex").IsUnique();
        builder.Property(u => u.Description).HasMaxLength(1000);
        builder.Property(u => u.PhoneNumber).HasMaxLength(20);
        builder.HasOne<User>()
            .WithMany()
            .HasForeignKey(u => u.SpecialistId)
            .OnDelete(DeleteBehavior.Restrict);
    }

    public void Configure(EntityTypeBuilder<IdentityRole<Guid>> builder)
    {
        builder.HasData(
            Role("019a0000-0000-7000-8000-000000000001", RoleNames.Specialist),
            Role("019a0000-0000-7000-8000-000000000002", RoleNames.Client));
    }

    private static IdentityRole<Guid> Role(string id, string name) => new()
    {
        Id = Guid.Parse(id),
        Name = name,
        NormalizedName = name.ToUpperInvariant(),
        ConcurrencyStamp = id
    };
}
