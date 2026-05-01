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
import { CreateUpdateCuotaPersonalAseguradoComponent } from './create-update-cuotapersonalasegurado/create-update-cuotapersonalasegurado.component';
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
import { CuotaPersonalAsegurado } from 'src/app/dbinterfaces/cuotapersonalasegurado';
import { ConfigService } from 'src/app/services/other/config.service';

@Component({
  selector: 'vex-confcuotapersonalasegurado',
  standalone: true,
  templateUrl: './confcuotapersonalasegurado.component.html',
  styleUrl: './confcuotapersonalasegurado.component.scss',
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
export class ConfCuotaPersonalAseguradoComponent implements OnInit, OnDestroy {
  @ViewChild(MatPaginator) paginator?: MatPaginator;
  @ViewChild(MatSort) sort?: MatSort;

  public cpi_only: boolean = false;
  public cuotasPersonalizadas: CuotaPersonalAsegurado[] = [];
  public dataSource!: MatTableDataSource<CuotaPersonalAsegurado>;
  public searchCtrl = new UntypedFormControl();
  public columns = [
    'foto',
    'dni',
    'num_persona',
    'nombre',
    'anyo',
    'tarifa',
    'activo',
    'actions'
  ];

  crumbs: string[] = [
    this.translate.instant('CONFIGURACION'),
    this.translate.instant('ASEGURADOS'),
    this.translate.instant('TARIFAS_PERSONALIZADAS')
  ];

  layoutCtrl = new UntypedFormControl('boxed');
  subject$: ReplaySubject<CuotaPersonalAsegurado[]> = new ReplaySubject<
    CuotaPersonalAsegurado[]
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
    this._indexedDBService.getCpiOnly().subscribe((value) => {
      this.cpi_only = value;
      this.getCuotasPersonalizadas();
    });
  }

  getCuotasPersonalizadas(): void {
    if (this.cpi_only) {
      this.getFutureCuotasPersonalizadas();
    } else {
      this.getAllCuotasPersonalizadas();
    }
  }

  getFutureCuotasPersonalizadas(): void {
    this._cuotaPersonalAlumnoService
      .getFutureCuotasPersonalizadasAsegurados()
      .subscribe((requestResponse: any) => {
        if (requestResponse?.error) {
          Swal.fire({
            icon: 'error',
            showConfirmButton: true,
            showCancelButton: false,
            title: this.translate.instant('AVISO'),
            text: this.translate.instant('NO_ENCONTRADO_DATOS'),
            confirmButtonText: this.translate.instant('ACEPTAR')
          });
        }

        this.cuotasPersonalizadas = requestResponse?.data || [];
        this.dataSource = new MatTableDataSource(this.cuotasPersonalizadas);
        this.dataSource.paginator = this.paginator;
        this.dataSource.sort = this.sort;
        this.dataSource.filterPredicate =
          this.searchService.createFilterPredicate<CuotaPersonalAsegurado>();
        this.searchService.applyFilter(this.dataSource, this.searchCtrl.value);
        this.cd.markForCheck();
      });
  }

  getAllCuotasPersonalizadas(): void {
    this._cuotaPersonalAlumnoService
      .getAllCuotasPersonalizadasAsegurados()
      .subscribe((requestResponse: any) => {
        if (requestResponse?.error) {
          Swal.fire({
            icon: 'error',
            showConfirmButton: true,
            showCancelButton: false,
            title: this.translate.instant('AVISO'),
            text: this.translate.instant('NO_ENCONTRAADO_DATOS'),
            confirmButtonText: this.translate.instant('ACEPTAR')
          });
        }

        this.cuotasPersonalizadas = requestResponse?.data || [];
        this.dataSource = new MatTableDataSource(this.cuotasPersonalizadas);
        this.dataSource.paginator = this.paginator;
        this.dataSource.sort = this.sort;
        this.dataSource.filterPredicate =
          this.searchService.createFilterPredicate<CuotaPersonalAsegurado>();
        this.searchService.applyFilter(this.dataSource, this.searchCtrl.value);
        this.cd.markForCheck();
      });
  }

  activateDisactivateCuotaPersonalizada(
    row: CuotaPersonalAsegurado,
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
      .open(CreateUpdateCuotaPersonalAseguradoComponent, {
        ...dialogConfig,
        data: { mode: 'create' }
      })
      .afterClosed()
      .subscribe((cuota: CuotaPersonalAsegurado) => {
        if (cuota) {
          this.getCuotasPersonalizadas();
          this.subject$.next(this.cuotasPersonalizadas);
        }
      });
  }

  updateCuotaPersonalizada(row: CuotaPersonalAsegurado): void {
    const dialogConfig = new MatDialogConfig();
    dialogConfig.autoFocus = false;
    dialogConfig.data = { ...row, mode: 'update' };

    this.dialog
      .open(CreateUpdateCuotaPersonalAseguradoComponent, dialogConfig)
      .afterClosed()
      .subscribe((cuota) => {
        if (cuota) {
          this.getCuotasPersonalizadas();
          this.subject$.next(this.cuotasPersonalizadas);
        }
      });
  }

  setCpiOnly(status: any): void {
    this.cpi_only = status.checked;
    this._indexedDBService.setCpiOnly(status.checked);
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
