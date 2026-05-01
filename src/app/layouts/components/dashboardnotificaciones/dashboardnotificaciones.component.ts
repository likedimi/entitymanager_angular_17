import {
  ChangeDetectionStrategy,
  Component,
  OnInit,
  ChangeDetectorRef,
  signal
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { MatTableModule } from '@angular/material/table';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatChipsModule } from '@angular/material/chips';
import { MatDividerModule } from '@angular/material/divider';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatTabsModule } from '@angular/material/tabs';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { VexPageLayoutComponent } from 'src/@vex/components/vex-page-layout/vex-page-layout.component';
import { VexPageLayoutHeaderDirective } from 'src/@vex/components/vex-page-layout/vex-page-layout-header.directive';
import { VexPageLayoutContentDirective } from 'src/@vex/components/vex-page-layout/vex-page-layout-content.directive';
import { VexBreadcrumbsComponent } from 'src/@vex/components/vex-breadcrumbs/vex-breadcrumbs.component';
import {
  VexChartComponent,
  ApexOptions
} from 'src/@vex/components/vex-chart/vex-chart.component';
import { DashboardNotificacionesService } from 'src/app/services/api/dashboardnotificaciones.service';
import { SearchService } from 'src/app/services/other/search.service';
import { fadeInUp400ms } from 'src/@vex/animations/fade-in-up.animation';
import { stagger40ms } from 'src/@vex/animations/stagger.animation';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { faWhatsapp } from '@fortawesome/free-brands-svg-icons';
import Swal from 'sweetalert2';

interface KpiData {
  total_comunicados: number;
  total_mensajes: number;
  total_exito: number;
  total_error: number;
  total_pendiente: number;
  total_hoy: number;
  tasa_exito: number;
}

interface CanalInfo {
  canal: string;
  id_cabecera: number;
  estado_envio: string;
  total_destinatarios: number;
  procesados: number;
  exitosos: number;
}

interface ComunicadoAgrupado {
  id_agrupacion_mensaje: number | null;
  canales: CanalInfo[];
  insert_date: string;
  tipo_destinatario: number;
  usuario: string;
  total_destinatarios: number;
  procesados: number;
  exitosos: number;
  asunto: string | null;
  estado_general: string;
  expanded?: boolean;
  lineasCargadas?: boolean;
  lineas?: any[];
  lineasFiltradas?: any[];
  canalSeleccionado?: string;
}

interface KpiCanal {
  canal: string;
  total: number;
  procesados: number;
  pendientes: number;
}

@Component({
  selector: 'vex-dashboardnotificaciones',
  standalone: true,
  templateUrl: './dashboardnotificaciones.component.html',
  styleUrl: './dashboardnotificaciones.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  animations: [fadeInUp400ms, stagger40ms],
  providers: [DashboardNotificacionesService],
  imports: [
    CommonModule,
    FormsModule,
    MatButtonModule,
    MatIconModule,
    MatCardModule,
    MatTableModule,
    MatProgressBarModule,
    MatChipsModule,
    MatDividerModule,
    MatTooltipModule,
    MatTabsModule,
    MatExpansionModule,
    MatDatepickerModule,
    MatFormFieldModule,
    MatInputModule,
    TranslateModule,
    VexPageLayoutComponent,
    VexPageLayoutHeaderDirective,
    VexPageLayoutContentDirective,
    VexBreadcrumbsComponent,
    VexChartComponent,
    FontAwesomeModule
  ]
})
export class DashboardnotificacionesComponent implements OnInit {
  crumbs: string[] = [
    this.translate.instant('COMUNICACION'),
    this.translate.instant('PANEL_NOTIFICACIONES')
  ];

  faWhatsapp = faWhatsapp;
  loading = signal(false);

  // KPIs animados
  kpisAnimados: KpiData = {
    total_comunicados: 0,
    total_mensajes: 0,
    total_exito: 0,
    total_error: 0,
    total_pendiente: 0,
    total_hoy: 0,
    tasa_exito: 0
  };

  kpisPorCanal: KpiCanal[] = [];
  comunicados: ComunicadoAgrupado[] = [];
  comunicadosFiltrados: ComunicadoAgrupado[] = [];

  // Filtros
  filtroCanal: string = 'todos';
  filtroEstado: string = 'todos';
  searchTerm: string = '';

  // Chart options
  enviosPorDiaOptions: ApexOptions = {};
  enviosPorDiaSeries: ApexAxisChartSeries = [];

  distribucionCanalOptions: ApexOptions = {};
  distribucionCanalSeries: ApexNonAxisChartSeries = [];

  // Tab seleccionado
  tabSeleccionado: number = 0;

  constructor(
    private _dashboardService: DashboardNotificacionesService,
    private translate: TranslateService,
    private cd: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadDashboardData();
  }

  loadDashboardData(): void {
    this.loading.set(true);
    this._dashboardService.getDashboardData().subscribe({
      next: (res: any) => {
        if (res) {
          this.animarKpis(res.kpis);
          this.kpisPorCanal = res.kpis_por_canal || [];
          this.comunicados = res.comunicados || [];
          this.comunicadosFiltrados = [...this.comunicados];
          this.buildCharts(res);
        }
        this.loading.set(false);
        this.cd.markForCheck();
      },
      error: () => {
        this.loading.set(false);
        this.cd.markForCheck();
      }
    });
  }

  private buildCharts(data: any): void {
    const isDarkMode = document.documentElement.classList.contains('dark');
    const baseOptions = {
      chart: {
        toolbar: { show: false },
        foreColor: isDarkMode ? '#e5e7eb' : '#374151'
      },
      grid: {
        show: true,
        borderColor: isDarkMode ? '#374151' : '#f0f0f0'
      },
      dataLabels: { enabled: false }
    };

    // Gráfica de envíos por día
    const enviosDia = data.envios_por_dia || [];
    if (enviosDia.length > 0) {
      this.enviosPorDiaOptions = {
        ...baseOptions,
        chart: {
          ...baseOptions.chart,
          type: 'area',
          height: 280,
          zoom: { enabled: false }
        },
        colors: ['#6366f1'],
        fill: {
          type: 'gradient',
          gradient: { shadeIntensity: 1, opacityFrom: 0.7, opacityTo: 0.2 }
        },
        stroke: { curve: 'smooth', width: 3 },
        xaxis: {
          categories: enviosDia.map((e: any) => {
            const fecha = new Date(e.fecha);
            return `${fecha.getDate()}/${fecha.getMonth() + 1}`;
          }),
          labels: { style: { colors: isDarkMode ? '#e5e7eb' : '#374151' } }
        },
        yaxis: {
          labels: {
            formatter: (val: number) => Math.round(val).toString(),
            style: { colors: isDarkMode ? '#e5e7eb' : '#374151' }
          }
        },
        tooltip: {
          y: { formatter: (val: number) => `${val} mensajes` }
        }
      };
      this.enviosPorDiaSeries = [
        {
          name: 'Mensajes',
          data: enviosDia.map((e: any) => parseInt(e.total) || 0)
        }
      ];
    }

    // Gráfica de distribución por canal
    const kpisCanal = data.kpis_por_canal || [];
    if (kpisCanal.length > 0) {
      const colores = {
        email: '#3B82F6',
        push: '#8B5CF6',
        whatsapp: '#25D366'
      };
      this.distribucionCanalOptions = {
        chart: { type: 'donut', height: 280 },
        labels: kpisCanal.map((k: any) =>
          k.canal === 'email'
            ? 'Email'
            : k.canal === 'push'
              ? 'Push'
              : 'WhatsApp'
        ),
        colors: kpisCanal.map(
          (k: any) => colores[k.canal as keyof typeof colores] || '#6366f1'
        ),
        legend: {
          show: true,
          position: 'bottom',
          labels: { colors: isDarkMode ? '#e5e7eb' : '#374151' }
        },
        dataLabels: { enabled: true },
        plotOptions: {
          pie: {
            donut: {
              size: '65%',
              labels: {
                show: true,
                total: {
                  show: true,
                  label: 'Total',
                  color: isDarkMode ? '#e5e7eb' : '#374151'
                }
              }
            }
          }
        }
      };
      this.distribucionCanalSeries = kpisCanal.map(
        (k: any) => parseInt(k.total) || 0
      );
    }
  }

  // =============================================
  //           ANIMACIÓN DE KPIs
  // =============================================
  private animarKpis(targetKpis: KpiData): void {
    const duration = 1500;
    const steps = 60;
    const interval = duration / steps;

    const startValues: KpiData = {
      total_comunicados: 0,
      total_mensajes: 0,
      total_exito: 0,
      total_error: 0,
      total_pendiente: 0,
      total_hoy: 0,
      tasa_exito: 0
    };

    this.kpisAnimados = { ...startValues };

    const endValues: KpiData = {
      total_comunicados: targetKpis.total_comunicados || 0,
      total_mensajes: targetKpis.total_mensajes || 0,
      total_exito: targetKpis.total_exito || 0,
      total_error: targetKpis.total_error || 0,
      total_pendiente: targetKpis.total_pendiente || 0,
      total_hoy: targetKpis.total_hoy || 0,
      tasa_exito: targetKpis.tasa_exito || 0
    };

    let step = 0;
    const timer = setInterval(() => {
      step++;
      const progress = this.easeOutQuad(step / steps);

      this.kpisAnimados = {
        total_comunicados: Math.round(
          startValues.total_comunicados +
            (endValues.total_comunicados - startValues.total_comunicados) *
              progress
        ),
        total_mensajes: Math.round(
          startValues.total_mensajes +
            (endValues.total_mensajes - startValues.total_mensajes) * progress
        ),
        total_exito: Math.round(
          startValues.total_exito +
            (endValues.total_exito - startValues.total_exito) * progress
        ),
        total_error: Math.round(
          startValues.total_error +
            (endValues.total_error - startValues.total_error) * progress
        ),
        total_pendiente: Math.round(
          startValues.total_pendiente +
            (endValues.total_pendiente - startValues.total_pendiente) * progress
        ),
        total_hoy: Math.round(
          startValues.total_hoy +
            (endValues.total_hoy - startValues.total_hoy) * progress
        ),
        tasa_exito: parseFloat(
          (
            startValues.tasa_exito +
            (endValues.tasa_exito - startValues.tasa_exito) * progress
          ).toFixed(1)
        )
      };

      this.cd.markForCheck();

      if (step >= steps) {
        clearInterval(timer);
        this.kpisAnimados = { ...endValues };
        this.cd.markForCheck();
      }
    }, interval);
  }

  private easeOutQuad(t: number): number {
    return t * (2 - t);
  }

  // =============================================
  //           FILTROS
  // =============================================
  aplicarFiltros(): void {
    this.comunicadosFiltrados = this.comunicados.filter((com) => {
      // Filtro por canal
      if (this.filtroCanal !== 'todos') {
        const tieneCanal = com.canales.some(
          (c) => c.canal === this.filtroCanal
        );
        if (!tieneCanal) return false;
      }

      // Filtro por estado
      if (this.filtroEstado !== 'todos') {
        if (com.estado_general !== this.filtroEstado) return false;
      }

      return true;
    });
    this.cd.markForCheck();
  }

  onFiltroCanal(canal: string): void {
    this.filtroCanal = canal;
    this.aplicarFiltros();
  }

  onFiltroEstado(estado: string): void {
    this.filtroEstado = estado;
    this.aplicarFiltros();
  }

  // =============================================
  //           DETALLE DE COMUNICADO
  // =============================================
  toggleExpand(comunicado: ComunicadoAgrupado): void {
    comunicado.expanded = !comunicado.expanded;

    if (comunicado.expanded && !comunicado.lineasCargadas) {
      this.cargarLineas(comunicado);
    }
    this.cd.markForCheck();
  }

  private cargarLineas(comunicado: ComunicadoAgrupado): void {
    comunicado.lineas = [];
    comunicado.canalSeleccionado = comunicado.canales[0]?.canal || 'email';

    const promises = comunicado.canales.map((canal) =>
      this._dashboardService
        .getDetalleComunicado(canal.canal, canal.id_cabecera)
        .toPromise()
        .then((res: any) => {
          if (res?.lineas) {
            return res.lineas.map((l: any) => ({
              ...l,
              canal: canal.canal
            }));
          }
          return [];
        })
    );

    Promise.all(promises).then((results) => {
      comunicado.lineas = results.flat();
      comunicado.lineasCargadas = true;
      this.filtrarLineasPorCanal(comunicado);
      this.cd.markForCheck();
    });
  }

  verDetalleLinea(linea: any): void {
    const estadoClass =
      linea.message_processed == 1
        ? linea.response_status == '1' || linea.response_status == null
          ? 'text-green-600'
          : 'text-red-600'
        : 'text-amber-600';

    const estadoTexto =
      linea.message_processed == 1
        ? linea.response_status == '1' || linea.response_status == null
          ? this.translate.instant('ENVIADO')
          : this.translate.instant('ERROR')
        : this.translate.instant('PENDIENTE');

    Swal.fire({
      title: linea.nombre_completo,
      html: `
        <div class="text-left space-y-3">
          <div class="flex justify-between border-b pb-2">
            <span class="text-gray-500">${this.translate.instant('CONTACTO')}:</span>
            <span class="font-medium">${linea.contacto || '-'}</span>
          </div>
          <div class="flex justify-between border-b pb-2">
            <span class="text-gray-500">${this.translate.instant('ESTADO')}:</span>
            <span class="font-medium ${estadoClass}">${estadoTexto}</span>
          </div>
          <div class="flex justify-between border-b pb-2">
            <span class="text-gray-500">${this.translate.instant('INTENTOS')}:</span>
            <span class="font-medium">${linea.attempts || 0}</span>
          </div>
          <div class="flex justify-between border-b pb-2">
            <span class="text-gray-500">${this.translate.instant('FECHA_PROCESO')}:</span>
            <span class="font-medium">${linea.date_processed ? this.formatDateTime(linea.date_processed) : '-'}</span>
          </div>
          ${
            linea.response_message
              ? `
          <div class="mt-3">
            <span class="text-gray-500 block mb-1">${this.translate.instant('RESPUESTA')}:</span>
            <div class="bg-gray-100 dark:bg-gray-700 p-2 rounded text-sm break-all">${this.translate.instant(linea.response_message) || linea.response_message}</div>
          </div>
          `
              : ''
          }
        </div>
      `,
      icon: 'info',
      confirmButtonText: this.translate.instant('CERRAR'),
      customClass: {
        popup: 'dark:bg-gray-800 dark:text-white'
      }
    });
  }

  // =============================================
  //           HELPERS
  // =============================================
  getEstadoClass(estado: string): string {
    switch (estado) {
      case 'COMPLETADO':
        return 'bg-green-100 dark:bg-green-900/50 text-green-700 dark:text-green-300';
      case 'PROCESANDO':
        return 'bg-blue-100 dark:bg-blue-900/50 text-blue-700 dark:text-blue-300';
      case 'PENDIENTE':
        return 'bg-amber-100 dark:bg-amber-900/50 text-amber-700 dark:text-amber-300';
      default:
        return 'bg-gray-100 dark:bg-gray-600 text-gray-700 dark:text-gray-300';
    }
  }

  getLineaEstadoClass(linea: any): string {
    const borderColor = this.getCanalBorderColor(linea.canal);
    return `border-l-4 ${borderColor}`;
  }

  getCanalBorderColor(canal: string): string {
    switch (canal) {
      case 'email':
        return 'border-blue-500';
      case 'push':
        return 'border-purple-500';
      case 'whatsapp':
        return 'border-green-500';
      default:
        return 'border-gray-500';
    }
  }

  getCanalBorderClass(canal: string): string {
    switch (canal) {
      case 'email':
        return 'border-blue-400 dark:border-blue-500';
      case 'push':
        return 'border-purple-400 dark:border-purple-500';
      case 'whatsapp':
        return 'border-green-400 dark:border-green-500';
      default:
        return 'border-gray-400 dark:border-gray-500';
    }
  }

  tieneCanal(comunicado: ComunicadoAgrupado, canal: string): boolean {
    return comunicado.canales.some((c) => c.canal === canal);
  }

  getCanalData(
    comunicado: ComunicadoAgrupado,
    canal: string
  ): CanalInfo | null {
    return comunicado.canales.find((c) => c.canal === canal) || null;
  }

  seleccionarCanalDetalle(comunicado: ComunicadoAgrupado, canal: string): void {
    if (!this.tieneCanal(comunicado, canal)) return;
    comunicado.canalSeleccionado = canal;
    this.filtrarLineasPorCanal(comunicado);
    this.cd.markForCheck();
  }

  filtrarLineasPorCanal(comunicado: ComunicadoAgrupado): void {
    if (!comunicado.lineas) {
      comunicado.lineasFiltradas = [];
      return;
    }
    let lineas = comunicado.lineas;

    // Filtrar por canal seleccionado
    if (comunicado.canalSeleccionado) {
      lineas = lineas.filter((l) => l.canal === comunicado.canalSeleccionado);
    }

    // Aplicar búsqueda si hay término
    if (this.searchTerm && this.searchTerm.trim()) {
      const term = this.normalizeForSearch(this.searchTerm.toLowerCase());
      lineas = lineas.filter((l) => {
        const searchableText = this.normalizeForSearch(
          `${l.nombre_completo || ''} ${l.contacto || ''} ${l.response_message || ''}`.toLowerCase()
        );
        return searchableText.includes(term);
      });
    }

    comunicado.lineasFiltradas = lineas;
  }

  onSearch(term: string): void {
    this.searchTerm = term;
    // Re-filtrar las líneas de todos los comunicados expandidos
    this.comunicados.forEach((c) => {
      if (c.expanded && c.lineasCargadas) {
        this.filtrarLineasPorCanal(c);
      }
    });
    this.cd.markForCheck();
  }

  private normalizeForSearch(str: string): string {
    if (!str) return '';
    return str.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  }

  // Verificar si un comunicado tiene líneas visibles después del filtro de búsqueda
  tieneLineasVisibles(comunicado: ComunicadoAgrupado): boolean {
    if (!this.searchTerm || !this.searchTerm.trim()) return true;
    if (!comunicado.lineasCargadas) return true;
    return (comunicado.lineasFiltradas?.length || 0) > 0;
  }

  getCanalIcon(canal: string): string {
    switch (canal) {
      case 'email':
        return 'mat:email';
      case 'push':
        return 'mat:notifications';
      default:
        return '';
    }
  }

  getCanalColor(canal: string): string {
    switch (canal) {
      case 'email':
        return 'text-blue-600 dark:text-blue-400';
      case 'push':
        return 'text-purple-600 dark:text-purple-400';
      case 'whatsapp':
        return 'text-green-600 dark:text-green-400';
      default:
        return 'text-gray-600 dark:text-gray-400';
    }
  }

  getCanalBgColor(canal: string): string {
    switch (canal) {
      case 'email':
        return 'bg-blue-100 dark:bg-blue-900/50';
      case 'push':
        return 'bg-purple-100 dark:bg-purple-900/50';
      case 'whatsapp':
        return 'bg-green-100 dark:bg-green-900/50';
      default:
        return 'bg-gray-100 dark:bg-gray-600';
    }
  }

  getTipoDestinatarioLabel(tipo: number): string {
    switch (tipo) {
      case 1:
        return this.translate.instant('PERSONA_REGISTRADA');
      case 2:
        return this.translate.instant('GRUPO_DE_PERSONAS');
      case -1:
        return this.translate.instant('AUTOMATICO');
      default:
        return '-';
    }
  }

  getTipoPersonaLabel(tipo: number): string {
    switch (tipo) {
      case -1:
        return this.translate.instant('SISTEMA');
      case 1:
        return this.translate.instant('ALUMNO');
      case 2:
        return this.translate.instant('TUTOR');
      case 3:
        return this.translate.instant('PROFESOR');
      case 4:
        return this.translate.instant('SOCIO');
      case 5:
        return this.translate.instant('ASEGURADO');
      case 6:
        return this.translate.instant('USUARIO');
      default:
        return this.translate.instant('SISTEMA');
    }
  }

  formatDateTime(dateStr: string): string {
    if (!dateStr) return '-';
    const date = new Date(dateStr);
    return date.toLocaleString('es-ES', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  formatDate(dateStr: string): string {
    if (!dateStr) return '-';
    const date = new Date(dateStr);
    return date.toLocaleDateString('es-ES', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
  }

  getProgressPercent(comunicado: ComunicadoAgrupado): number {
    if (comunicado.total_destinatarios === 0) return 0;
    return Math.round(
      (comunicado.procesados / comunicado.total_destinatarios) * 100
    );
  }

  getSuccessPercent(comunicado: ComunicadoAgrupado): number {
    if (comunicado.procesados === 0) return 0;
    return Math.round((comunicado.exitosos / comunicado.procesados) * 100);
  }
}
