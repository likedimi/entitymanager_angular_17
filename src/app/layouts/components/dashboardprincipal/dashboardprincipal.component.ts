import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  OnDestroy,
  OnInit,
  Inject,
  PLATFORM_ID
} from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { Subject, forkJoin, of } from 'rxjs';
import { takeUntil, catchError, finalize } from 'rxjs/operators';
import Swal from 'sweetalert2';
import { Router } from '@angular/router';

// Vex Components
import { VexChartComponent } from '../../../../@vex/components/vex-chart/vex-chart.component';
import { ApexOptions } from '../../../../@vex/components/vex-chart/vex-chart.component';

// Services
import { PermissionService } from '../../../services/other/permission.service';
import { HistoGastoService } from '../../../services/api/histogasto.service';
import { GlobalMethodsService } from '../../../services/api/globalmethods.service';
import { VencimientoService } from '../../../services/api/vencimiento.service';
import { AseguradoService } from '../../../services/api/asegurado.service';
import { RenovacionService } from '../../../services/api/renovacion.service';
import { DashboardService } from '../../../services/api/dashboard.service';
import { IndexedDBService } from '../../../services/other/indexeddb.service';
import { ConfigService } from '../../../services/other/config.service';
import { CurrencyService } from '../../../services/other/currency.service';

// Animations
import { fadeInUp400ms } from '../../../../@vex/animations/fade-in-up.animation';
import { stagger40ms } from '../../../../@vex/animations/stagger.animation';

// Dialogs
import { ImageDialogComponent } from '../../dialogs/image/image.component';
import { InconsistenciasDialogComponent } from './inconsistencias-dialog/inconsistencias-dialog.component';
import { VencimientosDialogComponent } from './vencimientos-dialog/vencimientos-dialog.component';
import { SegurosDialogComponent } from './seguros-dialog/seguros-dialog.component';

@Component({
  selector: 'vex-dashboardprincipal',
  standalone: true,
  imports: [CommonModule, RouterModule, TranslateModule, VexChartComponent],
  providers: [
    HistoGastoService,
    GlobalMethodsService,
    VencimientoService,
    AseguradoService,
    RenovacionService,
    DashboardService
  ],
  templateUrl: './dashboardprincipal.component.html',
  styleUrl: './dashboardprincipal.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  animations: [fadeInUp400ms, stagger40ms]
})
export class DashboardprincipalComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();

  // User info
  userName: string = '';
  userPhoto: string = '';
  isAdmin: boolean = false;

  // Permissions
  canViewEducacion: boolean = false;
  canViewSocios: boolean = false;
  canViewAsegurados: boolean = false;
  canViewIngresos: boolean = false;

  // Alert Cards Data - Direct number properties for ngClass binding
  balanceValue: number = 0;
  inconsistenciasCount: number = 0;
  inconsistenciasTotal: number = 0;
  vencimientosTotal: number = 0;
  asegExpireTotal: number = 0;
  asegPendingManagement: any = null;

  // KPIs Data
  kpis: any = null;
  balanceDetailValue: number = 0;
  balanceDetailIngresos: number = 0;
  balanceDetailGastos: number = 0;

  // Monthly data for charts
  monthlyData: any[] = [];

  // Recent Activity
  recentActivity: any[] = [];

  // Current year
  currentYear: number = new Date().getFullYear();

  // Chart Options - Evolución Mensual (igual que dashboardcontabilidad)
  evolucionMensualOptions: Partial<ApexOptions> = {};
  evolucionMensualSeries: any[] = [];

  // Loading states
  isLoading: boolean = true;

  // Image URL base
  urlImageProfile: string = '';

  // Image dialog
  private imageDialogRef: MatDialogRef<ImageDialogComponent> | null = null;
  private mouseOverTimeout: any = null;

  constructor(
    private dialog: MatDialog,
    private cd: ChangeDetectorRef,
    private translate: TranslateService,
    private permissionService: PermissionService,
    private histoGastoService: HistoGastoService,
    private globalMethodsService: GlobalMethodsService,
    private vencimientoService: VencimientoService,
    private aseguradoService: AseguradoService,
    private renovacionService: RenovacionService,
    private dashboardService: DashboardService,
    private indexedDBService: IndexedDBService,
    private configService: ConfigService,
    private router: Router,
    @Inject(PLATFORM_ID) private platformId: Object,
    private _currencyService: CurrencyService
  ) {
    this.urlImageProfile =
      this.configService.getConfigProperty('urlImageProfile');
  }

  ngOnInit(): void {
    this.loadUserInfo();
    this.loadPermissions();
    this.loadDashboardData();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
    if (this.dialog) this.dialog.closeAll();
    if (this.imageDialogRef) this.imageDialogRef.close();
  }

  private loadUserInfo(): void {
    this.indexedDBService
      .getUsrName()
      .pipe(takeUntil(this.destroy$))
      .subscribe((name) => {
        this.userName = name;
        this.cd.markForCheck();
      });

    this.indexedDBService
      .getUsrFoto()
      .pipe(takeUntil(this.destroy$))
      .subscribe((foto) => {
        this.userPhoto = foto;
        this.cd.markForCheck();
      });

    this.indexedDBService
      .getUsrIsAdmin()
      .pipe(takeUntil(this.destroy$))
      .subscribe((isAdmin) => {
        this.isAdmin = isAdmin;
        this.cd.markForCheck();
      });
  }

  private loadPermissions(): void {
    this.permissionService
      .hasPermission('e', 'r')
      .pipe(takeUntil(this.destroy$))
      .subscribe((can) => {
        this.canViewEducacion = can;
        this.cd.markForCheck();
      });

    this.permissionService
      .hasPermission('s', 'r')
      .pipe(takeUntil(this.destroy$))
      .subscribe((can) => {
        this.canViewSocios = can;
        this.cd.markForCheck();
      });

    this.permissionService
      .hasPermission('a', 'r')
      .pipe(takeUntil(this.destroy$))
      .subscribe((can) => {
        this.canViewAsegurados = can;
        this.cd.markForCheck();
      });

    this.permissionService
      .hasPermission('i', 'r')
      .pipe(takeUntil(this.destroy$))
      .subscribe((can) => {
        this.canViewIngresos = can;
        this.cd.markForCheck();
      });
  }

  private loadDashboardData(): void {
    this.isLoading = true;

    // Cargar datos principales con forkJoin para esperar a que terminen
    forkJoin({
      balance: this.histoGastoService
        .getBalance()
        .pipe(catchError(() => of(null))),
      inconsistencias: this.globalMethodsService
        .getInconsistences()
        .pipe(catchError(() => of(null))),
      vencimientos: this.vencimientoService
        .getTotalExpiredPaymentsAlumno()
        .pipe(catchError(() => of(null))),
      asegExpire: this.aseguradoService
        .getAseguradoExpireDatesAdvise()
        .pipe(catchError(() => of(null)))
    })
      .pipe(
        takeUntil(this.destroy$),
        finalize(() => {
          this.isLoading = false;
          this.cd.markForCheck();
        })
      )
      .subscribe({
        next: (results: any) => {
          // Balance - convert to number
          const balanceData = results.balance?.data || results.balance;
          this.balanceValue = balanceData?.balance
            ? Number(balanceData.balance)
            : 0;
          // Inconsistencias - convert to numbers
          const inconsData =
            results.inconsistencias?.data || results.inconsistencias;
          const inconsObj = Array.isArray(inconsData)
            ? inconsData[0]
            : inconsData;
          this.inconsistenciasCount = inconsObj?.inconsistencias
            ? Number(inconsObj.inconsistencias)
            : 0;
          this.inconsistenciasTotal = inconsObj?.total
            ? Number(inconsObj.total)
            : 0;

          // Vencimientos - convert to number
          const vencData = results.vencimientos?.data || results.vencimientos;
          this.vencimientosTotal = vencData?.vencimientos_total
            ? Number(vencData.vencimientos_total)
            : 0;

          // Asegurados expire - convert to number
          const asegExpireData = results.asegExpire?.data || results.asegExpire;
          this.asegExpireTotal = asegExpireData?.total
            ? Number(asegExpireData.total)
            : 0;

          this.cd.markForCheck();
        }
      });

    // Cargar datos secundarios en paralelo (no bloquean la UI)
    this.loadPendingRenovations();
    this.loadKpis();
    this.loadBalanceDetail();
    this.loadMonthlyData();
    this.loadRecentActivity();
  }
  /*
  private loadBalance(): void {
    this.histoGastoService
      .getBalance()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res: any) => {
          this.balance = res?.data || res;
          this.cd.markForCheck();
        },
        error: () => this.cd.markForCheck()
      });
  }

  private loadInconsistencias(): void {
    this.globalMethodsService
      .getInconsistences()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res: any) => {
          const data = res?.data || res;
          this.inconsistencias = Array.isArray(data) ? data[0] : data;
          this.cd.markForCheck();
        },
        error: () => this.cd.markForCheck()
      });
  }

  private loadVencimientos(): void {
    this.vencimientoService
      .getTotalExpiredPaymentsAlumno()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res: any) => {
          this.vencimientos = res?.data || res;
          this.cd.markForCheck();
        },
        error: () => this.cd.markForCheck()
      });
  }

  private loadAseguradoExpireAdvise(): void {
    this.aseguradoService
      .getAseguradoExpireDatesAdvise()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res: any) => {
          this.asegExpireAdvise = res?.data || res;
          this.cd.markForCheck();
        },
        error: () => this.cd.markForCheck()
      });
  }*/

  private loadPendingRenovations(): void {
    this.renovacionService
      .getTotalPendingAseguradoManagementRenovation()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res: any) => {
          this.asegPendingManagement = res?.data || res;
          // Convert values to numbers if they are strings
          if (this.asegPendingManagement?.total) {
            this.asegPendingManagement.total = Number(
              this.asegPendingManagement.total
            );
          }
          this.cd.markForCheck();
        },
        error: () => this.cd.markForCheck()
      });
  }

  private loadKpis(): void {
    this.dashboardService
      .getKpis()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res: any) => {
          this.kpis = res?.data || res;
          // Convert KPI values to numbers if they are strings
          if (this.kpis) {
            if (this.kpis.total_alumnos) {
              this.kpis.total_alumnos = Number(this.kpis.total_alumnos);
            }
            if (this.kpis.total_socios) {
              this.kpis.total_socios = Number(this.kpis.total_socios);
            }
            if (this.kpis.total_asegurados) {
              this.kpis.total_asegurados = Number(this.kpis.total_asegurados);
            }
          }
          this.cd.markForCheck();
        },
        error: () => this.cd.markForCheck()
      });
  }

  private loadBalanceDetail(): void {
    this.dashboardService
      .getBalanceDetail()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res: any) => {
          const data = res?.data || res;
          // Convert balance detail values to numbers
          this.balanceDetailValue = data?.balance ? Number(data.balance) : 0;
          this.balanceDetailIngresos = data?.total_ingresos
            ? Number(data.total_ingresos)
            : 0;
          this.balanceDetailGastos = data?.total_gastos
            ? Number(data.total_gastos)
            : 0;
          this.cd.markForCheck();
        },
        error: () => this.cd.markForCheck()
      });
  }

  private loadMonthlyData(): void {
    this.dashboardService
      .getBalanceMonthly()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res: any) => {
          const data = res?.data || res;
          this.monthlyData = Array.isArray(data) ? data : [];
          this.initCharts();
          this.isLoading = false;
          this.cd.markForCheck();
        },
        error: () => {
          this.monthlyData = [];
          this.isLoading = false;
          this.cd.markForCheck();
        }
      });
  }

  private loadRecentActivity(): void {
    this.dashboardService
      .getRecentActivity()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res: any) => {
          const data = res?.data || res;
          this.recentActivity = Array.isArray(data) ? data : [];
          this.cd.markForCheck();
        },
        error: () => {
          this.recentActivity = [];
          this.cd.markForCheck();
        }
      });
  }

  private initCharts(): void {
    if (!isPlatformBrowser(this.platformId)) return;
    if (!Array.isArray(this.monthlyData) || this.monthlyData.length === 0) {
      this.monthlyData = [];
      return;
    }

    const isDarkMode = document.documentElement.classList.contains('dark');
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

    // Asegurar que los valores sean números
    const ingresos = this.monthlyData.map((d) => Number(d.ingresos) || 0);
    const gastos = this.monthlyData.map((d) => Number(d.gastos) || 0);
    const balance = this.monthlyData.map((d) => Number(d.balance) || 0);

    // Evolución Mensual - Igual que dashboardcontabilidad (Área)
    this.evolucionMensualOptions = {
      chart: {
        type: 'area',
        height: 350,
        stacked: false,
        toolbar: { show: false },
        foreColor: isDarkMode ? '#e5e7eb' : '#374151'
      },
      colors: ['#6ee7b7', '#fca5a5', '#93c5fd'],
      fill: {
        type: 'gradient',
        gradient: { shadeIntensity: 1, opacityFrom: 0.5, opacityTo: 0.1 }
      },
      stroke: { curve: 'smooth', width: 3 },
      grid: {
        show: true,
        borderColor: isDarkMode ? '#374151' : '#f0f0f0'
      },
      dataLabels: { enabled: false },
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
      { name: this.translate.instant('INGRESOS'), data: ingresos },
      { name: this.translate.instant('GASTOS'), data: gastos },
      { name: this.translate.instant('BALANCE'), data: balance }
    ];

    this.cd.markForCheck();
  }

  formatCurrencyShort(value: number): string {
    const s = this._currencyService.symbol;
    if (value >= 1000000) return (value / 1000000).toFixed(1) + 'M ' + s;
    if (value >= 1000) return (value / 1000).toFixed(1) + 'K ' + s;
    return value.toFixed(0) + ' ' + s;
  }

  // Alert Card Click Handlers
  onBalanceClick(): void {
    const isPositive = this.balanceDetailValue >= 0;

    Swal.fire({
      title: this.translate.instant('BALANCE_INGRESOS_GASTOS'),
      html: `
        <div class="text-start">
          <div class="flex justify-between py-2 border-b dark:border-gray-600">
            <span class="font-medium">${this.translate.instant('INGRESOS')}:</span>
            <span class="text-green-600 font-semibold">${this.formatCurrency(this.balanceDetailIngresos)}</span>
          </div>
          <div class="flex justify-between py-2 border-b dark:border-gray-600">
            <span class="font-medium">${this.translate.instant('GASTOS')}:</span>
            <span class="text-red-600 font-semibold">${this.formatCurrency(this.balanceDetailGastos)}</span>
          </div>
          <div class="flex justify-between py-2 mt-2">
            <span class="font-bold">${this.translate.instant('BALANCE')}:</span>
            <span class="font-bold ${isPositive ? 'text-green-600' : 'text-red-600'}">${this.formatCurrency(this.balanceDetailValue)}</span>
          </div>
        </div>
      `,
      icon: isPositive ? 'success' : 'warning',
      confirmButtonText: this.translate.instant('MAS_INFO'),
      showCancelButton: true,
      cancelButtonText: this.translate.instant('VOLVER'),
      confirmButtonColor: '#3b82f6'
    }).then((result) => {
      if (result.isConfirmed) {
        this.router.navigate(['/layoutapp/contabilidad/histoingresosygastos']);
      }
    });
  }

  onInconsistenciasClick(): void {
    this.dialog.open(InconsistenciasDialogComponent, {
      width: '600px',
      maxHeight: '80vh'
    });
  }

  onVencimientosClick(): void {
    this.dialog.open(VencimientosDialogComponent, {
      width: '600px',
      maxHeight: '80vh'
    });
  }

  onSegurosClick(): void {
    this.dialog.open(SegurosDialogComponent, {
      width: '600px',
      maxHeight: '80vh'
    });
  }

  // Utility methods
  formatCurrency(value: number): string {
    return new Intl.NumberFormat('es-ES', {
      style: 'currency',
      currency: 'EUR'
    }).format(value || 0);
  }

  getGreeting(): string {
    const hour = new Date().getHours();
    if (hour < 12) return this.translate.instant('BUENOS_DIAS');
    if (hour < 20) return this.translate.instant('BUENAS_TARDES');
    return this.translate.instant('BUENAS_NOCHES');
  }

  getTotalAlerts(): number {
    let total = 0;
    if (this.balanceValue < 0) total++;
    if (this.inconsistenciasCount > 0) total++;
    if (this.vencimientosTotal > 0) total++;
    if (this.asegExpireTotal > 0) total++;
    return total;
  }

  getActivityIcon(modulo: string): string {
    switch (modulo?.toLowerCase()) {
      case 'educacion':
        return 'school';
      case 'socios':
        return 'groups';
      case 'asegurados':
        return 'shield';
      case 'ingresos':
        return 'payments';
      case 'gastos':
        return 'receipt_long';
      default:
        return 'history';
    }
  }

  getActivityColor(accion: string): string {
    switch (accion?.toLowerCase()) {
      case 'insert':
        return 'text-green-600';
      case 'update':
        return 'text-blue-600';
      case 'delete':
        return 'text-red-600';
      default:
        return 'text-gray-600';
    }
  }

  formatDate(date: string): string {
    if (!date) return '';

    // Parsear formato "DD/MM/YYYY HH:mm:ss" del backend
    const parts = date.split(' ');
    if (parts.length < 2) return date;

    const dateParts = parts[0].split('/');
    const timeParts = parts[1].split(':');

    if (dateParts.length < 3) return date;

    // Crear fecha: new Date(year, month-1, day, hours, minutes, seconds)
    const d = new Date(
      parseInt(dateParts[2], 10),
      parseInt(dateParts[1], 10) - 1,
      parseInt(dateParts[0], 10),
      parseInt(timeParts[0] || '0', 10),
      parseInt(timeParts[1] || '0', 10),
      parseInt(timeParts[2] || '0', 10)
    );

    const now = new Date();
    const diff = now.getTime() - d.getTime();
    const minutes = Math.floor(diff / (1000 * 60));
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const days = Math.floor(hours / 24);

    if (minutes < 60) return this.translate.instant('HACE_MENOS_1H');
    if (hours < 24) return `${this.translate.instant('HACE')} ${hours}h`;
    if (days === 1) return this.translate.instant('AYER');
    if (days < 7)
      return `${this.translate.instant('HACE')} ${days} ${this.translate.instant('DIAS')}`;
    return d.toLocaleDateString('es-ES');
  }

  // Profile Image Methods
  getImageUrl(foto: string): string {
    return foto
      ? `${this.configService.getConfigProperty('urlImageProfile')}/${foto}`
      : '/assets/img/avatars/profile_alt.png';
  }

  setImageOnError(event: any): void {
    const target = event.target as HTMLImageElement;
    target.src = '/assets/img/avatars/profile_alt.png';
    this.cd.markForCheck();
  }

  openImageDialog(
    event: MouseEvent,
    imageUrl: string,
    num_persona: string,
    nombre: string
  ): void {
    if (this.imageDialogRef) {
      return;
    }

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

      this.imageDialogRef = this.dialog.open(ImageDialogComponent, {
        data: { imageUrl, num_persona, nombre },
        position,
        hasBackdrop: false
      });

      this.imageDialogRef.afterClosed().subscribe(() => {
        this.imageDialogRef = null;
      });
    }, 300);
  }

  closeImageDialog(): void {
    if (this.mouseOverTimeout) {
      clearTimeout(this.mouseOverTimeout);
    }

    if (this.imageDialogRef) {
      this.imageDialogRef.close();
    }
  }
}
