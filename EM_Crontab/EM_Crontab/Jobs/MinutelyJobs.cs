using EM_Crontab.Services;

namespace EM_Crontab.Jobs
{
    public static class MinutelyJobs
    {
        public static async Task ExecuteAllAsync(ApiClient apiClient, string subdomain)
        {
            // EDUCATION - Process (cada 10 minutos) - Sin agrupación, son procesadores
            await apiClient.PostAsync(subdomain, "comunicado/processwhatsappmessages");
            await apiClient.PostAsync(subdomain, "comunicado/processpushmessages");
            await apiClient.PostAsync(subdomain, "comunicado/processemailmessages");

            // EDUCATION - Ausencias (WhatsApp + Push + Email agrupados)
            var idAgrupacion = await apiClient.GetNewIdAgrupacionMensajeAsync(subdomain);
            var body = new { id_agrupacion_mensaje = idAgrupacion };
            await apiClient.PostAsync(subdomain, "whatsapp/insertstudientsabsencewhatsapp", body);
            await apiClient.PostAsync(subdomain, "pushnotif/insertstudientsabsencepushnotif", body);
            await apiClient.PostAsync(subdomain, "mail/insertstudientsabsencemail", body);

            // EDUCATION - Retrasos (WhatsApp + Push + Email agrupados)
            idAgrupacion = await apiClient.GetNewIdAgrupacionMensajeAsync(subdomain);
            body = new { id_agrupacion_mensaje = idAgrupacion };
            await apiClient.PostAsync(subdomain, "whatsapp/insertstudientsdlyattendancewhatsapp", body);
            await apiClient.PostAsync(subdomain, "pushnotif/insertstudientsdlyattendancepushnotif", body);
            await apiClient.PostAsync(subdomain, "mail/insertstudientsdlyattendancemail", body);

            // EDUCATION - Infracciones (WhatsApp + Push + Email agrupados)
            idAgrupacion = await apiClient.GetNewIdAgrupacionMensajeAsync(subdomain);
            body = new { id_agrupacion_mensaje = idAgrupacion };
            await apiClient.PostAsync(subdomain, "whatsapp/insertstudientsinfringementswhatsapp", body);
            await apiClient.PostAsync(subdomain, "pushnotif/insertstudientsinfringementspushnotif", body);
            await apiClient.PostAsync(subdomain, "mail/insertstudientsinfringementsmail", body);
        }
    }
}
