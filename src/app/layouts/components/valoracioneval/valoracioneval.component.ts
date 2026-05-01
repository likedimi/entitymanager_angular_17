import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  OnDestroy,
  OnInit,
  ViewChild
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { VexPageLayoutComponent } from '@vex/components/vex-page-layout/vex-page-layout.component';
import { VexPageLayoutHeaderDirective } from '@vex/components/vex-page-layout/vex-page-layout-header.directive';
import { VexPageLayoutContentDirective } from '@vex/components/vex-page-layout/vex-page-layout-content.directive';
import { VexBreadcrumbsComponent } from '@vex/components/vex-breadcrumbs/vex-breadcrumbs.component';
import { fadeInUp400ms } from '@vex/animations/fade-in-up.animation';
import { stagger40ms } from '@vex/animations/stagger.animation';
import { CursoSelectorComponent } from '../../reusables/curso-selector/curso-selector.component';
import { EvaluacionSelectorComponent } from '../../reusables/evaluacion-selector/evaluacion-selector.component';
import { ClaseSelectorComponent } from '../../reusables/clase-selector/clase-selector.component';
import { MateriaSelectorComponent } from '../../reusables/materia-selector/materia-selector.component';
import { ValoracionEvalService } from 'src/app/services/api/valoracioneval.service';
import { SystemService } from 'src/app/services/api/system.service';
import { IndexedDBService } from 'src/app/services/other/indexeddb.service';
import { PermissionService } from 'src/app/services/other/permission.service';
import { ConfigService } from 'src/app/services/other/config.service';
import { SearchService } from 'src/app/services/other/search.service';
import { ImageDialogComponent } from '../../dialogs/image/image.component';
import { EditValoracionDialogComponent } from './edit-valoracion-dialog/edit-valoracion-dialog.component';
import Swal from 'sweetalert2';
import { Observable, Subscription } from 'rxjs';

interface Alumno {
  id_valoracion_eval: number;
  id_alumno: number;
  id_alumno_clase: number;
  foto: string;
  dni: string;
  num_alumno: string;
  nombre: string;
  actitud: number;
  observaciones: string;
}

@Component({
  selector: 'vex-valoracioneval',
  standalone: true,
  animations: [fadeInUp400ms, stagger40ms],
  templateUrl: './valoracioneval.component.html',
  styleUrl: './valoracioneval.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    MatButtonModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatTableModule,
    MatSortModule,
    MatPaginatorModule,
    MatTooltipModule,
    MatDialogModule,
    TranslateModule,
    VexPageLayoutComponent,
    VexPageLayoutHeaderDirective,
    VexPageLayoutContentDirective,
    VexBreadcrumbsComponent,
    CursoSelectorComponent,
    EvaluacionSelectorComponent,
    ClaseSelectorComponent,
    MateriaSelectorComponent
  ],
  providers: [ValoracionEvalService, SystemService]
})
export class ValoracionevalComponent implements OnInit, OnDestroy {
  @ViewChild(MatPaginator, { static: true }) paginator?: MatPaginator;
  @ViewChild(MatSort, { static: true }) sort?: MatSort;
  @ViewChild('cursoSelector') cursoSelector!: CursoSelectorComponent;
  @ViewChild('evaluacionSelector')
  evaluacionSelector!: EvaluacionSelectorComponent;
  @ViewChild('claseSelector') claseSelector!: ClaseSelectorComponent;
  @ViewChild('materiaSelector') materiaSelector!: MateriaSelectorComponent;

  crumbs: string[] = [];

  // Selector states
  selectedCurso: any = null;
  selectedEvaluacion: any = null;
  selectedClase: any = null;
  selectedMateria: any = null;

  // Selector disabled states
  evaluacionDisabled = true;
  claseDisabled = true;
  materiaDisabled = true;

  // Selector data
  evaluacionData: any = null;
  claseData: any = null;
  materiaData: any = null;

  // Table data
  alumnos: Alumno[] = [];
  dataSource!: MatTableDataSource<Alumno>;
  displayedColumns: string[] = [
    'espacio',
    'foto',
    'nombre',
    'dni',
    'num_alumno',
    'actitud',
    'actions'
  ];
  pageSize = 50;
  pageSizeOptions: number[] = [10, 25, 50, 100];

  // User info
  id_user: number = 0;
  is_usr: boolean = false;
  is_teacher: boolean = false;
  opened_periode: boolean = false;

  // Image dialog
  dialogRef: any = null;
  mouseOverTimeout: any = null;

  private langChangeSub!: Subscription;

  constructor(
    private cd: ChangeDetectorRef,
    private dialog: MatDialog,
    private translate: TranslateService,
    private _valoracionEvalService: ValoracionEvalService,
    private _systemService: SystemService,
    private _indexedDBService: IndexedDBService,
    public _permissionService: PermissionService,
    public _configService: ConfigService,
    private searchService: SearchService
  ) {
    this.updateCrumbs();
  }

  ngOnInit(): void {
    this.langChangeSub = this.translate.onLangChange.subscribe(() => {
      this.updateCrumbs();
    });

    this.getUsrOtherInfo();
    this.getSystemConf();
    this.initDataSource();
  }

  ngOnDestroy(): void {
    if (this.langChangeSub) this.langChangeSub.unsubscribe();
    if (this.dialog) this.dialog.closeAll();
    if (this.dialogRef) this.dialogRef.close();
  }

  private updateCrumbs(): void {
    this.crumbs = [
      this.translate.instant('GESTION_CURSOS'),
      this.translate.instant('VALORACION_EVALUACION')
    ];
  }

  private initDataSource(): void {
    this.dataSource = new MatTableDataSource<Alumno>([]);
    this.dataSource.paginator = this.paginator!;
    this.dataSource.sort = this.sort!;
    this.dataSource.filterPredicate =
      this.searchService.createFilterPredicate<Alumno>();
  }

  private getUsrOtherInfo(): void {
    this._indexedDBService
      .getUsrIsUsr()
      .subscribe((value) => (this.is_usr = value));
    this._indexedDBService
      .getUsrId()
      .subscribe((value) => (this.id_user = value));
    this._indexedDBService
      .getUsrIsTeacher()
      .subscribe((value) => (this.is_teacher = value));
  }

  private getSystemConf(): void {
    this._systemService.getSystemConf().subscribe((requestResponse: any) => {
      if (!requestResponse?.error) {
        this.opened_periode =
          requestResponse?.data?.periodo_notas_activo == 'true';
        console.log(this.opened_periode);
        this.cd.markForCheck();
      }
    });
  }

  // ============================================
  //           Selector Event Handlers
  // ============================================

  onCursoSelected(id_curso_matricula: number): void {
    if (!id_curso_matricula) {
      this.resetFromCurso();
      return;
    }

    this.selectedCurso = { id_curso_matricula };

    // Reset downstream selectors
    this.resetFromEvaluacion();

    // Enable and load evaluaciones
    this.evaluacionData = { id_curso_matricula };
    this.evaluacionDisabled = false;

    this.cd.markForCheck();
  }

  onEvaluacionSelected(id_evaluacion: number): void {
    if (!id_evaluacion) {
      this.resetFromEvaluacion();
      return;
    }

    this.selectedEvaluacion = { id_evaluacion };

    // Reset downstream selectors
    this.resetFromClase();

    // Enable and load clases - using getclasesbyteacher with teacher data
    this.claseData = {
      id_profesor: this.id_user,
      is_usr: this.is_usr,
      id_curso_matricula: this.selectedCurso.id_curso_matricula,
      id_evaluacion: id_evaluacion,
      activo: 1
    };
    this.claseDisabled = false;

    this.cd.markForCheck();
  }

  onClaseSelected(id_clase: number): void {
    if (!id_clase) {
      this.resetFromClase();
      return;
    }

    this.selectedClase = { id_clase };

    // Reset downstream selectors
    this.resetFromMateria();

    // Enable and load materias
    this.materiaData = {
      id_profesor: this.id_user,
      is_usr: this.is_usr,
      id_clase: id_clase,
      id_curso_matricula: this.selectedCurso.id_curso_matricula,
      id_evaluacion: this.selectedEvaluacion.id_evaluacion,
      fecha: null,
      no_aplica: 1,
      activo: 1
    };
    this.materiaDisabled = false;

    this.cd.markForCheck();
  }

  onMateriaSelected(id_materia: number): void {
    if (!id_materia) {
      this.resetFromMateria();
      return;
    }

    this.selectedMateria = { id_materia };
    this.loadStudents();

    this.cd.markForCheck();
  }

  // ============================================
  //              Reset Methods
  // ============================================

  private resetFromCurso(): void {
    this.selectedCurso = null;
    this.evaluacionData = null;
    this.evaluacionDisabled = true;
    if (this.evaluacionSelector) this.evaluacionSelector.resetData();
    this.resetFromEvaluacion();
  }

  private resetFromEvaluacion(): void {
    this.selectedEvaluacion = null;
    this.claseData = null;
    this.claseDisabled = true;
    if (this.claseSelector) this.claseSelector.resetData();
    this.resetFromClase();
  }

  private resetFromClase(): void {
    this.selectedClase = null;
    this.materiaData = null;
    this.materiaDisabled = true;
    if (this.materiaSelector) this.materiaSelector.resetData();
    this.resetFromMateria();
  }

  private resetFromMateria(): void {
    this.selectedMateria = null;
    this.alumnos = [];
    this.dataSource.data = [];
    this.cd.markForCheck();
  }

  // ============================================
  //              Data Loading
  // ============================================

  private loadStudents(): void {
    if (
      !this.selectedCurso ||
      !this.selectedEvaluacion ||
      !this.selectedClase ||
      !this.selectedMateria
    ) {
      return;
    }

    const param = {
      id_curso_matricula: this.selectedCurso.id_curso_matricula,
      id_evaluacion: this.selectedEvaluacion.id_evaluacion,
      id_clase: this.selectedClase.id_clase,
      id_materia: this.selectedMateria.id_materia
    };

    this._valoracionEvalService.getStudentsOfValoracionEval(param).subscribe(
      (result: any) => {
        if (result && result.data && result.data.length > 0) {
          this.alumnos = result.data;
          this.dataSource.data = this.alumnos;
        } else {
          this.alumnos = [];
          this.dataSource.data = [];
          Swal.fire({
            icon: 'info',
            title: this.translate.instant('AVISO'),
            text: this.translate.instant('NO_ENCONTRADO_DATOS'),
            confirmButtonColor: '#3085d6'
          });
        }
        this.cd.markForCheck();
      },
      (error: any) => {
        console.error(error);
        Swal.fire({
          icon: 'error',
          title: this.translate.instant('ERROR'),
          text: this.translate.instant('ERROR_CONTACT_ADMIN'),
          confirmButtonColor: '#d33'
        });
      }
    );
  }

  // ============================================
  //              Image Dialog
  // ============================================

  getImageUrl(foto: string): string {
    return foto
      ? `${this._configService.getConfigProperty('urlImageProfile')}/${foto}`
      : '/assets/img/avatars/profile_alt.png';
  }

  setImageOnError(event: any): void {
    const target = event.target as HTMLImageElement;
    target.src = '/assets/img/avatars/profile_alt.png';
  }

  openImageDialog(
    event: MouseEvent,
    imageUrl: string,
    num_alumno: string,
    nombre: string
  ): void {
    if (this.dialogRef) return;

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

      this.dialogRef = this.dialog.open(ImageDialogComponent, {
        data: { imageUrl, num_persona: num_alumno, nombre },
        position,
        hasBackdrop: false
      });

      this.dialogRef.afterClosed().subscribe(() => {
        this.dialogRef = null;
      });
    }, 300);
  }

  closeImageDialog(): void {
    if (this.mouseOverTimeout) {
      clearTimeout(this.mouseOverTimeout);
    }
    if (this.dialogRef) {
      this.dialogRef.close();
    }
  }

  // ============================================
  //           Edit Valoracion Dialog
  // ============================================

  openEditDialog(alumno: Alumno): void {
    const isNew = !alumno.id_valoracion_eval;

    const dialogRef = this.dialog.open(EditValoracionDialogComponent, {
      width: '500px',
      autoFocus: false,
      data: {
        alumno: { ...alumno },
        isNew,
        id_evaluacion: this.selectedEvaluacion.id_evaluacion,
        id_materia: this.selectedMateria.id_materia,
        id_user: this.id_user,
        imageUrl: this.getImageUrl(alumno.foto)
      }
    });

    dialogRef.afterClosed().subscribe((result: any) => {
      if (result) {
        this.loadStudents();
      }
    });
  }

  // ============================================
  //              Permission Check
  // ============================================

  canRead(): boolean | Observable<boolean> {
    return this._permissionService.hasPermission('e', 'r') || this.is_teacher;
  }

  isGradeGood(actitud: number): boolean {
    return actitud >= 5;
  }
}
