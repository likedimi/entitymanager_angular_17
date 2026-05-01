using EM_Crontab;
using EM_Crontab.Configuration;
using EM_Crontab.Services;
using Microsoft.Extensions.Options;

var builder = Host.CreateApplicationBuilder(args);

builder.Services.Configure<AppSettings>(builder.Configuration.GetSection("AppSettings"));
builder.Services.AddSingleton(sp => sp.GetRequiredService<IOptions<AppSettings>>().Value);

builder.Services.AddHttpClient("NotificationApi", (sp, client) =>
{
    var settings = sp.GetRequiredService<AppSettings>();
    client.Timeout = TimeSpan.FromSeconds(30);
    
    // Añadir X-Public-Token para autenticación en endpoints protegidos
    if (!string.IsNullOrEmpty(settings.PublicToken))
    {
        client.DefaultRequestHeaders.Add("X-Public-Token", settings.PublicToken);
    }
});

builder.Services.AddSingleton<ApiClient>();
builder.Services.AddHostedService<NotificationWorker>();

builder.Services.AddWindowsService(options =>
{
    options.ServiceName = "EM Crontab Notification Service";
});

var host = builder.Build();
host.Run();
