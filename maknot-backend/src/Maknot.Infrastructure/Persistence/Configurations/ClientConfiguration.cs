using Maknot.Domain.Entities;
using Maknot.Infrastructure.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Maknot.Infrastructure.Persistence.Configurations;

public sealed class ClientConfiguration : IEntityTypeConfiguration<Client>
{
    public void Configure(EntityTypeBuilder<Client> builder)
    {
        builder.Property(c => c.FullName).HasMaxLength(100);
        builder.Property(c => c.Phone).HasMaxLength(20);
        builder.HasIndex(c => c.SpecialistId);
        builder.HasIndex(c => c.UserId).IsUnique();
        builder.HasOne<User>()
            .WithMany()
            .HasForeignKey(c => c.SpecialistId)
            .OnDelete(DeleteBehavior.Cascade);
        builder.HasOne<User>()
            .WithMany()
            .HasForeignKey(c => c.UserId)
            .OnDelete(DeleteBehavior.Restrict);
    }
}
