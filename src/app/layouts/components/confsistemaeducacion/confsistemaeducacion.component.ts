import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  DestroyRef,
  OnDestroy,
  OnInit,
  ViewChild,
  inject
} from '@angular/core';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import {
  MatDialog,
  MatDialogConfig,
  MatDialogModule
} from '@angular/material/dialog';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { ReplaySubject } from 'rxjs';
import {
  FormsModule,
  ReactiveFormsModule,
  UntypedFormControl
} from '@angular/forms';
import Swal from 'sweetalert2';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { NgIf, NgFor, NgClass, CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatMenuModule } from '@angular/material/menu';
import { MatTooltipModule } from '@angular/material/tooltip';
import { RouterLink } from '@angular/router';
import { VexBreadcrumbsComponent } from '@vex/components/vex-breadcrumbs/vex-breadcrumbs.component';
import { VexPageLayoutContentDirective } from '@vex/components/vex-page-layout/vex-page-layout-content.directive';
import { VexPageLayoutHeaderDirective } from '@vex/components/vex-page-layout/vex-page-layout-header.directive';
import { VexPageLayoutComponent } from '@vex/components/vex-page-layout/vex-page-layout.component';
import { fadeInUp400ms } from '@vex/animations/fade-in-up.animation';
import { stagger40ms } from '@vex/animations/stagger.animation';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { PrematriculaConfigService } from 'src/app/services/api/prematriculaconfig.service';
import { PermissionService } from 'src/app/services/other/permission.service';
import { SearchService } from 'src/app/services/other/search.service';
import { CreateUpdatePrematriculaConfigComponent } from './create-update-prematricula-config/create-update-prematricula-config.component';

@Component({
  selector: 'vex-confsistemaeducacion',
  templateUrl: './confsistemaeducacion.component.html',
  styleUrls: ['./confsistemaeducacion.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  animations: [fadeInUp400ms, stagger40ms],
  standalone: true,
  providers: [PrematriculaConfigService],
  imports: [
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatTooltipModule,
    MatIconModule,
    RouterLink,
    TranslateModule,
    VexPageLayoutComponent,
    VexPageLayoutHeaderDirective,
    VexBreadcrumbsComponent,
    VexPageLayoutContentDirective,
    MatButtonToggleModule,
    NgIf,
    MatMenuModule,
    MatTableModule,
    MatSortModule,
    MatCheckboxModule,
    NgFor,
    NgClass,
    MatPaginatorModule,
    FormsModule,
    MatDialogModule,
    CommonModule
  ]
})
export class ConfsistemaeducacionComponent implements OnInit, OnDestroy {
  @ViewChild(MatPaginator) paginator?: MatPaginator;
  @ViewChild(MatSort) sort?: MatSort;

  private readonly destroyRef: DestroyRef = inject(DestroyRef);
  public configs: any[] = [];
  public dataSource!: MatTableDataSource<any>;
  public searchCtrl = new UntypedFormControl();
  public columns = [
    'id_curso_matricula',
    'fecha_ini',
    'fecha_fin',
    'puntos_socio',
    'puntos_asegurado',
    'puntos_por_hermano',
    'factor_nota',
    'anyos_antiguedad',
    'asistencia',
    'residencia_local',
    'penalizacion_deuda',
    'actions'
  ];
  crumbs: string[] = [
    this.translate.instant('CONFIGURACION'),
    this.translate.instant('EDUCACION'),
    this.translate.instant('PREMATRICULA_TITULO')
  ];
  layoutCtrl = new UntypedFormControl('full');
  subject$: ReplaySubject<any[]> = new ReplaySubject<any[]>(1);

  constructor(
    private _prematriculaConfigService: PrematriculaConfigService,
    public _permissionService: PermissionService,
    private cd: ChangeDetectorRef,
    private dialog: MatDialog,
    public translate: TranslateService,
    private searchService: SearchService
  ) {}

  ngOnInit(): void {
    this.getAll();
    this.searchCtrl.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((value) =>
        this.searchService.applyFilter(this.dataSource, value)
      );
  }

  getAll(): void {
    this._prematriculaConfigService
      .getAllConfigPuntos()
      .subscribe((res: any) => {
        if (!res?.error) {
          this.configs = res?.data || [];
          this.dataSource = new MatTableDataSource(this.configs);
          this.dataSource.paginator = this.paginator!;
          this.dataSource.sort = this.sort!;
          this.dataSource.filterPredicate =
            this.searchService.createFilterPredicate<any>();
          this.searchService.applyFilter(
            this.dataSource,
            this.searchCtrl.value
          );
          this.cd.markForCheck();
        }
      });
  }

  createConfig(): void {
    const dialogConfig = new MatDialogConfig();
    dialogConfig.autoFocus = false;
    this.dialog
      .open(CreateUpdatePrematriculaConfigComponent, {
        ...dialogConfig,
        data: { mode: 'create' }
      })
      .afterClosed()
      .subscribe((ok) => {
        if (ok) {
          this.getAll();
          this.subject$.next(this.configs);
        }
      });
  }

  updateConfig(row: any): void {
    const dialogConfig = new MatDialogConfig();
    dialogConfig.autoFocus = false;
    dialogConfig.data = { ...row, mode: 'update' };
    this.dialog
      .open(CreateUpdatePrematriculaConfigComponent, dialogConfig)
      .afterClosed()
      .subscribe((ok) => {
        if (ok) {
          this.getAll();
          this.subject$.next(this.configs);
        }
      });
  }

  ngOnDestroy(): void {
    if (this.dialog) this.dialog.closeAll();
  }
}
