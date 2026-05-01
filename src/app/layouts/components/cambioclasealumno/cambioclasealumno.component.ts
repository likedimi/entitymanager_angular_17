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
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import Swal from 'sweetalert2';
import {
  FormsModule,
  ReactiveFormsModule,
  UntypedFormControl
} from '@angular/forms';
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
import { AlumnoService } from 'src/app/services/api/alumno.service';
import { AlumnoClaseService } from 'src/app/services/api/alumnoclase.service';
import { AlumnoClaseMateriaService } from 'src/app/services/api/alumnoclasemateria.service';
import { ConfigService } from 'src/app/services/other/config.service';
import { CursoSelectorComponent } from '../../reusables/curso-selector/curso-selector.component';
import { AlumnoSelectorComponent } from '../../reusables/alumno-selector/alumno-selector.component';
import { TipoPromocionSelectorComponent } from '../../reusables/tipo-promocion-selector/tipo-promocion-selector.component';
import { ClaseSelectorComponent } from '../../reusables/clase-selector/clase-selector.component';
import { ImageDialogComponent } from '../../dialogs/image/image.component';
import { CambioClaseDialogComponent } from './cambio-clase-dialog/cambio-clase-dialog.component';
import { RouterLink } from '@angular/router';
import { AlumnoClaseMateria } from 'src/app/dbinterfaces/alumno_clase_materia';

@Component({
  selector: 'vex-cambioclasealumno',
  standalone: true,
  templateUrl: './cambioclasealumno.component.html',
  styleUrl: './cambioclasealumno.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  animations: [fadeInUp400ms, stagger40ms],
  providers: [AlumnoService],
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
    MatSlideToggleModule,
    CommonModule,
    CursoSelectorComponent,
    AlumnoSelectorComponent,
    TipoPromocionSelectorComponent,
    ClaseSelectorComponent,
    RouterLink,
    CambioClaseDialogComponent
  ]
})
export class CambioclasealumnoComponent implements OnInit, OnDestroy {
  @ViewChild(MatPaginator) paginator?: MatPaginator;
  @ViewChild(MatSort) sort?: MatSort;
  @ViewChild(CursoSelectorComponent) cursoSelector: CursoSelectorComponent;
  @ViewChild(AlumnoSelectorComponent) alumnoSelector: AlumnoSelectorComponent;
  @ViewChild(TipoPromocionSelectorComponent)
  tipoPromocionSelector: TipoPromocionSelectorComponent;

  public materias: AlumnoClaseMateria[] = [];
  public dataSource!: MatTableDataSource<AlumnoClaseMateria>;
  public columns = ['eval', 'codigo_materia', 'fecha_alta', 'activo'];

  public alumnoInfo: any = null;
  public alumnoClaseAux: any = null;
  public showInfoAlert: boolean = false;

  public selectedCursoId: number = null;
  public selectedAlumnoId: number = null;
  public selectedTipoPromocion: number = null;

  public id_usr: number;
  private readonly destroyRef: DestroyRef = inject(DestroyRef);
  dialogRef: any = null;
  mouseOverTimeout: any = null;

  crumbs: string[] = [
    this.translate.instant('GESTION_CURSOS'),
    this.translate.instant('CAMBIOS')
  ];

  layoutCtrl = new UntypedFormControl('boxed');

  constructor(
    private _alumnoService: AlumnoService,
    private _alumnoClaseService: AlumnoClaseService,
    private _alumnoClaseMateriaService: AlumnoClaseMateriaService,
    private _indexedDBService: IndexedDBService,
    private cd: ChangeDetectorRef,
    public translate: TranslateService,
    public _permissionService: PermissionService,
    public _configService: ConfigService,
    private dialog: MatDialog
  ) {
    this._indexedDBService.setCurrentComponent(
      this.constructor.name.toLowerCase().replace('component', '')
    );
  }

  ngOnInit(): void {
    this.getUsrOtherInfo();

    // No additional init logic required for the dialog
  }

  ngOnDestroy(): void {
    if (this.dialog) this.dialog.closeAll();
    if (this.dialogRef) this.dialogRef.close();
  }

  getUsrOtherInfo(): void {
    this._indexedDBService
      .getUsrId()
      .subscribe((value) => (this.id_usr = value));
  }

  onCursoSelected(id_curso_matricula: number): void {
    this.selectedCursoId = id_curso_matricula;
    this.selectedAlumnoId = null;
    this.alumnoInfo = null;
    this.alumnoClaseAux = null;
    this.materias = [];
    this.showInfoAlert = false;

    if (this.alumnoSelector) {
      this.alumnoSelector.writeValue(null);
    }

    this.cd.markForCheck();
  }

  onAlumnoSelected(id_alumno: number): void {
    this.selectedAlumnoId = id_alumno;
    if (id_alumno && this.selectedCursoId) {
      this.getStudientEnrolledMaterias();
    }
  }

  getStudientEnrolledMaterias(): void {
    this.showInfoAlert = false;
    this.materias = [];

    this.getAlumnoById();
    this.getStudientEnrolledClass();

    if (this.selectedCursoId && this.selectedAlumnoId) {
      const data = {
        id_curso_matricula: this.selectedCursoId,
        id_alumno: this.selectedAlumnoId
      };

      this._alumnoClaseMateriaService
        .getStudientEnrolledMaterias(data)
        .subscribe(
          (result: any) => {
            if (result?.data) {
              if (
                result.data.length === 0 ||
                (result.data[0]?.code && result.data[0].code === 200)
              ) {
                this.showInfoAlert = true;
                this.materias = [];
              } else if (result.data[0]?.code && result.data[0].code === 409) {
                this.showErrorMessage();
              } else {
                this.materias = result.data;
              }
            } else if (Array.isArray(result)) {
              if (
                result.length === 0 ||
                (result[0]?.code && result[0].code === 200)
              ) {
                this.showInfoAlert = true;
                this.materias = [];
              } else if (result[0]?.code && result[0].code === 409) {
                this.showErrorMessage();
              } else {
                this.materias = result;
              }
            }

            this.dataSource = new MatTableDataSource(this.materias);
            this.dataSource.paginator = this.paginator;
            this.dataSource.sort = this.sort;
            this.cd.markForCheck();
          },
          () => {
            this.showErrorMessage();
          }
        );
    }
  }

  getAlumnoById(): void {
    if (this.selectedAlumnoId) {
      this._alumnoService
        .getAlumnoById({ id_alumno: this.selectedAlumnoId })
        .subscribe((result: any) => {
          this.alumnoInfo = result?.data || result;
          this.cd.markForCheck();
        });
    }
  }

  getStudientEnrolledClass(): void {
    if (this.selectedCursoId && this.selectedAlumnoId) {
      const data = {
        id_curso_matricula: this.selectedCursoId,
        id_alumno: this.selectedAlumnoId
      };

      this._alumnoClaseService.getStudientEnrolledClass(data).subscribe(
        (result: any) => {
          this.alumnoClaseAux = result?.data || result;
          if (this.alumnoClaseAux && this.tipoPromocionSelector) {
            this.selectedTipoPromocion = this.alumnoClaseAux.forzar_curso;
          }
          this.cd.markForCheck();
        },
        () => {
          this.showErrorMessage();
        }
      );
    }
  }

  onTipoPromocionSelected(forzar_curso: number): void {
    this.selectedTipoPromocion = forzar_curso;
    this.updateForzarCurso();
  }

  updateForzarCurso(): void {
    if (this.alumnoClaseAux && this.selectedTipoPromocion !== null) {
      const data = {
        id_alumno_clase: this.alumnoClaseAux.id_alumno_clase,
        forzar_curso: this.selectedTipoPromocion,
        id_usr_trans: this.id_usr
      };

      this._alumnoClaseService.forceUnforceCoursePass(data).subscribe(
        (requestResponse: any) => {
          if (!requestResponse?.error) {
            Swal.fire({
              icon: 'success',
              title: this.translate.instant('DATOS_GUARDADOS'),
              text: this.translate.instant('DATOS_GUARDADOS_CORRECTAMENTE'),
              showConfirmButton: false,
              timer: 1200
            });
            return;
          }

          this.showErrorMessage();
        },
        () => {
          this.showErrorMessage();
        }
      );
    }
  }

  getDestinationExactMatchMaterias(): void {
    if (!this.materias.length) {
      return;
    }
    const data = {
      id_alumno_clase: this.materias[0].id_alumno_clase
    };

    this._alumnoClaseMateriaService
      .getDestinationExactMatchMaterias(data)
      .subscribe(
        (result: any) => {
          const clases = result?.data || result || [];
          if (!clases.length) {
            Swal.fire({
              icon: 'info',
              title: this.translate.instant('SIN_DATOS'),
              text: this.translate.instant('AVISO_DESPLEGABLE_CLASES')
            });
            return;
          }
          this.openCambioClaseDialog(clases);
        },
        () => {
          this.showErrorMessage();
        }
      );
  }

  openCambioClaseDialog(
    clases: Array<{ id_clase: number; codigo_clase: string }>
  ): void {
    const dialogRef = this.dialog.open(CambioClaseDialogComponent, {
      width: '640px',
      maxWidth: '90vw',
      autoFocus: false,
      data: {
        clases,
        alumno: {
          nombre:
            this.alumnoInfo?.nombre_completo || this.alumnoInfo?.nombre || '-',
          num_alumno: this.alumnoInfo?.num_alumno || '-',
          dni: this.alumnoInfo?.dni || '-',
          claseActual:
            this.materias[0]?.codigo_clase ||
            this.alumnoClaseAux?.codigo_clase ||
            '-',
          foto: this.getImageUrl(this.alumnoInfo?.foto)
        }
      }
    });

    dialogRef
      .afterClosed()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((selectedClaseId: number | null) => {
        if (!selectedClaseId) {
          return;
        }

        Swal.fire({
          icon: 'question',
          title: this.translate.instant('CONFIRMACION'),
          text: this.translate.instant('DESEA_CONTINUAR'),
          showCancelButton: true,
          confirmButtonText: this.translate.instant('ACEPTAR'),
          cancelButtonText: this.translate.instant('VOLVER')
        }).then((result) => {
          if (result.isConfirmed) {
            this.updateAlumnoClase(selectedClaseId);
          }
        });
      });
  }

  updateAlumnoClase(id_clase: number): void {
    if (!this.materias.length) {
      return;
    }

    const data = {
      id_alumno_clase: this.materias[0].id_alumno_clase,
      id_clase,
      id_usr_trans: this.id_usr
    };

    this._alumnoClaseService.updateAlumnoClase(data).subscribe(
      (requestResponse: any) => {
        if (!requestResponse?.error) {
          Swal.fire({
            icon: 'success',
            title: this.translate.instant('DATOS_GUARDADOS'),
            text: this.translate.instant('DATOS_GUARDADOS_CORRECTAMENTE'),
            showConfirmButton: false,
            timer: 1200
          });
          this.getStudientEnrolledMaterias();
          return;
        }

        this.showErrorMessage();
        this.cd.markForCheck();
      },
      () => {
        this.showErrorMessage();
      }
    );
  }

  activateOrDisactivateMateria(index: number, status: any): void {
    const materia = this.materias[index];
    materia.id_usr_trans = this.id_usr;
    materia.activoBool = status.checked;
    materia.activo = status.checked ? 1 : 0;

    this._alumnoClaseMateriaService
      .activateOrDisactivateMateria(materia)
      .subscribe(
        () => {},
        (error) => {
          console.log(error);
        }
      );
  }

  activateOrDisactivateAlumnoClase(status: any): void {
    if (this.alumnoClaseAux) {
      const data = {
        id_alumno_clase: this.alumnoClaseAux.id_alumno_clase,
        activo: status.checked ? 1 : 0,
        id_usr_trans: this.id_usr
      };

      this._alumnoClaseService.activateOrDisactivateAlumnoClase(data).subscribe(
        () => {},
        (error) => {
          console.log(error);
        }
      );
    }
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

  openImageDialog(
    event: MouseEvent,
    imageUrl: string,
    num_persona: string,
    nombre: string
  ): void {
    if (this.dialogRef) {
      return;
    }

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
        data: { imageUrl, num_persona, nombre },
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

  showErrorMessage(): void {
    Swal.fire({
      icon: 'error',
      title: this.translate.instant('ERROR'),
      text: this.translate.instant('ERROR_CONTACT_ADMIN'),
      showConfirmButton: true,
      confirmButtonText: this.translate.instant('ACEPTAR')
    });
  }
}
