using Microsoft.AspNetCore.Mvc;

namespace Maknot.Api.Features.Ping;

[ApiController]
[Route("api/v1/ping")]
public class PingController : ControllerBase
{
    [HttpGet]
    public ActionResult<PingResponse> Get() => new PingResponse("ok");
}

public record PingResponse(string Status);
