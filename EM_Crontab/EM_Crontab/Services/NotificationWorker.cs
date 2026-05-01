using EM_Crontab.Configuration;
using EM_Crontab.Jobs;

namespace EM_Crontab.Services
{
    public class NotificationWorker : BackgroundService
    {
        private readonly ILogger<NotificationWorker> _logger;
        private readonly AppSettings _settings;
        private readonly ApiClient _apiClient;

        private Timer? _minutelyTimer;
        private Timer? _dailyTimer;
        private Timer? _yearlyTimer;

        private DateTime _lastDailyRun = DateTime.MinValue;
        private DateTime _lastYearlyRun = DateTime.MinValue;

        public NotificationWorker(
            ILogger<NotificationWorker> logger,
            AppSettings settings,
            ApiClient apiClient)
        {
            _logger = logger;
            _settings = settings;
            _apiClient = apiClient;
        }

        protected override Task ExecuteAsync(CancellationToken stoppingToken)
        {
            _logger.LogInformation("EM Crontab Notification Service starting...");
            _logger.LogInformation("Configured subdomains: {Subdomains}", string.Join(", ", _settings.Subdomains));

            foreach (var subdomain in _settings.Subdomains)
            {
                FileLogger.Info(subdomain, "=== EM Crontab Service Started ===");
            }

            var minutelyInterval = TimeSpan.FromMinutes(_settings.Timers.MinutelyIntervalMinutes);
            _minutelyTimer = new Timer(
                callback: _ => ExecuteMinutelyJobs(),
                state: null,
                dueTime: TimeSpan.Zero,
                period: minutelyInterval);

            _dailyTimer = new Timer(
                callback: _ => ExecuteDailyJobs(),
                state: null,
                dueTime: TimeSpan.Zero,
                period: TimeSpan.FromMinutes(1));

            _yearlyTimer = new Timer(
                callback: _ => ExecuteYearlyJobs(),
                state: null,
                dueTime: TimeSpan.Zero,
                period: TimeSpan.FromMinutes(1));

            _logger.LogInformation("Timers initialized. Minutely interval: {Interval} minutes", _settings.Timers.MinutelyIntervalMinutes);

            return Task.CompletedTask;
        }

        private void ExecuteMinutelyJobs()
        {
            foreach (var subdomain in _settings.Subdomains)
            {
                FileLogger.Info(subdomain, "--- Starting MINUTELY jobs ---");

                Task.Run(async () =>
                {
                    try
                    {
                        await MinutelyJobs.ExecuteAllAsync(_apiClient, subdomain);
                        FileLogger.Info(subdomain, "--- MINUTELY jobs completed ---");
                    }
                    catch (Exception ex)
                    {
                        FileLogger.Error(subdomain, $"MINUTELY jobs failed: {ex.Message}");
                    }
                });
            }
        }

        private void ExecuteDailyJobs()
        {
            var now = DateTime.Now;
            
            if (now.Hour != _settings.Timers.DailyExecutionHour)
                return;

            if (_lastDailyRun.Date == now.Date)
                return;

            _lastDailyRun = now;

            foreach (var subdomain in _settings.Subdomains)
            {
                FileLogger.Info(subdomain, "--- Starting DAILY jobs ---");

                Task.Run(async () =>
                {
                    try
                    {
                        await DailyJobs.ExecuteAllAsync(_apiClient, subdomain);
                        FileLogger.Info(subdomain, "--- DAILY jobs completed ---");
                    }
                    catch (Exception ex)
                    {
                        FileLogger.Error(subdomain, $"DAILY jobs failed: {ex.Message}");
                    }
                });
            }
        }

        private void ExecuteYearlyJobs()
        {
            var now = DateTime.Now;

            if (now.Month != _settings.Timers.YearlyExecutionMonth || 
                now.Day != _settings.Timers.YearlyExecutionDay ||
                now.Hour != _settings.Timers.DailyExecutionHour)
                return;

            if (_lastYearlyRun.Date == now.Date)
                return;

            _lastYearlyRun = now;

            foreach (var subdomain in _settings.Subdomains)
            {
                FileLogger.Info(subdomain, "--- Starting YEARLY jobs (Partners - 15 Sept) ---");

                Task.Run(async () =>
                {
                    try
                    {
                        await YearlyJobs.ExecuteAllAsync(_apiClient, subdomain);
                        FileLogger.Info(subdomain, "--- YEARLY jobs completed ---");
                    }
                    catch (Exception ex)
                    {
                        FileLogger.Error(subdomain, $"YEARLY jobs failed: {ex.Message}");
                    }
                });
            }
        }

        public override async Task StopAsync(CancellationToken stoppingToken)
        {
            _logger.LogInformation("EM Crontab Notification Service stopping...");

            foreach (var subdomain in _settings.Subdomains)
            {
                FileLogger.Info(subdomain, "=== EM Crontab Service Stopped ===");
            }

            _minutelyTimer?.Change(Timeout.Infinite, 0);
            _dailyTimer?.Change(Timeout.Infinite, 0);
            _yearlyTimer?.Change(Timeout.Infinite, 0);

            await base.StopAsync(stoppingToken);
        }

        public override void Dispose()
        {
            _minutelyTimer?.Dispose();
            _dailyTimer?.Dispose();
            _yearlyTimer?.Dispose();
            base.Dispose();
        }
    }
}
