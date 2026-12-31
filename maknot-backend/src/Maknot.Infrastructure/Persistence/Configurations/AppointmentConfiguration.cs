using Maknot.Domain.Entities;
using Maknot.Infrastructure.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Maknot.Infrastructure.Persistence.Configurations;

public sealed class AppointmentConfiguration : IEntityTypeConfiguration<Appointment>
{
    public void Configure(EntityTypeBuilder<Appointment> builder)
    {
        builder.HasIndex(a => new { a.SpecialistId, a.StartsAt });
        builder.HasOne<User>()
            .WithMany()
            .HasForeignKey(a => a.SpecialistId)
            .OnDelete(DeleteBehavior.Cascade);
        builder.HasOne<Client>()
            .WithMany()
            .HasForeignKey(a => a.ClientId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}
