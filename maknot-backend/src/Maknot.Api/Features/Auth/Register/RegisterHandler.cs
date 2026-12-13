using Maknot.Api.Common;
using Maknot.Api.Features.Auth.Tokens;
using Maknot.Infrastructure.Identity;
using Maknot.Infrastructure.Persistence;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Npgsql;

namespace Maknot.Api.Features.Auth.Register;

public sealed class RegisterHandler(AppDbContext db, UserManager<User> userManager, TokenIssuer tokenIssuer)
{
    private static readonly Error EmailTaken = new(ErrorType.Conflict, "Email is already registered.");

    public async Task<Result<AuthResponse>> HandleAsync(
        RegisterRequest request, CancellationToken cancellationToken)
    {
        await using var transaction = await db.Database.BeginTransactionAsync(cancellationToken);
        var email = request.Email.Trim();
        var user = new User
        {
            FullName = request.FullName.Trim(),
            Email = email,
            UserName = email
        };

        try
        {
            var created = await userManager.CreateAsync(user, request.Password);
            if (created.Errors.Any(e => e.Code is "DuplicateEmail" or "DuplicateUserName"))
            {
                return EmailTaken;
            }

            ThrowIfFailed(created);
        }
        // Concurrent registration with the same email passes Identity's check.
        catch (DbUpdateException e) when (e.InnerException is PostgresException
            { SqlState: PostgresErrorCodes.UniqueViolation })
        {
            return EmailTaken;
        }

        ThrowIfFailed(await userManager.AddToRoleAsync(user, RoleNames.Specialist));

        var response = await tokenIssuer.IssueAsync(user, cancellationToken);
        await transaction.CommitAsync(cancellationToken);
        
        return response;
    }

    private static void ThrowIfFailed(IdentityResult result)
    {
        if (!result.Succeeded)
        {
            throw new InvalidOperationException(
                string.Join(", ", result.Errors.Select(e => e.Code)));
        }
    }
}
