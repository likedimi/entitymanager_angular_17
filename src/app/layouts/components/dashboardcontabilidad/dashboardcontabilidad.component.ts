import {
  ChangeDetectionStrategy,
  Component,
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
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { VexPageLayoutComponent } from 'src/@vex/components/vex-page-layout/vex-page-layout.component';
import { VexPageLayoutHeaderDirective } from 'src/@vex/components/vex-page-layout/vex-page-layout-header.directive';
import { VexPageLayoutContentDirective } from 'src/@vex/components/vex-page-layout/vex-page-layout-content.directive';
import { VexBreadcrumbsComponent } from 'src/@vex/components/vex-breadcrumbs/vex-breadcrumbs.component';
import {
  VexChartComponent,
  ApexOptions
} from 'src/@vex/components/vex-chart/vex-chart.component';
import { DashboardsContabilidadService } from 'src/app/services/api/dashboardscontabilidad.service';
import { AnyoSelectorComponent } from 'src/app/layouts/reusables/anyo-selector/anyo-selector.component';
import { fadeInUp400ms } from 'src/@vex/animations/fade-in-up.animation';
import { stagger40ms } from 'src/@vex/animations/stagger.animation';
import { UntypedFormControl } from '@angular/forms';

interface KpiData {
  total_ingresos: number;
  variacion_ingresos: number;
  total_gastos: number;
  variacion_gastos: number;
  balance_neto: number;
  variacion_balance: number;
  deuda_total: number;
  total_abonos_profesores: number;
  variacion_abonos: number;
  tasa_cobro: number;
}

interface DashboardData extends KpiData {
  evolucion_mensual: any[];
  distribucion_ingresos: any[];
  top_gastos: any[];
  top_ingresos: any[];
  abonos_por_profesor: any[];
  top_contribuyentes: any[];
  top_deudores: any[];
  comparativa_anual: any;
  detalle_abonos_profesores: any[];
  ingresos_por_tipo_persona: any[];
}

@Component({
  selector: 'vex-dashboardcontabilidad',
  standalone: true,
  templateUrl: './dashboardcontabilidad.component.html',
  styleUrls: ['./dashboardcontabilidad.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  animations: [fadeInUp400ms, stagger40ms],
  providers: [DashboardsContabilidadService],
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
    TranslateModule,
    VexPageLayoutComponent,
    VexPageLayoutHeaderDirective,
    VexPageLayoutContentDirective,
    VexBreadcrumbsComponent,
    VexChartComponent,
    AnyoSelectorComponent
  ]
})
export class DashboardcontabilidadComponent implements OnInit {
  crumbs: string[] = [
    this.translate.instant('PANEL'),
    this.translate.instant('PANEL_CONTABILIDAD')
  ];

  layoutCtrl = new UntypedFormControl('boxed');
  anyoSeleccionado: number = new Date().getFullYear();
  data: DashboardData | null = null;

  // KPIs animados
  kpisAnimados: KpiData = {
    total_ingresos: 0,
    variacion_ingresos: 0,
    total_gastos: 0,
    variacion_gastos: 0,
    balance_neto: 0,
    variacion_balance: 0,
    deuda_total: 0,
    total_abonos_profesores: 0,
    variacion_abonos: 0,
    tasa_cobro: 0
  };

  // Chart options
  evolucionMensualOptions: ApexOptions = {};
  evolucionMensualSeries: ApexAxisChartSeries = [];

  distribucionIngresosOptions: ApexOptions = {};
  distribucionIngresosSeries: ApexNonAxisChartSeries = [];

  topGastosOptions: ApexOptions = {};
  topGastosSeries: ApexAxisChartSeries = [];

  topIngresosOptions: ApexOptions = {};
  topIngresosSeries: ApexAxisChartSeries = [];

  abonosPorProfesorOptions: ApexOptions = {};
  abonosPorProfesorSeries: ApexAxisChartSeries = [];

  comparativaAnualOptions: ApexOptions = {};
  comparativaAnualSeries: ApexAxisChartSeries = [];

  constructor(
    private _dashboardService: DashboardsContabilidadService,
    private translate: TranslateService,
    private cd: ChangeDetectorRef,
    private _currencyService: CurrencyService
  ) {}

  ngOnInit(): void {
    this.loadDashboardData(this.anyoSeleccionado);
  }

  onAnyoSelected(anyoRef: any): void {
    const anyo = parseInt(anyoRef.anyo);
    if (anyo && anyo > 0) {
      this.anyoSeleccionado = anyo;
      this.loadDashboardData(anyo);
    }
  }

  private loadDashboardData(anyo: number): void {
    this._dashboardService.getDashboardData(anyo).subscribe({
      next: (res: DashboardData) => {
        this.data = res;
        this.animarKpis();
        this.buildCharts();
        this.cd.markForCheck();
      },
      error: () => {
        this.cd.markForCheck();
      }
    });
  }

  private buildCharts(): void {
    if (!this.data) return;

    const safeFloat = (val: any): number => parseFloat(val) || 0;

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

    // 1. Evolución Mensual Ingresos vs Gastos (Área)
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
    const evolucion = this.data.evolucion_mensual || [];
    if (evolucion.length > 0) {
      this.evolucionMensualOptions = {
        ...baseOptions,
        chart: {
          ...baseOptions.chart,
          type: 'area',
          height: 350,
          stacked: false
        },
        colors: ['#6ee7b7', '#fca5a5', '#93c5fd'],
        fill: {
          type: 'gradient',
          gradient: { shadeIntensity: 1, opacityFrom: 0.5, opacityTo: 0.1 }
        },
        stroke: { curve: 'smooth', width: 3 },
        xaxis: {
          categories: meses,
          labels: { style: { colors: isDarkMode ? '#e5e7eb' : '#374151' } }
        },
        yaxis: {
          labels: {
            formatter: (val: number) => this.formatCurrencyShort(val),
            style: { colors: isDarkMode ? '#e5e7eb' : '#374151' }
          }
        },
        legend: {
          show: true,
          position: 'top',
          labels: { colors: isDarkMode ? '#e5e7eb' : '#374151' }
        },
        tooltip: {
          y: { formatter: (val: number) => this.formatCurrency(val) }
        }
      };
      this.evolucionMensualSeries = [
        {
          name: this.translate.instant('INGRESOS'),
          data: evolucion.map((e: any) => safeFloat(e.ingresos))
        },
        {
          name: this.translate.instant('GASTOS'),
          data: evolucion.map((e: any) => safeFloat(e.gastos))
        },
        {
          name: this.translate.instant('BALANCE'),
          data: evolucion.map((e: any) => safeFloat(e.balance))
        }
      ];
    }

    // 2. Distribución de Ingresos por Concepto (Donut)
    const distIngresos = this.data.distribucion_ingresos || [];
    if (distIngresos.length > 0) {
      this.distribucionIngresosOptions = {
        chart: { type: 'donut', height: 300 },
        labels: distIngresos.map((d: any) =>
          this.translate.instant(d.concepto)
        ),
        colors: ['#93c5fd', '#c4b5fd', '#fcd34d', '#6ee7b7'],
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
                  formatter: () =>
                    this.formatCurrencyShort(this.data?.total_ingresos || 0)
                }
              }
            }
          }
        },
        tooltip: {
          y: { formatter: (val: number) => this.formatCurrency(val) }
        }
      };
      this.distribucionIngresosSeries = distIngresos.map((d: any) =>
        safeFloat(d.total)
      );
    }

    // 3. Top Gastos (Barras horizontales)
    const topGastos = this.data.top_gastos || [];
    if (topGastos.length > 0) {
      this.topGastosOptions = {
        ...baseOptions,
        chart: { ...baseOptions.chart, type: 'bar', height: 300 },
        plotOptions: {
          bar: { borderRadius: 4, horizontal: true, barHeight: '70%' }
        },
        colors: ['#fca5a5'],
        xaxis: {
          categories: topGastos.map((g: any) =>
            this.translate.instant(g.concepto)
          ),
          labels: {
            formatter: (val: string) =>
              this.formatCurrencyShort(parseFloat(val)),
            style: { colors: isDarkMode ? '#e5e7eb' : '#374151' }
          }
        },
        yaxis: {
          labels: { style: { colors: isDarkMode ? '#e5e7eb' : '#374151' } }
        },
        tooltip: {
          y: { formatter: (val: number) => this.formatCurrency(val) }
        }
      };
      this.topGastosSeries = [
        {
          name: this.translate.instant('GASTO'),
          data: topGastos.map((g: any) => safeFloat(g.total))
        }
      ];
    }

    // 4. Top Ingresos (Barras horizontales)
    const topIngresos = this.data.top_ingresos || [];
    if (topIngresos.length > 0) {
      this.topIngresosOptions = {
        ...baseOptions,
        chart: { ...baseOptions.chart, type: 'bar', height: 300 },
        plotOptions: {
          bar: { borderRadius: 4, horizontal: true, barHeight: '70%' }
        },
        colors: ['#6ee7b7'],
        xaxis: {
          categories: topIngresos.map((i: any) =>
            this.translate.instant(i.concepto)
          ),
          labels: {
            formatter: (val: string) =>
              this.formatCurrencyShort(parseFloat(val)),
            style: { colors: isDarkMode ? '#e5e7eb' : '#374151' }
          }
        },
        yaxis: {
          labels: { style: { colors: isDarkMode ? '#e5e7eb' : '#374151' } }
        },
        tooltip: {
          y: { formatter: (val: number) => this.formatCurrency(val) }
        }
      };
      this.topIngresosSeries = [
        {
          name: this.translate.instant('INGRESO'),
          data: topIngresos.map((i: any) => safeFloat(i.total))
        }
      ];
    }

    // 5. Abonos por Profesor (Barras verticales)
    const abonos = this.data.abonos_por_profesor || [];
    if (abonos.length > 0) {
      this.abonosPorProfesorOptions = {
        ...baseOptions,
        chart: { ...baseOptions.chart, type: 'bar', height: 350 },
        plotOptions: {
          bar: { borderRadius: 4, columnWidth: '60%', distributed: true }
        },
        colors: [
          '#a5b4fc',
          '#c4b5fd',
          '#d8b4fe',
          '#f0abfc',
          '#f9a8d4',
          '#fda4af',
          '#fdba74',
          '#fcd34d'
        ],
        xaxis: {
          categories: abonos.map((a: any) => a.profesor),
          labels: {
            rotate: -45,
            style: {
              colors: isDarkMode ? '#e5e7eb' : '#374151',
              fontSize: '11px'
            }
          }
        },
        yaxis: {
          labels: {
            formatter: (val: number) => this.formatCurrencyShort(val),
            style: { colors: isDarkMode ? '#e5e7eb' : '#374151' }
          }
        },
        legend: { show: false },
        tooltip: {
          y: { formatter: (val: number) => this.formatCurrency(val) }
        }
      };
      this.abonosPorProfesorSeries = [
        {
          name: this.translate.instant('ABONO'),
          data: abonos.map((a: any) => safeFloat(a.total_abono))
        }
      ];
    }

    // 6. Comparativa Anual (Barras agrupadas)
    const comp = this.data.comparativa_anual;
    if (comp) {
      this.comparativaAnualOptions = {
        ...baseOptions,
        chart: { ...baseOptions.chart, type: 'bar', height: 300 },
        plotOptions: { bar: { borderRadius: 4, columnWidth: '50%' } },
        colors: ['#6ee7b7', '#fca5a5', '#93c5fd'],
        xaxis: {
          categories: [comp.anyo_anterior, comp.anyo_actual],
          labels: { style: { colors: isDarkMode ? '#e5e7eb' : '#374151' } }
        },
        yaxis: {
          labels: {
            formatter: (val: number) => this.formatCurrencyShort(val),
            style: { colors: isDarkMode ? '#e5e7eb' : '#374151' }
          }
        },
        legend: {
          show: true,
          position: 'top',
          labels: { colors: isDarkMode ? '#e5e7eb' : '#374151' }
        },
        tooltip: {
          y: { formatter: (val: number) => this.formatCurrency(val) }
        }
      };
      this.comparativaAnualSeries = [
        {
          name: this.translate.instant('INGRESOS'),
          data: [
            safeFloat(comp.ingresos_anterior),
            safeFloat(comp.ingresos_actual)
          ]
        },
        {
          name: this.translate.instant('GASTOS'),
          data: [safeFloat(comp.gastos_anterior), safeFloat(comp.gastos_actual)]
        },
        {
          name: this.translate.instant('BALANCE'),
          data: [
            safeFloat(comp.balance_anterior),
            safeFloat(comp.balance_actual)
          ]
        }
      ];
    }
  }

  formatCurrency(value: number): string {
    return new Intl.NumberFormat('es-ES', {
      style: 'currency',
      currency: this._currencyService.divisa
    }).format(value || 0);
  }

  formatCurrencyShort(value: number): string {
    if (value >= 1000000) {
      return (value / 1000000).toFixed(1) + 'M' + this._currencyService.symbol;
    } else if (value >= 1000) {
      return (value / 1000).toFixed(1) + 'K' + this._currencyService.symbol;
    }
    return value.toFixed(0) + this._currencyService.symbol;
  }

  getBalanceClass(balance: number): string {
    return balance >= 0
      ? 'text-green-600 dark:text-green-400'
      : 'text-red-600 dark:text-red-400';
  }

  getVariacionClass(variacion: number): string {
    return variacion >= 0 ? 'text-green-600' : 'text-red-600';
  }

  getVariacionGastosClass(variacion: number): string {
    return variacion <= 0 ? 'text-green-600' : 'text-red-600';
  }

  getTasaCobroClass(tasa: number): string {
    if (tasa >= 90) return 'text-green-600 dark:text-green-400';
    if (tasa >= 70) return 'text-amber-600 dark:text-amber-400';
    return 'text-red-600 dark:text-red-400';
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
      total_ingresos: 0,
      variacion_ingresos: 0,
      total_gastos: 0,
      variacion_gastos: 0,
      balance_neto: 0,
      variacion_balance: 0,
      deuda_total: 0,
      total_abonos_profesores: 0,
      variacion_abonos: 0,
      tasa_cobro: 0
    };

    this.kpisAnimados = { ...startValues };

    const endValues: KpiData = {
      total_ingresos: this.data.total_ingresos || 0,
      variacion_ingresos: this.data.variacion_ingresos || 0,
      total_gastos: this.data.total_gastos || 0,
      variacion_gastos: this.data.variacion_gastos || 0,
      balance_neto: this.data.balance_neto || 0,
      variacion_balance: this.data.variacion_balance || 0,
      deuda_total: this.data.deuda_total || 0,
      total_abonos_profesores: this.data.total_abonos_profesores || 0,
      variacion_abonos: this.data.variacion_abonos || 0,
      tasa_cobro: this.data.tasa_cobro || 0
    };

    let step = 0;
    const timer = setInterval(() => {
      step++;
      const progress = this.easeOutQuad(step / steps);

      this.kpisAnimados = {
        total_ingresos: parseFloat(
          (
            startValues.total_ingresos +
            (endValues.total_ingresos - startValues.total_ingresos) * progress
          ).toFixed(2)
        ),
        variacion_ingresos: parseFloat(
          (
            startValues.variacion_ingresos +
            (endValues.variacion_ingresos - startValues.variacion_ingresos) *
              progress
          ).toFixed(1)
        ),
        total_gastos: parseFloat(
          (
            startValues.total_gastos +
            (endValues.total_gastos - startValues.total_gastos) * progress
          ).toFixed(2)
        ),
        variacion_gastos: parseFloat(
          (
            startValues.variacion_gastos +
            (endValues.variacion_gastos - startValues.variacion_gastos) *
              progress
          ).toFixed(1)
        ),
        balance_neto: parseFloat(
          (
            startValues.balance_neto +
            (endValues.balance_neto - startValues.balance_neto) * progress
          ).toFixed(2)
        ),
        variacion_balance: parseFloat(
          (
            startValues.variacion_balance +
            (endValues.variacion_balance - startValues.variacion_balance) *
              progress
          ).toFixed(1)
        ),
        deuda_total: parseFloat(
          (
            startValues.deuda_total +
            (endValues.deuda_total - startValues.deuda_total) * progress
          ).toFixed(2)
        ),
        total_abonos_profesores: parseFloat(
          (
            startValues.total_abonos_profesores +
            (endValues.total_abonos_profesores -
              startValues.total_abonos_profesores) *
              progress
          ).toFixed(2)
        ),
        variacion_abonos: parseFloat(
          (
            startValues.variacion_abonos +
            (endValues.variacion_abonos - startValues.variacion_abonos) *
              progress
          ).toFixed(1)
        ),
        tasa_cobro: parseFloat(
          (
            startValues.tasa_cobro +
            (endValues.tasa_cobro - startValues.tasa_cobro) * progress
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
}
