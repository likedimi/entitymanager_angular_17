import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  OnInit,
  OnDestroy,
  ViewChild
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { VexPageLayoutComponent } from 'src/@vex/components/vex-page-layout/vex-page-layout.component';
import { VexPageLayoutContentDirective } from 'src/@vex/components/vex-page-layout/vex-page-layout-content.directive';
import { fadeInUp400ms } from '@vex/animations/fade-in-up.animation';
import { stagger40ms } from '@vex/animations/stagger.animation';
import { CursoSelectorComponent } from '../../reusables/curso-selector/curso-selector.component';
import { ClaseSelectorComponent } from '../../reusables/clase-selector/clase-selector.component';
import { HistoNotasService } from 'src/app/services/api/histonotas.service';
import { InformesService } from 'src/app/services/api/informes.service';
import { CentroService } from 'src/app/services/api/centro.service';
import { ValoracionEvalService } from 'src/app/services/api/valoracioneval.service';
import { IndexedDBService } from 'src/app/services/other/indexeddb.service';
import { Centro } from 'src/app/dbinterfaces/centro';
import { VexConfigService } from '@vex/config/vex-config.service';
import { ConfigService } from 'src/app/services/other/config.service';
import { ImageDialogComponent } from '../../dialogs/image/image.component';
import { ObservacionesDialogComponent } from './observaciones-dialog/observaciones-dialog.component';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import {
  faFilePdf,
  faChevronDown,
  faChevronRight,
  faGraduationCap,
  faBook,
  faClipboardList,
  faFileAlt,
  faPenToSquare
} from '@fortawesome/free-solid-svg-icons';
import Swal from 'sweetalert2';
import * as pdfMake from 'pdfmake/build/pdfmake';
import { vfs as customVfs } from 'src/assets/fonts/vfs_fonts.js';
import {
  trigger,
  state,
  style,
  transition,
  animate
} from '@angular/animations';

// Font map + VFS are passed explicitly to every createPdf call below.
// Other components in this project overwrite pdfMake.vfs at module load
// (see informes-asegurados.component.ts), wiping out Amiri and leaving
// only Roboto. Passing them per-call insulates this component from that.
const pdfFonts = {
  Amiri: {
    normal: 'Amiri-Regular.ttf',
    bold: 'Amiri-Bold.ttf',
    italics: 'Amiri-Italic.ttf',
    bolditalics: 'Amiri-BoldItalic.ttf'
  },
  Roboto: {
    normal: 'Roboto-Regular.ttf',
    bold: 'Roboto-Medium.ttf',
    italics: 'Roboto-Italic.ttf',
    bolditalics: 'Roboto-MediumItalic.ttf'
  }
};
pdfMake.vfs = customVfs;
pdfMake.fonts = pdfFonts;

interface AlumnoBalance {
  id_alumno: number;
  id_alumno_clase: number;
  nombre: string;
  foto: string;
  nota_final_curso: number;
  aprueba: number;
  codigo_clase: string;
  evaluaciones: EvaluacionBalance[];
  expanded?: boolean;
}

interface EvaluacionBalance {
  id_evaluacion: number;
  codigo: string;
  nota_eval: number;
  peso: number;
  materias: MateriaBalance[];
  expanded?: boolean;
}

interface MateriaBalance {
  id_materia: number;
  codigo: string;
  nota_materia_peso_seguimiento: number;
  nota_seguimiento: number;
  observaciones: string;
  temas: TemaBalance[];
  expanded?: boolean;
}

interface TemaBalance {
  id_tema: number;
  codigo: string;
  nota_tema: number;
  examenes: ExamenBalance[];
  expanded?: boolean;
}

interface ExamenBalance {
  fecha: string;
  nota_numerica: number;
}

@Component({
  selector: 'vex-balancecurso',
  standalone: true,
  templateUrl: './balancecurso.component.html',
  styleUrls: ['./balancecurso.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  animations: [
    fadeInUp400ms,
    stagger40ms,
    trigger('expandCollapse', [
      state(
        'collapsed',
        style({ height: '0', opacity: '0', overflow: 'hidden' })
      ),
      state('expanded', style({ height: '*', opacity: '1' })),
      transition(
        'collapsed <=> expanded',
        animate('300ms cubic-bezier(0.4, 0, 0.2, 1)')
      )
    ]),
    trigger('rotateIcon', [
      state('collapsed', style({ transform: 'rotate(0deg)' })),
      state('expanded', style({ transform: 'rotate(90deg)' })),
      transition('collapsed <=> expanded', animate('200ms ease-out'))
    ])
  ],
  providers: [
    HistoNotasService,
    InformesService,
    CentroService,
    ValoracionEvalService
  ],
  imports: [
    CommonModule,
    MatButtonModule,
    MatIconModule,
    MatTooltipModule,
    MatProgressSpinnerModule,
    MatDialogModule,
    MatPaginatorModule,
    MatFormFieldModule,
    MatInputModule,
    TranslateModule,
    VexPageLayoutComponent,
    VexPageLayoutContentDirective,
    CursoSelectorComponent,
    ClaseSelectorComponent,
    FontAwesomeModule
  ]
})
export class BalancecursoComponent implements OnInit, OnDestroy {
  faFilePdf = faFilePdf;
  faChevronDown = faChevronDown;
  faChevronRight = faChevronRight;
  faGraduationCap = faGraduationCap;
  faBook = faBook;
  faClipboardList = faClipboardList;
  faFileAlt = faFileAlt;
  faPenToSquare = faPenToSquare;

  @ViewChild(ClaseSelectorComponent)
  ClaseSelectorComponent: ClaseSelectorComponent;

  // Image dialog
  dialogRef: any = null;
  mouseOverTimeout: any = null;

  selectedCurso: any = null;
  selectedClase: any = null;
  centro: Centro;
  isLoading = false;
  alumnos: AlumnoBalance[] = [];
  filteredAlumnos: AlumnoBalance[] = [];
  paginatedAlumnos: AlumnoBalance[] = [];

  // Pagination
  pageSize = 50;
  pageSizeOptions = [5, 10, 25, 50];
  currentPage = 0;
  searchTerm = '';

  private id_user: number = 0;

  constructor(
    private _histoNotasService: HistoNotasService,
    private _informesService: InformesService,
    private _centroService: CentroService,
    private _valoracionEvalService: ValoracionEvalService,
    private _indexedDBService: IndexedDBService,
    private _vexConfigService: VexConfigService,
    public _configService: ConfigService,
    private _cdr: ChangeDetectorRef,
    private _dialog: MatDialog,
    public translate: TranslateService
  ) {}

  ngOnInit(): void {
    this.loadCentro();
    this.loadUserId();
  }

  private loadUserId(): void {
    this._indexedDBService.getUsrId().subscribe((id) => {
      this.id_user = id || 0;
    });
  }

  ngOnDestroy(): void {
    if (this._dialog) this._dialog.closeAll();
    if (this.dialogRef) this.dialogRef.close();
  }

  private loadCentro(): void {
    this._centroService.getCentroData().subscribe((res: any) => {
      if (!res.error) {
        this.centro = res.data;
        this._cdr.markForCheck();
      }
    });
  }

  onCursoSelected(idCurso: number): void {
    // El evento selected emite solo el id_curso_matricula, no el objeto completo
    this.selectedCurso = idCurso ? { id_curso_matricula: idCurso } : null;
    this.loadClasesByCurso(idCurso);
    this._cdr.markForCheck();
  }

  onClaseSelected(idClase: number): void {
    // El evento selected emite solo el id_clase, no el objeto completo
    this.selectedClase = { id_clase: idClase };
    console.log(this.selectedCurso);
    console.log(idClase);
    console.log(this.selectedClase);
    if (this.selectedCurso && this.selectedClase) {
      console.log(this.selectedClase);
      this.loadBalanceCurso();
    }
    this._cdr.markForCheck();
  }

  loadClasesByCurso(idCurso: number): void {
    if (this.ClaseSelectorComponent && idCurso) {
      // Reset clase selection
      this.selectedClase = null;
      this.alumnos = [];
      this.filteredAlumnos = [];
      this.paginatedAlumnos = [];
      // Load clases for specific course
      this.ClaseSelectorComponent.data = idCurso;
      this.ClaseSelectorComponent.optionToExecute = 'getclasesofcourse';
      this._cdr.markForCheck();
    }
  }

  private loadBalanceCurso(): void {
    this.isLoading = true;
    this.alumnos = [];
    this.filteredAlumnos = [];
    this.paginatedAlumnos = [];
    this.searchTerm = '';
    this.currentPage = 0;
    this._cdr.markForCheck();

    this._histoNotasService
      .getBalanceCursoCompleto({
        id_curso_matricula: this.selectedCurso.id_curso_matricula,
        id_clase: this.selectedClase.id_clase
      })
      .subscribe({
        next: (res: any) => {
          this.isLoading = false;
          if (!res.error && res.data) {
            this.alumnos = res.data.map((a: any) => ({
              ...a,
              expanded: false,
              evaluaciones: (a.evaluaciones || []).map((e: any) => ({
                ...e,
                expanded: false,
                materias: (e.materias || []).map((m: any) => ({
                  ...m,
                  expanded: false,
                  temas: (m.temas || []).map((t: any) => ({
                    ...t,
                    expanded: false
                  }))
                }))
              }))
            }));
            this.applyFilter();
          }
          this._cdr.markForCheck();
        },
        error: () => {
          this.isLoading = false;
          Swal.fire({
            icon: 'error',
            title: 'Error',
            text: this.translate.instant('ERROR_CONEXION'),
            confirmButtonColor: '#3b82f6'
          });
          this._cdr.markForCheck();
        }
      });
  }

  onSearchChange(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.searchTerm = input.value.toLowerCase().trim();
    this.currentPage = 0;
    this.applyFilter();
  }

  onPageChange(event: PageEvent): void {
    this.currentPage = event.pageIndex;
    this.pageSize = event.pageSize;
    this.updatePaginatedAlumnos();
  }

  private applyFilter(): void {
    if (!this.searchTerm) {
      this.filteredAlumnos = [...this.alumnos];
    } else {
      this.filteredAlumnos = this.alumnos.filter((alumno) =>
        alumno.nombre?.toLowerCase().includes(this.searchTerm)
      );
    }
    this.updatePaginatedAlumnos();
  }

  private updatePaginatedAlumnos(): void {
    const startIndex = this.currentPage * this.pageSize;
    const endIndex = startIndex + this.pageSize;
    this.paginatedAlumnos = this.filteredAlumnos.slice(startIndex, endIndex);
    this._cdr.markForCheck();
  }

  toggleAlumno(alumno: AlumnoBalance): void {
    alumno.expanded = !alumno.expanded;
    this._cdr.markForCheck();
  }

  toggleEvaluacion(evaluacion: EvaluacionBalance): void {
    evaluacion.expanded = !evaluacion.expanded;
    this._cdr.markForCheck();
  }

  toggleMateria(materia: MateriaBalance): void {
    materia.expanded = !materia.expanded;
    this._cdr.markForCheck();
  }

  toggleTema(tema: TemaBalance): void {
    tema.expanded = !tema.expanded;
    this._cdr.markForCheck();
  }

  // Image methods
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
    id_alumno: number,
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

      this.dialogRef = this._dialog.open(ImageDialogComponent, {
        data: { imageUrl, num_persona: id_alumno.toString(), nombre },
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

  openObservacionesDialog(
    alumno: AlumnoBalance,
    evaluacion: EvaluacionBalance,
    materia: MateriaBalance
  ): void {
    this._dialog.open(ObservacionesDialogComponent, {
      width: '450px',
      data: {
        alumno: {
          id_alumno: alumno.id_alumno,
          nombre: alumno.nombre,
          foto: alumno.foto
        },
        materia: {
          codigo: materia.codigo,
          nota_materia_peso_seguimiento:
            materia.nota_materia_peso_seguimiento || 0,
          nota_seguimiento: materia.nota_seguimiento || 0,
          observaciones: materia.observaciones || ''
        }
      }
    });
  }

  generateBoletinPDF(alumno: AlumnoBalance): void {
    this._informesService
      .getBoletinIndividual({
        id_alumno: alumno.id_alumno,
        id_curso_matricula: this.selectedCurso.id_curso_matricula
      })
      .subscribe({
        next: (res: any) => {
          if (!res.error && res.data) {
            this.createBoletinPDF(res.data, alumno);
          } else {
            Swal.fire({
              icon: 'error',
              title: 'Error',
              text:
                res.message || this.translate.instant('ERROR_GENERAR_INFORME'),
              confirmButtonColor: '#3b82f6'
            });
          }
        },
        error: () => {
          Swal.fire({
            icon: 'error',
            title: 'Error',
            text: this.translate.instant('ERROR_CONEXION'),
            confirmButtonColor: '#3b82f6'
          });
        }
      });
  }

  enviarBoletinesMasivo(): void {
    if (!this.selectedCurso || this.alumnos.length === 0) return;

    const claseText =
      this.selectedClase?.id_clase === 0
        ? this.translate.instant('TODAS_LAS_CLASES')
        : this.selectedClase?.codigo || '';

    Swal.fire({
      icon: 'question',
      title: this.translate.instant('ENVIAR_BOLETINES'),
      html: `
        <div class="text-left">
          <p class="mb-2">${this.translate.instant('CONFIRMAR_ENVIO_BOLETINES')}</p>
          <p class="text-sm text-gray-500">
            <strong>${this.translate.instant('ALUMNOS')}:</strong> ${this.alumnos.length}<br>
            <strong>${this.translate.instant('CLASE')}:</strong> ${claseText}
          </p>
          <p class="mt-3 text-sm text-blue-600">
            ${this.translate.instant('ENVIO_EN_COLA_INFO')}
          </p>
        </div>
      `,
      showCancelButton: true,
      confirmButtonText: this.translate.instant('ENVIAR'),
      cancelButtonText: this.translate.instant('CANCELAR'),
      confirmButtonColor: '#3b82f6'
    }).then((result) => {
      if (result.isConfirmed) {
        this._informesService
          .enviarBoletinesMasivo({
            id_curso_matricula: this.selectedCurso.id_curso_matricula,
            id_clase: this.selectedClase?.id_clase || 0
          })
          .subscribe({
            next: (res: any) => {
              if (!res.error && res.data) {
                Swal.fire({
                  icon: 'success',
                  title: this.translate.instant('BOLETINES_EN_COLA'),
                  html: `
                    <div class="text-left">
                      <p class="mb-2">${this.translate.instant('BOLETINES_ENVIADOS_A_COLA')}</p>
                      <p class="text-sm text-gray-600">
                        <strong>${this.translate.instant('TOTAL_ALUMNOS')}:</strong> ${res.data.total_alumnos}<br>
                        <strong>${this.translate.instant('EMAILS_EN_COLA')}:</strong> ${res.data.emails_en_cola}<br>
                        <strong>${this.translate.instant('WHATSAPP_EN_COLA')}:</strong> ${res.data.whatsapp_en_cola}
                      </p>
                    </div>
                  `,
                  confirmButtonColor: '#3b82f6'
                });
              } else {
                Swal.fire({
                  icon: 'error',
                  title: 'Error',
                  text:
                    res.message ||
                    this.translate.instant('ERROR_ENVIAR_BOLETINES'),
                  confirmButtonColor: '#3b82f6'
                });
              }
              this._cdr.markForCheck();
            },
            error: () => {
              Swal.fire({
                icon: 'error',
                title: 'Error',
                text: this.translate.instant('ERROR_CONEXION'),
                confirmButtonColor: '#3b82f6'
              });
              this._cdr.markForCheck();
            }
          });
      }
    });
  }

  /**
   * Send report card to a single student's tutor
   */
  enviarBoletinIndividual(alumno: AlumnoBalance): void {
    if (!this.selectedCurso) return;

    Swal.fire({
      icon: 'question',
      title: this.translate.instant('ENVIAR_BOLETIN'),
      html: `
        <div class="text-left">
          <p class="mb-2">${this.translate.instant('CONFIRMAR_ENVIO_BOLETIN_INDIVIDUAL')}</p>
          <p class="text-sm text-gray-500">
            <strong>${this.translate.instant('ALUMNO')}:</strong> ${alumno.nombre}
          </p>
          <p class="mt-3 text-sm text-blue-600">
            ${this.translate.instant('ENVIO_EN_COLA_INFO')}
          </p>
        </div>
      `,
      showCancelButton: true,
      confirmButtonText: this.translate.instant('ENVIAR'),
      cancelButtonText: this.translate.instant('CANCELAR'),
      confirmButtonColor: '#3b82f6'
    }).then((result) => {
      if (result.isConfirmed) {
        this._informesService
          .enviarBoletinIndividual({
            id_curso_matricula: this.selectedCurso.id_curso_matricula,
            id_alumno: alumno.id_alumno
          })
          .subscribe({
            next: (res: any) => {
              if (!res.error) {
                Swal.fire({
                  icon: 'success',
                  title: this.translate.instant('BOLETIN_EN_COLA'),
                  text: this.translate.instant('BOLETIN_ENVIADO_A_COLA'),
                  confirmButtonColor: '#3b82f6'
                });
              } else {
                Swal.fire({
                  icon: 'error',
                  title: 'Error',
                  text:
                    res.message ||
                    this.translate.instant('ERROR_ENVIAR_BOLETIN'),
                  confirmButtonColor: '#3b82f6'
                });
              }
              this._cdr.markForCheck();
            },
            error: () => {
              Swal.fire({
                icon: 'error',
                title: 'Error',
                text: this.translate.instant('ERROR_CONEXION'),
                confirmButtonColor: '#3b82f6'
              });
              this._cdr.markForCheck();
            }
          });
      }
    });
  }

  /**
   * Download all report cards (boletines) for all students in the table
   * Shows progress dialog with 1/n, 2/n, ... n/n
   */
  async descargarTodosBoletines(): Promise<void> {
    if (!this.selectedCurso || this.alumnos.length === 0) return;

    // Ask for confirmation first
    const result = await Swal.fire({
      title: this.translate.instant('CONFIRMAR_DESCARGA'),
      text: this.translate.instant('CONFIRMAR_DESCARGA_BOLETINES', {
        count: this.alumnos.length
      }),
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: '#3b82f6',
      cancelButtonColor: '#6b7280',
      confirmButtonText: this.translate.instant('DESCARGAR'),
      cancelButtonText: this.translate.instant('CANCELAR')
    });

    if (!result.isConfirmed) return;

    const total = this.alumnos.length;
    let current = 0;

    // Show progress dialog
    Swal.fire({
      title: this.translate.instant('DESCARGANDO_BOLETINES'),
      html: `<div class="text-center">
        <p class="text-lg font-semibold mb-2">0 / ${total}</p>
        <div class="w-full bg-gray-200 rounded-full h-2.5">
          <div id="progress-bar" class="bg-blue-600 h-2.5 rounded-full" style="width: 0%"></div>
        </div>
      </div>`,
      allowOutsideClick: false,
      allowEscapeKey: false,
      showConfirmButton: false,
      didOpen: () => {
        Swal.showLoading();
      }
    });

    for (const alumno of this.alumnos) {
      current++;

      // Update progress
      const progressPercent = Math.round((current / total) * 100);
      const progressHtml = document.querySelector('.swal2-html-container');
      if (progressHtml) {
        progressHtml.innerHTML = `<div class="text-center">
          <p class="text-lg font-semibold mb-2">${current} / ${total}</p>
          <div class="w-full bg-gray-200 rounded-full h-2.5">
            <div class="bg-blue-600 h-2.5 rounded-full" style="width: ${progressPercent}%"></div>
          </div>
          <p class="text-sm text-gray-500 mt-2">${alumno.nombre}</p>
        </div>`;
      }

      // Generate and download PDF for this student
      await this.generateAndDownloadPDF(alumno);

      // Small delay to avoid overwhelming the server
      await new Promise((resolve) => setTimeout(resolve, 200));
    }

    Swal.close();

    // Show completion message
    Swal.fire({
      icon: 'success',
      title: this.translate.instant('DESCARGA_COMPLETADA'),
      text: this.translate.instant('BOLETINES_DESCARGADOS', { count: total }),
      confirmButtonColor: '#3b82f6'
    });
  }

  /**
   * Generate and download PDF for a single student (returns promise)
   */
  private generateAndDownloadPDF(alumno: AlumnoBalance): Promise<void> {
    return new Promise((resolve) => {
      this._informesService
        .getBoletinIndividual({
          id_alumno: alumno.id_alumno,
          id_curso_matricula: this.selectedCurso.id_curso_matricula
        })
        .subscribe({
          next: (res: any) => {
            if (!res.error && res.data) {
              this.createBoletinPDFAndDownload(res.data, alumno);
            }
            resolve();
          },
          error: () => {
            resolve();
          }
        });
    });
  }

  /**
   * Create PDF and trigger download (without opening)
   */
  private createBoletinPDFAndDownload(data: any, alumno: AlumnoBalance): void {
    const alumnoData = data.alumno || {};
    const curso = data.curso || {};
    const evaluaciones = data.evaluaciones || [];

    const cursoAcademico =
      curso.anyo_inicio && curso.anyo_fin
        ? `${curso.anyo_inicio}/${curso.anyo_fin}`
        : curso.curso_codigo || '';

    const centroNombre = (
      (this.centro?.nombre_centro || '') +
      ' ' +
      (this.centro?.nombre_centro2 || '')
    ).trim();

    // Build same content as createBoletinPDF but download instead of open
    const rawContent: any[] = this.buildBoletinContent(data, alumno);
    const isRtlMode = this.isRtl();
    const content = isRtlMode ? this.applyRtlToContent(rawContent) : rawContent;

    const docDefinition: any = {
      pageSize: 'A4',
      pageOrientation: 'landscape',
      pageMargins: [20, 20, 20, 20],
      content,
      styles: this.getBoletinStyles(),
      defaultStyle: {
        font: this.getPdfFont(),
        alignment: isRtlMode ? 'right' : 'left'
      }
    };

    const fileName = `boletin_${(alumnoData.alumno_nombre || alumno.nombre || 'alumno').replace(/\s+/g, '_')}_${cursoAcademico.replace('/', '-')}.pdf`;
    (pdfMake as any)
      .createPdf(docDefinition, null, pdfFonts, customVfs)
      .download(fileName);
  }

  /**
   * Build boletin content array (shared between view and download)
   */
  private buildBoletinContent(data: any, alumno: AlumnoBalance): any[] {
    const alumnoData = data.alumno || {};
    const curso = data.curso || {};
    const evaluaciones = data.evaluaciones || [];

    const cursoAcademico =
      curso.anyo_inicio && curso.anyo_fin
        ? `${curso.anyo_inicio}/${curso.anyo_fin}`
        : curso.curso_codigo || '';

    const centroNombre = (
      (this.centro?.nombre_centro || '') +
      ' ' +
      (this.centro?.nombre_centro2 || '')
    ).trim();

    const content: any[] = [];

    // Header
    content.push({
      columns: [
        {
          width: '*',
          stack: [
            {
              columns: [
                {
                  text: `${this.getTranslatedText('ALUMNO')}:`,
                  bold: true,
                  width: 'auto'
                },
                {
                  text: ` ${this.sanitizeTextForPdf(alumnoData.alumno_nombre || alumno.nombre)}`,
                  width: '*'
                }
              ]
            },
            {
              columns: [
                {
                  text: `${this.getTranslatedText('CURSO')}:`,
                  bold: true,
                  width: 'auto'
                },
                { text: ` ${cursoAcademico}`, width: '*' }
              ]
            },
            {
              columns: [
                {
                  text: `${this.getTranslatedText('CLASE')}:`,
                  bold: true,
                  width: 'auto'
                },
                {
                  text: ` ${this.sanitizeTextForPdf(alumnoData.clase_grupo || alumno.codigo_clase)}`,
                  width: '*'
                }
              ]
            }
          ],
          style: 'headerInfo'
        },
        {
          width: '*',
          stack: [
            {
              text: this.sanitizeTextForPdf(centroNombre),
              bold: true,
              alignment: 'right'
            },
            {
              text: this.sanitizeTextForPdf(this.centro?.direccion),
              alignment: 'right'
            },
            {
              text: `${this.sanitizeTextForPdf(this.centro?.poblacion)}, ${this.centro?.cod_post || ''}, ${this.sanitizeTextForPdf(this.centro?.provincia)}`,
              alignment: 'right'
            },
            {
              text: `${this.getTranslatedText('TEL')}. ${this.centro?.tel || ''}`,
              alignment: 'right'
            }
          ],
          style: 'headerInfo'
        }
      ],
      margin: [0, 0, 0, 10]
    });

    // Separator
    content.push({
      canvas: [
        {
          type: 'line',
          x1: 0,
          y1: 0,
          x2: 760,
          y2: 0,
          lineWidth: 2,
          lineColor: '#333333'
        }
      ],
      margin: [0, 0, 0, 10]
    });

    // Title
    content.push({
      text: this.getTranslatedText('BOLETIN_CALIFICACIONES'),
      style: 'reportTitle',
      alignment: 'center',
      margin: [0, 0, 0, 15]
    });

    // Evaluations content (same as createBoletinPDF)
    evaluaciones.forEach((evaluacion: any) => {
      const evalPeso =
        alumnoData.all_marks_available === 1
          ? evaluacion.peso
          : (100 / evaluaciones.length).toFixed(0);

      content.push({
        text: `${this.sanitizeTextForPdf(evaluacion.codigo)} (${evalPeso}%)`,
        style: 'evalTitle',
        margin: [0, 10, 0, 5]
      });

      if (evaluacion.materias && evaluacion.materias.length > 0) {
        evaluacion.materias.forEach((materia: any) => {
          const materiaPeso =
            alumnoData.all_marks_available === 1
              ? this.formatNumber(materia.peso_materia || 0, 2)
              : (100 / evaluacion.materias.length).toFixed(2);

          const materiaNodes: any[] = [];

          materiaNodes.push({
            table: {
              widths: ['*'],
              body: [
                [
                  {
                    text: `${this.sanitizeTextForPdf(materia.codigo)} (${materiaPeso}%)`,
                    style: 'materiaHeader',
                    alignment: 'left'
                  }
                ]
              ]
            },
            layout: {
              hLineWidth: () => 0.5,
              vLineWidth: () => 0.5,
              hLineColor: () => '#888888',
              vLineColor: () => '#888888',
              fillColor: () => '#d0d0d0',
              paddingLeft: () => 8,
              paddingRight: () => 8,
              paddingTop: () => 4,
              paddingBottom: () => 4
            },
            margin: [0, 10, 0, 0]
          });

          if (materia.temas && materia.temas.length > 0) {
            const showPesoColumn = materia.temas.length > 1;
            const temasHeaderRow: any[] = [
              {
                text: this.getTranslatedText('TEMA'),
                style: 'temasHeader',
                alignment: 'left'
              }
            ];
            if (showPesoColumn)
              temasHeaderRow.push({
                text: this.getTranslatedText('PESO'),
                style: 'temasHeader',
                alignment: 'center'
              });
            temasHeaderRow.push({
              text: this.getTranslatedText('NOTA'),
              style: 'temasHeader',
              alignment: 'center'
            });

            const temasBody: any[][] = [temasHeaderRow];
            materia.temas.forEach((tema: any) => {
              const temaRow: any[] = [
                {
                  text: this.sanitizeTextForPdf(tema.codigo),
                  style: 'tableCell',
                  alignment: 'left'
                }
              ];
              if (showPesoColumn)
                temaRow.push({
                  text: `${this.formatNumber(tema.peso || 0, 0)}%`,
                  style: 'tableCell',
                  alignment: 'center'
                });
              temaRow.push({
                text: this.formatNumber(tema.nota || 0, 2),
                style: 'tableCell',
                alignment: 'center'
              });
              temasBody.push(temaRow);
            });

            materiaNodes.push({
              table: {
                widths: showPesoColumn ? ['*', 60, 60] : ['*', 60],
                headerRows: 1,
                body: temasBody
              },
              layout: {
                hLineWidth: () => 0.5,
                vLineWidth: () => 0.5,
                hLineColor: () => '#999999',
                vLineColor: () => '#999999',
                fillColor: (rowIndex: number) =>
                  rowIndex === 0 ? '#e8e8e8' : null,
                paddingLeft: () => 6,
                paddingRight: () => 6,
                paddingTop: () => 3,
                paddingBottom: () => 3
              },
              margin: [20, 0, 10, 0]
            });
          }

          // Totals row
          const totalesBody: any[][] = [
            [
              {
                text: this.getTranslatedText('EXAMEN'),
                style: 'tableHeader',
                alignment: 'center'
              },
              {
                text: this.getTranslatedText('SEGUIMIENTO'),
                style: 'tableHeader',
                alignment: 'center'
              },
              {
                text: this.getTranslatedText('TOTAL'),
                style: 'tableHeader',
                alignment: 'center'
              },
              {
                text: this.getTranslatedText('OBSERVACIONES'),
                style: 'tableHeader',
                alignment: 'left'
              }
            ],
            [
              {
                text: `${this.formatNumber(materia.nota_temas_peso || 0, 2)} (${this.formatNumber(materia.peso_examenes || 0, 0)}%)`,
                style: 'tableCell',
                alignment: 'center'
              },
              {
                text: `${this.formatNumber(materia.nota_seguimiento || 0, 2)} (${this.formatNumber(materia.peso_seguimiento || 0, 0)}%)`,
                style: 'tableCell',
                alignment: 'center'
              },
              {
                text: this.formatNumber(materia.nota_total || 0, 2),
                style: materia.no_nota_minima
                  ? 'tableCellFail'
                  : 'tableCellBold',
                alignment: 'center'
              },
              {
                text: this.sanitizeTextForPdf(materia.observaciones),
                style: 'tableCell',
                alignment: 'left'
              }
            ]
          ];

          materiaNodes.push({
            table: {
              widths: [80, 80, 60, '*'],
              headerRows: 1,
              body: totalesBody
            },
            layout: {
              hLineWidth: () => 0.5,
              vLineWidth: () => 0.5,
              hLineColor: () => '#999999',
              vLineColor: () => '#999999',
              fillColor: (rowIndex: number) =>
                rowIndex === 0 ? '#e0e0e0' : '#f8f8f8',
              paddingLeft: () => 6,
              paddingRight: () => 6,
              paddingTop: () => 3,
              paddingBottom: () => 3
            },
            margin: [20, 0, 10, 0]
          });

          content.push({ stack: materiaNodes, unbreakable: true });
        });
      }
    });

    return content;
  }

  /**
   * Get styles for boletin PDF
   */
  private getBoletinStyles(): any {
    return {
      headerInfo: { fontSize: 9 },
      reportTitle: { fontSize: 16, bold: true },
      evalTitle: { fontSize: 12, bold: true, color: '#1e40af' },
      materiaHeader: { fontSize: 10, bold: true },
      temasHeader: { fontSize: 8, bold: true },
      tableHeader: { fontSize: 8, bold: true },
      tableCell: { fontSize: 8 },
      tableCellBold: { fontSize: 8, bold: true, color: '#16a34a' },
      tableCellFail: { fontSize: 8, bold: true, color: '#dc2626' }
    };
  }

  private createBoletinPDF(data: any, alumno: AlumnoBalance): void {
    const alumnoData = data.alumno || {};
    const curso = data.curso || {};
    const evaluaciones = data.evaluaciones || [];

    const cursoAcademico =
      curso.anyo_inicio && curso.anyo_fin
        ? `${curso.anyo_inicio}/${curso.anyo_fin}`
        : curso.curso_codigo || '';

    const centroNombre = (
      (this.centro?.nombre_centro || '') +
      ' ' +
      (this.centro?.nombre_centro2 || '')
    ).trim();

    const content: any[] = [];

    content.push({
      columns: [
        {
          width: '*',
          stack: [
            {
              columns: [
                {
                  text: `${this.getTranslatedText('ALUMNO')}:`,
                  bold: true,
                  width: 'auto'
                },
                {
                  text: ` ${this.sanitizeTextForPdf(alumnoData.alumno_nombre || alumno.nombre)}`,
                  width: '*'
                }
              ]
            },
            {
              columns: [
                {
                  text: `${this.getTranslatedText('CURSO')}:`,
                  bold: true,
                  width: 'auto'
                },
                { text: ` ${cursoAcademico}`, width: '*' }
              ]
            },
            {
              columns: [
                {
                  text: `${this.getTranslatedText('CLASE')}:`,
                  bold: true,
                  width: 'auto'
                },
                {
                  text: ` ${this.sanitizeTextForPdf(alumnoData.clase_grupo || alumno.codigo_clase)}`,
                  width: '*'
                }
              ]
            }
          ],
          style: 'headerInfo'
        },
        {
          width: '*',
          stack: [
            {
              text: this.sanitizeTextForPdf(centroNombre),
              bold: true,
              alignment: 'right'
            },
            {
              text: this.sanitizeTextForPdf(this.centro?.direccion),
              alignment: 'right'
            },
            {
              text: `${this.sanitizeTextForPdf(this.centro?.poblacion)}, ${this.centro?.cod_post || ''}, ${this.sanitizeTextForPdf(this.centro?.provincia)}`,
              alignment: 'right'
            },
            {
              text: `${this.getTranslatedText('TEL')}. ${this.centro?.tel || ''}`,
              alignment: 'right'
            }
          ],
          style: 'headerInfo'
        }
      ],
      margin: [0, 0, 0, 10]
    });

    content.push({
      canvas: [
        {
          type: 'line',
          x1: 0,
          y1: 0,
          x2: 760,
          y2: 0,
          lineWidth: 2,
          lineColor: '#333333'
        }
      ],
      margin: [0, 0, 0, 10]
    });

    content.push({
      text: this.getTranslatedText('BOLETIN_CALIFICACIONES'),
      style: 'reportTitle',
      alignment: 'center',
      margin: [0, 0, 0, 15]
    });

    evaluaciones.forEach((evaluacion: any) => {
      const evalPeso =
        alumnoData.all_marks_available === 1
          ? evaluacion.peso
          : (100 / evaluaciones.length).toFixed(0);

      content.push({
        text: `${this.sanitizeTextForPdf(evaluacion.codigo)} (${evalPeso}%)`,
        style: 'evalTitle',
        margin: [0, 10, 0, 5]
      });

      if (evaluacion.materias && evaluacion.materias.length > 0) {
        evaluacion.materias.forEach((materia: any) => {
          const materiaPeso =
            alumnoData.all_marks_available === 1
              ? this.formatNumber(materia.peso_materia || 0, 2)
              : (100 / evaluacion.materias.length).toFixed(2);

          const materiaNodes: any[] = [];

          materiaNodes.push({
            table: {
              widths: ['*'],
              body: [
                [
                  {
                    text: `${this.sanitizeTextForPdf(materia.codigo)} (${materiaPeso}%)`,
                    style: 'materiaHeader',
                    alignment: 'left'
                  }
                ]
              ]
            },
            layout: {
              hLineWidth: () => 0.5,
              vLineWidth: () => 0.5,
              hLineColor: () => '#888888',
              vLineColor: () => '#888888',
              fillColor: () => '#d0d0d0',
              paddingLeft: () => 8,
              paddingRight: () => 8,
              paddingTop: () => 4,
              paddingBottom: () => 4
            },
            margin: [0, 10, 0, 0]
          });

          if (materia.temas && materia.temas.length > 0) {
            const showPesoColumn = materia.temas.length > 1;
            const temasHeaderRow: any[] = [
              {
                text: this.getTranslatedText('TEMA'),
                style: 'temasHeader',
                alignment: 'left'
              }
            ];
            if (showPesoColumn) {
              temasHeaderRow.push({
                text: this.getTranslatedText('PESO'),
                style: 'temasHeader',
                alignment: 'center'
              });
            }
            temasHeaderRow.push({
              text: this.getTranslatedText('NOTA'),
              style: 'temasHeader',
              alignment: 'center'
            });

            const temasBody: any[][] = [temasHeaderRow];

            materia.temas.forEach((tema: any) => {
              const temaRow: any[] = [
                {
                  text: this.sanitizeTextForPdf(tema.codigo),
                  style: 'tableCell',
                  alignment: 'left'
                }
              ];
              if (showPesoColumn) {
                temaRow.push({
                  text: `${this.formatNumber(tema.peso || 0, 0)}%`,
                  style: 'tableCell',
                  alignment: 'center'
                });
              }
              temaRow.push({
                text: this.formatNumber(tema.nota || 0, 2),
                style: 'tableCell',
                alignment: 'center'
              });
              temasBody.push(temaRow);
            });

            const temasWidths = showPesoColumn ? ['*', 60, 60] : ['*', 60];

            materiaNodes.push({
              table: { widths: temasWidths, headerRows: 1, body: temasBody },
              layout: {
                hLineWidth: () => 0.5,
                vLineWidth: () => 0.5,
                hLineColor: () => '#999999',
                vLineColor: () => '#999999',
                fillColor: (rowIndex: number) =>
                  rowIndex === 0 ? '#e8e8e8' : null,
                paddingLeft: () => 6,
                paddingRight: () => 6,
                paddingTop: () => 3,
                paddingBottom: () => 3
              },
              margin: [20, 0, 10, 0]
            });
          }

          const totalesBody: any[][] = [
            [
              {
                text: this.getTranslatedText('EXAMEN'),
                style: 'tableHeader',
                alignment: 'center'
              },
              {
                text: this.getTranslatedText('SEGUIMIENTO'),
                style: 'tableHeader',
                alignment: 'center'
              },
              {
                text: this.getTranslatedText('TOTAL'),
                style: 'tableHeader',
                alignment: 'center'
              },
              {
                text: this.getTranslatedText('OBSERVACIONES'),
                style: 'tableHeader',
                alignment: 'left'
              }
            ],
            [
              {
                text: `${this.formatNumber(materia.nota_temas_peso || 0, 2)} (${this.formatNumber(materia.peso_examenes || 0, 0)}%)`,
                style: 'tableCell',
                alignment: 'center'
              },
              {
                text: `${this.formatNumber(materia.nota_seguimiento || 0, 2)} (${this.formatNumber(materia.peso_seguimiento || 0, 0)}%)`,
                style: 'tableCell',
                alignment: 'center'
              },
              {
                text: this.formatNumber(materia.nota_total || 0, 2),
                style: materia.no_nota_minima
                  ? 'tableCellFail'
                  : 'tableCellBold',
                alignment: 'center'
              },
              {
                text: this.sanitizeTextForPdf(materia.observaciones),
                style: 'tableCell',
                alignment: 'left'
              }
            ]
          ];

          materiaNodes.push({
            table: {
              widths: [80, 80, 60, '*'],
              headerRows: 1,
              body: totalesBody
            },
            layout: {
              hLineWidth: () => 0.5,
              vLineWidth: () => 0.5,
              hLineColor: () => '#999999',
              vLineColor: () => '#999999',
              fillColor: (rowIndex: number) =>
                rowIndex === 0 ? '#e0e0e0' : '#f8f8f8',
              paddingLeft: () => 6,
              paddingRight: () => 6,
              paddingTop: () => 3,
              paddingBottom: () => 3
            },
            margin: [20, 0, 10, 0]
          });

          content.push({ stack: materiaNodes, unbreakable: true });
        });
      }
    });

    content.push({ text: '', margin: [0, 15, 0, 0] });

    // Parse values - backend returns strings with possible whitespace
    const allMarksAvailable =
      parseInt(String(alumnoData.all_marks_available || '0').trim(), 10) === 1;
    const forzarCurso = parseInt(
      String(alumnoData.forzar_curso || '0').trim(),
      10
    );
    const notaFinal = parseFloat(
      String(alumnoData.nota_final_curso_peso || '0').trim()
    );

    let notaMinimaNoSuperada = false;
    evaluaciones.forEach((ev: any) => {
      if (ev.materias) {
        ev.materias.forEach((mat: any) => {
          // Parse no_nota_minima as it also comes as string
          const noNotaMinima =
            parseInt(String(mat.no_nota_minima || '0').trim(), 10) === 1;
          if (noNotaMinima) notaMinimaNoSuperada = true;
        });
      }
    });

    let superaCurso = false;
    let repiteCurso = false;
    if (allMarksAvailable) {
      if (forzarCurso == 2) {
        superaCurso = true;
      } else if (forzarCurso == 1) {
        repiteCurso = true;
      } else {
        superaCurso = !notaMinimaNoSuperada && notaFinal >= 5.0;
        repiteCurso = notaMinimaNoSuperada || notaFinal < 5.0;
      }
    }

    // Unified footer table - same gray as materiaHeader (#d0d0d0)
    const footerHeaderRow: any[] = [
      {
        text: this.getTranslatedText('NOTA_FINAL'),
        style: 'footerHeader',
        fillColor: '#d0d0d0',
        color: '#333333',
        alignment: 'center'
      }
    ];
    // Show "-" in nota final when forzar curso or nota minima no superada
    const showNotaFinal = forzarCurso == 0 && !notaMinimaNoSuperada;
    const footerValueRow: any[] = [
      {
        text: showNotaFinal ? this.formatNumber(notaFinal, 2) : '-',
        style: 'footerValueBig',
        color: showNotaFinal && notaFinal >= 5 ? '#333333' : '#000000',
        alignment: 'center'
      }
    ];

    if (allMarksAvailable) {
      footerHeaderRow.push(
        {
          text: this.getTranslatedText('SUPERA_CURSO'),
          style: 'footerHeader',
          fillColor: '#d0d0d0',
          color: '#333333',
          alignment: 'center'
        },
        {
          text: this.getTranslatedText('REPITE_CURSO'),
          style: 'footerHeader',
          fillColor: '#d0d0d0',
          color: '#333333',
          alignment: 'center'
        }
      );
      footerValueRow.push(
        {
          text: superaCurso ? 'X' : '-',
          style: superaCurso ? 'checkboxCheckedGray' : 'checkboxUnchecked',
          alignment: 'center'
        },
        {
          text: repiteCurso ? 'X' : '-',
          style: repiteCurso ? 'checkboxCheckedDark' : 'checkboxUnchecked',
          alignment: 'center'
        }
      );
    }

    footerHeaderRow.push(
      {
        text: this.getTranslatedText('AUSENCIAS'),
        style: 'footerHeader',
        fillColor: '#d0d0d0',
        color: '#333333',
        alignment: 'center'
      },
      {
        text: this.getTranslatedText('RETRASOS'),
        style: 'footerHeader',
        fillColor: '#d0d0d0',
        color: '#333333',
        alignment: 'center'
      },
      {
        text: this.getTranslatedText('INFRACCIONES'),
        style: 'footerHeader',
        fillColor: '#d0d0d0',
        color: '#333333',
        alignment: 'center'
      }
    );
    footerValueRow.push(
      {
        text: String(alumnoData.total_ausencias || 0).trim(),
        style: 'footerValue',
        alignment: 'center'
      },
      {
        text: String(alumnoData.total_retrasos || 0).trim(),
        style: 'footerValue',
        alignment: 'center'
      },
      {
        text: String(alumnoData.total_infracciones || 0).trim(),
        style: 'footerValue',
        alignment: 'center'
      }
    );

    const footerNodes: any[] = [];

    footerNodes.push({
      table: {
        widths: allMarksAvailable
          ? ['*', 50, 50, 50, 50, 50]
          : ['*', 60, 60, 60],
        body: [footerHeaderRow, footerValueRow]
      },
      layout: {
        hLineWidth: () => 0.5,
        vLineWidth: () => 0.5,
        hLineColor: () => '#888888',
        vLineColor: () => '#888888',
        fillColor: (rowIndex: number, _node: any, columnIndex: number) => {
          if (rowIndex === 0) return null; // Header colors set inline
          return '#ffffff';
        },
        paddingLeft: () => 6,
        paddingRight: () => 6,
        paddingTop: () => 3,
        paddingBottom: () => 3
      },
      margin: [20, 0, 10, 0]
    });

    // Forzar curso / nota minima text
    if (allMarksAvailable) {
      let footerText = '';
      let footerColor = '#333333';
      if (forzarCurso == 2) {
        footerText = this.translate.instant('ALUMNO_SUPERA_CURSO_FORZADO');
        footerColor = '#333333';
      } else if (forzarCurso == 1) {
        footerText = this.translate.instant('ALUMNO_REPITE_CURSO_FORZADO');
        footerColor = '#000000';
      } else if (notaMinimaNoSuperada) {
        footerText = this.translate.instant('NOTA_MINIMA_NO_ALCANZADA');
        footerColor = '#000000';
      }
      if (footerText) {
        footerNodes.push({
          text: '* ' + this.sanitizeTextForPdf(footerText),
          fontSize: 8,
          italics: true,
          color: footerColor,
          alignment: 'left',
          margin: [20, 5, 10, 0]
        });
      }
    }

    content.push({ stack: footerNodes, unbreakable: true });

    const isRtlMode = this.isRtl();
    const finalContent = isRtlMode ? this.applyRtlToContent(content) : content;

    const docDefinition: any = {
      pageSize: 'A4',
      pageOrientation: 'landscape',
      pageMargins: [30, 25, 30, 25],
      content: finalContent,
      styles: {
        headerInfo: { fontSize: 9, color: '#333333' },
        reportTitle: { fontSize: 14, bold: true, color: '#000000' },
        evalTitle: { fontSize: 11, bold: true, color: '#000000' },
        materiaHeader: { fontSize: 10, bold: true, color: '#333333' },
        temasHeader: { fontSize: 8, bold: true, color: '#444444' },
        tableHeader: { fontSize: 8, bold: true, color: '#333333' },
        tableCell: { fontSize: 8, color: '#333333' },
        tableCellBold: { fontSize: 8, bold: true, color: '#000000' },
        tableCellFail: {
          fontSize: 8,
          bold: true,
          color: '#000000',
          decoration: 'underline'
        },
        footerHeader: { fontSize: 8, bold: true, color: '#333333' },
        footerValue: { fontSize: 10, bold: true, color: '#000000' },
        footerValueBig: { fontSize: 16, bold: true, color: '#000000' },
        checkboxCell: { fontSize: 14, color: '#000000' },
        checkboxChecked: { fontSize: 14, bold: true, color: '#16a34a' },
        checkboxCheckedFail: { fontSize: 14, bold: true, color: '#dc2626' },
        checkboxUnchecked: { fontSize: 14, color: '#999999' },
        checkboxCheckedGray: { fontSize: 14, bold: true, color: '#333333' },
        checkboxCheckedDark: { fontSize: 14, bold: true, color: '#000000' },
        dateFooter: { fontSize: 7, color: '#9ca3af' }
      },
      defaultStyle: {
        font: this.getPdfFont(),
        alignment: isRtlMode ? 'right' : 'left'
      },
      footer: () => ({
        text:
          new Date().toLocaleDateString('es-ES') +
          ' ' +
          new Date().toLocaleTimeString('es-ES', {
            hour: '2-digit',
            minute: '2-digit'
          }),
        style: 'dateFooter',
        alignment: 'right',
        margin: [0, 0, 30, 0]
      })
    };

    (pdfMake as any)
      .createPdf(docDefinition, null, pdfFonts, customVfs)
      .download(
        `boletin_${alumno.nombre?.replace(/\s+/g, '_') || 'alumno'}_${Date.now()}.pdf`
      );
  }

  private formatNumber(value: number, decimals: number): string {
    if (value === null || value === undefined || isNaN(value)) return '0';
    return Number(value).toFixed(decimals);
  }

  private isRtl(): boolean {
    const currentLang =
      this.translate.currentLang || this.translate.defaultLang;
    return currentLang === 'ar';
  }

  private getPdfFont(): string {
    // Always use Amiri to support both Latin and Arabic characters
    return 'Amiri';
  }

  /**
   * Reverse word order while leaving whitespace runs and letters within
   * each word untouched. This is the right level of reordering for the
   * pdfkit + fontkit pipeline: pdfkit splits every string on spaces and
   * shapes each word independently via fontkit. fontkit already reverses
   * glyphs inside each Arabic word (OTLayoutEngine direction='rtl'), so
   * letters render correctly in visual RTL order. What pdfkit does NOT
   * do is reorder the words themselves — they stay in logical order,
   * which an RTL reader perceives as swapped. Pre-reversing word order
   * compensates for that.
   */
  private reverseWordOrder(text: string): string {
    if (!text) return '';
    return text.split(/(\s+)/).reverse().join('');
  }

  /**
   * Walk a pdfmake content tree and (a) reverse word order on every
   * text leaf and (b) mirror hardcoded 'left'/'right' alignments so
   * tables read correctly when the document is RTL. Only invoked when
   * isRtl().
   */
  private applyRtlToContent(node: any): any {
    if (node == null) return node;
    if (typeof node === 'string') return this.reverseWordOrder(node);
    if (Array.isArray(node)) return node.map((n) => this.applyRtlToContent(n));
    if (typeof node !== 'object') return node;

    const out: any = { ...node };
    if (typeof out.text === 'string') {
      out.text = this.reverseWordOrder(out.text);
    } else if (Array.isArray(out.text)) {
      out.text = out.text.map((n: any) => this.applyRtlToContent(n));
    }
    if (Array.isArray(out.stack)) {
      out.stack = out.stack.map((n: any) => this.applyRtlToContent(n));
    }
    if (Array.isArray(out.columns)) {
      // Reverse physical order of columns in RTL so "justify between"
      // layouts (e.g. student info ↔ center info in the header) keep
      // their logical first/last blocks on the correct side of the page.
      // Mirrors CSS flex-direction: row → row-reverse for RTL.
      out.columns = out.columns
        .map((n: any) => this.applyRtlToContent(n))
        .reverse();
    }
    if (Array.isArray(out.ul)) {
      out.ul = out.ul.map((n: any) => this.applyRtlToContent(n));
    }
    if (Array.isArray(out.ol)) {
      out.ol = out.ol.map((n: any) => this.applyRtlToContent(n));
    }
    if (out.table && Array.isArray(out.table.body)) {
      out.table = {
        ...out.table,
        body: out.table.body.map((row: any[]) =>
          row.map((cell) => this.applyRtlToContent(cell))
        )
      };
    }
    if (out.alignment === 'left') out.alignment = 'right';
    else if (out.alignment === 'right') out.alignment = 'left';
    return out;
  }

  /**
   * Sanitize text for PDF to avoid font rendering issues.
   * Removes or replaces characters that Amiri font doesn't support well.
   */
  private sanitizeTextForPdf(text: string | null | undefined): string {
    if (!text) return '';
    // Replace problematic Arabic characters that cause xCoordinate errors
    return String(text)
      .replace(/\u0671/g, '\u0627') // Replace alef wasla with regular alef
      .replace(/[\u200B-\u200D\uFEFF]/g, '') // Remove zero-width characters
      .replace(/\u00A0/g, ' ') // Replace non-breaking space with regular space
      .replace(/[\u064B-\u0652]/g, '') // Remove Arabic diacritics (tashkeel)
      .replace(/\u0670/g, '') // Remove superscript alef
      .replace(/[\uFE70-\uFEFF]/g, (char) => char) // Keep presentation forms but normalize
      .replace(/\u200F/g, '') // Remove right-to-left mark
      .replace(/\u200E/g, ''); // Remove left-to-right mark
  }

  /**
   * Get translated text and sanitize it for PDF
   */
  private getTranslatedText(key: string): string {
    return this.sanitizeTextForPdf(this.translate.instant(key));
  }

  getNotaClass(nota: number): string {
    if (nota >= 9) return 'text-emerald-600 dark:text-emerald-400';
    if (nota >= 7) return 'text-green-600 dark:text-green-400';
    if (nota >= 5) return 'text-yellow-600 dark:text-yellow-400';
    return 'text-red-600 dark:text-red-400';
  }

  getAprobadoClass(aprueba: number): string {
    return aprueba == 1
      ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300'
      : 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300';
  }
}
