using Maknot.Api.Common;
using Maknot.Api.Features.Auth.Tokens;
using Maknot.Infrastructure.Identity;
using Maknot.Infrastructure.Persistence;

namespace Maknot.Api.Features.Auth.Register;

public sealed class RegisterHandler(AppDbContext db, AccountCreator accountCreator, TokenIssuer tokenIssuer)
{
    public async Task<Result<AuthResponse>> HandleAsync(
        RegisterRequest request, CancellationToken cancellationToken)
    {
        await using var transaction = await db.Database.BeginTransactionAsync(cancellationToken);
        var user = new User { FullName = request.FullName, Email = request.Email };
        var account = await accountCreator.CreateAsync(user, request.Password, RoleNames.Specialist);
        if (account.Error is not null)
        {
            return account.Error;
        }

        var response = await tokenIssuer.IssueAsync(account.Value!, cancellationToken);
        await transaction.CommitAsync(cancellationToken);
        
        return response;
    }
}
