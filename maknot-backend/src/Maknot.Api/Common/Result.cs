namespace Maknot.Api.Common;

public enum ErrorType { Unauthorized, Conflict, NotFound }

public sealed record Error(ErrorType Type, string Message);

public sealed class Result<T>
{
    private Result(T? value, Error? error) => (Value, Error) = (value, error);

    public T? Value { get; }
    public Error? Error { get; }

    public static implicit operator Result<T>(T value) => new(value, null);
    public static implicit operator Result<T>(Error error) => new(default, error);
}
