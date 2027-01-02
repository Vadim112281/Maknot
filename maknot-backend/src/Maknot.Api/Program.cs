using System.Text;
using FluentValidation;
using Maknot.Api.Features.Appointments.Create;
using Maknot.Api.Features.Appointments.Delete;
using Maknot.Api.Features.Appointments.List;
using Maknot.Api.Features.Appointments.Update;
using Maknot.Api.Features.Auth;
using Maknot.Api.Features.Auth.CurrentUser;
using Maknot.Api.Features.Auth.Login;
using Maknot.Api.Features.Auth.Register;
using Maknot.Api.Features.Auth.Session;
using Maknot.Api.Features.Auth.Tokens;
using Maknot.Api.Features.ClientView.ListAppointments;
using Maknot.Api.Features.SpecialistClients.Create;
using Maknot.Api.Features.SpecialistClients.CreateInvite;
using Maknot.Api.Features.SpecialistClients.Delete;
using Maknot.Api.Features.SpecialistClients.List;
using Maknot.Api.Features.SpecialistClients.Update;
using Maknot.Api.Features.Invites.Get;
using Maknot.Api.Features.Invites.Register;
using Maknot.Api.Features.SpecialistProfile.Get;
using Maknot.Api.Features.SpecialistProfile.Update;
using Maknot.Api.OpenApi;
using Maknot.Infrastructure;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.IdentityModel.Tokens;
using Scalar.AspNetCore;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddControllers();
builder.Services.AddOpenApi(options => options.AddBearerSecurity());
builder.Services
    .AddProblemDetails()
    .AddMaknotInfrastructure(builder.Configuration);

var jwt = builder.Configuration.GetSection("Jwt").Get<JwtOptions>();
if (jwt?.Key is null || Encoding.UTF8.GetByteCount(jwt.Key) < 32)
{
    throw new InvalidOperationException("'Jwt:Key' must be configured (32+ bytes).");
}

builder.Services.AddSingleton(jwt);
builder.Services.AddScoped<TokenIssuer>();
builder.Services.AddScoped<AccountCreator>();
builder.Services.AddScoped<RegisterHandler>();
builder.Services.AddScoped<LoginHandler>();
builder.Services.AddScoped<RefreshHandler>();
builder.Services.AddScoped<CurrentUserHandler>();
builder.Services.AddScoped<GetProfileHandler>();
builder.Services.AddScoped<UpdateProfileHandler>();
builder.Services.AddScoped<CreateInviteHandler>();
builder.Services.AddScoped<GetInviteHandler>();
builder.Services.AddScoped<RegisterClientHandler>();
builder.Services.AddScoped<ListClientsHandler>();
builder.Services.AddScoped<CreateClientHandler>();
builder.Services.AddScoped<UpdateClientHandler>();
builder.Services.AddScoped<DeleteClientHandler>();
builder.Services.AddScoped<ListAppointmentsHandler>();
builder.Services.AddScoped<CreateAppointmentHandler>();
builder.Services.AddScoped<UpdateAppointmentHandler>();
builder.Services.AddScoped<DeleteAppointmentHandler>();
builder.Services.AddScoped<ListClientAppointmentsHandler>();
builder.Services.AddValidatorsFromAssemblyContaining<Program>();
builder.Services
    .AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(options =>
    {
        options.MapInboundClaims = false;
        options.TokenValidationParameters = new TokenValidationParameters
        {
            ValidIssuer = jwt.Issuer,
            ValidAudience = jwt.Audience,
            IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwt.Key)),
            RoleClaimType = "role",
            ClockSkew = TimeSpan.FromSeconds(30)
        };
    });
builder.Services.AddAuthorization();

var app = builder.Build();

app.UseExceptionHandler();
app.UseStatusCodePages();

app.UseAuthentication();
app.UseAuthorization();

app.MapControllers();

if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
    app.MapScalarApiReference();
}

app.Run();
