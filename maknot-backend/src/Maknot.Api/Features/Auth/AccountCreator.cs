using Maknot.Api.Common;
using Maknot.Infrastructure.Identity;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Npgsql;

namespace Maknot.Api.Features.Auth;

public sealed class AccountCreator(UserManager<User> userManager)
{
    private static readonly Error EmailTaken = new(ErrorType.Conflict, "Email is already registered.");

    public async Task<Result<User>> CreateAsync(User user, string password, string role)
    {
        user.FullName = user.FullName.Trim();
        user.Email = user.Email!.Trim();
        user.UserName = user.Email;
        user.PhoneNumber = string.IsNullOrWhiteSpace(user.PhoneNumber) ? null : user.PhoneNumber.Trim();

        try
        {
            var created = await userManager.CreateAsync(user, password);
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

        ThrowIfFailed(await userManager.AddToRoleAsync(user, role));

        return user;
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
