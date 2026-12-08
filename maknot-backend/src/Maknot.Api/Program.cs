using Maknot.Infrastructure;

var builder = WebApplication.CreateBuilder(args);

builder.Services
    .AddProblemDetails()
    .AddMaknotInfrastructure(builder.Configuration);

var app = builder.Build();

app.Run();