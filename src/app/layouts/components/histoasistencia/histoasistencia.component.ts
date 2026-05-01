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
import {
  UntypedFormControl,
  Validators,
  ReactiveFormsModule,
  FormsModule,
  FormGroup,
  FormBuilder
} from '@angular/forms';
import { MatSelect, MatSelectModule } from '@angular/material/select';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { ReplaySubject, Subject } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Param } from 'src/app/dbinterfaces/param';
import { AlumnoService } from 'src/app/services/api/alumno.service';
import { AsistenciaService } from 'src/app/services/api/asistencia.service';
import { IndexedDBService } from 'src/app/services/other/indexeddb.service';
import { InfraccionService } from 'src/app/services/api/infraccion.service';
import { MateriaService } from 'src/app/services/api/materia.service';
import { CursoMatricula } from 'src/app/dbinterfaces/cursomatricula';
import { CursoMatriculaService } from 'src/app/services/api/cursomatricula.service';
import { ConfigService } from 'src/app/services/other/config.service';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import Swal from 'sweetalert2';
import { CommonModule, NgClass, NgFor, NgIf } from '@angular/common';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { VexPageLayoutComponent } from '@vex/components/vex-page-layout/vex-page-layout.component';
import { VexPageLayoutHeaderDirective } from '@vex/components/vex-page-layout/vex-page-layout-header.directive';
import { VexBreadcrumbsComponent } from '@vex/components/vex-breadcrumbs/vex-breadcrumbs.component';
import { VexPageLayoutContentDirective } from '@vex/components/vex-page-layout/vex-page-layout-content.directive';
import { SearchService } from 'src/app/services/other/search.service';
import { TableColumn } from '@vex/interfaces/table-column.interface';
import { HistoasistenciaDetailDialogComponent } from './histoasistencia-detail-dialog/histoasistencia-detail-dialog.component';
import { HistoasistenciaInfringementDialogComponent } from './histoasistencia-infringement-dialog/histoasistencia-infringement-dialog.component';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatMomentDateModule } from '@angular/material-moment-adapter';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatMenuModule } from '@angular/material/menu';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { MatSliderModule } from '@angular/material/slider';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { CursoSelectorComponent } from 'src/app/layouts/reusables/curso-selector/curso-selector.component'; // Import CursoSelectorComponent

@Component({
  selector: 'app-histoasistencia',
  templateUrl: './histoasistencia.component.html',
  styleUrls: ['./histoasistencia.component.scss'],
  providers: [
    AlumnoService,
    MateriaService,
    AsistenciaService,
    InfraccionService
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    FormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatTooltipModule,
    MatSelectModule,
    MatTableModule,
    MatPaginatorModule,
    MatSortModule,
    MatDialogModule,
    TranslateModule,
    VexPageLayoutComponent,
    VexPageLayoutHeaderDirective,
    VexBreadcrumbsComponent,
    VexPageLayoutContentDirective,
    MatDatepickerModule,
    MatNativeDateModule,
    MatCheckboxModule,
    MatMenuModule,
    MatButtonToggleModule,
    MatSliderModule,
    MatSlideToggleModule,
    CursoSelectorComponent // Added CursoSelectorComponent to imports
  ]
})
export class HistoasistenciaComponent implements OnInit, OnDestroy {
  layoutCtrl = new UntypedFormControl('boxed');
  form: FormGroup;
  public id_user: number;
  public is_usr: number;
  public is_teacher: boolean;
  public er: boolean;
  public ew: boolean;
  public eu: boolean;
  public ed: boolean;
  public alumnos: any[] = [];
  public firstRender: boolean;
  public fechas: any[] = [];
  public infracciones: any[] = [];
  public actionTitle: string;
  public totalstars: number = 5;
  public type: string;

  crumbs: string[] = [
    this.translate.instant('HISTORICOS'),
    this.translate.instant('ASISTENCIA')
  ];

  public cursos: CursoMatricula[] = []; // Still needed for type definition
  private readonly destroyRef: DestroyRef = inject(DestroyRef);
  // Removed cursoCtrl, cursoFilterCtrl, filteredCursos, singleSelectCurso
  @ViewChild('cursoSelectorComponent')
  cursoSelectorComponent?: CursoSelectorComponent; // ViewChild for CursoSelectorComponent

  dataSource!: MatTableDataSource<any>;
  public columns: TableColumn<any>[] = [];
  public searchCtrl = new UntypedFormControl();

  @ViewChild(MatPaginator) paginator?: MatPaginator;
  @ViewChild(MatSort) sort?: MatSort;
  pageSize = 50;
  pageSizeOptions: number[] = [10, 25, 50, 75];

  constructor(
    private cd: ChangeDetectorRef,
    private _indexedDBService: IndexedDBService,
    // Removed _cursoMatriculaService
    private _asistenciaService: AsistenciaService,
    private _infraccionService: InfraccionService,
    private translate: TranslateService,
    public _configService: ConfigService,
    private dialog: MatDialog,
    private searchService: SearchService,
    private fb: FormBuilder
  ) {
    this._indexedDBService.setCurrentComponent(
      this.constructor.name.toLowerCase().replace('component', '')
    );
    this.is_usr = 0;
    this.is_teacher = false;
    this.firstRender = true;
    this.form = this.fb.group({
      curso: [null, Validators.required]
    });
  }

  ngOnInit(): void {
    this.dataSource = new MatTableDataSource([]);
    this.getUsrOtherInfo();
    this.getUsrPrivileges();

    this.form
      .get('curso')!
      .valueChanges.pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => {
        setTimeout(() => this.refreshData());
      });

    this.searchCtrl.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((value) => {
        this.searchService.applyFilter(this.dataSource, value);
      });

    this.setColumns();
  }

  ngOnDestroy(): void {
    if (this.dialog) this.dialog.closeAll();
  }

  get visibleColumns() {
    return this.columns
      .filter((column) => column.visible)
      .map((column) => column.property);
  }

  getUsrOtherInfo() {
    this._indexedDBService
      .getUsrIsUsr()
      .subscribe((value) => (value ? (this.is_usr = 1) : (this.is_usr = 0)));
    this._indexedDBService
      .getUsrId()
      .subscribe((value) => (this.id_user = value));
    this._indexedDBService
      .getUsrIsTeacher()
      .subscribe((value) => (this.is_teacher = value));
  }

  getUsrPrivileges() {
    this._indexedDBService.getER().subscribe((value) => (this.er = value));
    this._indexedDBService.getEW().subscribe((value) => (this.ew = value));
    this._indexedDBService.getEU().subscribe((value) => (this.eu = value));
    this._indexedDBService.getED().subscribe((value) => (this.ed = value));
  }

  refreshData() {
    if (this.form.get('curso')!.value?.id_curso_matricula) {
      const jsonData = {
        id_curso_matricula: this.form.get('curso')!.value.id_curso_matricula,
        id_persona: this.id_user,
        is_usr: this.is_usr,
        id_clase: 0,
        id_materia: 0
      };

      this._asistenciaService
        .getHistoAsistencia(jsonData)
        .subscribe((requestResponse: any) => {
          if (!requestResponse?.error) {
            this.alumnos = requestResponse.data || [];
            this.dataSource = new MatTableDataSource(this.alumnos);
            this.dataSource.paginator = this.paginator;
            this.dataSource.sort = this.sort;
            this.dataSource.filterPredicate =
              this.searchService.createFilterPredicate<any>();
            this.searchService.applyFilter(
              this.dataSource,
              this.searchCtrl.value
            );
            this.cd.markForCheck();
          } else {
            Swal.fire({
              icon: 'warning',
              title: this.translate.instant(requestResponse?.title || 'AVISO'),
              text: this.translate.instant(
                requestResponse?.message || 'NO_ENCONTRADO_DATOS'
              ),
              confirmButtonText: this.translate.instant('ACEPTAR')
            });
            this.alumnos = [];
            this.dataSource.data = [];
          }
        });
    }
  }

  loadDetail(row: any, type: string) {
    if (this.form.get('curso')!.value?.id_curso_matricula) {
      this.fechas = [];
      const jsonData = {
        id_curso_matricula: this.form.get('curso')!.value?.id_curso_matricula,
        id_clase: row.id_clase,
        id_materia: row.id_materia,
        id_alumno: row.id_alumno,
        tipo: type
      };
      this._asistenciaService
        .getHistoAsistenciaDetail(jsonData)
        .subscribe((requestResponse: any) => {
          if (!requestResponse?.error) {
            this.fechas = requestResponse.data || [];
            this.type = type;

            switch (type) {
              case 'asistencias':
                this.actionTitle = 'ASISTENCIAS';
                break;
              case 'ausencias':
                this.actionTitle = 'AUSENCIAS';
                break;
              case 'retrasos':
                this.actionTitle = 'RETRASOS';
                break;
            }
            this.dialog.open(HistoasistenciaDetailDialogComponent, {
              data: {
                fechas: this.fechas,
                actionTitle: this.actionTitle,
                type: this.type
              }
            });
            this.cd.markForCheck();
          } else {
            Swal.fire({
              icon: 'warning',
              title: this.translate.instant(requestResponse?.title || 'AVISO'),
              text: this.translate.instant(
                requestResponse?.message || 'NO_ENCONTRADO_DATOS'
              ),
              confirmButtonText: this.translate.instant('ACEPTAR')
            });
          }
        });
    }
  }

  getInfringementsOfStudient(row: any) {
    if (this.form.get('curso')!.value?.id_curso_matricula) {
      let param = {
        id_alumno: row.id_alumno,
        id_curso_matricula: this.form.get('curso')!.value?.id_curso_matricula,
        id_clase: row.id_clase,
        id_materia: row.id_materia
      };

      this._infraccionService
        .getInfringementsOfStudient(param)
        .subscribe((requestResponse: any) => {
          if (!requestResponse?.error) {
            this.infracciones = requestResponse.data || [];
            this.dialog.open(HistoasistenciaInfringementDialogComponent, {
              data: {
                infracciones: this.infracciones,
                totalstars: this.totalstars
              }
            });
            this.cd.markForCheck();
          } else {
            Swal.fire({
              icon: 'warning',
              title: this.translate.instant(requestResponse?.title || 'AVISO'),
              text: this.translate.instant(
                requestResponse?.message || 'NO_ENCONTRADO_DATOS'
              ),
              confirmButtonText: this.translate.instant('ACEPTAR')
            });
          }
        });
    }
  }

  formatDDMMYYYY(str: any) {
    if (!(str instanceof String)) str = str.toString();

    if (str.length > 10) {
      var date = new Date(str),
        mnth = ('0' + (date.getMonth() + 1)).slice(-2),
        day = ('0' + date.getDate()).slice(-2);
      return [day, mnth, date.getFullYear()].join('/');
    }
    return str;
  }

  setColumns() {
    this.columns = [
      {
        label: this.translate.instant('IMAGEN'),
        property: 'foto',
        type: 'image',
        visible: true
      },
      {
        label: this.translate.instant('NUM_DOC'),
        property: 'dni',
        type: 'text',
        visible: true
      },
      {
        label: this.translate.instant('NOMBRE_COMPLETO'),
        property: 'nombre',
        type: 'text',
        visible: true
      },
      {
        label: this.translate.instant('NIVEL'),
        property: 'codigo_nivel',
        type: 'text',
        visible: true
      },
      {
        label: this.translate.instant('CLASE'),
        property: 'codigo_clase',
        type: 'text',
        visible: true
      },
      {
        label: this.translate.instant('MATERIA'),
        property: 'codigo_materia',
        type: 'text',
        visible: true
      },
      {
        label: this.translate.instant('ASISTENCIAS'),
        property: 'asistencias',
        type: 'button',
        visible: true
      },
      {
        label: this.translate.instant('AUSENCIAS'),
        property: 'ausencias',
        type: 'button',
        visible: true
      },
      {
        label: this.translate.instant('RETRASOS'),
        property: 'retrasos',
        type: 'button',
        visible: true
      },
      {
        label: this.translate.instant('INFRACCIONES'),
        property: 'infracciones',
        type: 'button',
        visible: true
      }
    ];
  }

  getImageUrl(foto: string) {
    return foto
      ? `${this._configService.getConfigProperty('urlImageProfile')}/${foto}`
      : '/assets/img/avatars/profile_alt.png';
  }

  setImageOnError(event: any) {
    const target = event.target as HTMLImageElement;
    target.src = '/assets/img/avatars/profile_alt.png';
  }
}
