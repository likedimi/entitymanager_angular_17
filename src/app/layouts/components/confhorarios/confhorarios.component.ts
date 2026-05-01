import { Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatTooltipModule } from '@angular/material/tooltip';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { filter } from 'rxjs/operators';
import { HorarioCursoService } from 'src/app/services/api/horario-curso.service';
import { CreateUpdateHorarioComponent } from './create-update-horario/create-update-horario.component';
import { AssignTeacherComponent } from './assign-teacher/assign-teacher.component';
import { CopyHorariosComponent } from './copy-horarios/copy-horarios.component';
import { VexPageLayoutComponent } from 'src/@vex/components/vex-page-layout/vex-page-layout.component';
import { stagger40ms } from '@vex/animations/stagger.animation';
import { fadeInUp400ms } from '@vex/animations/fade-in-up.animation';
import { VexPageLayoutHeaderDirective } from '@vex/components/vex-page-layout/vex-page-layout-header.directive';
import { VexPageLayoutContentDirective } from '@vex/components/vex-page-layout/vex-page-layout-content.directive';
import { VexBreadcrumbsComponent } from '@vex/components/vex-breadcrumbs/vex-breadcrumbs.component';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import {
  FormsModule,
  ReactiveFormsModule,
  UntypedFormControl
} from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { SearchService } from 'src/app/services/other/search.service';
import { MatInputModule } from '@angular/material/input';
import { PermissionService } from 'src/app/services/other/permission.service';
import { IndexedDBService } from 'src/app/services/other/indexeddb.service';

@Component({
  selector: 'app-confhorarios',
  standalone: true,
  animations: [fadeInUp400ms, stagger40ms],
  imports: [
    CommonModule,
    MatTableModule,
    MatPaginatorModule,
    MatSortModule,
    MatButtonModule,
    MatIconModule,
    MatSlideToggleModule,
    MatTooltipModule,
    TranslateModule,
    MatDialogModule,
    VexPageLayoutHeaderDirective,
    VexPageLayoutComponent,
    VexBreadcrumbsComponent,
    MatButtonToggleModule,
    ReactiveFormsModule,
    VexPageLayoutContentDirective,
    MatFormFieldModule,
    FormsModule,
    MatInputModule
  ],
  providers: [HorarioCursoService],
  templateUrl: './confhorarios.component.html',
  styleUrls: ['./confhorarios.component.scss']
})
export class ConfhorariosComponent implements OnInit, OnDestroy {
  dataSource = new MatTableDataSource<any>();
  displayedColumns: string[] = [
    'curso',
    'evaluacion',
    'nivel',
    'clase',
    'materia',
    'sala',
    'horario',
    'dia',
    'profesor',
    'activo',
    'actions'
  ];

  crumbs: string[] = [
    this.translate.instant('CONFIGURACION'),
    this.translate.instant('EDUCACION'),
    this.translate.instant('HORARIOS')
  ];

  public searchCtrl = new UntypedFormControl();
  layoutCtrl = new UntypedFormControl('boxed');

  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  public ch_only: boolean;

  constructor(
    private dialog: MatDialog,
    private horarioCursoService: HorarioCursoService,
    public translate: TranslateService,
    private searchService: SearchService,
    public _permissionService: PermissionService,
    private _indexedDBService: IndexedDBService
  ) {}

  ngOnInit(): void {
    this.dataSource = new MatTableDataSource<any>([]);
    this.searchCtrl.valueChanges.subscribe((value) =>
      this.searchService.applyFilter(this.dataSource, value)
    );

    this.getUsrOtherInfo();
  }

  getUsrOtherInfo() {
    this._indexedDBService.getChOnly().subscribe((value) => {
      this.ch_only = value;
      this.loadHorarios();
    });
  }

  loadHorarios() {
    if (this.ch_only) this.getFutureHorariosCurso();
    else this.getAllHorariosCurso();
  }

  getFutureHorariosCurso() {
    this.horarioCursoService
      .getFutureHorariosCurso()
      .subscribe((requestResponse: any) => {
        if (!requestResponse?.error) {
          this.dataSource.data = requestResponse?.data || [];
          this.dataSource.paginator = this.paginator;
          this.dataSource.sort = this.sort;
          this.dataSource.filterPredicate =
            this.searchService.createFilterPredicate<any>();
          this.searchService.applyFilter(
            this.dataSource,
            this.searchCtrl.value
          );
        }
      });
  }

  getAllHorariosCurso() {
    this.horarioCursoService
      .getAllHorariosCurso()
      .subscribe((requestResponse: any) => {
        if (!requestResponse?.error) {
          this.dataSource.data = requestResponse?.data || [];
          this.dataSource.paginator = this.paginator;
          this.dataSource.sort = this.sort;
          this.dataSource.filterPredicate =
            this.searchService.createFilterPredicate<any>();
          this.searchService.applyFilter(
            this.dataSource,
            this.searchCtrl.value
          );
        }
      });
  }

  setChOnly(status: any) {
    this.ch_only = status.checked;
    this._indexedDBService.setChOnly(status.checked);
    this.loadHorarios();
  }

  createHorario() {
    this.openHorarioDialog();
  }

  updateHorario(horario: any) {
    console.log('Updating horario:', horario);
    this.openHorarioDialog(horario);
  }

  openHorarioDialog(horario?: any) {
    this.dialog
      .open(CreateUpdateHorarioComponent, {
        data: horario,
        width: '600px',
        autoFocus: false,
        restoreFocus: false
      })
      .afterClosed()
      .pipe(filter(Boolean))
      .subscribe(() => {
        this.loadHorarios();
      });
  }

  assignTeacher(horario: any) {
    this.dialog
      .open(AssignTeacherComponent, {
        data: horario,
        width: '450px',
        autoFocus: false,
        restoreFocus: false
      })
      .afterClosed()
      .pipe(filter(Boolean))
      .subscribe(() => {
        this.loadHorarios();
      });
  }

  toggleActiveState(horario: any, event: { checked: boolean }) {
    horario.activo = event.checked ? 1 : 0;
    horario.activoBool = event.checked ? 'true' : 'false';

    this.horarioCursoService
      .activateDisactivateHorarioCurso(horario)
      .subscribe({
        next: () => console.log('Activation state changed'),
        error: () => {
          horario.activo = !event.checked ? 1 : 0;
          horario.activoBool = !event.checked ? 'true' : 'false';
        }
      });
  }

  copyHorarios(): void {
    const isSmallScreen = window.innerWidth < 768;
    const config = {
      autoFocus: false,
      maxWidth: isSmallScreen ? '100vw' : '80vw',
      maxHeight: isSmallScreen ? '100vh' : '80vh',
      width: isSmallScreen ? 'calc(100vw - 1rem)' : 'calc(80vw - 4rem)'
    };

    this.dialog
      .open(CopyHorariosComponent, config)
      .afterClosed()
      .subscribe(() => {
        this.loadHorarios();
      });
  }

  ngOnDestroy(): void {
    if (this.dialog) this.dialog.closeAll();
  }
}
