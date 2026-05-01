using EM_Crontab.Services;

namespace EM_Crontab.Jobs
{
    public static class YearlyJobs
    {
        public static async Task ExecuteAllAsync(ApiClient apiClient, string subdomain)
        {
            // PARTNERS - Cuotas pendientes (WhatsApp + Push + Email agrupados)
            var idAgrupacion = await apiClient.GetNewIdAgrupacionMensajeAsync(subdomain);
            var body = new { id_agrupacion_mensaje = idAgrupacion };
            await apiClient.PostAsync(subdomain, "whatsapp/insertpartnerspendingfeeswhatsapp", body);
            await apiClient.PostAsync(subdomain, "pushnotif/insertpartnerspendingfeespushnotif", body);
            await apiClient.PostAsync(subdomain, "mail/insertpartnerspendingfeesmail", body);

            // PARTNERS - Cuotas al día (WhatsApp + Push + Email agrupados)
            idAgrupacion = await apiClient.GetNewIdAgrupacionMensajeAsync(subdomain);
            body = new { id_agrupacion_mensaje = idAgrupacion };
            await apiClient.PostAsync(subdomain, "whatsapp/insertpartnersnonpendingfeeswhatsapp", body);
            await apiClient.PostAsync(subdomain, "pushnotif/insertpartnersnonpendingfeespushnotif", body);
            await apiClient.PostAsync(subdomain, "mail/insertpartnersnonpendingfeesmail", body);
        }
    }
}
