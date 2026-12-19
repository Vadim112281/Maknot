using FluentValidation;
using Microsoft.AspNetCore.Mvc;

namespace Maknot.Api.Common;

public static class ControllerExtensions
{
    // Returns null when the request is valid.
    public static async Task<ActionResult?> ValidateAsync<T>(
        this ControllerBase controller,
        IValidator<T> validator,
        T request,
        CancellationToken cancellationToken)
    {
        var result = await validator.ValidateAsync(request, cancellationToken);
        if (result.IsValid)
        {
            return null;
        }

        foreach (var failure in result.Errors)
        {
            controller.ModelState.AddModelError(failure.PropertyName, failure.ErrorMessage);
        }

        return controller.ValidationProblem(controller.ModelState);
    }

    public static ObjectResult ToProblem(this ControllerBase controller, Error error)
    {
        var statusCode = StatusCodes.Status500InternalServerError;
        if (error.Type == ErrorType.Unauthorized)
        {
            statusCode = StatusCodes.Status401Unauthorized;
        }
        else if (error.Type == ErrorType.Conflict)
        {
            statusCode = StatusCodes.Status409Conflict;
        }
        else if (error.Type == ErrorType.NotFound)
        {
            statusCode = StatusCodes.Status404NotFound;
        }

        return controller.Problem(detail: error.Message, statusCode: statusCode);
    }
}
