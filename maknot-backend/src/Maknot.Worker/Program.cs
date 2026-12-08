using Maknot.Infrastructure;
using Maknot.Worker.Jobs;

var builder = Host.CreateApplicationBuilder(args);

builder.Services
    .AddMaknotInfrastructure(builder.Configuration)
    .AddHostedService<MaknotWorkerHost>();

var host = builder.Build();
host.Run();