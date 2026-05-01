using EM_Crontab.Services;

namespace EM_Crontab.Jobs
{
    public static class DailyJobs
    {
        public static async Task ExecuteAllAsync(ApiClient apiClient, string subdomain)
        {
            // EDUCATION - Inicio de curso (WhatsApp + Push + Email agrupados)
            var idAgrupacion = await apiClient.GetNewIdAgrupacionMensajeAsync(subdomain);
            var body = new { id_agrupacion_mensaje = idAgrupacion };
            await apiClient.PostAsync(subdomain, "whatsapp/insertstudientsstartcoursewhatsapp", body);
            await apiClient.PostAsync(subdomain, "pushnotif/insertstudientsstartcoursepushnotif", body);
            await apiClient.PostAsync(subdomain, "mail/insertstudientsstartcoursemail", body);

            // EDUCATION - Deudas de tutores (WhatsApp + Push + Email agrupados)
            idAgrupacion = await apiClient.GetNewIdAgrupacionMensajeAsync(subdomain);
            body = new { id_agrupacion_mensaje = idAgrupacion };
            await apiClient.PostAsync(subdomain, "whatsapp/insertstudientsdebtswhatsapp", body);
            await apiClient.PostAsync(subdomain, "pushnotif/insertstudientsdebts", body);
            await apiClient.PostAsync(subdomain, "mail/insertstudientsdebtsmail", body);

            // INSURANCE - Expiración de seguro (WhatsApp + Push + Email agrupados)
            idAgrupacion = await apiClient.GetNewIdAgrupacionMensajeAsync(subdomain);
            body = new { id_agrupacion_mensaje = idAgrupacion };
            await apiClient.PostAsync(subdomain, "whatsapp/insertinsuredexpirationwhatsapp", body);
            await apiClient.PostAsync(subdomain, "pushnotif/insertinsuredexpirationpushnotif", body);
            await apiClient.PostAsync(subdomain, "mail/insertinsuredexpirationmail", body);

            // INSURANCE - Tarjeta recibida (WhatsApp + Push + Email agrupados)
            idAgrupacion = await apiClient.GetNewIdAgrupacionMensajeAsync(subdomain);
            body = new { id_agrupacion_mensaje = idAgrupacion };
            await apiClient.PostAsync(subdomain, "whatsapp/insertinsuredcardrecivedwhatsapp", body);
            await apiClient.PostAsync(subdomain, "pushnotif/insertinsuredcardrecivedpushnotif", body);
            await apiClient.PostAsync(subdomain, "mail/insertinsuredcardrecivedmail", body);
        }
    }
}
