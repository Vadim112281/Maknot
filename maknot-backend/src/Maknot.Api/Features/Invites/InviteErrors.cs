using Maknot.Api.Common;

namespace Maknot.Api.Features.Invites;

public static class InviteErrors
{
    public static readonly Error NotFound = new(ErrorType.NotFound, "Invite is invalid or expired.");
}
