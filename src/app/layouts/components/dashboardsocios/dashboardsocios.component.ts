import {
  ChangeDetectionStrategy,
  Component,
  OnInit,
  ChangeDetectorRef,
  signal
} from '@angular/core';
import { CommonModule } from '@angular/common';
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
import { DashboardsSociosService } from 'src/app/services/api/dashboardssocios.service';
import { AnyoSelectorComponent } from 'src/app/layouts/reusables/anyo-selector/anyo-selector.component';
import { fadeInUp400ms } from 'src/@vex/animations/fade-in-up.animation';
import { stagger40ms } from 'src/@vex/animations/stagger.animation';
import { UntypedFormControl } from '@angular/forms';
import { CurrencyService } from 'src/app/services/other/currency.service';

interface KpiData {
  total_socios_activos: number;
  socios_ganados: number;
  variacion_ganados: number;
  socios_perdidos: number;
  variacion_perdidos: number;
  balance_socios: number;
  variacion_balance: number;
  ingresos_cuotas: number;
  variacion_ingresos: number;
  tasa_cobro: number;
  deuda_pendiente: number;
}

interface DashboardData extends KpiData {
  evolucion_anual: any[];
  distribucion_antiguedad: any[];
  ingresos_mensuales: any[];
  comparativa_anual: any;
  top_deudores: any[];
  socios_recientes: any[];
  socios_baja: any[];
  top_contribuyentes: any[];
  historico_socios: any[];
}

@Component({
  selector: 'vex-dashboardsocios',
  standalone: true,
  templateUrl: './dashboardsocios.component.html',
  styleUrls: ['./dashboardsocios.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  animations: [fadeInUp400ms, stagger40ms],
  providers: [DashboardsSociosService],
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
export class DashboardsociosComponent implements OnInit {
  crumbs: string[] = [
    this.translate.instant('PANEL'),
    this.translate.instant('PANEL_SOCIOS')
  ];

  layoutCtrl = new UntypedFormControl('boxed');
  anyoSeleccionado: number = new Date().getFullYear();
  data: DashboardData | null = null;

  // KPIs animados
  kpisAnimados: KpiData = {
    total_socios_activos: 0,
    socios_ganados: 0,
    variacion_ganados: 0,
    socios_perdidos: 0,
    variacion_perdidos: 0,
    balance_socios: 0,
    variacion_balance: 0,
    ingresos_cuotas: 0,
    variacion_ingresos: 0,
    tasa_cobro: 0,
    deuda_pendiente: 0
  };

  // Chart options
  evolucionAnualOptions: ApexOptions = {};
  evolucionAnualSeries: ApexAxisChartSeries = [];

  distribucionAntiguedadOptions: ApexOptions = {};
  distribucionAntiguedadSeries: ApexNonAxisChartSeries = [];

  ingresosMensualesOptions: ApexOptions = {};
  ingresosMensualesSeries: ApexAxisChartSeries = [];

  comparativaAnualOptions: ApexOptions = {};
  comparativaAnualSeries: ApexAxisChartSeries = [];

  historicoSociosOptions: ApexOptions = {};
  historicoSociosSeries: ApexAxisChartSeries = [];

  constructor(
    private _dashboardService: DashboardsSociosService,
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
    const safeInt = (val: any): number => parseInt(val) || 0;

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

    // 1. Evolución Anual de Socios (Barras agrupadas - altas vs bajas)
    const evolucion = this.data.evolucion_anual || [];
    if (evolucion.length > 0) {
      this.evolucionAnualOptions = {
        ...baseOptions,
        chart: {
          ...baseOptions.chart,
          type: 'bar',
          height: 350,
          stacked: false
        },
        plotOptions: { bar: { borderRadius: 4, columnWidth: '60%' } },
        colors: ['#86efac', '#fca5a5'],
        xaxis: {
          categories: evolucion.map((e: any) => e.anyo),
          labels: { style: { colors: isDarkMode ? '#e5e7eb' : '#374151' } }
        },
        yaxis: {
          labels: { style: { colors: isDarkMode ? '#e5e7eb' : '#374151' } }
        },
        legend: {
          show: true,
          position: 'top',
          labels: { colors: isDarkMode ? '#e5e7eb' : '#374151' }
        },
        tooltip: {
          shared: true,
          intersect: false
        }
      };
      this.evolucionAnualSeries = [
        {
          name: this.translate.instant('SOCIOS_GANADOS'),
          data: evolucion.map((e: any) => safeInt(e.altas))
        },
        {
          name: this.translate.instant('SOCIOS_PERDIDOS'),
          data: evolucion.map((e: any) => safeInt(e.bajas))
        }
      ];
    }

    // 2. Distribución por Antigüedad (Donut)
    const antiguedad = this.data.distribucion_antiguedad || [];
    if (antiguedad.length > 0) {
      this.distribucionAntiguedadOptions = {
        chart: { type: 'donut', height: 300 },
        labels: antiguedad.map((a: any) => a.rango),
        colors: ['#93c5fd', '#86efac', '#fcd34d', '#c4b5fd'],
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
                  label: this.translate.instant('TOTAL'),
                  color: isDarkMode ? '#e5e7eb' : '#374151'
                }
              }
            }
          }
        }
      };
      this.distribucionAntiguedadSeries = antiguedad.map((a: any) =>
        safeInt(a.cantidad)
      );
    }

    // 3. Ingresos Mensuales con Comparativa (Área con línea)
    const ingresosMes = this.data.ingresos_mensuales || [];
    if (ingresosMes.length > 0) {
      this.ingresosMensualesOptions = {
        ...baseOptions,
        chart: {
          ...baseOptions.chart,
          type: 'area',
          height: 350,
          stacked: false
        },
        colors: ['#6ee7b7', '#a5b4fc'],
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
      this.ingresosMensualesSeries = [
        {
          name: this.anyoSeleccionado.toString(),
          data: ingresosMes.map((i: any) => safeFloat(i.ingresos))
        },
        {
          name: (this.anyoSeleccionado - 1).toString(),
          data: ingresosMes.map((i: any) => safeFloat(i.ingresos_anterior))
        }
      ];
    }

    // 4. Comparativa Anual (Barras agrupadas)
    const comp = this.data.comparativa_anual;
    if (comp) {
      this.comparativaAnualOptions = {
        ...baseOptions,
        chart: {
          ...baseOptions.chart,
          type: 'bar',
          height: 300,
          stacked: false
        },
        plotOptions: { bar: { borderRadius: 4, columnWidth: '50%' } },
        colors: ['#93c5fd', '#c4b5fd'],
        xaxis: {
          categories: [
            this.translate.instant('SOCIOS_ACTIVOS'),
            this.translate.instant('INGRESOS'),
            this.translate.instant('SOCIOS_GANADOS'),
            this.translate.instant('SOCIOS_PERDIDOS')
          ],
          labels: { style: { colors: isDarkMode ? '#e5e7eb' : '#374151' } }
        },
        yaxis: {
          labels: { style: { colors: isDarkMode ? '#e5e7eb' : '#374151' } }
        },
        legend: {
          show: true,
          position: 'top',
          labels: { colors: isDarkMode ? '#e5e7eb' : '#374151' }
        }
      };
      this.comparativaAnualSeries = [
        {
          name: comp.anyo_actual.toString(),
          data: [
            safeInt(comp.socios_activos_actual),
            safeFloat(comp.ingresos_actual),
            safeInt(comp.ganados_actual),
            safeInt(comp.perdidos_actual)
          ]
        },
        {
          name: comp.anyo_anterior.toString(),
          data: [
            safeInt(comp.socios_activos_anterior),
            safeFloat(comp.ingresos_anterior),
            safeInt(comp.ganados_anterior),
            safeInt(comp.perdidos_anterior)
          ]
        }
      ];
    }

    // 5. Histórico de Socios Activos (Línea)
    const historico = this.data.historico_socios || [];
    if (historico.length > 0) {
      this.historicoSociosOptions = {
        ...baseOptions,
        chart: {
          ...baseOptions.chart,
          type: 'line',
          height: 300,
          zoom: { enabled: false }
        },
        colors: ['#a5b4fc'],
        stroke: { curve: 'smooth', width: 4 },
        markers: {
          size: 6,
          colors: ['#a5b4fc'],
          strokeColors: '#fff',
          strokeWidth: 2
        },
        xaxis: {
          categories: historico.map((h: any) => h.anyo),
          labels: { style: { colors: isDarkMode ? '#e5e7eb' : '#374151' } }
        },
        yaxis: {
          labels: { style: { colors: isDarkMode ? '#e5e7eb' : '#374151' } }
        },
        dataLabels: {
          enabled: true,
          style: { colors: [isDarkMode ? '#ffffff' : '#374151'] }
        }
      };
      this.historicoSociosSeries = [
        {
          name: this.translate.instant('SOCIOS_ACTIVOS'),
          data: historico.map((h: any) => safeInt(h.socios_activos))
        }
      ];
    }
  }

  private animarKpis(): void {
    if (!this.data) return;

    const duration = 1500;
    const steps = 60;
    const interval = duration / steps;

    const startValues: KpiData = {
      total_socios_activos: 0,
      socios_ganados: 0,
      variacion_ganados: 0,
      socios_perdidos: 0,
      variacion_perdidos: 0,
      balance_socios: 0,
      variacion_balance: 0,
      ingresos_cuotas: 0,
      variacion_ingresos: 0,
      tasa_cobro: 0,
      deuda_pendiente: 0
    };

    this.kpisAnimados = { ...startValues };

    const endValues: KpiData = {
      total_socios_activos: this.data.total_socios_activos || 0,
      socios_ganados: this.data.socios_ganados || 0,
      variacion_ganados: this.data.variacion_ganados || 0,
      socios_perdidos: this.data.socios_perdidos || 0,
      variacion_perdidos: this.data.variacion_perdidos || 0,
      balance_socios: this.data.balance_socios || 0,
      variacion_balance: this.data.variacion_balance || 0,
      ingresos_cuotas: this.data.ingresos_cuotas || 0,
      variacion_ingresos: this.data.variacion_ingresos || 0,
      tasa_cobro: this.data.tasa_cobro || 0,
      deuda_pendiente: this.data.deuda_pendiente || 0
    };

    let step = 0;
    const timer = setInterval(() => {
      step++;
      const progress = this.easeOutQuad(step / steps);

      this.kpisAnimados = {
        total_socios_activos: Math.round(
          startValues.total_socios_activos +
            (endValues.total_socios_activos -
              startValues.total_socios_activos) *
              progress
        ),
        socios_ganados: Math.round(
          startValues.socios_ganados +
            (endValues.socios_ganados - startValues.socios_ganados) * progress
        ),
        variacion_ganados: parseFloat(
          (
            startValues.variacion_ganados +
            (endValues.variacion_ganados - startValues.variacion_ganados) *
              progress
          ).toFixed(1)
        ),
        socios_perdidos: Math.round(
          startValues.socios_perdidos +
            (endValues.socios_perdidos - startValues.socios_perdidos) * progress
        ),
        variacion_perdidos: parseFloat(
          (
            startValues.variacion_perdidos +
            (endValues.variacion_perdidos - startValues.variacion_perdidos) *
              progress
          ).toFixed(1)
        ),
        balance_socios: Math.round(
          startValues.balance_socios +
            (endValues.balance_socios - startValues.balance_socios) * progress
        ),
        variacion_balance: parseFloat(
          (
            startValues.variacion_balance +
            (endValues.variacion_balance - startValues.variacion_balance) *
              progress
          ).toFixed(1)
        ),
        ingresos_cuotas: parseFloat(
          (
            startValues.ingresos_cuotas +
            (endValues.ingresos_cuotas - startValues.ingresos_cuotas) * progress
          ).toFixed(2)
        ),
        variacion_ingresos: parseFloat(
          (
            startValues.variacion_ingresos +
            (endValues.variacion_ingresos - startValues.variacion_ingresos) *
              progress
          ).toFixed(1)
        ),
        tasa_cobro: parseFloat(
          (
            startValues.tasa_cobro +
            (endValues.tasa_cobro - startValues.tasa_cobro) * progress
          ).toFixed(1)
        ),
        deuda_pendiente: parseFloat(
          (
            startValues.deuda_pendiente +
            (endValues.deuda_pendiente - startValues.deuda_pendiente) * progress
          ).toFixed(2)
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

  formatCurrency(value: number): string {
    return new Intl.NumberFormat('es-ES', {
      style: 'currency',
      currency: 'EUR'
    }).format(value);
  }

  formatCurrencyShort(value: number): string {
    if (value >= 1000) {
      return (value / 1000).toFixed(1) + 'k' + this._currencyService.symbol;
    }
    return value.toFixed(0) + this._currencyService.symbol;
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
}
