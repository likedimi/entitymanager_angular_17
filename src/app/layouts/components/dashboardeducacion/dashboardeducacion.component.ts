import {
  ChangeDetectionStrategy,
  Component,
  OnDestroy,
  OnInit,
  ChangeDetectorRef,
  signal
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { CurrencyService } from 'src/app/services/other/currency.service';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { MatTableModule } from '@angular/material/table';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatChipsModule } from '@angular/material/chips';
import { MatDividerModule } from '@angular/material/divider';
import { MatTooltipModule } from '@angular/material/tooltip';
import {
  MatDialog,
  MatDialogRef,
  MatDialogModule
} from '@angular/material/dialog';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { VexPageLayoutComponent } from 'src/@vex/components/vex-page-layout/vex-page-layout.component';
import { VexPageLayoutHeaderDirective } from 'src/@vex/components/vex-page-layout/vex-page-layout-header.directive';
import { VexPageLayoutContentDirective } from 'src/@vex/components/vex-page-layout/vex-page-layout-content.directive';
import { VexBreadcrumbsComponent } from 'src/@vex/components/vex-breadcrumbs/vex-breadcrumbs.component';
import { VexSecondaryToolbarComponent } from 'src/@vex/components/vex-secondary-toolbar/vex-secondary-toolbar.component';
import { WidgetQuickValueCenterComponent } from 'src/@vex/components/widgets/widget-quick-value-center/widget-quick-value-center.component';
import {
  VexChartComponent,
  ApexOptions
} from 'src/@vex/components/vex-chart/vex-chart.component';
import { DashboardsEducacionService } from 'src/app/services/api/dashboardseducacion.service';
import { CursoService } from 'src/app/services/api/curso.service';
import { CursoSelectorComponent } from 'src/app/layouts/reusables/curso-selector/curso-selector.component';
import { IndexedDBService } from 'src/app/services/other/indexeddb.service';
import { ConfigService } from 'src/app/services/other/config.service';
import { ImageDialogComponent } from 'src/app/layouts/dialogs/image/image.component';
import { fadeInUp400ms } from 'src/@vex/animations/fade-in-up.animation';
import { stagger40ms } from 'src/@vex/animations/stagger.animation';
import { UntypedFormControl } from '@angular/forms';

interface KpiData {
  total_alumnos: number;
  variacion_alumnos: number;
  total_profesores: number;
  total_clases: number;
  tasa_asistencia: number;
  variacion_asistencia: number;
  nota_media: number;
  variacion_nota: number;
  qtt_pendiente: number;
  ingresos_totales: number;
  total_infracciones: number;
}

interface DashboardData extends KpiData {
  alumnos_por_clase: any[];
  alumnos_por_nivel: any[];
  nota_media_por_clase: any[];
  ingresos_por_mes: any[];
  asistencia_por_evaluacion: any[];
  distribucion_notas: any[];
  top_alumnos: any[];
  alumnos_riesgo: any[];
  tutores_con_deuda: any[];
  infracciones_recientes: any[];
  top_infracciones: any[];
  aprobados_suspendidos_profesor: any[];
  nota_media_profesor: any[];
  clases_inasistencia: any[];
}

@Component({
  selector: 'vex-dashboardeducacion',
  standalone: true,
  templateUrl: './dashboardeducacion.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  animations: [fadeInUp400ms, stagger40ms],
  providers: [DashboardsEducacionService, CursoService],
  imports: [
    CommonModule,
    MatButtonModule,
    MatIconModule,
    MatCardModule,
    MatTableModule,
    MatProgressBarModule,
    MatChipsModule,
    MatDividerModule,
    MatTooltipModule,
    MatDialogModule,
    TranslateModule,
    VexPageLayoutComponent,
    VexPageLayoutHeaderDirective,
    VexPageLayoutContentDirective,
    VexBreadcrumbsComponent,
    VexSecondaryToolbarComponent,
    WidgetQuickValueCenterComponent,
    VexChartComponent,
    CursoSelectorComponent
  ]
})
export class DashboardeducacionComponent implements OnInit, OnDestroy {
  crumbs: string[] = [
    this.translate.instant('PANEL'),
    this.translate.instant('PANEL_EDUCACION')
  ];

  loading = signal(false);
  cursoSeleccionado: any = null;
  data: DashboardData | null = null;

  // KPIs animados
  kpisAnimados: KpiData = {
    total_alumnos: 0,
    variacion_alumnos: 0,
    total_profesores: 0,
    total_clases: 0,
    tasa_asistencia: 0,
    variacion_asistencia: 0,
    nota_media: 0,
    variacion_nota: 0,
    qtt_pendiente: 0,
    ingresos_totales: 0,
    total_infracciones: 0
  };

  // Para el diálogo de imagen
  layoutCtrl = new UntypedFormControl('boxed');
  private dialogRef: MatDialogRef<ImageDialogComponent> | null = null;
  private mouseOverTimeout: any = null;

  // Chart options
  alumnosPorClaseOptions: ApexOptions = {};
  alumnosPorClaseSeries: ApexAxisChartSeries = [];

  alumnosPorNivelOptions: ApexOptions = {};
  alumnosPorNivelSeries: ApexNonAxisChartSeries = [];

  notaMediaPorClaseOptions: ApexOptions = {};
  notaMediaPorClaseSeries: ApexAxisChartSeries = [];

  ingresosPorMesOptions: ApexOptions = {};
  ingresosPorMesSeries: ApexAxisChartSeries = [];

  asistenciaPorEvalOptions: ApexOptions = {};
  asistenciaPorEvalSeries: ApexAxisChartSeries = [];

  distribucionNotasOptions: ApexOptions = {};
  distribucionNotasSeries: ApexAxisChartSeries = [];

  topInfraccionesOptions: ApexOptions = {};
  topInfraccionesSeries: ApexAxisChartSeries = [];

  aprobadosSuspendidosProfesorOptions: ApexOptions = {};
  aprobadosSuspendidosProfesorSeries: ApexAxisChartSeries = [];

  notaMediaProfesorOptions: ApexOptions = {};
  notaMediaProfesorSeries: ApexAxisChartSeries = [];

  constructor(
    private _dashboardService: DashboardsEducacionService,
    private _cursoService: CursoService,
    private _indexedDBService: IndexedDBService,
    private _configService: ConfigService,
    private translate: TranslateService,
    private cd: ChangeDetectorRef,
    private dialog: MatDialog,
    private _currencyService: CurrencyService
  ) {}

  ngOnInit(): void {
    // Cargar automáticamente el curso actual: sólo fijamos el id y dejamos
    // que el curso-selector emita (selected) para disparar la carga de datos.
    this._cursoService.getCurrentCursoMatricula().subscribe((res: any) => {
      if (!res?.error && Array.isArray(res?.data) && res.data.length > 0) {
        const curso = res.data[0];
        this.cursoSeleccionado = {
          id_curso_matricula: curso.id_curso_matricula
        };
        this.cd.markForCheck();
      }
    });
  }

  onCursoSelected(id_curso_matricula: number): void {
    if (id_curso_matricula && id_curso_matricula > 0) {
      this.loadDashboardData(id_curso_matricula);
    }
  }

  private loadDashboardData(id_curso_matricula: number): void {
    this.loading.set(true);
    this._dashboardService.getDashboardData(id_curso_matricula).subscribe({
      next: (res: DashboardData) => {
        this.data = res;
        this.animarKpis();
        this.buildCharts();
        this.loading.set(false);
        this.cd.markForCheck();
      },
      error: () => {
        this.loading.set(false);
        this.cd.markForCheck();
      }
    });
  }

  private buildCharts(): void {
    if (!this.data) return;

    // Helper para parsear números de forma segura
    const safeInt = (val: any): number => parseInt(val) || 0;
    const safeFloat = (val: any): number => parseFloat(val) || 0;

    // Opciones base para todos los gráficos (sin sparkline)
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

    // 1. Alumnos por Clase con Capacidad (Barras verticales agrupadas)
    const alumnosClase = this.data.alumnos_por_clase || [];
    if (alumnosClase.length > 0) {
      this.alumnosPorClaseOptions = {
        ...baseOptions,
        chart: {
          ...baseOptions.chart,
          type: 'bar',
          height: 350,
          stacked: false
        },
        plotOptions: { bar: { borderRadius: 4, columnWidth: '60%' } },
        colors: ['#d1d5db', '#a5b4fc'],
        xaxis: {
          categories: alumnosClase.map((c: any) => c.clase || ''),
          labels: { style: { colors: isDarkMode ? '#e5e7eb' : '#374151' } }
        },
        yaxis: {
          title: { text: 'Alumnos' },
          labels: { style: { colors: isDarkMode ? '#e5e7eb' : '#374151' } }
        },
        dataLabels: {
          enabled: true,
          style: { colors: [isDarkMode ? '#ffffff' : '#000000'] }
        },
        legend: {
          show: true,
          position: 'top',
          labels: { colors: isDarkMode ? '#e5e7eb' : '#374151' }
        },
        tooltip: {
          shared: true,
          intersect: false,
          y: { formatter: (val: number) => `${val}` }
        }
      };
      this.alumnosPorClaseSeries = [
        {
          name: 'Alumnos',
          data: alumnosClase.map((c: any) => safeInt(c.total_alumnos))
        },
        {
          name: 'Capacidad',
          data: alumnosClase.map((c: any) => safeInt(c.capacidad))
        }
      ];
    }

    // 2. Alumnos por Nivel (Donut)
    const alumnosNivel = this.data.alumnos_por_nivel || [];
    if (alumnosNivel.length > 0) {
      this.alumnosPorNivelOptions = {
        chart: { type: 'donut', height: 300 },
        labels: alumnosNivel.map((n: any) => n.nivel || ''),
        colors: [
          '#93c5fd',
          '#86efac',
          '#fcd34d',
          '#fca5a5',
          '#c4b5fd',
          '#67e8f9'
        ],
        legend: { show: true, position: 'bottom' },
        dataLabels: { enabled: true },
        plotOptions: {
          pie: {
            donut: {
              size: '65%',
              labels: { show: true, total: { show: true, label: 'Total' } }
            }
          }
        }
      };
      this.alumnosPorNivelSeries = alumnosNivel.map((n: any) =>
        safeInt(n.total_alumnos)
      );
    }

    // 3. Nota Media por Clase (Barras verticales con colores)
    const notasClase = this.data.nota_media_por_clase || [];
    if (notasClase.length > 0) {
      this.notaMediaPorClaseOptions = {
        ...baseOptions,
        chart: { ...baseOptions.chart, type: 'bar', height: 300 },
        plotOptions: {
          bar: { borderRadius: 4, columnWidth: '60%', distributed: true }
        },
        colors: notasClase.map((c: any) =>
          safeFloat(c.nota_media) >= 7
            ? '#86efac'
            : safeFloat(c.nota_media) >= 5
              ? '#fcd34d'
              : '#fca5a5'
        ),
        xaxis: { categories: notasClase.map((c: any) => c.clase || '') },
        yaxis: { min: 0, max: 10 },
        dataLabels: {
          enabled: true,
          formatter: (val: number) => val.toFixed(1)
        },
        legend: { show: false }
      };
      this.notaMediaPorClaseSeries = [
        {
          name: 'Nota Media',
          data: notasClase.map((c: any) => safeFloat(c.nota_media))
        }
      ];
    }

    // 4. Ingresos por Mes (Área)
    const meses = [
      'Ene',
      'Feb',
      'Mar',
      'Abr',
      'May',
      'Jun',
      'Jul',
      'Ago',
      'Sep',
      'Oct',
      'Nov',
      'Dic'
    ];
    const ingresosMes = this.data.ingresos_por_mes || [];
    if (ingresosMes.length > 0) {
      this.ingresosPorMesOptions = {
        ...baseOptions,
        chart: {
          ...baseOptions.chart,
          type: 'area',
          height: 300,
          zoom: { enabled: false }
        },
        colors: ['#6ee7b7'],
        fill: {
          type: 'gradient',
          gradient: { shadeIntensity: 1, opacityFrom: 0.7, opacityTo: 0.3 }
        },
        stroke: { curve: 'smooth', width: 3 },
        xaxis: {
          categories: ingresosMes.map(
            (i: any) => meses[safeInt(i.mes) - 1] || i.mes
          )
        },
        yaxis: {
          labels: {
            formatter: (val: number) =>
              `${val.toFixed(0)}${this._currencyService.symbol}`
          }
        },
        tooltip: {
          y: {
            formatter: (val: number) =>
              `${val.toFixed(2)}${this._currencyService.symbol}`
          }
        }
      };
      this.ingresosPorMesSeries = [
        {
          name: 'Ingresos',
          data: ingresosMes.map((i: any) => safeFloat(i.total_ingresos))
        }
      ];
    }

    // 5. Asistencia por Evaluación (Barras agrupadas)
    const asistEval = this.data.asistencia_por_evaluacion || [];
    if (asistEval.length > 0) {
      this.asistenciaPorEvalOptions = {
        ...baseOptions,
        chart: {
          ...baseOptions.chart,
          type: 'bar',
          height: 300,
          stacked: false
        },
        plotOptions: { bar: { borderRadius: 4, columnWidth: '50%' } },
        colors: ['#86efac', '#fca5a5', '#fcd34d'],
        xaxis: { categories: asistEval.map((e: any) => e.evaluacion || '') },
        legend: { show: true, position: 'top' }
      };
      this.asistenciaPorEvalSeries = [
        {
          name: 'Asistencias',
          data: asistEval.map((e: any) => safeInt(e.asistencias))
        },
        {
          name: 'Ausencias',
          data: asistEval.map((e: any) => safeInt(e.ausencias))
        },
        {
          name: 'Retrasos',
          data: asistEval.map((e: any) => safeInt(e.retrasos))
        }
      ];
    }

    // 6. Distribución de Notas (Histograma)
    const distNotas = this.data.distribucion_notas || [];
    const rangosOrdenados = [
      '0-2',
      '2-4',
      '4-5',
      '5-6',
      '6-7',
      '7-8',
      '8-9',
      '9-10'
    ];
    const distOrdenada = rangosOrdenados.map((r) => {
      const found = distNotas.find((d: any) => d.rango === r);
      return found ? safeInt(found.cantidad) : 0;
    });
    if (distOrdenada.some((v: number) => v > 0)) {
      this.distribucionNotasOptions = {
        ...baseOptions,
        chart: { ...baseOptions.chart, type: 'bar', height: 300 },
        plotOptions: {
          bar: { borderRadius: 4, columnWidth: '70%', distributed: true }
        },
        colors: [
          '#fca5a5',
          '#fca5a5',
          '#fcd34d',
          '#86efac',
          '#86efac',
          '#86efac',
          '#93c5fd',
          '#93c5fd'
        ],
        xaxis: { categories: rangosOrdenados },
        dataLabels: { enabled: true },
        legend: { show: false },
        tooltip: { y: { formatter: (val: number) => `${val} alumnos` } }
      };
      this.distribucionNotasSeries = [{ name: 'Alumnos', data: distOrdenada }];
    }

    // 7. Top 10 Alumnos con más Infracciones (Barras verticales)
    const topInfr = this.data.top_infracciones || [];
    if (topInfr.length > 0) {
      this.topInfraccionesOptions = {
        ...baseOptions,
        chart: { ...baseOptions.chart, type: 'bar', height: 300 },
        plotOptions: {
          bar: { borderRadius: 4, columnWidth: '60%', distributed: true }
        },
        colors: topInfr.map(() => '#fca5a5'),
        xaxis: { categories: topInfr.map((i: any) => i.nombre_alumno || '') },
        yaxis: { title: { text: 'Infracciones' } },
        dataLabels: { enabled: true },
        legend: { show: false },
        tooltip: { y: { formatter: (val: number) => `${val} infracciones` } }
      };
      this.topInfraccionesSeries = [
        {
          name: 'Infracciones',
          data: topInfr.map((i: any) => safeInt(i.total_infracciones))
        }
      ];
    }

    // 8. Aprobados y Suspendidos por Profesor (Barras agrupadas)
    const aprobSusp = this.data.aprobados_suspendidos_profesor || [];
    if (aprobSusp.length > 0) {
      this.aprobadosSuspendidosProfesorOptions = {
        ...baseOptions,
        chart: {
          ...baseOptions.chart,
          type: 'bar',
          height: 300,
          stacked: false
        },
        plotOptions: { bar: { borderRadius: 4, columnWidth: '50%' } },
        colors: ['#86efac', '#fca5a5'],
        xaxis: { categories: aprobSusp.map((p: any) => p.profesor || '') },
        legend: { show: true, position: 'top' }
      };
      this.aprobadosSuspendidosProfesorSeries = [
        {
          name: 'Aprobados',
          data: aprobSusp.map((p: any) => safeInt(p.aprobados))
        },
        {
          name: 'Suspendidos',
          data: aprobSusp.map((p: any) => safeInt(p.suspendidos))
        }
      ];
    }

    // 9. Nota Media por Profesor (Barras verticales con colores)
    const notaProf = this.data.nota_media_profesor || [];
    if (notaProf.length > 0) {
      this.notaMediaProfesorOptions = {
        ...baseOptions,
        chart: { ...baseOptions.chart, type: 'bar', height: 300 },
        plotOptions: {
          bar: { borderRadius: 4, columnWidth: '60%', distributed: true }
        },
        colors: notaProf.map((p: any) =>
          safeFloat(p.nota_media) >= 7
            ? '#86efac'
            : safeFloat(p.nota_media) >= 5
              ? '#fcd34d'
              : '#fca5a5'
        ),
        xaxis: { categories: notaProf.map((p: any) => p.profesor || '') },
        yaxis: { min: 0, max: 10 },
        dataLabels: {
          enabled: true,
          formatter: (val: number) => val.toFixed(1)
        },
        legend: { show: false }
      };
      this.notaMediaProfesorSeries = [
        {
          name: 'Nota Media',
          data: notaProf.map((p: any) => safeFloat(p.nota_media))
        }
      ];
    }
  }

  formatCurrency(value: number): string {
    return new Intl.NumberFormat('es-ES', {
      style: 'currency',
      currency: 'EUR'
    }).format(value);
  }

  getGravedadColor(gravity: number): string {
    if (gravity <= 1) return 'bg-green-100 text-green-800';
    if (gravity <= 2) return 'bg-orange-100 text-orange-800';
    return 'bg-red-100 text-red-800';
  }

  getGravedadLabel(gravity: number): string {
    if (gravity <= 1) return 'Leve';
    if (gravity <= 2) return 'Moderada';
    return 'Grave';
  }

  getNotaColor(nota: number): string {
    if (nota >= 7) return 'text-green-600';
    if (nota >= 5) return 'text-orange-600';
    return 'text-red-600';
  }

  getAsistenciaColor(porcentaje: number): string {
    if (porcentaje >= 90) return 'text-green-600';
    if (porcentaje >= 75) return 'text-orange-600';
    return 'text-red-600';
  }

  // Métodos para manejo de imágenes de perfil
  getImageUrl(foto: string): string {
    return foto
      ? `${this._configService.getConfigProperty('urlImageProfile')}/${foto}`
      : '/assets/img/avatars/profile_alt.png';
  }

  setImageOnError(event: any): void {
    const target = event.target as HTMLImageElement;
    target.src = '/assets/img/avatars/profile_alt.png';
  }

  openImageDialog(
    event: MouseEvent,
    imageUrl: string,
    numPersona: string,
    nombre: string
  ): void {
    if (this.dialogRef) return;

    this.mouseOverTimeout = setTimeout(() => {
      const rect = (event.target as HTMLElement).getBoundingClientRect();
      const windowHeight = window.innerHeight;
      const availableSpaceBelow = windowHeight - rect.bottom;
      const dialogHeight = 250;

      let position: { top?: string; bottom?: string; left: string } = {
        left: `${rect.right + 10}px`
      };

      if (availableSpaceBelow < dialogHeight) {
        position.bottom = `${windowHeight - rect.top + 10}px`;
      } else {
        position.top = `${rect.bottom + 10}px`;
      }

      this.dialogRef = this.dialog.open(ImageDialogComponent, {
        data: { imageUrl, num_persona: numPersona, nombre },
        position,
        hasBackdrop: false
      });

      this.dialogRef.afterClosed().subscribe(() => {
        this.dialogRef = null;
      });
    }, 300);
  }

  closeImageDialog(): void {
    if (this.mouseOverTimeout) {
      clearTimeout(this.mouseOverTimeout);
    }
    if (this.dialogRef) {
      this.dialogRef.close();
    }
  }

  // =============================================
  //           ANIMACIÓN DE KPIs
  // =============================================

  private animarKpis(): void {
    if (!this.data) return;

    const duration = 1500;
    const steps = 60;
    const interval = duration / steps;

    const startValues: KpiData = {
      total_alumnos: 0,
      variacion_alumnos: 0,
      total_profesores: 0,
      total_clases: 0,
      tasa_asistencia: 0,
      variacion_asistencia: 0,
      nota_media: 0,
      variacion_nota: 0,
      qtt_pendiente: 0,
      ingresos_totales: 0,
      total_infracciones: 0
    };

    this.kpisAnimados = { ...startValues };

    const endValues: KpiData = {
      total_alumnos: this.data.total_alumnos || 0,
      variacion_alumnos: this.data.variacion_alumnos || 0,
      total_profesores: this.data.total_profesores || 0,
      total_clases: this.data.total_clases || 0,
      tasa_asistencia: this.data.tasa_asistencia || 0,
      variacion_asistencia: this.data.variacion_asistencia || 0,
      nota_media: this.data.nota_media || 0,
      variacion_nota: this.data.variacion_nota || 0,
      qtt_pendiente: this.data.qtt_pendiente || 0,
      ingresos_totales: this.data.ingresos_totales || 0,
      total_infracciones: this.data.total_infracciones || 0
    };

    let step = 0;
    const timer = setInterval(() => {
      step++;
      const progress = this.easeOutQuad(step / steps);

      this.kpisAnimados = {
        total_alumnos: Math.round(
          startValues.total_alumnos +
            (endValues.total_alumnos - startValues.total_alumnos) * progress
        ),
        variacion_alumnos: parseFloat(
          (
            startValues.variacion_alumnos +
            (endValues.variacion_alumnos - startValues.variacion_alumnos) *
              progress
          ).toFixed(1)
        ),
        total_profesores: Math.round(
          startValues.total_profesores +
            (endValues.total_profesores - startValues.total_profesores) *
              progress
        ),
        total_clases: Math.round(
          startValues.total_clases +
            (endValues.total_clases - startValues.total_clases) * progress
        ),
        tasa_asistencia: parseFloat(
          (
            startValues.tasa_asistencia +
            (endValues.tasa_asistencia - startValues.tasa_asistencia) * progress
          ).toFixed(1)
        ),
        variacion_asistencia: parseFloat(
          (
            startValues.variacion_asistencia +
            (endValues.variacion_asistencia -
              startValues.variacion_asistencia) *
              progress
          ).toFixed(1)
        ),
        nota_media: parseFloat(
          (
            startValues.nota_media +
            (endValues.nota_media - startValues.nota_media) * progress
          ).toFixed(2)
        ),
        variacion_nota: parseFloat(
          (
            startValues.variacion_nota +
            (endValues.variacion_nota - startValues.variacion_nota) * progress
          ).toFixed(2)
        ),
        qtt_pendiente: parseFloat(
          (
            startValues.qtt_pendiente +
            (endValues.qtt_pendiente - startValues.qtt_pendiente) * progress
          ).toFixed(2)
        ),
        ingresos_totales: parseFloat(
          (
            startValues.ingresos_totales +
            (endValues.ingresos_totales - startValues.ingresos_totales) *
              progress
          ).toFixed(2)
        ),
        total_infracciones: Math.round(
          startValues.total_infracciones +
            (endValues.total_infracciones - startValues.total_infracciones) *
              progress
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

  ngOnDestroy(): void {
    if (this.dialog) this.dialog.closeAll();
    if (this.dialogRef) this.dialogRef.close();
  }
}
