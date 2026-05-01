import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  DestroyRef,
  inject,
  OnDestroy,
  OnInit,
  ViewChild
} from '@angular/core';
import { CurrencySymbolPipe } from 'src/app/core/pipes/currency-symbol.pipe';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { TarifaService } from 'src/app/services/api/tarifa.service';
import { ReplaySubject } from 'rxjs';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatSort, MatSortModule } from '@angular/material/sort';
import {
  MatDialog,
  MatDialogConfig,
  MatDialogModule
} from '@angular/material/dialog';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import Swal from 'sweetalert2';
import {
  FormsModule,
  ReactiveFormsModule,
  UntypedFormControl
} from '@angular/forms';
import { CreateUpdateCuotaAseguradoComponent } from './create-update-cuotaasegurado/create-update-cuotaasegurado.component';
import { MatSliderModule } from '@angular/material/slider';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { CommonModule } from '@angular/common';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatMenuModule } from '@angular/material/menu';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { VexPageLayoutContentDirective } from '@vex/components/vex-page-layout/vex-page-layout-content.directive';
import { VexBreadcrumbsComponent } from '@vex/components/vex-breadcrumbs/vex-breadcrumbs.component';
import { VexPageLayoutHeaderDirective } from '@vex/components/vex-page-layout/vex-page-layout-header.directive';
import { MatIconModule } from '@angular/material/icon';
import { VexPageLayoutComponent } from '@vex/components/vex-page-layout/vex-page-layout.component';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatButtonModule } from '@angular/material/button';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { fadeInUp400ms } from '@vex/animations/fade-in-up.animation';
import { stagger40ms } from '@vex/animations/stagger.animation';
import { PermissionService } from 'src/app/services/other/permission.service';
import { IndexedDBService } from 'src/app/services/other/indexeddb.service';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { SearchService } from 'src/app/services/other/search.service';
import { Tarifa } from 'src/app/dbinterfaces/tarifa';

@Component({
  selector: 'vex-confcuotaasegurado',
  standalone: true,
  templateUrl: './confcuotaasegurado.component.html',
  styleUrl: './confcuotaasegurado.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  animations: [fadeInUp400ms, stagger40ms],
  providers: [TarifaService],
  imports: [
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatTooltipModule,
    MatIconModule,
    TranslateModule,
    VexPageLayoutComponent,
    VexPageLayoutHeaderDirective,
    VexBreadcrumbsComponent,
    VexPageLayoutContentDirective,
    MatButtonToggleModule,
    MatMenuModule,
    MatTableModule,
    MatSortModule,
    MatCheckboxModule,
    MatPaginatorModule,
    FormsModule,
    MatDialogModule,
    MatSliderModule,
    MatSlideToggleModule,
    CommonModule,
    CurrencySymbolPipe
  ]
})
export class ConfCuotaAseguradoComponent implements OnInit, OnDestroy {
  @ViewChild(MatPaginator) paginator?: MatPaginator;
  @ViewChild(MatSort) sort?: MatSort;

  public cei_only: boolean = false;
  public tarifas: Tarifa[] = [];
  public dataSource!: MatTableDataSource<Tarifa>;
  public searchCtrl = new UntypedFormControl();

  public columns = [
    'anyo',
    'estado_str',
    'qtt_tarifa',
    'beneficio_seguro',
    'entrada',
    'edad_ini',
    'edad_fin',
    'tarifa_individual',
    'activo',
    'actions'
  ];

  crumbs: string[] = [
    this.translate.instant('CONFIGURACION'),
    this.translate.instant('ASEGURADOS'),
    this.translate.instant('CUOTAS')
  ];

  layoutCtrl = new UntypedFormControl('boxed');
  subject$: ReplaySubject<Tarifa[]> = new ReplaySubject<Tarifa[]>(1);
  private readonly destroyRef: DestroyRef = inject(DestroyRef);

  constructor(
    private _tarifaService: TarifaService,
    private cd: ChangeDetectorRef,
    private dialog: MatDialog,
    public translate: TranslateService,
    public _permissionService: PermissionService,
    private _indexedDBService: IndexedDBService,
    private searchService: SearchService
  ) {}

  ngOnInit(): void {
    this.getUsrOtherInfo();

    this.searchCtrl.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((value) =>
        this.searchService.applyFilter(this.dataSource, value)
      );
  }

  getUsrOtherInfo(): void {
    this._indexedDBService.getCeiOnly().subscribe((value) => {
      this.cei_only = value;
      this.getTarifasAsegurado();
    });
  }

  getTarifasAsegurado(): void {
    if (this.cei_only) {
      this.getFutureTarifasAsegurado();
    } else {
      this.getAllTarifasAsegurado();
    }
  }

  getFutureTarifasAsegurado(): void {
    this._tarifaService
      .getFutureTarifasAsegurado()
      .subscribe((requestResponse: any) => {
        if (requestResponse?.error) {
          Swal.fire({
            icon: 'error',
            showConfirmButton: true,
            showCancelButton: false,
            title: this.translate.instant(requestResponse?.title),
            text: this.translate.instant(requestResponse?.message),
            confirmButtonText: this.translate.instant('ACEPTAR')
          });
        }

        this.tarifas = requestResponse?.data || [];
        this.dataSource = new MatTableDataSource(this.tarifas);
        this.dataSource.paginator = this.paginator;
        this.dataSource.sort = this.sort;
        this.dataSource.filterPredicate =
          this.searchService.createFilterPredicate<Tarifa>();
        this.searchService.applyFilter(this.dataSource, this.searchCtrl.value);
        this.cd.markForCheck();
      });
  }

  getAllTarifasAsegurado(): void {
    this._tarifaService
      .getAllTarifasAsegurado()
      .subscribe((requestResponse: any) => {
        if (requestResponse?.error) {
          Swal.fire({
            icon: 'error',
            showConfirmButton: true,
            showCancelButton: false,
            title: this.translate.instant(requestResponse?.title),
            text: this.translate.instant(requestResponse?.message),
            confirmButtonText: this.translate.instant('ACEPTAR')
          });
        }

        this.tarifas = requestResponse?.data || [];
        this.dataSource = new MatTableDataSource(this.tarifas);
        this.dataSource.paginator = this.paginator;
        this.dataSource.sort = this.sort;
        this.dataSource.filterPredicate =
          this.searchService.createFilterPredicate<Tarifa>();
        this.searchService.applyFilter(this.dataSource, this.searchCtrl.value);
        this.cd.markForCheck();
      });
  }

  activateDisactivateTarifaAsegurado(row: Tarifa, event: any): void {
    row.activoBool = event.checked;
    row.activo = event.checked ? 1 : 0;
    this._tarifaService
      .activateOrDisactivateTarifa(row)
      .subscribe((requestResponse: any) => {
        if (requestResponse?.error) {
          Swal.fire({
            icon: 'error',
            title: this.translate.instant(requestResponse?.title),
            text: this.translate.instant(requestResponse?.message),
            showConfirmButton: true,
            confirmButtonText: this.translate.instant('ACEPTAR')
          });
        }
      });
  }

  activateDisactivateTarifaIndividual(row: Tarifa, event: any): void {
    row.tarifa_individualBool = event.checked;
    row.tarifa_individual = event.checked ? 1 : 0;
    this._tarifaService
      .activateOrDisactivateTarifaIndividual(row)
      .subscribe((requestResponse: any) => {
        if (requestResponse?.error) {
          Swal.fire({
            icon: 'error',
            title: this.translate.instant(requestResponse?.title),
            text: this.translate.instant(requestResponse?.message),
            showConfirmButton: true,
            confirmButtonText: this.translate.instant('ACEPTAR')
          });
        }
      });
  }

  createTarifaAsegurado(): void {
    const dialogConfig = new MatDialogConfig();
    dialogConfig.autoFocus = false;

    this.dialog
      .open(CreateUpdateCuotaAseguradoComponent, {
        ...dialogConfig,
        data: { mode: 'create' }
      })
      .afterClosed()
      .subscribe((tarifa: Tarifa) => {
        if (tarifa) {
          this.getTarifasAsegurado();
          this.subject$.next(this.tarifas);
        }
      });
  }

  updateTarifaAsegurado(row: Tarifa): void {
    const dialogConfig = new MatDialogConfig();
    dialogConfig.autoFocus = false;
    dialogConfig.data = {
      ...row,
      mode: 'update'
    };

    this.dialog
      .open(CreateUpdateCuotaAseguradoComponent, dialogConfig)
      .afterClosed()
      .subscribe((tarifa) => {
        if (tarifa) {
          this.getTarifasAsegurado();
          this.subject$.next(this.tarifas);
        }
      });
  }

  setCeiOnly(status: any): void {
    this.cei_only = status.checked;
    this._indexedDBService.setCeiOnly(status.checked);
    this.getTarifasAsegurado();
  }

  ngOnDestroy(): void {
    if (this.dialog) this.dialog.closeAll();
  }
}
