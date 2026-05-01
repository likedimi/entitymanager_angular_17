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
import { CreateUpdateCuotaAlumnoComponent } from './create-update-cuotaalumno/create-update-cuotaalumno.component';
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
  selector: 'vex-confcuotaalumno',
  standalone: true,
  templateUrl: './confcuotaalumno.component.html',
  styleUrl: './confcuotaalumno.component.scss',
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
export class ConfCuotaAlumnoComponent implements OnInit, OnDestroy {
  @ViewChild(MatPaginator) paginator?: MatPaginator;
  @ViewChild(MatSort) sort?: MatSort;

  public cea_only: boolean = false;
  public tarifas: Tarifa[] = [];
  public dataSource!: MatTableDataSource<Tarifa>;
  public searchCtrl = new UntypedFormControl();
  public columns = [
    'codigo',
    'num_hijos',
    'qtt_tarifa_socio',
    'qtt_tarifa',
    'activo',
    'actions'
  ];

  crumbs: string[] = [
    this.translate.instant('CONFIGURACION'),
    this.translate.instant('ALUMNOS'),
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
    this._indexedDBService.getCeaOnly().subscribe((value) => {
      this.cea_only = value;
      this.getTarifasAlumno();
    });
  }

  getTarifasAlumno(): void {
    if (this.cea_only) {
      this.getFutureTarifasAlumno();
    } else {
      this.getAllTarifasAlumno();
    }
  }

  getFutureTarifasAlumno(): void {
    this._tarifaService
      .getFutureTarifasAlumno()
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

  getAllTarifasAlumno(): void {
    this._tarifaService
      .getAllTarifasAlumno()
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

  activateDisactivateTarifaAlumno(row: Tarifa, event: any): void {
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

  createTarifaAlumno(): void {
    const dialogConfig = new MatDialogConfig();
    dialogConfig.autoFocus = false;

    this.dialog
      .open(CreateUpdateCuotaAlumnoComponent, {
        ...dialogConfig,
        data: { mode: 'create' }
      })
      .afterClosed()
      .subscribe((tarifa: Tarifa) => {
        if (tarifa) {
          this.getTarifasAlumno();
          this.subject$.next(this.tarifas);
        }
      });
  }

  updateTarifaAlumno(row: Tarifa): void {
    const dialogConfig = new MatDialogConfig();
    dialogConfig.autoFocus = false;
    dialogConfig.data = { ...row, mode: 'update' };

    this.dialog
      .open(CreateUpdateCuotaAlumnoComponent, dialogConfig)
      .afterClosed()
      .subscribe((tarifa) => {
        if (tarifa) {
          this.getTarifasAlumno();
          this.subject$.next(this.tarifas);
        }
      });
  }

  setCeaOnly(status: any): void {
    this.cea_only = status.checked;
    this._indexedDBService.setCeaOnly(status.checked);
    this.getTarifasAlumno();
  }

  ngOnDestroy(): void {
    if (this.dialog) this.dialog.closeAll();
  }
}
