namespace Maknot.Worker.Jobs;

internal sealed class MaknotWorkerHost(ILogger<MaknotWorkerHost> logger) : BackgroundService
{
    protected override async Task ExecuteAsync(CancellationToken stoppingToken)
    {
        logger.LogInformation("Maknot worker started");

        while (!stoppingToken.IsCancellationRequested)
        {
            // Outbox, reminders (24h/2h), deferred membership deductions — upcoming slices.
            await Task.Delay(TimeSpan.FromMinutes(1), stoppingToken);
        }
    }
}