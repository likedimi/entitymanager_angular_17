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
import { CuotaPersonalAlumnoService } from 'src/app/services/api/cuotaspersonalizadas.service';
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
import { CreateUpdateCuotaPersonalAlumnoComponent } from './create-update-cuotapersonalalumno/create-update-cuotapersonalalumno.component';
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
import { CuotaPersonalAlumno } from 'src/app/dbinterfaces/cuotapersonalalumno';
import { ConfigService } from 'src/app/services/other/config.service';

@Component({
  selector: 'vex-confcuotapersonalalumno',
  standalone: true,
  templateUrl: './confcuotapersonalalumno.component.html',
  styleUrl: './confcuotapersonalalumno.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  animations: [fadeInUp400ms, stagger40ms],
  providers: [CuotaPersonalAlumnoService],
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
export class ConfCuotaPersonalAlumnoComponent implements OnInit, OnDestroy {
  @ViewChild(MatPaginator) paginator?: MatPaginator;
  @ViewChild(MatSort) sort?: MatSort;

  public cpa_only: boolean = false;
  public cuotasPersonalizadas: CuotaPersonalAlumno[] = [];
  public dataSource!: MatTableDataSource<CuotaPersonalAlumno>;
  public searchCtrl = new UntypedFormControl();
  public columns = [
    'foto',
    'dni',
    'num_persona',
    'nombre',
    'curso',
    'tarifa',
    'activo',
    'actions'
  ];

  crumbs: string[] = [
    this.translate.instant('CONFIGURACION'),
    this.translate.instant('ALUMNOS'),
    this.translate.instant('TARIFAS_PERSONALIZADAS')
  ];

  layoutCtrl = new UntypedFormControl('boxed');
  subject$: ReplaySubject<CuotaPersonalAlumno[]> = new ReplaySubject<
    CuotaPersonalAlumno[]
  >(1);
  private readonly destroyRef: DestroyRef = inject(DestroyRef);

  constructor(
    private _cuotaPersonalAlumnoService: CuotaPersonalAlumnoService,
    private cd: ChangeDetectorRef,
    private dialog: MatDialog,
    public translate: TranslateService,
    public _permissionService: PermissionService,
    private _indexedDBService: IndexedDBService,
    private searchService: SearchService,
    public _configService: ConfigService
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
    this._indexedDBService.getCpaOnly().subscribe((value) => {
      this.cpa_only = value;
      this.getCuotasPersonalizadas();
    });
  }

  getCuotasPersonalizadas(): void {
    if (this.cpa_only) {
      this.getFutureCuotasPersonalizadas();
    } else {
      this.getAllCuotasPersonalizadas();
    }
  }

  getFutureCuotasPersonalizadas(): void {
    this._cuotaPersonalAlumnoService
      .getFutureCuotasPersonalizadasTutores()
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

        this.cuotasPersonalizadas = requestResponse?.data || [];
        this.dataSource = new MatTableDataSource(this.cuotasPersonalizadas);
        this.dataSource.paginator = this.paginator;
        this.dataSource.sort = this.sort;
        this.dataSource.filterPredicate =
          this.searchService.createFilterPredicate<CuotaPersonalAlumno>();
        this.searchService.applyFilter(this.dataSource, this.searchCtrl.value);
        this.cd.markForCheck();
      });
  }

  getAllCuotasPersonalizadas(): void {
    this._cuotaPersonalAlumnoService
      .getAllCuotasPersonalizadasTutores()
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

        this.cuotasPersonalizadas = requestResponse?.data || [];
        this.dataSource = new MatTableDataSource(this.cuotasPersonalizadas);
        this.dataSource.paginator = this.paginator;
        this.dataSource.sort = this.sort;
        this.dataSource.filterPredicate =
          this.searchService.createFilterPredicate<CuotaPersonalAlumno>();
        this.searchService.applyFilter(this.dataSource, this.searchCtrl.value);
        this.cd.markForCheck();
      });
  }

  activateDisactivateCuotaPersonalizada(
    row: CuotaPersonalAlumno,
    event: any
  ): void {
    row.activoBool = event.checked ? 'true' : 'false';
    row.activo = event.checked ? '1' : '0';
    this._cuotaPersonalAlumnoService
      .activateOrDisactivateCuotaPersonalizada(row)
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

  createCuotaPersonalizada(): void {
    const dialogConfig = new MatDialogConfig();
    dialogConfig.autoFocus = false;

    this.dialog
      .open(CreateUpdateCuotaPersonalAlumnoComponent, {
        ...dialogConfig,
        data: { mode: 'create' }
      })
      .afterClosed()
      .subscribe((cuota: CuotaPersonalAlumno) => {
        if (cuota) {
          this.getCuotasPersonalizadas();
          this.subject$.next(this.cuotasPersonalizadas);
        }
      });
  }

  updateCuotaPersonalizada(row: CuotaPersonalAlumno): void {
    const dialogConfig = new MatDialogConfig();
    dialogConfig.autoFocus = false;
    dialogConfig.data = { ...row, mode: 'update' };

    this.dialog
      .open(CreateUpdateCuotaPersonalAlumnoComponent, dialogConfig)
      .afterClosed()
      .subscribe((cuota) => {
        if (cuota) {
          this.getCuotasPersonalizadas();
          this.subject$.next(this.cuotasPersonalizadas);
        }
      });
  }

  setCpaOnly(status: any): void {
    this.cpa_only = status.checked;
    this._indexedDBService.setCpaOnly(status.checked);
    this.getCuotasPersonalizadas();
  }

  getImageUrl(foto: string): string {
    return foto
      ? `${this._configService.getConfigProperty('urlImageProfile')}/${foto}`
      : '/assets/img/avatars/profile_alt.png';
  }

  setImageOnError(event: any): void {
    const target = event.target as HTMLImageElement;
    target.src = '/assets/img/avatars/profile_alt.png';
  }

  ngOnDestroy(): void {
    if (this.dialog) this.dialog.closeAll();
  }
}
