import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  OnDestroy,
  OnInit,
  ViewChild
} from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  FormControl,
  FormsModule,
  ReactiveFormsModule,
  UntypedFormControl
} from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatTooltipModule } from '@angular/material/tooltip';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { VexBreadcrumbsComponent } from '@vex/components/vex-breadcrumbs/vex-breadcrumbs.component';
import { VexPageLayoutComponent } from '@vex/components/vex-page-layout/vex-page-layout.component';
import { VexPageLayoutContentDirective } from '@vex/components/vex-page-layout/vex-page-layout-content.directive';
import { VexPageLayoutHeaderDirective } from '@vex/components/vex-page-layout/vex-page-layout-header.directive';
import { fadeInUp400ms } from '@vex/animations/fade-in-up.animation';
import { stagger40ms } from '@vex/animations/stagger.animation';
import {
  VexChartComponent,
  ApexOptions
} from 'src/@vex/components/vex-chart/vex-chart.component';
import { interval, Subscription, takeWhile } from 'rxjs';
import { DashboardsAseguradosService } from 'src/app/services/api/dashboardsasegurados.service';
import { ConfigService } from 'src/app/services/other/config.service';
import { SearchService } from 'src/app/services/other/search.service';
import { AnyoSelectorComponent } from '../../reusables/anyo-selector/anyo-selector.component';

@Component({
  selector: 'vex-dashboardasegurados',
  standalone: true,
  templateUrl: './dashboardasegurados.component.html',
  styleUrl: './dashboardasegurados.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  animations: [fadeInUp400ms, stagger40ms],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    MatButtonModule,
    MatButtonToggleModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatPaginatorModule,
    MatSortModule,
    MatTableModule,
    MatTooltipModule,
    TranslateModule,
    VexBreadcrumbsComponent,
    VexPageLayoutComponent,
    VexPageLayoutContentDirective,
    VexPageLayoutHeaderDirective,
    VexChartComponent,
    AnyoSelectorComponent
  ]
})
export class DashboardaseguradosComponent implements OnInit, OnDestroy {
  @ViewChild('paginatorCaducados', { static: false })
  paginatorCaducados?: MatPaginator;
  @ViewChild('sortCaducados', { static: false }) sortCaducados?: MatSort;
  @ViewChild('paginatorExpiraciones', { static: false })
  paginatorExpiraciones?: MatPaginator;
  @ViewChild('sortExpiraciones', { static: false }) sortExpiraciones?: MatSort;

  layoutCtrl = new UntypedFormControl('boxed');
  searchCtrlCaducados = new UntypedFormControl();
  searchCtrlExpiraciones = new UntypedFormControl();

  crumbs: string[] = [];
  anyoSeleccionado: number = new Date().getFullYear();
  data: any = null;

  // KPIs animados
  kpisAnimados = {
    total_asegurados_activos: 0,
    asegurados_ganados: 0,
    variacion_ganados: 0,
    asegurados_perdidos: 0,
    variacion_perdidos: 0,
    renovaciones: 0,
    variacion_renovaciones: 0,
    total_recaudado: 0,
    variacion_recaudado: 0,
    pendientes_renovacion: 0
  };

  // Chart options
  evolucionAnualOptions: Partial<ApexOptions> = {};
  evolucionAnualSeries: ApexAxisChartSeries = [];

  ingresosMensualesOptions: Partial<ApexOptions> = {};
  ingresosMensualesSeries: ApexAxisChartSeries = [];

  distribucionOrigenOptions: Partial<ApexOptions> = {};
  distribucionOrigenSeries: number[] = [];

  historicoAseguradosOptions: Partial<ApexOptions> = {};
  historicoAseguradosSeries: ApexAxisChartSeries = [];

  renovacionesMensualesOptions: Partial<ApexOptions> = {};
  renovacionesMensualesSeries: ApexAxisChartSeries = [];

  distribucionEstadoCivilOptions: Partial<ApexOptions> = {};
  distribucionEstadoCivilSeries: ApexAxisChartSeries = [];

  // Tables
  dataSourceCaducados!: MatTableDataSource<any>;
  dataSourceExpiraciones!: MatTableDataSource<any>;
  displayedColumnsCaducados: string[] = [
    'num_asegurado',
    'nombre_completo',
    'tel',
    'fecha_expire',
    'dias_caducado'
  ];
  displayedColumnsExpiraciones: string[] = [
    'num_asegurado',
    'nombre_completo',
    'tel',
    'fecha_expire',
    'dias_restantes'
  ];
  pageSizeOptions: number[] = [5, 10, 25];

  private langChangeSub?: Subscription;

  constructor(
    private dashboardService: DashboardsAseguradosService,
    private translate: TranslateService,
    private cd: ChangeDetectorRef,
    public configService: ConfigService,
    private searchService: SearchService
  ) {}

  ngOnInit(): void {
    this.updateCrumbs();
    this.langChangeSub = this.translate.onLangChange.subscribe(() => {
      this.updateCrumbs();
      this.buildCharts();
    });
    this.loadDashboardData(this.anyoSeleccionado);
  }

  ngOnDestroy(): void {
    if (this.langChangeSub) this.langChangeSub.unsubscribe();
  }

  updateCrumbs(): void {
    this.crumbs = [
      this.translate.instant('DASHBOARDS'),
      this.translate.instant('ASEGURADOS')
    ];
  }

  onAnyoSelected(anyoRef: any): void {
    const anyo = parseInt(anyoRef.anyo);
    if (anyo && anyo > 0) {
      this.anyoSeleccionado = anyo;
      this.loadDashboardData(anyo);
    }
  }

  loadDashboardData(anyo: number): void {
    this.dashboardService.getDashboardAseguradosData(anyo).subscribe({
      next: (response: any) => {
        if (!response.error) {
          this.data = response;
          this.animateKPIs();
          this.buildCharts();
          this.setupTables();
          this.cd.markForCheck();
        }
      },
      error: (err) => console.error('Error loading dashboard data:', err)
    });
  }

  animateKPIs(): void {
    const targets = {
      total_asegurados_activos: this.data?.total_asegurados_activos || 0,
      asegurados_ganados: this.data?.asegurados_ganados || 0,
      variacion_ganados: this.data?.variacion_ganados || 0,
      asegurados_perdidos: this.data?.asegurados_perdidos || 0,
      variacion_perdidos: this.data?.variacion_perdidos || 0,
      renovaciones: this.data?.renovaciones || 0,
      variacion_renovaciones: this.data?.variacion_renovaciones || 0,
      total_recaudado: this.data?.total_recaudado || 0,
      variacion_recaudado: this.data?.variacion_recaudado || 0,
      pendientes_renovacion: this.data?.pendientes_renovacion || 0
    };

    // Reset
    Object.keys(this.kpisAnimados).forEach(
      (key) => (this.kpisAnimados[key as keyof typeof this.kpisAnimados] = 0)
    );

    const duration = 1000;
    const steps = 30;
    const stepTime = duration / steps;
    let currentStep = 0;

    interval(stepTime)
      .pipe(takeWhile(() => currentStep < steps))
      .subscribe(() => {
        currentStep++;
        const progress = this.easeOutQuad(currentStep / steps);

        Object.keys(targets).forEach((key) => {
          const target = targets[key as keyof typeof targets];
          if (key === 'total_recaudado') {
            this.kpisAnimados[key] = Math.round(target * progress * 100) / 100;
          } else {
            this.kpisAnimados[key as keyof typeof this.kpisAnimados] =
              Math.round(target * progress);
          }
        });

        this.cd.markForCheck();
      });
  }

  private easeOutQuad(t: number): number {
    return t * (2 - t);
  }

  buildCharts(): void {
    const meses = [
      this.translate.instant('ENE'),
      this.translate.instant('FEB'),
      this.translate.instant('MAR'),
      this.translate.instant('ABR'),
      this.translate.instant('MAY'),
      this.translate.instant('JUN'),
      this.translate.instant('JUL'),
      this.translate.instant('AGO'),
      this.translate.instant('SEP'),
      this.translate.instant('OCT'),
      this.translate.instant('NOV'),
      this.translate.instant('DIC')
    ];

    // Evolución Anual (Barras) - colores suaves
    if (this.data?.evolucion_anual) {
      const anyos = this.data.evolucion_anual.map((d: any) =>
        d.anyo.toString()
      );
      const altas = this.data.evolucion_anual.map(
        (d: any) => parseInt(d.altas) || 0
      );
      const bajas = this.data.evolucion_anual.map(
        (d: any) => parseInt(d.bajas) || 0
      );

      this.evolucionAnualSeries = [
        { name: this.translate.instant('ALTAS'), data: altas },
        { name: this.translate.instant('BAJAS'), data: bajas }
      ];

      this.evolucionAnualOptions = {
        chart: { type: 'bar', height: 300, toolbar: { show: false } },
        colors: ['#86efac', '#fca5a5'],
        plotOptions: {
          bar: { horizontal: false, columnWidth: '60%', borderRadius: 4 }
        },
        dataLabels: { enabled: false },
        xaxis: { categories: anyos },
        yaxis: { title: { text: this.translate.instant('CANTIDAD') } },
        legend: { position: 'top' },
        tooltip: { y: { formatter: (val: number) => val.toString() } }
      };
    }

    // Ingresos Mensuales (Área) - colores suaves
    if (this.data?.ingresos_mensuales) {
      const dataMensual = new Array(12).fill(0);
      this.data.ingresos_mensuales.forEach((d: any) => {
        dataMensual[parseInt(d.mes) - 1] = parseFloat(d.total) || 0;
      });

      this.ingresosMensualesSeries = [
        { name: this.translate.instant('INGRESOS'), data: dataMensual }
      ];

      this.ingresosMensualesOptions = {
        chart: { type: 'area', height: 300, toolbar: { show: false } },
        colors: ['#6ee7b7'],
        dataLabels: { enabled: false },
        stroke: { curve: 'smooth', width: 3 },
        fill: {
          type: 'gradient',
          gradient: { shadeIntensity: 1, opacityFrom: 0.5, opacityTo: 0.1 }
        },
        xaxis: { categories: meses },
        yaxis: {
          title: { text: this.translate.instant('IMPORTE') },
          labels: { formatter: (val: number) => this.formatCurrency(val) }
        },
        tooltip: { y: { formatter: (val: number) => this.formatCurrency(val) } }
      };
    }

    // Distribución por Origen (Donut) - colores suaves
    if (this.data?.distribucion_origen) {
      const labels = this.data.distribucion_origen.map((d: any) =>
        this.translate.instant(d.origen)
      );
      const series = this.data.distribucion_origen.map(
        (d: any) => parseInt(d.cantidad) || 0
      );

      this.distribucionOrigenSeries = series;
      this.distribucionOrigenOptions = {
        chart: { type: 'donut', height: 300 },
        colors: [
          '#93c5fd',
          '#86efac',
          '#fcd34d',
          '#c4b5fd',
          '#a5b4fc',
          '#6ee7b7'
        ],
        labels: labels,
        legend: { position: 'bottom' },
        dataLabels: { enabled: true },
        plotOptions: {
          pie: {
            donut: {
              size: '65%',
              labels: {
                show: true,
                total: {
                  show: true,
                  label: this.translate.instant('TOTAL')
                }
              }
            }
          }
        }
      };
    }

    // Histórico de Asegurados Activos (Área) - colores suaves
    if (this.data?.historico_asegurados) {
      const anyos = this.data.historico_asegurados.map((d: any) =>
        d.anyo.toString()
      );
      const totales = this.data.historico_asegurados.map(
        (d: any) => parseInt(d.total_activos) || 0
      );

      this.historicoAseguradosSeries = [
        { name: this.translate.instant('ASEGURADOS_ACTIVOS'), data: totales }
      ];

      this.historicoAseguradosOptions = {
        chart: { type: 'area', height: 300, toolbar: { show: false } },
        colors: ['#c4b5fd'],
        dataLabels: { enabled: false },
        stroke: { curve: 'smooth', width: 3 },
        fill: {
          type: 'gradient',
          gradient: { shadeIntensity: 1, opacityFrom: 0.5, opacityTo: 0.1 }
        },
        xaxis: { categories: anyos },
        yaxis: { title: { text: this.translate.instant('TOTAL') } }
      };
    }

    // Renovaciones Mensuales (Barras) - colores suaves
    if (this.data?.renovaciones_mensuales) {
      const dataMensual = new Array(12).fill(0);
      this.data.renovaciones_mensuales.forEach((d: any) => {
        dataMensual[parseInt(d.mes) - 1] = parseInt(d.cantidad) || 0;
      });

      this.renovacionesMensualesSeries = [
        { name: this.translate.instant('RENOVACIONES'), data: dataMensual }
      ];

      this.renovacionesMensualesOptions = {
        chart: { type: 'bar', height: 300, toolbar: { show: false } },
        colors: ['#a5b4fc'],
        plotOptions: { bar: { borderRadius: 4 } },
        dataLabels: { enabled: false },
        xaxis: { categories: meses },
        yaxis: { title: { text: this.translate.instant('CANTIDAD') } }
      };
    }

    // Distribución por Estado Civil (Barras agrupadas: cantidad e ingresos)
    if (this.data?.distribucion_estado_civil) {
      const tipos = this.data.distribucion_estado_civil.map((d: any) =>
        this.translate.instant(d.tipo)
      );
      const cantidades = this.data.distribucion_estado_civil.map(
        (d: any) => parseInt(d.cantidad) || 0
      );
      const ingresos = this.data.distribucion_estado_civil.map(
        (d: any) => parseFloat(d.tarifa_tipo) || 0
      );

      this.distribucionEstadoCivilSeries = [
        { name: this.translate.instant('ASEGURADOS'), data: cantidades },
        { name: this.translate.instant('INGRESO'), data: ingresos }
      ];

      this.distribucionEstadoCivilOptions = {
        chart: { type: 'bar', height: 300, toolbar: { show: false } },
        colors: ['#93c5fd', '#6ee7b7'],
        plotOptions: {
          bar: { horizontal: false, columnWidth: '55%', borderRadius: 4 }
        },
        dataLabels: { enabled: false },
        xaxis: { categories: tipos },
        yaxis: [
          {
            title: { text: this.translate.instant('ASEGURADOS') },
            seriesName: this.translate.instant('ASEGURADOS')
          },
          {
            opposite: true,
            title: { text: this.translate.instant('INGRESO') },
            seriesName: this.translate.instant('INGRESO'),
            labels: { formatter: (val: number) => this.formatCurrency(val) }
          }
        ],
        legend: { position: 'top' },
        tooltip: {
          shared: true,
          intersect: false,
          y: {
            formatter: (val: number, opts: any) => {
              if (opts.seriesIndex === 1) return this.formatCurrency(val);
              return val.toString();
            }
          }
        }
      };
    }
  }

  setupTables(): void {
    // Tabla de carnets caducados
    if (this.data?.carnets_caducados) {
      this.dataSourceCaducados = new MatTableDataSource(
        this.data.carnets_caducados
      );
      setTimeout(() => {
        if (this.paginatorCaducados)
          this.dataSourceCaducados.paginator = this.paginatorCaducados;
        if (this.sortCaducados)
          this.dataSourceCaducados.sort = this.sortCaducados;
        this.dataSourceCaducados.filterPredicate =
          this.searchService.createFilterPredicate<any>();
      });
    }

    // Tabla de próximas expiraciones
    if (this.data?.proximas_expiraciones) {
      this.dataSourceExpiraciones = new MatTableDataSource(
        this.data.proximas_expiraciones
      );
      setTimeout(() => {
        if (this.paginatorExpiraciones)
          this.dataSourceExpiraciones.paginator = this.paginatorExpiraciones;
        if (this.sortExpiraciones)
          this.dataSourceExpiraciones.sort = this.sortExpiraciones;
        this.dataSourceExpiraciones.filterPredicate =
          this.searchService.createFilterPredicate<any>();
      });
    }
  }

  applyFilterCaducados(event: Event): void {
    const filterValue = (event.target as HTMLInputElement).value;
    this.searchService.applyFilter(this.dataSourceCaducados, filterValue);
  }

  applyFilterExpiraciones(event: Event): void {
    const filterValue = (event.target as HTMLInputElement).value;
    this.searchService.applyFilter(this.dataSourceExpiraciones, filterValue);
  }

  formatCurrency(value: number): string {
    return new Intl.NumberFormat('es-ES', {
      style: 'currency',
      currency: 'EUR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(value);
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

  callPhone(tel: string): void {
    if (tel) window.open(`tel:${tel}`, '_self');
  }
}
