namespace EM_Crontab.Configuration
{
    public class AppSettings
    {
        public string BaseUrl { get; set; } = "https://likedimi.com";
        public string ApiSuffix { get; set; } = "api/v1/public/api";
        public string PublicToken { get; set; } = string.Empty;
        public List<string> Subdomains { get; set; } = new List<string> {};
        public TimerSettings Timers { get; set; } = new TimerSettings();
    }

    public class TimerSettings
    {
        public int MinutelyIntervalMinutes { get; set; } = 10;
        public int DailyExecutionHour { get; set; } = 8;
        public int YearlyExecutionMonth { get; set; } = 9;
        public int YearlyExecutionDay { get; set; } = 15;
    }
}
