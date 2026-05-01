using EM_Crontab.Configuration;
using Newtonsoft.Json;
using System.Text;

namespace EM_Crontab.Services
{
    public class ApiClient
    {
        private readonly IHttpClientFactory _httpClientFactory;
        private readonly AppSettings _settings;

        public ApiClient(IHttpClientFactory httpClientFactory, AppSettings settings)
        {
            _httpClientFactory = httpClientFactory;
            _settings = settings;
        }

        public async Task<ApiResponse> PostAsync(string subdomain, string endpoint)
        {
            return await PostAsync(subdomain, endpoint, null);
        }

        public async Task<ApiResponse> PostAsync(string subdomain, string endpoint, object? body)
        {
            var client = _httpClientFactory.CreateClient("NotificationApi");
            var url = $"{_settings.BaseUrl}/{subdomain}/{_settings.ApiSuffix}/{endpoint}";

            try
            {
                FileLogger.Info(subdomain, $"POST {endpoint}");

                var jsonBody = body != null ? JsonConvert.SerializeObject(body) : "{}";
                var response = await client.PostAsync(url, new StringContent(jsonBody, Encoding.UTF8, "application/json"));
                var content = await response.Content.ReadAsStringAsync();

                var result = JsonConvert.DeserializeObject<ApiResponse>(content) ?? new ApiResponse();

                if (response.IsSuccessStatusCode && !result.Error)
                {
                    FileLogger.Success(subdomain, $"{endpoint} -> [{result.Status}] {result.Title}: {result.Message}");
                    return result;
                }
                else if (result.Error)
                {
                    FileLogger.Error(subdomain, $"{endpoint} -> [{result.Status}] {result.Title}: {result.Message}");
                    return result;
                }
                else
                {
                    FileLogger.Warning(subdomain, $"{endpoint} -> HTTP {(int)response.StatusCode}: {content}");
                    return new ApiResponse { Status = (int)response.StatusCode, Error = true, Title = "HTTP_ERROR", Message = content };
                }
            }
            catch (HttpRequestException ex)
            {
                FileLogger.Error(subdomain, $"{endpoint} -> Network error: {ex.Message}");
                return new ApiResponse { Status = 0, Error = true, Title = "NETWORK_ERROR", Message = ex.Message };
            }
            catch (TaskCanceledException ex)
            {
                FileLogger.Error(subdomain, $"{endpoint} -> Timeout: {ex.Message}");
                return new ApiResponse { Status = 0, Error = true, Title = "TIMEOUT", Message = "Request timed out" };
            }
            catch (JsonException ex)
            {
                FileLogger.Error(subdomain, $"{endpoint} -> JSON parse error: {ex.Message}");
                return new ApiResponse { Status = 0, Error = true, Title = "JSON_ERROR", Message = ex.Message };
            }
            catch (Exception ex)
            {
                FileLogger.Error(subdomain, $"{endpoint} -> Unexpected error: {ex.Message}");
                return new ApiResponse { Status = 0, Error = true, Title = "UNEXPECTED_ERROR", Message = ex.Message };
            }
        }

        public async Task<long?> GetNewIdAgrupacionMensajeAsync(string subdomain)
        {
            var result = await PostAsync(subdomain, "globalmethods/getnewidagrupacionmensaje");
            if (!result.Error && result.Data != null)
            {
                try
                {
                    var dataStr = result.Data.ToString()!;
                    // Data can be an object {"id_agrupacion_mensaje": X} or wrapped in array [{"id_agrupacion_mensaje": X}]
                    if (dataStr.TrimStart().StartsWith("["))
                    {
                        var dataArray = JsonConvert.DeserializeObject<List<Dictionary<string, object>>>(dataStr);
                        if (dataArray != null && dataArray.Count > 0 && dataArray[0].TryGetValue("id_agrupacion_mensaje", out var idValue))
                        {
                            return Convert.ToInt64(idValue);
                        }
                    }
                    else
                    {
                        var dataDict = JsonConvert.DeserializeObject<Dictionary<string, object>>(dataStr);
                        if (dataDict != null && dataDict.TryGetValue("id_agrupacion_mensaje", out var idValue))
                        {
                            return Convert.ToInt64(idValue);
                        }
                    }
                }
                catch (Exception ex)
                {
                    FileLogger.Error(subdomain, $"GetNewIdAgrupacionMensajeAsync parse error: {ex.Message}");
                    return null;
                }
            }
            return null;
        }
    }

    public class ApiResponse
    {
        [JsonProperty("status")]
        public int Status { get; set; }

        [JsonProperty("error")]
        public bool Error { get; set; }

        [JsonProperty("title")]
        public string Title { get; set; } = string.Empty;

        [JsonProperty("message")]
        public string Message { get; set; } = string.Empty;

        [JsonProperty("data")]
        public object? Data { get; set; }
    }
}
