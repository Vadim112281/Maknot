using Maknot.Domain.Entities;
using Maknot.Infrastructure.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Maknot.Infrastructure.Persistence.Configurations;

public sealed class InviteConfiguration : IEntityTypeConfiguration<Invite>
{
    public void Configure(EntityTypeBuilder<Invite> builder)
    {
        builder.HasIndex(i => i.TokenHash).IsUnique();
        builder.HasOne<User>()
            .WithMany()
            .HasForeignKey(i => i.SpecialistId)
            .OnDelete(DeleteBehavior.Cascade);
        builder.HasOne<Client>()
            .WithMany()
            .HasForeignKey(i => i.ClientId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}
