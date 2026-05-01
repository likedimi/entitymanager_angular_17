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
import { CursoMatriculaService } from 'src/app/services/api/cursomatricula.service';
import Swal from 'sweetalert2';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { EvaluacionService } from 'src/app/services/api/evaluacion.service';
import { Evaluacion } from 'src/app/dbinterfaces/evaluacion';
import { CursoMatricula } from 'src/app/dbinterfaces/cursomatricula';
import { NgIf, NgFor, NgClass, CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatMenuModule } from '@angular/material/menu';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatSliderModule } from '@angular/material/slider';
import { MatTooltipModule } from '@angular/material/tooltip';
import { RouterLink } from '@angular/router';
import { VexBreadcrumbsComponent } from '@vex/components/vex-breadcrumbs/vex-breadcrumbs.component';
import { VexPageLayoutContentDirective } from '@vex/components/vex-page-layout/vex-page-layout-content.directive';
import { VexPageLayoutHeaderDirective } from '@vex/components/vex-page-layout/vex-page-layout-header.directive';
import { VexPageLayoutComponent } from '@vex/components/vex-page-layout/vex-page-layout.component';
import { CreateUpdateEvaluacionComponent } from './create-update-evaluacion/create-update-evaluacion.component';
import { fadeInUp400ms } from '@vex/animations/fade-in-up.animation';
import { stagger40ms } from '@vex/animations/stagger.animation';
import { PermissionService } from 'src/app/services/other/permission.service';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { SearchService } from 'src/app/services/other/search.service'; // Added import

@Component({
  selector: 'app-confevaluaciones',
  templateUrl: './confevaluaciones.component.html',
  styleUrls: ['./confevaluaciones.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  animations: [fadeInUp400ms, stagger40ms],
  standalone: true,
  providers: [EvaluacionService, CursoMatriculaService],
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
    MatSliderModule,
    MatSlideToggleModule,
    CommonModule
  ]
})
export class ConfevaluacionesComponent implements OnInit, OnDestroy {
  @ViewChild(MatPaginator) paginator?: MatPaginator;
  @ViewChild(MatSort) sort?: MatSort;

  private readonly destroyRef: DestroyRef = inject(DestroyRef);
  public ce_only: boolean;
  public evaluaciones: Evaluacion[] = [];
  public cursos_matricula: CursoMatricula[] = [];
  public dataSource!: MatTableDataSource<Evaluacion>;
  public searchCtrl = new UntypedFormControl();
  public columns = [
    'codigo_curso',
    'codigo',
    'fecha_ini',
    'fecha_fin',
    'peso',
    'activo',
    'actions'
  ];
  crumbs: string[] = [
    this.translate.instant('CONFIGURACION'),
    this.translate.instant('EDUCACION'),
    this.translate.instant('EVALUACIONES')
  ];
  layoutCtrl = new UntypedFormControl('boxed');
  subject$: ReplaySubject<any[]> = new ReplaySubject<any[]>(1);

  constructor(
    private _evaluacionService: EvaluacionService,
    public _permissionService: PermissionService,
    private cd: ChangeDetectorRef,
    private dialog: MatDialog,
    public translate: TranslateService,
    private searchService: SearchService // Injected SearchService
  ) {}

  ngOnInit(): void {
    this.getEvaluaciones();

    // Search filter for the table
    this.searchCtrl.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((value) =>
        this.searchService.applyFilter(this.dataSource, value)
      );
  }

  getEvaluaciones(): void {
    if (this.ce_only) {
      this.getFutureEvaluaciones();
    } else {
      this.getAllEvaluaciones();
    }
  }

  getFutureEvaluaciones(): void {
    this._evaluacionService
      .getFutureEvals()
      .subscribe((requestResponse: any) => {
        if (!requestResponse?.error) {
          this.evaluaciones = requestResponse?.data || [];
          this.dataSource = new MatTableDataSource(this.evaluaciones);
          this.dataSource.paginator = this.paginator;
          this.dataSource.sort = this.sort;
          this.dataSource.filterPredicate =
            this.searchService.createFilterPredicate<Evaluacion>(); // Modified
          this.searchService.applyFilter(
            this.dataSource,
            this.searchCtrl.value
          ); // Modified
          this.cd.markForCheck();
        }
      });
  }

  getAllEvaluaciones(): void {
    this._evaluacionService
      .getAllEvaluaciones()
      .subscribe((requestResponse: any) => {
        if (!requestResponse?.error) {
          this.evaluaciones = requestResponse?.data || [];
          this.dataSource = new MatTableDataSource(this.evaluaciones);
          this.dataSource.paginator = this.paginator;
          this.dataSource.sort = this.sort;
          this.dataSource.filterPredicate =
            this.searchService.createFilterPredicate<Evaluacion>(); // Modified
          this.searchService.applyFilter(
            this.dataSource,
            this.searchCtrl.value
          ); // Modified
          this.cd.markForCheck();
        }
      });
  }

  setCeOnly(event: any): void {
    this.ce_only = event.checked;
    this.getEvaluaciones();
  }

  createEvaluacion(): void {
    const dialogConfig = new MatDialogConfig();
    dialogConfig.autoFocus = false;

    this.dialog
      .open(CreateUpdateEvaluacionComponent, {
        ...dialogConfig,
        data: { mode: 'create' }
      })
      .afterClosed()
      .subscribe((evaluacion: Evaluacion) => {
        if (evaluacion) {
          this.getEvaluaciones();
          this.subject$.next(this.evaluaciones);
        }
      });
  }

  updateEvaluacion(row: Evaluacion): void {
    const dialogConfig = new MatDialogConfig();
    dialogConfig.autoFocus = false;
    dialogConfig.data = { ...row, mode: 'update' };

    this.dialog
      .open(CreateUpdateEvaluacionComponent, dialogConfig)
      .afterClosed()
      .subscribe((evaluacion) => {
        if (evaluacion) {
          this.getEvaluaciones();
          this.subject$.next(this.evaluaciones);
        }
      });
  }

  activateDisactivateEvaluacion(row: Evaluacion, event: any): void {
    row.activoBool = event.checked;
    row.activo = event.checked ? 1 : 0;
    this._evaluacionService
      .activateDisactivateEvaluacion(row)
      .subscribe((requestResponse) => {
        if (requestResponse?.error) {
          Swal.fire({
            icon: 'error',
            title: this.translate.instant(requestResponse?.title),
            text: this.translate.instant(requestResponse?.message),
            showConfirmButton: true,
            showCancelButton: false,
            confirmButtonText: this.translate.instant('ACEPTAR')
          });
          return;
        }
      });
  }

  ngOnDestroy(): void {
    if (this.dialog) this.dialog.closeAll();
  }
}
