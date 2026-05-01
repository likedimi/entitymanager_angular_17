using System.Collections.Concurrent;

namespace EM_Crontab.Services
{
    public class FileLogger
    {
        private static readonly string LogDirectory = Path.Combine(AppDomain.CurrentDomain.BaseDirectory, "logs");
        private static readonly ConcurrentDictionary<string, object> _locks = new();

        static FileLogger()
        {
            try
            {
                if (!Directory.Exists(LogDirectory))
                {
                    Directory.CreateDirectory(LogDirectory);
                }
            }
            catch (Exception ex)
            {
                Console.WriteLine($"Error creating log directory: {ex.Message}");
            }
        }

        public static void Log(string subdomain, string level, string message)
        {
            try
            {
                var lockObj = _locks.GetOrAdd(subdomain, _ => new object());
                var logFilePath = Path.Combine(LogDirectory, $"{subdomain}.log");
                var timestamp = DateTime.Now.ToString("yyyy-MM-dd HH:mm:ss");
                var logMessage = $"[{timestamp}] [{level}] {message}";

                lock (lockObj)
                {
                    File.AppendAllText(logFilePath, logMessage + Environment.NewLine);
                }

                Console.WriteLine($"[{subdomain}] {logMessage}");
            }
            catch (Exception ex)
            {
                Console.WriteLine($"Error writing to log: {ex.Message}");
            }
        }

        public static void Info(string subdomain, string message) => Log(subdomain, "INFO", message);
        public static void Warning(string subdomain, string message) => Log(subdomain, "WARN", message);
        public static void Error(string subdomain, string message) => Log(subdomain, "ERROR", message);
        public static void Success(string subdomain, string message) => Log(subdomain, "OK", message);
    }
}
