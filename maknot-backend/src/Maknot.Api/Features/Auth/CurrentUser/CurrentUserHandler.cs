using Maknot.Infrastructure.Identity;
using Microsoft.AspNetCore.Identity;

namespace Maknot.Api.Features.Auth.CurrentUser;

public sealed class CurrentUserHandler(UserManager<User> userManager)
{
    public async Task<UserResponse?> HandleAsync(string userId)
    {
        var user = await userManager.FindByIdAsync(userId);
        if (user is null)
        {
            return null;
        }

        var roles = await userManager.GetRolesAsync(user);
        return UserResponse.FromUser(user, roles.Single());
    }
}
