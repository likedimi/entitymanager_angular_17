import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  OnDestroy,
  OnInit,
  ViewChild
} from '@angular/core';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { CursoMatriculaService } from 'src/app/services/api/cursomatricula.service';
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
import { Router } from '@angular/router';
import { CursoMatricula } from 'src/app/dbinterfaces/cursomatricula';
import { VexPageLayoutComponent } from '@vex/components/vex-page-layout/vex-page-layout.component';
import { VexBreadcrumbsComponent } from '@vex/components/vex-breadcrumbs/vex-breadcrumbs.component';
import { VexPageLayoutContentDirective } from '@vex/components/vex-page-layout/vex-page-layout-content.directive';
import { VexPageLayoutHeaderDirective } from '@vex/components/vex-page-layout/vex-page-layout-header.directive';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatButtonModule } from '@angular/material/button';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { MatTooltipModule } from '@angular/material/tooltip';
import { CommonModule } from '@angular/common';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatInputModule } from '@angular/material/input';
import { MatMenuModule } from '@angular/material/menu';
import { MatSliderModule } from '@angular/material/slider';
import { fadeInUp400ms } from '@vex/animations/fade-in-up.animation';
import { stagger40ms } from '@vex/animations/stagger.animation';
import { CreateUpdateCursoComponent } from './create-update-cursomatricula/create-update-cursomatricula.component';
import { IndexedDBService } from 'src/app/services/other/indexeddb.service';
import { PermissionService } from 'src/app/services/other/permission.service';
import { SearchService } from 'src/app/services/other/search.service';
@Component({
  selector: 'app-confcursomatricula',
  templateUrl: './confcursomatricula.component.html',
  styleUrls: ['./confcursomatricula.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: true,
  animations: [fadeInUp400ms, stagger40ms],
  providers: [CursoMatriculaService],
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
    CommonModule
  ]
})
export class ConfCursoMatriculaComponent implements OnInit, OnDestroy {
  @ViewChild(MatPaginator) paginator?: MatPaginator;
  @ViewChild(MatSort) sort?: MatSort;
  @ViewChild('table') table: any;

  public cc_only: boolean;
  public cursos_matricula: CursoMatricula[] = [];
  public curso_matricula: CursoMatricula;
  public dataSource!: MatTableDataSource<CursoMatricula>;
  public searchCtrl = new UntypedFormControl();
  public columns = ['codigo', 'fecha_ini', 'fecha_fin', 'activo', 'actions'];
  crumbs: string[] = [
    this.translate.instant('CONFIGURACION'),
    this.translate.instant('EDUCACION'),
    this.translate.instant('CURSOS')
  ];
  layoutCtrl = new UntypedFormControl('boxed');
  subject$: ReplaySubject<any[]> = new ReplaySubject<any[]>(1);

  constructor(
    private _cursoMatriculaService: CursoMatriculaService,
    private cd: ChangeDetectorRef,
    private dialog: MatDialog,
    public translate: TranslateService,
    private router: Router,
    private _indexedDBService: IndexedDBService,
    public _permissionService: PermissionService,
    private searchService: SearchService // Injected SearchService
  ) {}

  ngOnInit(): void {
    this.getUsrOtherInfo();

    // Search filter for the table
    this.searchCtrl.valueChanges.subscribe((value) =>
      this.searchService.applyFilter(this.dataSource, value)
    ); // Modified
  }

  getUsrOtherInfo() {
    this._indexedDBService.getCcOnly().subscribe((value) => {
      this.cc_only = value;
      this.getCursosMatricula();
    });
  }

  getCursosMatricula() {
    if (this.cc_only) this.getFutureCursoMatricula();
    else this.getAllCursoMatricula();
  }

  getFutureCursoMatricula() {
    this._cursoMatriculaService
      .getFutureCursoMatricula()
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

        this.cursos_matricula = requestResponse?.data || [];
        this.dataSource = new MatTableDataSource(this.cursos_matricula);
        this.dataSource.paginator = this.paginator;
        this.dataSource.sort = this.sort;
        this.dataSource.filterPredicate =
          this.searchService.createFilterPredicate<CursoMatricula>(); // Modified
        this.searchService.applyFilter(this.dataSource, this.searchCtrl.value); // Modified
        this.cd.markForCheck();
      });
  }

  // Fetch all courses from the service
  getAllCursoMatricula(): void {
    this._cursoMatriculaService
      .getAllCursoMatricula()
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

        this.cursos_matricula = requestResponse?.data || [];
        this.dataSource = new MatTableDataSource(this.cursos_matricula);
        this.dataSource.paginator = this.paginator;
        this.dataSource.sort = this.sort;
        this.dataSource.filterPredicate =
          this.searchService.createFilterPredicate<CursoMatricula>(); // Modified
        this.searchService.applyFilter(this.dataSource, this.searchCtrl.value); // Modified
        this.cd.markForCheck();
      });
  }

  // Toggle course activation status
  activateDisactivateCursoMatricula(row: CursoMatricula, event: any): void {
    row.activoBool = event.checked;
    row.activo = event.checked ? 1 : 0;
    this._cursoMatriculaService
      .activateDisactivateCursoMatricula(row)
      .subscribe((requestResponse) => {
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
      });
  }

  // Insert a new course
  createCursoMatricula(): void {
    const dialogConfig = new MatDialogConfig();
    dialogConfig.autoFocus = false;

    // Dialog for inserting a new course
    this.dialog
      .open(CreateUpdateCursoComponent, {
        ...dialogConfig,
        data: { mode: 'create' }
      })
      .afterClosed()
      .subscribe((curso: CursoMatricula) => {
        if (curso) {
          this.getCursosMatricula();
          this.subject$.next(this.cursos_matricula);
        }
      });
  }

  // Update an existing course
  updateCursoMatricula(row: CursoMatricula): void {
    const dialogConfig = new MatDialogConfig();
    dialogConfig.autoFocus = false;
    dialogConfig.data = { ...row, mode: 'update' };

    this.dialog
      .open(CreateUpdateCursoComponent, dialogConfig)
      .afterClosed()
      .subscribe((curso) => {
        if (curso) {
          this.getCursosMatricula();
          this.subject$.next(this.cursos_matricula);
        }
      });
  }

  setCcOnly(status: any) {
    this.cc_only = status.checked;
    this._indexedDBService.setCcOnly(status.checked);
    this.getCursosMatricula();
  }

  ngOnDestroy(): void {
    if (this.dialog) this.dialog.closeAll();
  }
}
