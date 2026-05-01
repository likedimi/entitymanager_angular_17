import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  OnInit,
  OnDestroy
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { VexPageLayoutComponent } from 'src/@vex/components/vex-page-layout/vex-page-layout.component';
import { VexPageLayoutHeaderDirective } from 'src/@vex/components/vex-page-layout/vex-page-layout-header.directive';
import { VexPageLayoutContentDirective } from 'src/@vex/components/vex-page-layout/vex-page-layout-content.directive';
import { VexBreadcrumbsComponent } from 'src/@vex/components/vex-breadcrumbs/vex-breadcrumbs.component';
import { fadeInUp400ms } from '@vex/animations/fade-in-up.animation';
import { stagger40ms } from '@vex/animations/stagger.animation';
import { CursoSelectorComponent } from '../../reusables/curso-selector/curso-selector.component';
import { TutorSelectorComponent } from '../../reusables/tutor-selector/tutor-selector.component';
import { AlumnoSelectorComponent } from '../../reusables/alumno-selector/alumno-selector.component';
import { InformesService } from 'src/app/services/api/informes.service';
import { CentroService } from 'src/app/services/api/centro.service';
import { CursoService } from 'src/app/services/api/curso.service';
import { Centro } from 'src/app/dbinterfaces/centro';
import { SpinnerService } from 'src/app/services/other/spinner.service';
import { VexConfigService } from '@vex/config/vex-config.service';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { faFileExcel, faFilePdf } from '@fortawesome/free-solid-svg-icons';
import { Subscription } from 'rxjs';
import Swal from 'sweetalert2';
import * as pdfMake from 'pdfmake/build/pdfmake';
import { vfs as customVfs } from 'src/assets/fonts/vfs_fonts.js';
import * as ExcelJS from 'exceljs';
import { CurrencyService } from 'src/app/services/other/currency.service';
import * as FileSaver from 'file-saver';

// Font map + VFS passed explicitly to every createPdf call to prevent
// informes-asegurados.component.ts from overwriting pdfMake.vfs with
// the default (Roboto-only) VFS and breaking Amiri font loading.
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

interface ReportCard {
  id: string;
  icon: string;
  titleKey: string;
  descriptionKey: string;
  category: 'listados' | 'economicos' | 'academicos' | 'individuales';
  hasPdf: boolean;
  hasExcel: boolean;
  requiresStudent?: boolean;
  requiresClass?: boolean;
  requiresTutor?: boolean;
  enabled: boolean;
}

@Component({
  selector: 'vex-informes-alumnos',
  standalone: true,
  templateUrl: './informes-alumnos.component.html',
  styleUrls: ['./informes-alumnos.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  animations: [fadeInUp400ms, stagger40ms],
  providers: [InformesService, CentroService, CursoService],
  imports: [
    CommonModule,
    MatButtonModule,
    MatIconModule,
    MatCardModule,
    MatTooltipModule,
    MatProgressSpinnerModule,
    TranslateModule,
    VexPageLayoutComponent,
    VexPageLayoutHeaderDirective,
    VexPageLayoutContentDirective,
    VexBreadcrumbsComponent,
    CursoSelectorComponent,
    TutorSelectorComponent,
    AlumnoSelectorComponent,
    FontAwesomeModule
  ]
})
export class InformesAlumnosComponent implements OnInit, OnDestroy {
  faFilePDF = faFilePdf;
  faFileExcel = faFileExcel;

  crumbs: string[] = [];
  selectedCurso: any = null;
  selectedTutor: any = null;
  selectedAlumno: any = null;
  centro: Centro;
  isLoading = false;

  private langChangeSub: Subscription;

  reports: ReportCard[] = [
    {
      id: 'lista-estudiantes',
      icon: 'mat:groups',
      titleKey: 'INFORME_LISTA_ESTUDIANTES',
      descriptionKey: 'INFORME_LISTA_ESTUDIANTES_DESC',
      category: 'listados',
      hasPdf: true,
      hasExcel: true,
      enabled: true
    },
    {
      id: 'listado-clase',
      icon: 'mat:class',
      titleKey: 'INFORME_LISTADO_CLASE',
      descriptionKey: 'INFORME_LISTADO_CLASE_DESC',
      category: 'listados',
      hasPdf: true,
      hasExcel: true,
      enabled: true
    },
    {
      id: 'resumen-matriculas',
      icon: 'mat:assignment',
      titleKey: 'INFORME_RESUMEN_MATRICULAS',
      descriptionKey: 'INFORME_RESUMEN_MATRICULAS_DESC',
      category: 'listados',
      hasPdf: true,
      hasExcel: true,
      enabled: true
    },
    {
      id: 'estado-pagos',
      icon: 'mat:account_balance_wallet',
      titleKey: 'INFORME_ESTADO_PAGOS',
      descriptionKey: 'INFORME_ESTADO_PAGOS_DESC',
      category: 'economicos',
      hasPdf: true,
      hasExcel: true,
      enabled: true
    },
    {
      id: 'historial-pagos',
      icon: 'mat:receipt_long',
      titleKey: 'INFORME_HISTORIAL_PAGOS',
      descriptionKey: 'INFORME_HISTORIAL_PAGOS_DESC',
      category: 'economicos',
      hasPdf: true,
      hasExcel: true,
      requiresTutor: true,
      enabled: true
    },
    {
      id: 'deuda-vencida',
      icon: 'mat:warning',
      titleKey: 'INFORME_DEUDA_VENCIDA',
      descriptionKey: 'INFORME_DEUDA_VENCIDA_DESC',
      category: 'economicos',
      hasPdf: true,
      hasExcel: true,
      enabled: true
    },
    {
      id: 'asistencia',
      icon: 'mat:fact_check',
      titleKey: 'INFORME_ASISTENCIA',
      descriptionKey: 'INFORME_ASISTENCIA_DESC',
      category: 'academicos',
      hasPdf: true,
      hasExcel: true,
      enabled: true
    },
    {
      id: 'estadisticas-asistencia',
      icon: 'mat:bar_chart',
      titleKey: 'INFORME_ESTADISTICAS_ASISTENCIA',
      descriptionKey: 'INFORME_ESTADISTICAS_ASISTENCIA_DESC',
      category: 'academicos',
      hasPdf: true,
      hasExcel: true,
      enabled: true
    },
    {
      id: 'calificaciones',
      icon: 'mat:grade',
      titleKey: 'INFORME_CALIFICACIONES',
      descriptionKey: 'INFORME_CALIFICACIONES_DESC',
      category: 'academicos',
      hasPdf: true,
      hasExcel: true,
      enabled: true
    },
    {
      id: 'boletin-individual',
      icon: 'mat:description',
      titleKey: 'INFORME_BOLETIN_INDIVIDUAL',
      descriptionKey: 'INFORME_BOLETIN_INDIVIDUAL_DESC',
      category: 'individuales',
      hasPdf: true,
      hasExcel: false,
      requiresStudent: true,
      enabled: true
    },
    {
      id: 'certificado-matricula',
      icon: 'mat:verified',
      titleKey: 'INFORME_CERTIFICADO_MATRICULA',
      descriptionKey: 'INFORME_CERTIFICADO_MATRICULA_DESC',
      category: 'individuales',
      hasPdf: true,
      hasExcel: false,
      requiresStudent: true,
      enabled: true
    }
  ];

  constructor(
    private _informesService: InformesService,
    private _centroService: CentroService,
    private _cursoService: CursoService,
    private _spinnerService: SpinnerService,
    private _vexConfigService: VexConfigService,
    private translate: TranslateService,
    private cd: ChangeDetectorRef,
    private _currencyService: CurrencyService
  ) {
    this.setCrumbs();
  }

  ngOnInit(): void {
    this.langChangeSub = this.translate.onLangChange.subscribe(() => {
      this.setCrumbs();
    });
    this.getCentroData();
    this.loadCurrentCourse();
  }

  /**
   * Carga el curso actual (activo en la fecha de hoy) y lo asigna
   * por defecto para que se muestren los datos automáticamente.
   */
  private loadCurrentCourse(): void {
    this._cursoService.getCurrentCursoMatricula().subscribe((res: any) => {
      if (!res?.error && Array.isArray(res?.data) && res.data.length > 0) {
        const curso = res.data[0];
        this.selectedCurso = { id_curso_matricula: curso.id_curso_matricula };
        this.cd.markForCheck();
      }
    });
  }

  ngOnDestroy(): void {
    if (this.langChangeSub) this.langChangeSub.unsubscribe();
  }

  setCrumbs(): void {
    this.crumbs = [
      this.translate.instant('EDUCACION'),
      this.translate.instant('INFORMES')
    ];
  }

  getCentroData(): void {
    this._centroService.getCentroData().subscribe((res: any) => {
      if (!res.error) {
        this.centro = res.data;
        this.cd.markForCheck();
      }
    });
  }

  onCursoSelected(id_curso_matricula: number): void {
    if (id_curso_matricula) {
      this.selectedCurso = { id_curso_matricula };
    } else {
      this.selectedCurso = null;
    }
    this.selectedTutor = null; // Reset tutor when course changes
    this.cd.markForCheck();
  }

  onTutorSelected(id_tutor: number): void {
    this.selectedTutor = id_tutor ? { id_tutor } : null;
    this.cd.markForCheck();
  }

  onAlumnoSelected(id_alumno: number): void {
    this.selectedAlumno = id_alumno ? { id_alumno } : null;
    this.cd.markForCheck();
  }

  /**
   * Formats a number with thousands separator (dot) and decimal separator (comma)
   * Example: 4000 -> "4.000", 1234.56 -> "1.234,56"
   */
  formatNumber(value: number | string, decimals: number = 0): string {
    const num = typeof value === 'string' ? parseFloat(value) : value;
    if (isNaN(num)) return '0';
    return num.toLocaleString('es-ES', {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals
    });
  }

  /**
   * Returns the font for PDF generation
   * Uses Amiri always as it supports both Latin and Arabic characters
   * This is necessary because DB data can contain mixed languages
   */
  getPdfFont(): string {
    return 'Amiri';
  }

  /**
   * Returns whether current language is RTL (Right-to-Left)
   */
  isRtl(): boolean {
    const currentLang =
      this.translate.currentLang || this.translate.defaultLang;
    return currentLang === 'ar';
  }

  /**
   * Returns default PDF document definition with proper font and RTL support
   */
  getDefaultDocDefinition(): any {
    const font = this.getPdfFont();
    const isRtl = this.isRtl();
    return {
      defaultStyle: {
        font: font
      },
      pageOrientation: isRtl ? 'landscape' : 'landscape'
    };
  }

  getReportsByCategory(category: string): ReportCard[] {
    return this.reports.filter((r) => r.category === category);
  }

  canGenerateReport(report: ReportCard): boolean {
    if (!this.selectedCurso) return false;
    return report.enabled;
  }

  generateReport(report: ReportCard, format: 'pdf' | 'excel'): void {
    if (!this.canGenerateReport(report)) {
      Swal.fire({
        icon: 'warning',
        title: this.translate.instant('ATENCION'),
        text: this.translate.instant('SELECCIONE_CURSO_PRIMERO'),
        confirmButtonColor: '#3b82f6'
      });
      return;
    }

    switch (report.id) {
      case 'lista-estudiantes':
        if (format === 'pdf') this.generateListaEstudiantesPDF();
        else this.generateListaEstudiantesExcel();
        break;
      case 'listado-clase':
        if (format === 'pdf') this.generateListadoClasePDF();
        else this.generateListadoClaseExcel();
        break;
      case 'resumen-matriculas':
        if (format === 'pdf') this.generateResumenMatriculasPDF();
        else this.generateResumenMatriculasExcel();
        break;
      case 'estado-pagos':
        if (format === 'pdf') this.generateEstadoPagosPDF();
        else this.generateEstadoPagosExcel();
        break;
      case 'historial-pagos':
        if (!this.selectedTutor) {
          Swal.fire({
            icon: 'warning',
            title: this.translate.instant('ATENCION'),
            text: this.translate.instant('SELECCIONE_TUTOR_PRIMERO'),
            confirmButtonColor: '#3b82f6'
          });
          return;
        }
        if (format === 'pdf') this.generateHistorialPagosPDF();
        else this.generateHistorialPagosExcel();
        break;
      case 'deuda-vencida':
        if (format === 'pdf') this.generateDeudaVencidaPDF();
        else this.generateDeudaVencidaExcel();
        break;
      case 'asistencia':
        if (format === 'pdf') this.generateAsistenciaPDF();
        else this.generateAsistenciaExcel();
        break;
      case 'estadisticas-asistencia':
        if (format === 'pdf') this.generateEstadisticasAsistenciaPDF();
        else this.generateEstadisticasAsistenciaExcel();
        break;
      case 'calificaciones':
        if (format === 'pdf') this.generateCalificacionesPDF();
        else this.generateCalificacionesExcel();
        break;
      case 'certificado-matricula':
        if (!this.selectedAlumno) {
          Swal.fire({
            icon: 'warning',
            title: this.translate.instant('ATENCION'),
            text: this.translate.instant('SELECCIONE_ALUMNO_PRIMERO'),
            confirmButtonColor: '#3b82f6'
          });
          return;
        }
        if (format === 'pdf') this.generateCertificadoMatriculaPDF();
        break;
      case 'boletin-individual':
        if (!this.selectedAlumno) {
          Swal.fire({
            icon: 'warning',
            title: this.translate.instant('ATENCION'),
            text: this.translate.instant('SELECCIONE_ALUMNO_PRIMERO'),
            confirmButtonColor: '#3b82f6'
          });
          return;
        }
        if (format === 'pdf') this.generateBoletinIndividualPDF();
        break;
      default:
        Swal.fire({
          icon: 'info',
          title: this.translate.instant('PROXIMAMENTE'),
          text: this.translate.instant('INFORME_NO_DISPONIBLE'),
          confirmButtonColor: '#3b82f6'
        });
    }
  }

  // ============================================
  //    INFORME: LISTA DE ESTUDIANTES
  // ============================================

  generateListaEstudiantesPDF(): void {
    this._spinnerService.enableSpinner();
    this._informesService
      .getListaEstudiantesMatriculados({
        id_curso_matricula: this.selectedCurso.id_curso_matricula
      })
      .subscribe({
        next: (res: any) => {
          if (!res.error && res.data) {
            const direction = this._vexConfigService.currentDirection;
            if (direction === 'rtl') {
              this.generateListaEstudiantesRTL(res.data);
            } else {
              this.generateListaEstudiantesLTR(res.data);
            }
          } else {
            this._spinnerService.disableSpinner();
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
          this._spinnerService.disableSpinner();
          Swal.fire({
            icon: 'error',
            title: 'Error',
            text: this.translate.instant('ERROR_CONEXION'),
            confirmButtonColor: '#3b82f6'
          });
        }
      });
  }

  private generateListaEstudiantesLTR(response: any): void {
    const data = response.estudiantes || [];
    const resumen = response.resumen || {};
    const porClase = response.porClase || [];

    const tableBody = data.map((alumno: any, index: number) => [
      { text: (index + 1).toString(), style: 'tableCell', alignment: 'center' },
      {
        text: alumno.num_alumno || '-',
        style: 'tableCell',
        alignment: 'center'
      },
      { text: alumno.dni || '-', style: 'tableCell', alignment: 'center' },
      { text: alumno.nombre || '-', style: 'tableCell', alignment: 'left' },
      {
        text: alumno.codigo_nivel || '-',
        style: 'tableCell',
        alignment: 'center'
      },
      { text: alumno.clase || '-', style: 'tableCell', alignment: 'center' },
      { text: alumno.horario || '-', style: 'tableCell', alignment: 'center' },
      {
        text: alumno.tutor_nombre || '-',
        style: 'tableCell',
        alignment: 'left'
      },
      {
        text: alumno.tutor_telefono || '-',
        style: 'tableCell',
        alignment: 'center'
      }
    ]);

    const docDefinition: any = {
      pageOrientation: 'landscape',
      pageMargins: [30, 30, 30, 50],
      content: [
        {
          columns: [
            {
              width: '*',
              stack: [
                {
                  text:
                    this.centro?.nombre_centro +
                    ' ' +
                    (this.centro?.nombre_centro2 || ''),
                  style: 'headerTitle'
                },
                { text: this.centro?.direccion || '', style: 'headerSubtitle' },
                {
                  text: `${this.centro?.cod_post || ''}, ${this.centro?.poblacion || ''}, ${this.centro?.provincia || ''}`,
                  style: 'headerSubtitle'
                },
                {
                  text: `${this.centro?.tel || ''} ${this.centro?.fax ? '• ' + this.centro.fax : ''}`,
                  style: 'headerSubtitle'
                }
              ]
            },
            {
              width: 'auto',
              stack: [
                {
                  text: this.translate.instant('INFORME_LISTA_ESTUDIANTES'),
                  style: 'reportTitle',
                  alignment: 'right'
                },
                {
                  text:
                    this.translate.instant('CURSO') +
                    ': ' +
                    (resumen?.curso_codigo || data[0]?.curso_codigo || ''),
                  style: 'reportSubtitle',
                  alignment: 'right'
                }
              ]
            }
          ],
          columnGap: 20
        },
        {
          canvas: [
            {
              type: 'line',
              x1: 0,
              y1: 10,
              x2: 782,
              y2: 10,
              lineWidth: 1,
              lineColor: '#cccccc'
            }
          ]
        },
        { text: '', margin: [0, 15, 0, 0] },
        {
          table: {
            headerRows: 1,
            widths: [25, 45, 65, '*', 40, 45, 70, '*', 70],
            body: [
              [
                { text: '#', style: 'tableHeader', alignment: 'center' },
                {
                  text: this.translate.instant('CODIGO'),
                  style: 'tableHeader',
                  alignment: 'center'
                },
                {
                  text: this.translate.instant('NUM_DOC'),
                  style: 'tableHeader',
                  alignment: 'center'
                },
                {
                  text: this.translate.instant('NOMBRE'),
                  style: 'tableHeader',
                  alignment: 'left'
                },
                {
                  text: this.translate.instant('NIVEL'),
                  style: 'tableHeader',
                  alignment: 'center'
                },
                {
                  text: this.translate.instant('CLASE'),
                  style: 'tableHeader',
                  alignment: 'center'
                },
                {
                  text: this.translate.instant('HORARIO'),
                  style: 'tableHeader',
                  alignment: 'center'
                },
                {
                  text: this.translate.instant('TUTOR'),
                  style: 'tableHeader',
                  alignment: 'left'
                },
                {
                  text: this.translate.instant('TELEFONO'),
                  style: 'tableHeader',
                  alignment: 'center'
                }
              ],
              ...tableBody
            ]
          },
          layout: {
            fillColor: (rowIndex: number) =>
              rowIndex === 0
                ? '#e0e0e0'
                : rowIndex % 2 === 0
                  ? '#f5f5f5'
                  : null,
            hLineWidth: () => 0.5,
            vLineWidth: () => 0.5,
            hLineColor: () => '#cccccc',
            vLineColor: () => '#cccccc',
            paddingLeft: () => 6,
            paddingRight: () => 6,
            paddingTop: () => 5,
            paddingBottom: () => 5
          }
        },
        { text: '', margin: [0, 15, 0, 0] },
        {
          text: this.translate.instant('RESUMEN'),
          style: 'sectionTitle',
          margin: [0, 0, 0, 8]
        },
        {
          columns: [
            {
              width: '25%',
              stack: [
                {
                  text: this.translate.instant('TOTAL_ESTUDIANTES'),
                  style: 'summaryLabel'
                },
                {
                  text: (resumen?.total_estudiantes || data.length).toString(),
                  style: 'summaryValue'
                }
              ],
              alignment: 'center'
            },
            {
              width: '25%',
              stack: [
                {
                  text: this.translate.instant('TOTAL_CLASES'),
                  style: 'summaryLabel'
                },
                {
                  text: (resumen?.total_clases || porClase.length).toString(),
                  style: 'summaryValue'
                }
              ],
              alignment: 'center'
            },
            {
              width: '25%',
              stack: [
                {
                  text: this.translate.instant('MASCULINO'),
                  style: 'summaryLabel'
                },
                {
                  text: (resumen?.total_masculino || 0).toString(),
                  style: 'summaryValue'
                }
              ],
              alignment: 'center'
            },
            {
              width: '25%',
              stack: [
                {
                  text: this.translate.instant('FEMENINO'),
                  style: 'summaryLabel'
                },
                {
                  text: (resumen?.total_femenino || 0).toString(),
                  style: 'summaryValue'
                }
              ],
              alignment: 'center'
            }
          ]
        },
        { text: '', margin: [0, 10, 0, 0] },
        porClase.length > 0
          ? {
              text: this.translate.instant('DISTRIBUCION_POR_CLASE'),
              style: 'sectionTitle',
              margin: [0, 5, 0, 8]
            }
          : {},
        porClase.length > 0
          ? {
              table: {
                headerRows: 1,
                widths: Array(porClase.length).fill('*'),
                body: [
                  porClase.map((c: any) => ({
                    text: c.clase,
                    style: 'miniTableHeader',
                    alignment: 'center'
                  })),
                  porClase.map((c: any) => ({
                    text: c.cantidad.toString(),
                    style: 'miniTableCell',
                    alignment: 'center'
                  }))
                ]
              },
              layout: {
                fillColor: (rowIndex: number) =>
                  rowIndex === 0 ? '#e0e0e0' : null,
                hLineWidth: () => 0.5,
                vLineWidth: () => 0.5,
                hLineColor: () => '#cccccc',
                vLineColor: () => '#cccccc'
              }
            }
          : {}
      ],
      styles: {
        headerTitle: {
          fontSize: 14,
          bold: true,
          color: '#000000',
          margin: [0, 0, 0, 2]
        },
        headerSubtitle: { fontSize: 9, color: '#555555', margin: [0, 0, 0, 1] },
        reportTitle: {
          fontSize: 16,
          bold: true,
          color: '#000000',
          margin: [0, 0, 0, 5]
        },
        reportSubtitle: { fontSize: 10, color: '#444444' },
        tableHeader: {
          fontSize: 9,
          bold: true,
          color: '#000000',
          margin: [0, 3, 0, 3]
        },
        tableCell: { fontSize: 8, color: '#333333' },
        totalText: { fontSize: 10, bold: true, color: '#000000' },
        sectionTitle: { fontSize: 11, bold: true, color: '#000000' },
        summaryLabel: { fontSize: 8, color: '#555555', margin: [0, 0, 0, 2] },
        summaryValue: { fontSize: 14, bold: true, color: '#000000' },
        miniTableHeader: { fontSize: 8, bold: true, color: '#000000' },
        miniTableCell: { fontSize: 9, color: '#333333' }
      },
      footer: (currentPage: number, pageCount: number) => ({
        columns: [
          {
            text: new Date().toLocaleString(),
            style: 'footerText',
            alignment: 'left',
            margin: [30, 0, 0, 0]
          },
          {
            text: `${this.translate.instant('PAGINA')} ${currentPage} / ${pageCount}`,
            style: 'footerText',
            alignment: 'right',
            margin: [0, 0, 30, 0]
          }
        ],
        margin: [0, 10, 0, 0]
      }),
      defaultStyle: { font: this.getPdfFont() }
    };

    (pdfMake as any)
      .createPdf(docDefinition, null, pdfFonts, customVfs)
      .download(`lista_estudiantes_${Date.now()}.pdf`);
    this._spinnerService.disableSpinner();
  }

  private generateListaEstudiantesRTL(response: any): void {
    const data = response.estudiantes || [];
    const resumen = response.resumen || {};
    const porClase = response.porClase || [];

    const tableBody = data.map((alumno: any, index: number) => [
      {
        text: alumno.tutor_telefono || '-',
        style: 'tableCell',
        alignment: 'center'
      },
      {
        text: alumno.tutor_nombre || '-',
        style: 'tableCell',
        alignment: 'right'
      },
      { text: alumno.horario || '-', style: 'tableCell', alignment: 'center' },
      { text: alumno.clase || '-', style: 'tableCell', alignment: 'center' },
      {
        text: alumno.codigo_nivel || '-',
        style: 'tableCell',
        alignment: 'center'
      },
      { text: alumno.nombre || '-', style: 'tableCell', alignment: 'right' },
      { text: alumno.dni || '-', style: 'tableCell', alignment: 'center' },
      {
        text: alumno.num_alumno || '-',
        style: 'tableCell',
        alignment: 'center'
      },
      { text: (index + 1).toString(), style: 'tableCell', alignment: 'center' }
    ]);

    const content: any[] = [
        {
          columns: [
            {
              width: 'auto',
              stack: [
                {
                  text: this.translate.instant('INFORME_LISTA_ESTUDIANTES'),
                  style: 'reportTitle',
                  alignment: 'left',
                  font: 'Amiri'
                },
                {
                  text:
                    this.translate.instant('CURSO') +
                    ': ' +
                    (resumen?.curso_codigo || data[0]?.curso_codigo || ''),
                  style: 'reportSubtitle',
                  alignment: 'left',
                  font: 'Amiri'
                }
              ]
            },
            {
              width: '*',
              stack: [
                {
                  text:
                    this.centro?.nombre_centro +
                    ' ' +
                    (this.centro?.nombre_centro2 || ''),
                  style: 'headerTitle',
                  alignment: 'right',
                  font: 'Amiri'
                },
                {
                  text: this.centro?.direccion || '',
                  style: 'headerSubtitle',
                  alignment: 'right',
                  font: 'Amiri'
                },
                {
                  text: `${this.centro?.cod_post || ''}, ${this.centro?.poblacion || ''}, ${this.centro?.provincia || ''}`,
                  style: 'headerSubtitle',
                  alignment: 'right',
                  font: 'Amiri'
                },
                {
                  text: `${this.centro?.tel || ''} ${this.centro?.fax ? '• ' + this.centro.fax : ''}`,
                  style: 'headerSubtitle',
                  alignment: 'right',
                  font: 'Amiri'
                }
              ]
            }
          ],
          columnGap: 20
        },
        {
          canvas: [
            {
              type: 'line',
              x1: 0,
              y1: 10,
              x2: 782,
              y2: 10,
              lineWidth: 1,
              lineColor: '#cccccc'
            }
          ]
        },
        { text: '', margin: [0, 15, 0, 0] },
        {
          table: {
            headerRows: 1,
            widths: [70, '*', 70, 45, 40, '*', 65, 45, 25],
            body: [
              [
                {
                  text: this.translate.instant('TELEFONO'),
                  style: 'tableHeader',
                  alignment: 'center',
                  font: 'Amiri'
                },
                {
                  text: this.translate.instant('TUTOR'),
                  style: 'tableHeader',
                  alignment: 'right',
                  font: 'Amiri'
                },
                {
                  text: this.translate.instant('HORARIO'),
                  style: 'tableHeader',
                  alignment: 'center',
                  font: 'Amiri'
                },
                {
                  text: this.translate.instant('CLASE'),
                  style: 'tableHeader',
                  alignment: 'center',
                  font: 'Amiri'
                },
                {
                  text: this.translate.instant('NIVEL'),
                  style: 'tableHeader',
                  alignment: 'center',
                  font: 'Amiri'
                },
                {
                  text: this.translate.instant('NOMBRE'),
                  style: 'tableHeader',
                  alignment: 'right',
                  font: 'Amiri'
                },
                {
                  text: this.translate.instant('NUM_DOC'),
                  style: 'tableHeader',
                  alignment: 'center',
                  font: 'Amiri'
                },
                {
                  text: this.translate.instant('CODIGO'),
                  style: 'tableHeader',
                  alignment: 'center',
                  font: 'Amiri'
                },
                {
                  text: '#',
                  style: 'tableHeader',
                  alignment: 'center',
                  font: 'Amiri'
                }
              ],
              ...tableBody
            ]
          },
          layout: {
            fillColor: (rowIndex: number) =>
              rowIndex === 0
                ? '#e0e0e0'
                : rowIndex % 2 === 0
                  ? '#f5f5f5'
                  : null,
            hLineWidth: () => 0.5,
            vLineWidth: () => 0.5,
            hLineColor: () => '#cccccc',
            vLineColor: () => '#cccccc',
            paddingLeft: () => 6,
            paddingRight: () => 6,
            paddingTop: () => 5,
            paddingBottom: () => 5
          }
        },
        { text: '', margin: [0, 15, 0, 0] },
        {
          text: this.translate.instant('RESUMEN'),
          style: 'sectionTitle',
          alignment: 'right',
          margin: [0, 0, 0, 8],
          font: 'Amiri'
        },
        {
          columns: [
            {
              width: '25%',
              stack: [
                {
                  text: this.translate.instant('FEMENINO'),
                  style: 'summaryLabel',
                  alignment: 'center',
                  font: 'Amiri'
                },
                {
                  text: (resumen?.total_femenino || 0).toString(),
                  style: 'summaryValue',
                  alignment: 'center'
                }
              ]
            },
            {
              width: '25%',
              stack: [
                {
                  text: this.translate.instant('MASCULINO'),
                  style: 'summaryLabel',
                  alignment: 'center',
                  font: 'Amiri'
                },
                {
                  text: (resumen?.total_masculino || 0).toString(),
                  style: 'summaryValue',
                  alignment: 'center'
                }
              ]
            },
            {
              width: '25%',
              stack: [
                {
                  text: this.translate.instant('TOTAL_CLASES'),
                  style: 'summaryLabel',
                  alignment: 'center',
                  font: 'Amiri'
                },
                {
                  text: (resumen?.total_clases || porClase.length).toString(),
                  style: 'summaryValue',
                  alignment: 'center'
                }
              ]
            },
            {
              width: '25%',
              stack: [
                {
                  text: this.translate.instant('TOTAL_ESTUDIANTES'),
                  style: 'summaryLabel',
                  alignment: 'center',
                  font: 'Amiri'
                },
                {
                  text: (resumen?.total_estudiantes || data.length).toString(),
                  style: 'summaryValue',
                  alignment: 'center'
                }
              ]
            }
          ]
        }
    ];
    const finalContent = this.applyRtlToContent(content);

    const docDefinition: any = {
      pageOrientation: 'landscape',
      pageMargins: [30, 30, 30, 50],
      content: finalContent,
      styles: {
        headerTitle: {
          fontSize: 14,
          bold: true,
          color: '#000000',
          margin: [0, 0, 0, 2]
        },
        headerSubtitle: { fontSize: 9, color: '#555555', margin: [0, 0, 0, 1] },
        reportTitle: {
          fontSize: 16,
          bold: true,
          color: '#000000',
          margin: [0, 0, 0, 5]
        },
        reportSubtitle: { fontSize: 10, color: '#444444' },
        tableHeader: {
          fontSize: 9,
          bold: true,
          color: '#000000',
          margin: [0, 3, 0, 3]
        },
        tableCell: { fontSize: 8, color: '#333333' },
        totalText: { fontSize: 10, bold: true, color: '#000000' },
        sectionTitle: { fontSize: 11, bold: true, color: '#000000' },
        summaryLabel: { fontSize: 8, color: '#555555', margin: [0, 0, 0, 2] },
        summaryValue: { fontSize: 14, bold: true, color: '#000000' }
      },
      footer: (currentPage: number, pageCount: number) => ({
        columns: [
          {
            text: `${this.translate.instant('PAGINA')} ${currentPage} / ${pageCount}`,
            style: 'footerText',
            alignment: 'left',
            margin: [30, 0, 0, 0],
            font: 'Amiri'
          },
          {
            text: new Date().toLocaleString(),
            style: 'footerText',
            alignment: 'right',
            margin: [0, 0, 30, 0],
            font: 'Amiri'
          }
        ],
        margin: [0, 10, 0, 0]
      }),
      defaultStyle: { font: this.getPdfFont(), alignment: 'right' }
    };

    (pdfMake as any)
      .createPdf(docDefinition, null, pdfFonts, customVfs)
      .download(`lista_estudiantes_${Date.now()}.pdf`);
    this._spinnerService.disableSpinner();
  }

  async generateListaEstudiantesExcel(): Promise<void> {
    this._spinnerService.enableSpinner();

    this._informesService
      .getListaEstudiantesMatriculados({
        id_curso_matricula: this.selectedCurso.id_curso_matricula
      })
      .subscribe({
        next: async (res: any) => {
          if (!res.error && res.data) {
            await this.createListaEstudiantesExcel(res.data);
          } else {
            this._spinnerService.disableSpinner();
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
          this._spinnerService.disableSpinner();
          Swal.fire({
            icon: 'error',
            title: 'Error',
            text: this.translate.instant('ERROR_CONEXION'),
            confirmButtonColor: '#3b82f6'
          });
        }
      });
  }

  private async createListaEstudiantesExcel(response: any): Promise<void> {
    const data = response.estudiantes || [];
    const resumen = response.resumen || {};
    const porClase = response.porClase || [];

    const workbook = new ExcelJS.Workbook();
    workbook.creator = this.centro?.nombre_centro || 'Sistema';
    workbook.created = new Date();

    const worksheet = workbook.addWorksheet(
      this.translate.instant('LISTA_ESTUDIANTES'),
      {
        pageSetup: { orientation: 'landscape', fitToPage: true }
      }
    );

    // Header row with center info
    worksheet.mergeCells('A1:I1');
    const titleCell = worksheet.getCell('A1');
    titleCell.value =
      this.centro?.nombre_centro + ' ' + (this.centro?.nombre_centro2 || '');
    titleCell.font = { bold: true, size: 14, color: { argb: '000000' } };
    titleCell.alignment = { horizontal: 'center', vertical: 'middle' };

    worksheet.mergeCells('A2:I2');
    const subtitleCell = worksheet.getCell('A2');
    subtitleCell.value = `${this.translate.instant('INFORME_LISTA_ESTUDIANTES')} - ${this.translate.instant('CURSO')}: ${resumen?.curso_codigo || data[0]?.curso_codigo || ''}`;
    subtitleCell.font = { bold: true, size: 12, color: { argb: '444444' } };
    subtitleCell.alignment = { horizontal: 'center', vertical: 'middle' };

    worksheet.addRow([]);

    // Column headers
    const headers = [
      '#',
      this.translate.instant('CODIGO'),
      this.translate.instant('NUM_DOC'),
      this.translate.instant('NOMBRE'),
      this.translate.instant('NIVEL'),
      this.translate.instant('CLASE'),
      this.translate.instant('HORARIO'),
      this.translate.instant('TUTOR'),
      this.translate.instant('TELEFONO')
    ];

    const headerRow = worksheet.addRow(headers);
    headerRow.eachCell((cell) => {
      cell.font = { bold: true, color: { argb: '000000' } };
      cell.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'E0E0E0' }
      };
      cell.alignment = { horizontal: 'center', vertical: 'middle' };
      cell.border = {
        top: { style: 'thin', color: { argb: 'CCCCCC' } },
        bottom: { style: 'thin', color: { argb: 'CCCCCC' } },
        left: { style: 'thin', color: { argb: 'CCCCCC' } },
        right: { style: 'thin', color: { argb: 'CCCCCC' } }
      };
    });

    // Data rows
    data.forEach((alumno: any, index: number) => {
      const row = worksheet.addRow([
        index + 1,
        alumno.num_alumno || '-',
        alumno.dni || '-',
        alumno.nombre || '-',
        alumno.codigo_nivel || '-',
        alumno.clase || '-',
        alumno.horario || '-',
        alumno.tutor_nombre || '-',
        alumno.tutor_telefono || '-'
      ]);

      const fillColor = index % 2 === 0 ? 'F5F5F5' : 'FFFFFF';
      row.eachCell((cell, colNumber) => {
        cell.fill = {
          type: 'pattern',
          pattern: 'solid',
          fgColor: { argb: fillColor }
        };
        cell.border = {
          top: { style: 'thin', color: { argb: 'CCCCCC' } },
          bottom: { style: 'thin', color: { argb: 'CCCCCC' } },
          left: { style: 'thin', color: { argb: 'CCCCCC' } },
          right: { style: 'thin', color: { argb: 'CCCCCC' } }
        };
        cell.alignment = {
          horizontal: colNumber === 4 || colNumber === 8 ? 'left' : 'center',
          vertical: 'middle'
        };
      });
    });

    // Summary section
    worksheet.addRow([]);
    worksheet.addRow([]);
    const summaryTitleRow = worksheet.addRow([
      this.translate.instant('RESUMEN')
    ]);
    summaryTitleRow.getCell(1).font = {
      bold: true,
      size: 12,
      color: { argb: '000000' }
    };

    worksheet.addRow([]);
    const summaryHeaderRow = worksheet.addRow([
      this.translate.instant('TOTAL_ESTUDIANTES'),
      this.translate.instant('TOTAL_CLASES'),
      this.translate.instant('MASCULINO'),
      this.translate.instant('FEMENINO')
    ]);
    summaryHeaderRow.eachCell((cell) => {
      cell.font = { bold: true, color: { argb: '555555' } };
      cell.alignment = { horizontal: 'center' };
    });

    const summaryDataRow = worksheet.addRow([
      resumen?.total_estudiantes || data.length,
      resumen?.total_clases || porClase.length,
      resumen?.total_masculino || 0,
      resumen?.total_femenino || 0
    ]);
    summaryDataRow.eachCell((cell) => {
      cell.font = { bold: true, size: 14, color: { argb: '000000' } };
      cell.alignment = { horizontal: 'center' };
    });

    // Distribution by class
    if (porClase.length > 0) {
      worksheet.addRow([]);
      worksheet.addRow([]);
      const distTitleRow = worksheet.addRow([
        this.translate.instant('DISTRIBUCION_POR_CLASE')
      ]);
      distTitleRow.getCell(1).font = {
        bold: true,
        size: 12,
        color: { argb: '000000' }
      };

      worksheet.addRow([]);
      const classHeaderRow = worksheet.addRow(
        porClase.map((c: any) => c.clase)
      );
      classHeaderRow.eachCell((cell) => {
        cell.font = { bold: true, color: { argb: '000000' } };
        cell.fill = {
          type: 'pattern',
          pattern: 'solid',
          fgColor: { argb: 'E0E0E0' }
        };
        cell.alignment = { horizontal: 'center' };
        cell.border = {
          top: { style: 'thin', color: { argb: 'CCCCCC' } },
          bottom: { style: 'thin', color: { argb: 'CCCCCC' } },
          left: { style: 'thin', color: { argb: 'CCCCCC' } },
          right: { style: 'thin', color: { argb: 'CCCCCC' } }
        };
      });

      const classDataRow = worksheet.addRow(
        porClase.map((c: any) => c.cantidad)
      );
      classDataRow.eachCell((cell) => {
        cell.font = { color: { argb: '333333' } };
        cell.alignment = { horizontal: 'center' };
        cell.border = {
          top: { style: 'thin', color: { argb: 'CCCCCC' } },
          bottom: { style: 'thin', color: { argb: 'CCCCCC' } },
          left: { style: 'thin', color: { argb: 'CCCCCC' } },
          right: { style: 'thin', color: { argb: 'CCCCCC' } }
        };
      });
    }

    // Column widths
    worksheet.columns = [
      { width: 6 },
      { width: 12 },
      { width: 15 },
      { width: 35 },
      { width: 10 },
      { width: 10 },
      { width: 16 },
      { width: 28 },
      { width: 14 }
    ];

    // Generate file
    const buffer = await workbook.xlsx.writeBuffer();
    const blob = new Blob([buffer], {
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    });
    FileSaver.saveAs(blob, `lista_estudiantes_${Date.now()}.xlsx`);
    this._spinnerService.disableSpinner();
  }

  // ============================================
  //    INFORME: LISTADO DE CLASES DETALLADO
  // ============================================

  generateListadoClasePDF(): void {
    this._spinnerService.enableSpinner();
    this._informesService
      .getListadoClasesDetallado({
        id_curso_matricula: this.selectedCurso.id_curso_matricula
      })
      .subscribe({
        next: (res: any) => {
          if (!res.error && res.data) {
            this.generateListadoClaseLTR(res.data);
          } else {
            this._spinnerService.disableSpinner();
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
          this._spinnerService.disableSpinner();
          Swal.fire({
            icon: 'error',
            title: 'Error',
            text: this.translate.instant('ERROR_CONEXION'),
            confirmButtonColor: '#3b82f6'
          });
        }
      });
  }

  private generateListadoClaseLTR(response: any): void {
    const clases = response.clases || [];
    const resumen = response.resumen || {};
    const porNivel = response.porNivel || [];
    const distribucionGenero = response.distribucionGenero || [];

    // Build content for each class with its students
    const clasesContent: any[] = [];

    clases.forEach((clase: any, claseIndex: number) => {
      // Class header
      clasesContent.push({
        text: `${clase.clase_codigo} - ${clase.nivel_nombre || clase.nivel_codigo || 'Sin nivel'}`,
        style: 'classTitle',
        margin: [0, claseIndex > 0 ? 20 : 0, 0, 5]
      });

      // Class info row
      clasesContent.push({
        columns: [
          {
            text: `${this.translate.instant('HORARIO')}: ${clase.horario || '-'}`,
            style: 'classInfo',
            width: 'auto'
          },
          {
            text: `${this.translate.instant('SALA')}: ${clase.sala || '-'}`,
            style: 'classInfo',
            width: 'auto'
          },
          {
            text: `${this.translate.instant('ALUMNOS')}: ${clase.total_alumnos}/${clase.capacidad || '-'}`,
            style: 'classInfo',
            width: 'auto'
          },
          {
            text: `${this.translate.instant('OCUPACION')}: ${clase.ocupacion?.toFixed(2) || 0}%`,
            style: 'classInfo',
            width: 'auto'
          }
        ],
        columnGap: 20,
        margin: [0, 0, 0, 8]
      });

      // Students table for this class
      if (clase.alumnos && clase.alumnos.length > 0) {
        const studentRows = clase.alumnos.map((alumno: any, idx: number) => [
          {
            text: (idx + 1).toString(),
            style: 'tableCell',
            alignment: 'center'
          },
          {
            text: alumno.alumno_codigo || '-',
            style: 'tableCell',
            alignment: 'center'
          },
          {
            text: `${alumno.apellido1 || ''} ${alumno.apellido2 || ''}, ${alumno.nombre || ''}`.trim(),
            style: 'tableCell'
          },
          {
            text: alumno.sexo === 'M' ? 'M' : 'F',
            style: 'tableCell',
            alignment: 'center'
          }
        ]);

        clasesContent.push({
          table: {
            headerRows: 1,
            widths: [25, 60, '*', 30],
            body: [
              [
                { text: '#', style: 'tableHeader', alignment: 'center' },
                {
                  text: this.translate.instant('CODIGO'),
                  style: 'tableHeader',
                  alignment: 'center'
                },
                {
                  text: this.translate.instant('NOMBRE_COMPLETO'),
                  style: 'tableHeader'
                },
                {
                  text: this.translate.instant('SEXO'),
                  style: 'tableHeader',
                  alignment: 'center'
                }
              ],
              ...studentRows
            ]
          },
          layout: {
            fillColor: (rowIndex: number) =>
              rowIndex === 0
                ? '#e0e0e0'
                : rowIndex % 2 === 0
                  ? '#f5f5f5'
                  : null,
            hLineWidth: () => 0.5,
            vLineWidth: () => 0.5,
            hLineColor: () => '#cccccc',
            vLineColor: () => '#cccccc',
            paddingLeft: () => 6,
            paddingRight: () => 6,
            paddingTop: () => 4,
            paddingBottom: () => 4
          }
        });

        // Class subtotals
        clasesContent.push({
          columns: [
            {
              text: `${this.translate.instant('MASCULINO')}: ${clase.masculino}`,
              style: 'subtotal',
              width: 'auto'
            },
            {
              text: `${this.translate.instant('FEMENINO')}: ${clase.femenino}`,
              style: 'subtotal',
              width: 'auto'
            },
            {
              text: `${this.translate.instant('TOTAL')}: ${clase.total_alumnos}`,
              style: 'subtotal',
              width: 'auto'
            }
          ],
          columnGap: 30,
          margin: [0, 5, 0, 0]
        });
      } else {
        clasesContent.push({
          text: this.translate.instant('SIN_ALUMNOS'),
          style: 'noData',
          margin: [0, 5, 0, 0]
        });
      }
    });

    // Summary by level chart (horizontal bars)
    const nivelChartRows = porNivel.map((n: any) => {
      const maxAlumnos = Math.max(
        ...porNivel.map((x: any) => Number(x.total_alumnos) || 0),
        1
      );
      const barWidth = Math.min(
        ((Number(n.total_alumnos) || 0) / maxAlumnos) * 150,
        150
      );
      return [
        {
          text: n.nivel_codigo || 'Sin nivel',
          style: 'chartLabel',
          alignment: 'right'
        },
        {
          canvas: [
            { type: 'rect', x: 0, y: 2, w: barWidth, h: 12, color: '#666666' },
            {
              type: 'rect',
              x: 0,
              y: 2,
              w: 150,
              h: 12,
              lineWidth: 0.5,
              lineColor: '#cccccc'
            }
          ]
        },
        {
          text: `${n.total_alumnos} alumnos (${n.total_clases} clases)`,
          style: 'chartValue',
          alignment: 'left'
        }
      ];
    });

    // Gender distribution chart
    const totalGenero =
      distribucionGenero.reduce(
        (sum: number, g: any) => sum + Number(g.total),
        0
      ) || 1;
    const generoChartRows = distribucionGenero.map((g: any) => {
      const pct = ((Number(g.total) / totalGenero) * 100).toFixed(2);
      const barWidth = (Number(g.total) / totalGenero) * 150;
      return [
        {
          text: this.translate.instant(g.genero),
          style: 'chartLabel',
          alignment: 'right'
        },
        {
          canvas: [
            {
              type: 'rect',
              x: 0,
              y: 2,
              w: barWidth,
              h: 12,
              color: g.genero === 'MASCULINO' ? '#555555' : '#999999'
            },
            {
              type: 'rect',
              x: 0,
              y: 2,
              w: 150,
              h: 12,
              lineWidth: 0.5,
              lineColor: '#cccccc'
            }
          ]
        },
        { text: `${g.total} (${pct}%)`, style: 'chartValue', alignment: 'left' }
      ];
    });

    const docDefinition: any = {
      pageOrientation: 'portrait',
      pageMargins: [30, 30, 30, 50],
      content: [
        // Header
        {
          columns: [
            {
              width: '*',
              stack: [
                {
                  text:
                    this.centro?.nombre_centro +
                    ' ' +
                    (this.centro?.nombre_centro2 || ''),
                  style: 'headerTitle'
                },
                { text: this.centro?.direccion || '', style: 'headerSubtitle' },
                {
                  text: `${this.centro?.cod_post || ''}, ${this.centro?.poblacion || ''}, ${this.centro?.provincia || ''}`,
                  style: 'headerSubtitle'
                }
              ]
            },
            {
              width: 'auto',
              stack: [
                {
                  text: this.translate.instant('INFORME_LISTADO_CLASE'),
                  style: 'reportTitle',
                  alignment: 'right'
                },
                {
                  text:
                    this.translate.instant('CURSO') +
                    ': ' +
                    (resumen?.curso_codigo || ''),
                  style: 'reportSubtitle',
                  alignment: 'right'
                }
              ]
            }
          ],
          columnGap: 20
        },
        {
          canvas: [
            {
              type: 'line',
              x1: 0,
              y1: 10,
              x2: 535,
              y2: 10,
              lineWidth: 1,
              lineColor: '#cccccc'
            }
          ]
        },
        { text: '', margin: [0, 10, 0, 0] },

        // Global summary
        {
          text: this.translate.instant('RESUMEN_GENERAL'),
          style: 'sectionTitle',
          margin: [0, 0, 0, 10]
        },
        {
          columns: [
            {
              width: '25%',
              stack: [
                {
                  text: this.translate.instant('TOTAL_CLASES'),
                  style: 'summaryLabel'
                },
                {
                  text: resumen.total_clases?.toString() || '0',
                  style: 'summaryValue'
                }
              ],
              alignment: 'center'
            },
            {
              width: '25%',
              stack: [
                {
                  text: this.translate.instant('TOTAL_ALUMNOS'),
                  style: 'summaryLabel'
                },
                {
                  text: resumen.total_alumnos?.toString() || '0',
                  style: 'summaryValue'
                }
              ],
              alignment: 'center'
            },
            {
              width: '25%',
              stack: [
                {
                  text: this.translate.instant('MASCULINO'),
                  style: 'summaryLabel'
                },
                {
                  text: resumen.total_masculino?.toString() || '0',
                  style: 'summaryValue'
                }
              ],
              alignment: 'center'
            },
            {
              width: '25%',
              stack: [
                {
                  text: this.translate.instant('FEMENINO'),
                  style: 'summaryLabel'
                },
                {
                  text: resumen.total_femenino?.toString() || '0',
                  style: 'summaryValue'
                }
              ],
              alignment: 'center'
            }
          ]
        },
        { text: '', margin: [0, 15, 0, 0] },

        // Distribution by level
        {
          text: this.translate.instant('DISTRIBUCION_POR_NIVEL'),
          style: 'sectionTitle',
          margin: [0, 0, 0, 10]
        },
        {
          table: {
            widths: [80, 160, 'auto'],
            body: nivelChartRows
          },
          layout: 'noBorders'
        },
        { text: '', margin: [0, 15, 0, 0] },

        // Gender distribution
        {
          text: this.translate.instant('DISTRIBUCION_POR_GENERO'),
          style: 'sectionTitle',
          margin: [0, 0, 0, 10]
        },
        {
          table: {
            widths: [80, 160, 'auto'],
            body: generoChartRows
          },
          layout: 'noBorders'
        },
        { text: '', margin: [0, 20, 0, 0] },

        // Classes with students
        {
          text: this.translate.instant('DETALLE_POR_CLASE'),
          style: 'sectionTitle',
          margin: [0, 0, 0, 10]
        },
        ...clasesContent
      ],
      styles: {
        headerTitle: {
          fontSize: 14,
          bold: true,
          color: '#000000',
          margin: [0, 0, 0, 2]
        },
        headerSubtitle: { fontSize: 9, color: '#555555', margin: [0, 0, 0, 1] },
        reportTitle: {
          fontSize: 16,
          bold: true,
          color: '#000000',
          margin: [0, 0, 0, 5]
        },
        reportSubtitle: { fontSize: 10, color: '#444444' },
        sectionTitle: { fontSize: 12, bold: true, color: '#000000' },
        classTitle: {
          fontSize: 11,
          bold: true,
          color: '#333333',
          fillColor: '#f0f0f0'
        },
        classInfo: { fontSize: 8, color: '#555555' },
        tableHeader: {
          fontSize: 8,
          bold: true,
          color: '#000000',
          margin: [0, 3, 0, 3]
        },
        tableCell: { fontSize: 8, color: '#333333' },
        summaryLabel: { fontSize: 8, color: '#555555', margin: [0, 0, 0, 2] },
        summaryValue: { fontSize: 14, bold: true, color: '#000000' },
        subtotal: { fontSize: 8, color: '#555555', italics: true },
        noData: { fontSize: 8, color: '#888888', italics: true },
        chartLabel: { fontSize: 9, color: '#333333' },
        chartValue: { fontSize: 9, color: '#555555' }
      },
      footer: (currentPage: number, pageCount: number) => ({
        columns: [
          {
            text: new Date().toLocaleString(),
            style: 'footerText',
            alignment: 'left',
            margin: [30, 0, 0, 0]
          },
          {
            text: `${this.translate.instant('PAGINA')} ${currentPage} / ${pageCount}`,
            style: 'footerText',
            alignment: 'right',
            margin: [0, 0, 30, 0]
          }
        ],
        margin: [0, 10, 0, 0]
      }),
      defaultStyle: { font: this.getPdfFont() }
    };

    this.finalizeDocForRtl(docDefinition);

    (pdfMake as any)
      .createPdf(docDefinition, null, pdfFonts, customVfs)
      .download(`listado_clases_${Date.now()}.pdf`);
    this._spinnerService.disableSpinner();
  }

  async generateListadoClaseExcel(): Promise<void> {
    this._spinnerService.enableSpinner();

    this._informesService
      .getListadoClasesDetallado({
        id_curso_matricula: this.selectedCurso.id_curso_matricula
      })
      .subscribe({
        next: async (res: any) => {
          if (!res.error && res.data) {
            await this.createListadoClaseExcel(res.data);
          } else {
            this._spinnerService.disableSpinner();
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
          this._spinnerService.disableSpinner();
          Swal.fire({
            icon: 'error',
            title: 'Error',
            text: this.translate.instant('ERROR_CONEXION'),
            confirmButtonColor: '#3b82f6'
          });
        }
      });
  }

  private async createListadoClaseExcel(response: any): Promise<void> {
    const clases = response.clases || [];
    const resumen = response.resumen || {};
    const porNivel = response.porNivel || [];
    const distribucionGenero = response.distribucionGenero || [];

    const workbook = new ExcelJS.Workbook();
    workbook.creator = this.centro?.nombre_centro || 'Sistema';
    workbook.created = new Date();

    // Sheet 1: Summary
    const summarySheet = workbook.addWorksheet(
      this.translate.instant('RESUMEN')
    );

    summarySheet.mergeCells('A1:D1');
    const titleCell = summarySheet.getCell('A1');
    titleCell.value =
      this.centro?.nombre_centro + ' ' + (this.centro?.nombre_centro2 || '');
    titleCell.font = { bold: true, size: 14, color: { argb: '000000' } };
    titleCell.alignment = { horizontal: 'center', vertical: 'middle' };

    summarySheet.mergeCells('A2:D2');
    const subtitleCell = summarySheet.getCell('A2');
    subtitleCell.value = `${this.translate.instant('INFORME_LISTADO_CLASE')} - ${this.translate.instant('CURSO')}: ${resumen?.curso_codigo || ''}`;
    subtitleCell.font = { bold: true, size: 12, color: { argb: '444444' } };
    subtitleCell.alignment = { horizontal: 'center', vertical: 'middle' };

    summarySheet.addRow([]);
    summarySheet.addRow([this.translate.instant('RESUMEN_GENERAL')]).font = {
      bold: true,
      size: 12
    };
    summarySheet.addRow([]);

    const summaryHeaders = [
      this.translate.instant('TOTAL_CLASES'),
      this.translate.instant('TOTAL_ALUMNOS'),
      this.translate.instant('MASCULINO'),
      this.translate.instant('FEMENINO')
    ];
    const summaryHeaderRow = summarySheet.addRow(summaryHeaders);
    summaryHeaderRow.eachCell((cell) => {
      cell.font = { bold: true, color: { argb: '000000' } };
      cell.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'E0E0E0' }
      };
      cell.alignment = { horizontal: 'center' };
    });

    summarySheet
      .addRow([
        resumen.total_clases || 0,
        resumen.total_alumnos || 0,
        resumen.total_masculino || 0,
        resumen.total_femenino || 0
      ])
      .eachCell((cell) => {
        cell.font = { bold: true, size: 14 };
        cell.alignment = { horizontal: 'center' };
      });

    // Distribution by level
    summarySheet.addRow([]);
    summarySheet.addRow([]);
    summarySheet.addRow([
      this.translate.instant('DISTRIBUCION_POR_NIVEL')
    ]).font = { bold: true, size: 12 };
    summarySheet.addRow([]);

    const nivelHeaders = [
      this.translate.instant('NIVEL'),
      this.translate.instant('TOTAL_CLASES'),
      this.translate.instant('TOTAL_ALUMNOS')
    ];
    const nivelHeaderRow = summarySheet.addRow(nivelHeaders);
    nivelHeaderRow.eachCell((cell) => {
      cell.font = { bold: true, color: { argb: '000000' } };
      cell.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'E0E0E0' }
      };
      cell.alignment = { horizontal: 'center' };
    });

    porNivel.forEach((n: any) => {
      summarySheet.addRow([
        n.nivel_codigo || 'Sin nivel',
        n.total_clases,
        n.total_alumnos
      ]);
    });

    // Distribution by gender
    summarySheet.addRow([]);
    summarySheet.addRow([]);
    summarySheet.addRow([
      this.translate.instant('DISTRIBUCION_POR_GENERO')
    ]).font = { bold: true, size: 12 };
    summarySheet.addRow([]);

    const generoHeaders = [
      this.translate.instant('SEXO'),
      this.translate.instant('TOTAL')
    ];
    const generoHeaderRow = summarySheet.addRow(generoHeaders);
    generoHeaderRow.eachCell((cell) => {
      cell.font = { bold: true, color: { argb: '000000' } };
      cell.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'E0E0E0' }
      };
      cell.alignment = { horizontal: 'center' };
    });

    const totalGenero =
      distribucionGenero.reduce(
        (sum: number, g: any) => sum + Number(g.total),
        0
      ) || 1;
    distribucionGenero.forEach((g: any) => {
      const pct = ((Number(g.total) / totalGenero) * 100).toFixed(2);
      summarySheet.addRow([
        this.translate.instant(g.genero),
        `${g.total} (${pct}%)`
      ]);
    });

    summarySheet.columns = [
      { width: 20 },
      { width: 15 },
      { width: 15 },
      { width: 15 }
    ];

    // Sheet 2: Detailed class list
    const detailSheet = workbook.addWorksheet(
      this.translate.instant('DETALLE_CLASES')
    );

    detailSheet.mergeCells('A1:F1');
    const detailTitle = detailSheet.getCell('A1');
    detailTitle.value = `${this.translate.instant('DETALLE_POR_CLASE')} - ${resumen?.curso_codigo || ''}`;
    detailTitle.font = { bold: true, size: 14, color: { argb: '000000' } };
    detailTitle.alignment = { horizontal: 'center', vertical: 'middle' };

    let currentRow = 3;

    clases.forEach((clase: any) => {
      // Class header
      detailSheet.mergeCells(`A${currentRow}:F${currentRow}`);
      const classHeaderCell = detailSheet.getCell(`A${currentRow}`);
      classHeaderCell.value = `${clase.clase_codigo} - ${clase.nivel_nombre || clase.nivel_codigo || 'Sin nivel'} | ${this.translate.instant('HORARIO')}: ${clase.horario || '-'} | ${this.translate.instant('SALA')}: ${clase.sala || '-'} | ${this.translate.instant('OCUPACION')}: ${clase.ocupacion?.toFixed(2) || 0}%`;
      classHeaderCell.font = {
        bold: true,
        size: 11,
        color: { argb: '000000' }
      };
      classHeaderCell.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'D0D0D0' }
      };
      currentRow++;

      if (clase.alumnos && clase.alumnos.length > 0) {
        // Student headers
        const studentHeaders = [
          '#',
          this.translate.instant('CODIGO'),
          this.translate.instant('APELLIDO1'),
          this.translate.instant('APELLIDO2'),
          this.translate.instant('NOMBRE'),
          this.translate.instant('SEXO')
        ];
        const headerRow = detailSheet.getRow(currentRow);
        studentHeaders.forEach((header, idx) => {
          const cell = headerRow.getCell(idx + 1);
          cell.value = header;
          cell.font = { bold: true, color: { argb: '000000' } };
          cell.fill = {
            type: 'pattern',
            pattern: 'solid',
            fgColor: { argb: 'E0E0E0' }
          };
          cell.alignment = { horizontal: 'center' };
          cell.border = {
            top: { style: 'thin', color: { argb: 'CCCCCC' } },
            bottom: { style: 'thin', color: { argb: 'CCCCCC' } },
            left: { style: 'thin', color: { argb: 'CCCCCC' } },
            right: { style: 'thin', color: { argb: 'CCCCCC' } }
          };
        });
        currentRow++;

        // Student data
        clase.alumnos.forEach((alumno: any, idx: number) => {
          const row = detailSheet.getRow(currentRow);
          const fillColor = idx % 2 === 0 ? 'F5F5F5' : 'FFFFFF';

          [
            idx + 1,
            alumno.alumno_codigo || '-',
            alumno.apellido1 || '',
            alumno.apellido2 || '',
            alumno.nombre || '',
            alumno.sexo === 'M' ? 'M' : 'F'
          ].forEach((val, colIdx) => {
            const cell = row.getCell(colIdx + 1);
            cell.value = val;
            cell.fill = {
              type: 'pattern',
              pattern: 'solid',
              fgColor: { argb: fillColor }
            };
            cell.border = {
              top: { style: 'thin', color: { argb: 'CCCCCC' } },
              bottom: { style: 'thin', color: { argb: 'CCCCCC' } },
              left: { style: 'thin', color: { argb: 'CCCCCC' } },
              right: { style: 'thin', color: { argb: 'CCCCCC' } }
            };
            cell.alignment = {
              horizontal: colIdx === 0 || colIdx === 5 ? 'center' : 'left'
            };
          });
          currentRow++;
        });

        // Subtotals
        const subtotalRow = detailSheet.getRow(currentRow);
        subtotalRow.getCell(1).value =
          `${this.translate.instant('TOTAL')}: ${clase.total_alumnos} | ${this.translate.instant('MASCULINO')}: ${clase.masculino} | ${this.translate.instant('FEMENINO')}: ${clase.femenino}`;
        subtotalRow.getCell(1).font = {
          italic: true,
          color: { argb: '555555' }
        };
        detailSheet.mergeCells(`A${currentRow}:F${currentRow}`);
        currentRow++;
      } else {
        const noDataRow = detailSheet.getRow(currentRow);
        noDataRow.getCell(1).value = this.translate.instant('SIN_ALUMNOS');
        noDataRow.getCell(1).font = { italic: true, color: { argb: '888888' } };
        detailSheet.mergeCells(`A${currentRow}:F${currentRow}`);
        currentRow++;
      }

      currentRow++; // Empty row between classes
    });

    detailSheet.columns = [
      { width: 6 },
      { width: 12 },
      { width: 18 },
      { width: 18 },
      { width: 18 },
      { width: 8 }
    ];

    // Generate file
    const buffer = await workbook.xlsx.writeBuffer();
    const blob = new Blob([buffer], {
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    });
    FileSaver.saveAs(blob, `listado_clases_${Date.now()}.xlsx`);
    this._spinnerService.disableSpinner();
  }

  // ============================================
  //    INFORME: RESUMEN DE MATRÍCULAS (CLASES)
  // ============================================

  generateResumenMatriculasPDF(): void {
    this._spinnerService.enableSpinner();
    this._informesService
      .getListadoClases({
        id_curso_matricula: this.selectedCurso.id_curso_matricula
      })
      .subscribe({
        next: (res: any) => {
          if (!res.error && res.data) {
            this.generateResumenMatriculasLTR(res.data);
          } else {
            this._spinnerService.disableSpinner();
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
          this._spinnerService.disableSpinner();
          Swal.fire({
            icon: 'error',
            title: 'Error',
            text: this.translate.instant('ERROR_CONEXION'),
            confirmButtonColor: '#3b82f6'
          });
        }
      });
  }

  private generateResumenMatriculasLTR(response: any): void {
    const clases = response.clases || [];
    const resumen = response.resumen || {};
    const ocupacionClases = response.ocupacionClases || [];

    // Table body for classes
    const tableBody = clases.map((clase: any, index: number) => [
      { text: (index + 1).toString(), style: 'tableCell', alignment: 'center' },
      {
        text: clase.clase_codigo || '-',
        style: 'tableCell',
        alignment: 'center'
      },
      {
        text: clase.nivel_codigo || '-',
        style: 'tableCell',
        alignment: 'center'
      },
      { text: clase.horario || '-', style: 'tableCell', alignment: 'center' },
      {
        text: clase.capacidad?.toString() || '-',
        style: 'tableCell',
        alignment: 'center'
      },
      {
        text: clase.matriculados?.toString() || '0',
        style: 'tableCell',
        alignment: 'center'
      },
      {
        text: clase.plazas_libres?.toString() || '-',
        style: 'tableCell',
        alignment: 'center'
      },
      {
        text:
          clase.porcentaje_ocupacion != null
            ? `${Number(clase.porcentaje_ocupacion).toFixed(2)}%`
            : '-',
        style: 'tableCell',
        alignment: 'center'
      }
    ]);

    // Occupancy chart data (horizontal bar representation)
    const chartRows = ocupacionClases.map((c: any) => {
      const pct = c.porcentaje || 0;
      const barWidth = Math.min(pct, 100);
      return [
        { text: c.clase, style: 'chartLabel', alignment: 'right' },
        {
          canvas: [
            {
              type: 'rect',
              x: 0,
              y: 2,
              w: barWidth * 2,
              h: 10,
              color: '#888888'
            },
            {
              type: 'rect',
              x: 0,
              y: 2,
              w: 200,
              h: 10,
              lineWidth: 0.5,
              lineColor: '#cccccc'
            }
          ]
        },
        {
          text: `${c.matriculados}/${c.capacidad} (${pct.toFixed(2)}%)`,
          style: 'chartValue',
          alignment: 'left'
        }
      ];
    });

    // Use totals from backend (already calculated correctly)
    const totalCapacidad = Number(resumen?.capacidad_total) || 0;
    const totalMatriculados = Number(resumen?.total_estudiantes) || 0;
    const totalPlazasLibres = clases.reduce(
      (sum: number, c: any) => sum + (Number(c.plazas_libres) || 0),
      0
    );
    const ocupacionGeneral = Number(resumen?.ocupacion_general) || 0;

    const docDefinition: any = {
      pageOrientation: 'landscape',
      pageMargins: [30, 30, 30, 50],
      content: [
        {
          columns: [
            {
              width: '*',
              stack: [
                {
                  text:
                    this.centro?.nombre_centro +
                    ' ' +
                    (this.centro?.nombre_centro2 || ''),
                  style: 'headerTitle'
                },
                { text: this.centro?.direccion || '', style: 'headerSubtitle' },
                {
                  text: `${this.centro?.cod_post || ''}, ${this.centro?.poblacion || ''}, ${this.centro?.provincia || ''}`,
                  style: 'headerSubtitle'
                }
              ]
            },
            {
              width: 'auto',
              stack: [
                {
                  text: this.translate.instant('INFORME_RESUMEN_MATRICULAS'),
                  style: 'reportTitle',
                  alignment: 'right'
                },
                {
                  text:
                    this.translate.instant('CURSO') +
                    ': ' +
                    (resumen?.curso_codigo || ''),
                  style: 'reportSubtitle',
                  alignment: 'right'
                }
              ]
            }
          ],
          columnGap: 20
        },
        {
          canvas: [
            {
              type: 'line',
              x1: 0,
              y1: 10,
              x2: 782,
              y2: 10,
              lineWidth: 1,
              lineColor: '#cccccc'
            }
          ]
        },
        { text: '', margin: [0, 15, 0, 0] },
        {
          table: {
            headerRows: 1,
            widths: [25, '*', 60, '*', 60, 70, 70, 70],
            body: [
              [
                { text: '#', style: 'tableHeader', alignment: 'center' },
                {
                  text: this.translate.instant('CLASE'),
                  style: 'tableHeader',
                  alignment: 'center'
                },
                {
                  text: this.translate.instant('NIVEL'),
                  style: 'tableHeader',
                  alignment: 'center'
                },
                {
                  text: this.translate.instant('HORARIO'),
                  style: 'tableHeader',
                  alignment: 'center'
                },
                {
                  text: this.translate.instant('CAPACIDAD'),
                  style: 'tableHeader',
                  alignment: 'center'
                },
                {
                  text: this.translate.instant('MATRICULADOS'),
                  style: 'tableHeader',
                  alignment: 'center'
                },
                {
                  text: this.translate.instant('PLAZAS_LIBRES'),
                  style: 'tableHeader',
                  alignment: 'center'
                },
                {
                  text: this.translate.instant('OCUPACION'),
                  style: 'tableHeader',
                  alignment: 'center'
                }
              ],
              ...tableBody
            ]
          },
          layout: {
            fillColor: (rowIndex: number) =>
              rowIndex === 0
                ? '#e0e0e0'
                : rowIndex % 2 === 0
                  ? '#f5f5f5'
                  : null,
            hLineWidth: () => 0.5,
            vLineWidth: () => 0.5,
            hLineColor: () => '#cccccc',
            vLineColor: () => '#cccccc',
            paddingLeft: () => 6,
            paddingRight: () => 6,
            paddingTop: () => 5,
            paddingBottom: () => 5
          }
        },
        { text: '', margin: [0, 15, 0, 0] },
        {
          text: this.translate.instant('RESUMEN'),
          style: 'sectionTitle',
          margin: [0, 0, 0, 8]
        },
        {
          columns: [
            {
              width: '20%',
              stack: [
                {
                  text: this.translate.instant('TOTAL_CLASES'),
                  style: 'summaryLabel'
                },
                { text: clases.length.toString(), style: 'summaryValue' }
              ],
              alignment: 'center'
            },
            {
              width: '20%',
              stack: [
                {
                  text: this.translate.instant('CAPACIDAD_TOTAL'),
                  style: 'summaryLabel'
                },
                { text: totalCapacidad.toString(), style: 'summaryValue' }
              ],
              alignment: 'center'
            },
            {
              width: '20%',
              stack: [
                {
                  text: this.translate.instant('TOTAL_MATRICULADOS'),
                  style: 'summaryLabel'
                },
                { text: totalMatriculados.toString(), style: 'summaryValue' }
              ],
              alignment: 'center'
            },
            {
              width: '20%',
              stack: [
                {
                  text: this.translate.instant('PLAZAS_LIBRES'),
                  style: 'summaryLabel'
                },
                { text: totalPlazasLibres.toString(), style: 'summaryValue' }
              ],
              alignment: 'center'
            },
            {
              width: '20%',
              stack: [
                {
                  text: this.translate.instant('OCUPACION_GENERAL'),
                  style: 'summaryLabel'
                },
                {
                  text: `${ocupacionGeneral.toFixed(2)}%`,
                  style: 'summaryValue'
                }
              ],
              alignment: 'center'
            }
          ]
        },
        { text: '', margin: [0, 15, 0, 0] },
        {
          text: this.translate.instant('GRAFICO_OCUPACION'),
          style: 'sectionTitle',
          margin: [0, 0, 0, 10]
        },
        {
          table: {
            widths: [60, 210, 'auto'],
            body: chartRows
          },
          layout: 'noBorders'
        }
      ],
      styles: {
        headerTitle: {
          fontSize: 14,
          bold: true,
          color: '#000000',
          margin: [0, 0, 0, 2]
        },
        headerSubtitle: { fontSize: 9, color: '#555555', margin: [0, 0, 0, 1] },
        reportTitle: {
          fontSize: 16,
          bold: true,
          color: '#000000',
          margin: [0, 0, 0, 5]
        },
        reportSubtitle: { fontSize: 10, color: '#444444' },
        tableHeader: {
          fontSize: 8,
          bold: true,
          color: '#000000',
          margin: [0, 3, 0, 3]
        },
        tableCell: { fontSize: 8, color: '#333333' },
        sectionTitle: { fontSize: 11, bold: true, color: '#000000' },
        summaryLabel: { fontSize: 8, color: '#555555', margin: [0, 0, 0, 2] },
        summaryValue: { fontSize: 14, bold: true, color: '#000000' },
        chartLabel: { fontSize: 8, color: '#333333' },
        chartValue: { fontSize: 8, color: '#555555' }
      },
      footer: (currentPage: number, pageCount: number) => ({
        columns: [
          {
            text: new Date().toLocaleString(),
            style: 'footerText',
            alignment: 'left',
            margin: [30, 0, 0, 0]
          },
          {
            text: `${this.translate.instant('PAGINA')} ${currentPage} / ${pageCount}`,
            style: 'footerText',
            alignment: 'right',
            margin: [0, 0, 30, 0]
          }
        ],
        margin: [0, 10, 0, 0]
      }),
      defaultStyle: { font: this.getPdfFont() }
    };

    this.finalizeDocForRtl(docDefinition);

    (pdfMake as any)
      .createPdf(docDefinition, null, pdfFonts, customVfs)
      .download(`resumen_matriculas_${Date.now()}.pdf`);
    this._spinnerService.disableSpinner();
  }

  async generateResumenMatriculasExcel(): Promise<void> {
    this._spinnerService.enableSpinner();

    this._informesService
      .getListadoClases({
        id_curso_matricula: this.selectedCurso.id_curso_matricula
      })
      .subscribe({
        next: async (res: any) => {
          if (!res.error && res.data) {
            await this.createResumenMatriculasExcel(res.data);
          } else {
            this._spinnerService.disableSpinner();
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
          this._spinnerService.disableSpinner();
          Swal.fire({
            icon: 'error',
            title: 'Error',
            text: this.translate.instant('ERROR_CONEXION'),
            confirmButtonColor: '#3b82f6'
          });
        }
      });
  }

  private async createResumenMatriculasExcel(response: any): Promise<void> {
    const clases = response.clases || [];
    const resumen = response.resumen || {};

    const workbook = new ExcelJS.Workbook();
    workbook.creator = this.centro?.nombre_centro || 'Sistema';
    workbook.created = new Date();

    const worksheet = workbook.addWorksheet(
      this.translate.instant('RESUMEN_MATRICULAS'),
      { pageSetup: { orientation: 'landscape', fitToPage: true } }
    );

    // Header
    worksheet.mergeCells('A1:H1');
    const titleCell = worksheet.getCell('A1');
    titleCell.value =
      this.centro?.nombre_centro + ' ' + (this.centro?.nombre_centro2 || '');
    titleCell.font = { bold: true, size: 14, color: { argb: '000000' } };
    titleCell.alignment = { horizontal: 'center', vertical: 'middle' };

    worksheet.mergeCells('A2:H2');
    const subtitleCell = worksheet.getCell('A2');
    subtitleCell.value = `${this.translate.instant('INFORME_RESUMEN_MATRICULAS')} - ${this.translate.instant('CURSO')}: ${resumen?.curso_codigo || ''}`;
    subtitleCell.font = { bold: true, size: 12, color: { argb: '444444' } };
    subtitleCell.alignment = { horizontal: 'center', vertical: 'middle' };

    worksheet.addRow([]);

    // Column headers
    const headers = [
      '#',
      this.translate.instant('CLASE'),
      this.translate.instant('NIVEL'),
      this.translate.instant('HORARIO'),
      this.translate.instant('CAPACIDAD'),
      this.translate.instant('MATRICULADOS'),
      this.translate.instant('PLAZAS_LIBRES'),
      this.translate.instant('OCUPACION')
    ];

    const headerRow = worksheet.addRow(headers);
    headerRow.eachCell((cell) => {
      cell.font = { bold: true, color: { argb: '000000' } };
      cell.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'E0E0E0' }
      };
      cell.alignment = { horizontal: 'center', vertical: 'middle' };
      cell.border = {
        top: { style: 'thin', color: { argb: 'CCCCCC' } },
        bottom: { style: 'thin', color: { argb: 'CCCCCC' } },
        left: { style: 'thin', color: { argb: 'CCCCCC' } },
        right: { style: 'thin', color: { argb: 'CCCCCC' } }
      };
    });

    // Data rows
    clases.forEach((clase: any, index: number) => {
      const row = worksheet.addRow([
        index + 1,
        clase.clase_codigo || '-',
        clase.nivel_codigo || '-',
        clase.horario || '-',
        clase.capacidad || '-',
        clase.matriculados || 0,
        clase.plazas_libres != null ? clase.plazas_libres : '-',
        clase.porcentaje_ocupacion != null
          ? `${Number(clase.porcentaje_ocupacion).toFixed(2)}%`
          : '-'
      ]);

      const fillColor = index % 2 === 0 ? 'F5F5F5' : 'FFFFFF';
      row.eachCell((cell) => {
        cell.fill = {
          type: 'pattern',
          pattern: 'solid',
          fgColor: { argb: fillColor }
        };
        cell.border = {
          top: { style: 'thin', color: { argb: 'CCCCCC' } },
          bottom: { style: 'thin', color: { argb: 'CCCCCC' } },
          left: { style: 'thin', color: { argb: 'CCCCCC' } },
          right: { style: 'thin', color: { argb: 'CCCCCC' } }
        };
        cell.alignment = { horizontal: 'center', vertical: 'middle' };
      });
    });

    // Use totals from backend (already calculated correctly)
    const totalCapacidad = Number(resumen?.capacidad_total) || 0;
    const totalMatriculados = Number(resumen?.total_estudiantes) || 0;
    const totalPlazasLibres = clases.reduce(
      (sum: number, c: any) => sum + (Number(c.plazas_libres) || 0),
      0
    );
    const ocupacionGeneral = Number(resumen?.ocupacion_general) || 0;

    worksheet.addRow([]);
    worksheet.addRow([]);
    const summaryTitleRow = worksheet.addRow([
      this.translate.instant('RESUMEN')
    ]);
    summaryTitleRow.getCell(1).font = {
      bold: true,
      size: 12,
      color: { argb: '000000' }
    };

    worksheet.addRow([]);
    const summaryHeaderRow = worksheet.addRow([
      this.translate.instant('TOTAL_CLASES'),
      this.translate.instant('CAPACIDAD_TOTAL'),
      this.translate.instant('TOTAL_MATRICULADOS'),
      this.translate.instant('PLAZAS_LIBRES'),
      this.translate.instant('OCUPACION_GENERAL')
    ]);
    summaryHeaderRow.eachCell((cell) => {
      cell.font = { bold: true, color: { argb: '555555' } };
      cell.alignment = { horizontal: 'center' };
    });

    const summaryDataRow = worksheet.addRow([
      clases.length,
      totalCapacidad,
      totalMatriculados,
      totalPlazasLibres,
      `${ocupacionGeneral.toFixed(2)}%`
    ]);
    summaryDataRow.eachCell((cell) => {
      cell.font = { bold: true, size: 14, color: { argb: '000000' } };
      cell.alignment = { horizontal: 'center' };
    });

    // Column widths
    worksheet.columns = [
      { width: 6 },
      { width: 12 },
      { width: 10 },
      { width: 10 },
      { width: 16 },
      { width: 12 },
      { width: 14 },
      { width: 14 },
      { width: 12 }
    ];

    // Generate file
    const buffer = await workbook.xlsx.writeBuffer();
    const blob = new Blob([buffer], {
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    });
    FileSaver.saveAs(blob, `resumen_matriculas_${Date.now()}.xlsx`);
    this._spinnerService.disableSpinner();
  }

  // ============================================
  //    INFORME: ESTADO DE PAGOS
  // ============================================

  generateEstadoPagosPDF(): void {
    this._spinnerService.enableSpinner();
    this._informesService
      .getEstadoPagos({
        id_curso_matricula: this.selectedCurso.id_curso_matricula
      })
      .subscribe({
        next: (res: any) => {
          if (!res.error && res.data) {
            this.generateEstadoPagosLTR(res.data);
          } else {
            this._spinnerService.disableSpinner();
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
          this._spinnerService.disableSpinner();
          Swal.fire({
            icon: 'error',
            title: 'Error',
            text: this.translate.instant('ERROR_CONEXION'),
            confirmButtonColor: '#3b82f6'
          });
        }
      });
  }

  private generateEstadoPagosLTR(response: any): void {
    const tutores = response.tutores || [];
    const resumen = response.resumen || {};
    const distribucionEstado = response.distribucionEstado || [];

    // Build content for each tutor with children
    const tutoresContent: any[] = [];

    tutores.forEach((tutor: any, tutorIndex: number) => {
      // Tutor header
      tutoresContent.push({
        text: `${tutor.tutor_nombre}`,
        style: 'tutorTitle',
        margin: [0, tutorIndex > 0 ? 15 : 0, 0, 3]
      });

      // Tutor info row
      tutoresContent.push({
        columns: [
          {
            text: `${this.translate.instant('DNI')}: ${tutor.tutor_dni || '-'}`,
            style: 'tutorInfo',
            width: 'auto'
          },
          {
            text: `${this.translate.instant('TELEFONO')}: ${tutor.tutor_tel || '-'}`,
            style: 'tutorInfo',
            width: 'auto'
          },
          {
            text: tutor.es_socio ? `(${this.translate.instant('SOCIO')})` : '',
            style: 'tutorInfo',
            width: 'auto'
          }
        ],
        columnGap: 20,
        margin: [0, 0, 0, 3]
      });

      // Payment info
      const estadoPago =
        tutor.pendiente <= 0
          ? this.translate.instant('AL_DIA')
          : tutor.pagado > 0
            ? this.translate.instant('CON_DEUDA')
            : this.translate.instant('SIN_PAGO');
      tutoresContent.push({
        columns: [
          {
            text: `${this.translate.instant('TARIFA')}: ${this.formatNumber(tutor.tarifa, 2)} ${this._currencyService.symbol}`,
            style: 'paymentInfo',
            width: 'auto'
          },
          {
            text: `${this.translate.instant('PAGADO')}: ${this.formatNumber(tutor.pagado, 2)} ${this._currencyService.symbol}`,
            style: 'paymentInfo',
            width: 'auto'
          },
          {
            text: `${this.translate.instant('PENDIENTE')}: ${this.formatNumber(tutor.pendiente, 2)} ${this._currencyService.symbol}`,
            style: 'paymentInfo',
            width: 'auto'
          },
          {
            text: `${this.translate.instant('ESTADO')}: ${estadoPago}`,
            style: 'paymentInfo',
            width: 'auto'
          }
        ],
        columnGap: 15,
        margin: [0, 0, 0, 5]
      });

      // Children subsection
      if (tutor.hijos && tutor.hijos.length > 0) {
        tutoresContent.push({
          text: this.translate.instant('HIJOS_A_CARGO'),
          style: 'childrenTitle',
          margin: [10, 3, 0, 3]
        });

        const childrenRows = tutor.hijos.map((hijo: any) => [
          {
            text: hijo.alumno_codigo || '-',
            style: 'tableCell',
            alignment: 'center'
          },
          { text: hijo.alumno_nombre || '-', style: 'tableCell' },
          {
            text: hijo.clase_codigo || '-',
            style: 'tableCell',
            alignment: 'center'
          },
          {
            text: hijo.nivel_codigo || '-',
            style: 'tableCell',
            alignment: 'center'
          }
        ]);

        tutoresContent.push({
          table: {
            headerRows: 1,
            widths: [50, '*', 60, 50],
            body: [
              [
                {
                  text: this.translate.instant('CODIGO'),
                  style: 'tableHeader',
                  alignment: 'center'
                },
                {
                  text: this.translate.instant('NOMBRE'),
                  style: 'tableHeader'
                },
                {
                  text: this.translate.instant('CLASE'),
                  style: 'tableHeader',
                  alignment: 'center'
                },
                {
                  text: this.translate.instant('NIVEL'),
                  style: 'tableHeader',
                  alignment: 'center'
                }
              ],
              ...childrenRows
            ]
          },
          layout: {
            fillColor: (rowIndex: number) =>
              rowIndex === 0
                ? '#e0e0e0'
                : rowIndex % 2 === 0
                  ? '#f5f5f5'
                  : null,
            hLineWidth: () => 0.5,
            vLineWidth: () => 0.5,
            hLineColor: () => '#cccccc',
            vLineColor: () => '#cccccc',
            paddingLeft: () => 4,
            paddingRight: () => 4,
            paddingTop: () => 3,
            paddingBottom: () => 3
          },
          margin: [10, 0, 0, 0]
        });
      }
    });

    // Payment status chart (horizontal bars)
    const totalTutores =
      distribucionEstado.reduce((sum: number, d: any) => sum + d.total, 0) || 1;
    const estadoChartRows = distribucionEstado.map((d: any) => {
      const pct = ((d.total / totalTutores) * 100).toFixed(2);
      const barWidth = (d.total / totalTutores) * 150;
      return [
        {
          text: this.translate.instant(d.estado),
          style: 'chartLabel',
          alignment: 'right'
        },
        {
          canvas: [
            {
              type: 'rect',
              x: 0,
              y: 2,
              w: barWidth,
              h: 12,
              color:
                d.estado === 'AL_DIA'
                  ? '#666666'
                  : d.estado === 'CON_DEUDA'
                    ? '#888888'
                    : '#aaaaaa'
            },
            {
              type: 'rect',
              x: 0,
              y: 2,
              w: 150,
              h: 12,
              lineWidth: 0.5,
              lineColor: '#cccccc'
            }
          ]
        },
        { text: `${d.total} (${pct}%)`, style: 'chartValue', alignment: 'left' }
      ];
    });

    // Recaudation progress bar
    const recaudadoPct = resumen.porcentaje_recaudado || 0;
    const recaudadoBarWidth = Math.min(recaudadoPct, 100) * 3;

    const docDefinition: any = {
      pageOrientation: 'portrait',
      pageMargins: [30, 30, 30, 50],
      content: [
        // Header
        {
          columns: [
            {
              width: '*',
              stack: [
                {
                  text:
                    this.centro?.nombre_centro +
                    ' ' +
                    (this.centro?.nombre_centro2 || ''),
                  style: 'headerTitle'
                },
                { text: this.centro?.direccion || '', style: 'headerSubtitle' },
                {
                  text: `${this.centro?.cod_post || ''}, ${this.centro?.poblacion || ''}, ${this.centro?.provincia || ''}`,
                  style: 'headerSubtitle'
                }
              ]
            },
            {
              width: 'auto',
              stack: [
                {
                  text: this.translate.instant('INFORME_ESTADO_PAGOS'),
                  style: 'reportTitle',
                  alignment: 'right'
                },
                {
                  text:
                    this.translate.instant('CURSO') +
                    ': ' +
                    (resumen?.curso_codigo || ''),
                  style: 'reportSubtitle',
                  alignment: 'right'
                }
              ]
            }
          ],
          columnGap: 20
        },
        {
          canvas: [
            {
              type: 'line',
              x1: 0,
              y1: 10,
              x2: 535,
              y2: 10,
              lineWidth: 1,
              lineColor: '#cccccc'
            }
          ]
        },
        { text: '', margin: [0, 10, 0, 0] },

        // Global summary
        {
          text: this.translate.instant('RESUMEN_GENERAL'),
          style: 'sectionTitle',
          margin: [0, 0, 0, 10]
        },
        {
          columns: [
            {
              width: '25%',
              stack: [
                {
                  text: this.translate.instant('TOTAL_TUTORES'),
                  style: 'summaryLabel'
                },
                {
                  text: resumen.total_tutores?.toString() || '0',
                  style: 'summaryValue'
                }
              ],
              alignment: 'center'
            },
            {
              width: '25%',
              stack: [
                {
                  text: this.translate.instant('TOTAL_HIJOS'),
                  style: 'summaryLabel'
                },
                {
                  text: resumen.total_hijos?.toString() || '0',
                  style: 'summaryValue'
                }
              ],
              alignment: 'center'
            },
            {
              width: '25%',
              stack: [
                {
                  text: this.translate.instant('TOTAL_TARIFA'),
                  style: 'summaryLabel'
                },
                {
                  text: `${this.formatNumber(resumen.total_tarifa || 0, 2)} ${this._currencyService.symbol}`,
                  style: 'summaryValue'
                }
              ],
              alignment: 'center'
            },
            {
              width: '25%',
              stack: [
                {
                  text: this.translate.instant('TOTAL_RECAUDADO'),
                  style: 'summaryLabel'
                },
                {
                  text: `${this.formatNumber(resumen.total_pagado || 0, 2)} ${this._currencyService.symbol}`,
                  style: 'summaryValue'
                }
              ],
              alignment: 'center'
            }
          ]
        },
        { text: '', margin: [0, 10, 0, 0] },

        // Recaudation progress
        {
          text: this.translate.instant('PORCENTAJE_RECAUDACION'),
          style: 'sectionTitle',
          margin: [0, 0, 0, 8]
        },
        {
          columns: [
            {
              width: 'auto',
              canvas: [
                {
                  type: 'rect',
                  x: 0,
                  y: 0,
                  w: recaudadoBarWidth,
                  h: 20,
                  color: '#666666'
                },
                {
                  type: 'rect',
                  x: 0,
                  y: 0,
                  w: 300,
                  h: 20,
                  lineWidth: 1,
                  lineColor: '#cccccc'
                }
              ]
            },
            {
              text: `${recaudadoPct.toFixed(2)}%`,
              style: 'summaryValue',
              margin: [10, 2, 0, 0]
            }
          ]
        },
        {
          columns: [
            {
              text: `${this.translate.instant('PENDIENTE')}: ${this.formatNumber(resumen.total_pendiente || 0, 2)} ${this._currencyService.symbol}`,
              style: 'paymentInfo',
              width: 'auto'
            }
          ],
          margin: [0, 5, 0, 0]
        },
        { text: '', margin: [0, 15, 0, 0] },

        // Payment status distribution
        {
          text: this.translate.instant('DISTRIBUCION_ESTADO_PAGO'),
          style: 'sectionTitle',
          margin: [0, 0, 0, 10]
        },
        {
          table: {
            widths: [80, 160, 'auto'],
            body: estadoChartRows
          },
          layout: 'noBorders'
        },
        { text: '', margin: [0, 20, 0, 0] },

        // Tutors detail
        {
          text: this.translate.instant('DETALLE_POR_TUTOR'),
          style: 'sectionTitle',
          margin: [0, 0, 0, 10]
        },
        ...tutoresContent
      ],
      styles: {
        headerTitle: {
          fontSize: 14,
          bold: true,
          color: '#000000',
          margin: [0, 0, 0, 2]
        },
        headerSubtitle: { fontSize: 9, color: '#555555', margin: [0, 0, 0, 1] },
        reportTitle: {
          fontSize: 16,
          bold: true,
          color: '#000000',
          margin: [0, 0, 0, 5]
        },
        reportSubtitle: { fontSize: 10, color: '#444444' },
        sectionTitle: { fontSize: 12, bold: true, color: '#000000' },
        tutorTitle: {
          fontSize: 10,
          bold: true,
          color: '#333333',
          fillColor: '#f0f0f0'
        },
        tutorInfo: { fontSize: 8, color: '#555555' },
        paymentInfo: { fontSize: 8, color: '#333333' },
        childrenTitle: { fontSize: 9, bold: true, color: '#555555' },
        tableHeader: {
          fontSize: 7,
          bold: true,
          color: '#000000',
          margin: [0, 2, 0, 2]
        },
        tableCell: { fontSize: 7, color: '#333333' },
        summaryLabel: { fontSize: 8, color: '#555555', margin: [0, 0, 0, 2] },
        summaryValue: { fontSize: 14, bold: true, color: '#000000' },
        chartLabel: { fontSize: 9, color: '#333333' },
        chartValue: { fontSize: 9, color: '#555555' }
      },
      footer: (currentPage: number, pageCount: number) => ({
        columns: [
          {
            text: new Date().toLocaleString(),
            style: 'footerText',
            alignment: 'left',
            margin: [30, 0, 0, 0]
          },
          {
            text: `${this.translate.instant('PAGINA')} ${currentPage} / ${pageCount}`,
            style: 'footerText',
            alignment: 'right',
            margin: [0, 0, 30, 0]
          }
        ],
        margin: [0, 10, 0, 0]
      }),
      defaultStyle: { font: this.getPdfFont() }
    };

    this.finalizeDocForRtl(docDefinition);

    (pdfMake as any).createPdf(docDefinition, null, pdfFonts, customVfs).download(`estado_pagos_${Date.now()}.pdf`);
    this._spinnerService.disableSpinner();
  }

  async generateEstadoPagosExcel(): Promise<void> {
    this._spinnerService.enableSpinner();

    this._informesService
      .getEstadoPagos({
        id_curso_matricula: this.selectedCurso.id_curso_matricula
      })
      .subscribe({
        next: async (res: any) => {
          if (!res.error && res.data) {
            await this.createEstadoPagosExcel(res.data);
          } else {
            this._spinnerService.disableSpinner();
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
          this._spinnerService.disableSpinner();
          Swal.fire({
            icon: 'error',
            title: 'Error',
            text: this.translate.instant('ERROR_CONEXION'),
            confirmButtonColor: '#3b82f6'
          });
        }
      });
  }

  private async createEstadoPagosExcel(response: any): Promise<void> {
    const tutores = response.tutores || [];
    const resumen = response.resumen || {};
    const distribucionEstado = response.distribucionEstado || [];

    const workbook = new ExcelJS.Workbook();
    workbook.creator = this.centro?.nombre_centro || 'Sistema';
    workbook.created = new Date();

    // Sheet 1: Summary
    const summarySheet = workbook.addWorksheet(
      this.translate.instant('RESUMEN')
    );

    summarySheet.mergeCells('A1:D1');
    const titleCell = summarySheet.getCell('A1');
    titleCell.value =
      this.centro?.nombre_centro + ' ' + (this.centro?.nombre_centro2 || '');
    titleCell.font = { bold: true, size: 14, color: { argb: '000000' } };
    titleCell.alignment = { horizontal: 'center', vertical: 'middle' };

    summarySheet.mergeCells('A2:D2');
    const subtitleCell = summarySheet.getCell('A2');
    subtitleCell.value = `${this.translate.instant('INFORME_ESTADO_PAGOS')} - ${this.translate.instant('CURSO')}: ${resumen?.curso_codigo || ''}`;
    subtitleCell.font = { bold: true, size: 12, color: { argb: '444444' } };
    subtitleCell.alignment = { horizontal: 'center', vertical: 'middle' };

    summarySheet.addRow([]);
    summarySheet.addRow([this.translate.instant('RESUMEN_GENERAL')]).font = {
      bold: true,
      size: 12
    };
    summarySheet.addRow([]);

    const summaryHeaders = [
      this.translate.instant('TOTAL_TUTORES'),
      this.translate.instant('TOTAL_HIJOS'),
      this.translate.instant('TOTAL_TARIFA'),
      this.translate.instant('TOTAL_RECAUDADO')
    ];
    const summaryHeaderRow = summarySheet.addRow(summaryHeaders);
    summaryHeaderRow.eachCell((cell) => {
      cell.font = { bold: true, color: { argb: '000000' } };
      cell.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'E0E0E0' }
      };
      cell.alignment = { horizontal: 'center' };
    });

    summarySheet
      .addRow([
        resumen.total_tutores || 0,
        resumen.total_hijos || 0,
        `${this.formatNumber(resumen.total_tarifa || 0, 2)} ${this._currencyService.symbol}`,
        `${this.formatNumber(resumen.total_pagado || 0, 2)} ${this._currencyService.symbol}`
      ])
      .eachCell((cell) => {
        cell.font = { bold: true, size: 14 };
        cell.alignment = { horizontal: 'center' };
      });

    summarySheet.addRow([]);
    summarySheet.addRow([
      this.translate.instant('PENDIENTE'),
      `${this.formatNumber(resumen.total_pendiente || 0, 2)} ${this._currencyService.symbol}`,
      this.translate.instant('PORCENTAJE_RECAUDACION'),
      `${this.formatNumber(resumen.porcentaje_recaudado || 0, 2)}%`
    ]);

    // Distribution by payment status
    summarySheet.addRow([]);
    summarySheet.addRow([]);
    summarySheet.addRow([
      this.translate.instant('DISTRIBUCION_ESTADO_PAGO')
    ]).font = { bold: true, size: 12 };
    summarySheet.addRow([]);

    const estadoHeaders = [
      this.translate.instant('ESTADO'),
      this.translate.instant('TOTAL'),
      this.translate.instant('PORCENTAJE')
    ];
    const estadoHeaderRow = summarySheet.addRow(estadoHeaders);
    estadoHeaderRow.eachCell((cell) => {
      cell.font = { bold: true, color: { argb: '000000' } };
      cell.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'E0E0E0' }
      };
      cell.alignment = { horizontal: 'center' };
    });

    const totalTutores =
      distribucionEstado.reduce((sum: number, d: any) => sum + d.total, 0) || 1;
    distribucionEstado.forEach((d: any) => {
      const pct = ((d.total / totalTutores) * 100).toFixed(2);
      summarySheet.addRow([
        this.translate.instant(d.estado),
        d.total,
        `${pct}%`
      ]);
    });

    summarySheet.columns = [
      { width: 20 },
      { width: 18 },
      { width: 18 },
      { width: 18 }
    ];

    // Sheet 2: Detailed tutor list
    const detailSheet = workbook.addWorksheet(
      this.translate.instant('DETALLE_TUTORES')
    );

    detailSheet.mergeCells('A1:H1');
    const detailTitle = detailSheet.getCell('A1');
    detailTitle.value = `${this.translate.instant('DETALLE_POR_TUTOR')} - ${resumen?.curso_codigo || ''}`;
    detailTitle.font = { bold: true, size: 14, color: { argb: '000000' } };
    detailTitle.alignment = { horizontal: 'center', vertical: 'middle' };

    let currentRow = 3;

    tutores.forEach((tutor: any) => {
      // Tutor header
      detailSheet.mergeCells(`A${currentRow}:H${currentRow}`);
      const tutorHeaderCell = detailSheet.getCell(`A${currentRow}`);
      const estadoPago =
        tutor.pendiente <= 0
          ? this.translate.instant('AL_DIA')
          : tutor.pagado > 0
            ? this.translate.instant('CON_DEUDA')
            : this.translate.instant('SIN_PAGO');
      tutorHeaderCell.value = `${tutor.tutor_nombre} | ${this.translate.instant('DNI')}: ${tutor.tutor_dni || '-'} | ${this.translate.instant('TARIFA')}: ${this.formatNumber(tutor.tarifa, 2)} ${this._currencyService.symbol} | ${this.translate.instant('PAGADO')}: ${this.formatNumber(tutor.pagado, 2)} ${this._currencyService.symbol} | ${this.translate.instant('PENDIENTE')}: ${this.formatNumber(tutor.pendiente, 2)} ${this._currencyService.symbol} | ${estadoPago}`;
      tutorHeaderCell.font = {
        bold: true,
        size: 10,
        color: { argb: '000000' }
      };
      tutorHeaderCell.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'D0D0D0' }
      };
      currentRow++;

      if (tutor.hijos && tutor.hijos.length > 0) {
        // Children headers
        const childHeaders = [
          this.translate.instant('CODIGO'),
          this.translate.instant('NOMBRE'),
          this.translate.instant('CLASE'),
          this.translate.instant('NIVEL')
        ];
        const headerRow = detailSheet.getRow(currentRow);
        childHeaders.forEach((header, idx) => {
          const cell = headerRow.getCell(idx + 1);
          cell.value = header;
          cell.font = { bold: true, color: { argb: '000000' } };
          cell.fill = {
            type: 'pattern',
            pattern: 'solid',
            fgColor: { argb: 'E0E0E0' }
          };
          cell.alignment = { horizontal: 'center' };
          cell.border = {
            top: { style: 'thin', color: { argb: 'CCCCCC' } },
            bottom: { style: 'thin', color: { argb: 'CCCCCC' } },
            left: { style: 'thin', color: { argb: 'CCCCCC' } },
            right: { style: 'thin', color: { argb: 'CCCCCC' } }
          };
        });
        currentRow++;

        // Children data
        tutor.hijos.forEach((hijo: any, idx: number) => {
          const row = detailSheet.getRow(currentRow);
          const fillColor = idx % 2 === 0 ? 'F5F5F5' : 'FFFFFF';

          [
            hijo.alumno_codigo || '-',
            hijo.alumno_nombre || '-',
            hijo.clase_codigo || '-',
            hijo.nivel_codigo || '-'
          ].forEach((val, colIdx) => {
            const cell = row.getCell(colIdx + 1);
            cell.value = val;
            cell.fill = {
              type: 'pattern',
              pattern: 'solid',
              fgColor: { argb: fillColor }
            };
            cell.border = {
              top: { style: 'thin', color: { argb: 'CCCCCC' } },
              bottom: { style: 'thin', color: { argb: 'CCCCCC' } },
              left: { style: 'thin', color: { argb: 'CCCCCC' } },
              right: { style: 'thin', color: { argb: 'CCCCCC' } }
            };
            cell.alignment = { horizontal: colIdx === 1 ? 'left' : 'center' };
          });
          currentRow++;
        });
      }

      currentRow++; // Empty row between tutors
    });

    detailSheet.columns = [
      { width: 12 },
      { width: 35 },
      { width: 12 },
      { width: 10 },
      { width: 12 },
      { width: 12 },
      { width: 12 },
      { width: 12 }
    ];

    // Generate file
    const buffer = await workbook.xlsx.writeBuffer();
    const blob = new Blob([buffer], {
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    });
    FileSaver.saveAs(blob, `estado_pagos_${Date.now()}.xlsx`);
    this._spinnerService.disableSpinner();
  }

  // ============================================
  //    INFORME: HISTORIAL DE PAGOS (TUTOR)
  // ============================================

  generateHistorialPagosPDF(): void {
    this._spinnerService.enableSpinner();
    this._informesService
      .getHistorialPagos({
        id_curso_matricula: this.selectedCurso.id_curso_matricula,
        id_tutor: this.selectedTutor.id_tutor
      })
      .subscribe({
        next: (res: any) => {
          if (!res.error && res.data) {
            this.generateHistorialPagosLTR(res.data);
          } else {
            this._spinnerService.disableSpinner();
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
          this._spinnerService.disableSpinner();
          Swal.fire({
            icon: 'error',
            title: 'Error',
            text: this.translate.instant('ERROR_CONEXION'),
            confirmButtonColor: '#3b82f6'
          });
        }
      });
  }

  private generateHistorialPagosLTR(response: any): void {
    const tutor = response.tutor || {};
    const resumen = response.resumen || {};
    const pagos = response.pagos || [];
    const hijos = response.hijos || [];

    // Parse numeric values
    const tarifa = parseFloat(resumen.tarifa) || 0;
    const totalPagado = parseFloat(resumen.total_pagado) || 0;
    const pendiente = parseFloat(resumen.pendiente) || 0;
    const porcentajePagado = parseFloat(resumen.porcentaje_pagado) || 0;
    const totalPagos = parseInt(resumen.total_pagos) || 0;

    // Payment progress bar
    const progressBarWidth = Math.min(porcentajePagado, 100) * 3;

    // Payment history table
    const pagosTableBody = pagos.map((pago: any, idx: number) => [
      { text: (idx + 1).toString(), style: 'tableCell', alignment: 'center' },
      { text: pago.fecha_pago || '-', style: 'tableCell', alignment: 'center' },
      { text: pago.hora_pago || '-', style: 'tableCell', alignment: 'center' },
      {
        text: `${this.formatNumber(parseFloat(pago.importe) || 0, 2)} ${this._currencyService.symbol}`,
        style: 'tableCell',
        alignment: 'right'
      },
      {
        text: this.translate.instant(pago.tipo_pago),
        style: 'tableCell',
        alignment: 'center'
      },
      { text: pago.observaciones || '-', style: 'tableCell' }
    ]);

    // Children table
    const hijosTableBody = hijos.map((hijo: any) => [
      {
        text: hijo.alumno_codigo || '-',
        style: 'tableCell',
        alignment: 'center'
      },
      { text: hijo.alumno_nombre || '-', style: 'tableCell' },
      {
        text: hijo.clase_codigo || '-',
        style: 'tableCell',
        alignment: 'center'
      },
      {
        text: hijo.nivel_codigo || '-',
        style: 'tableCell',
        alignment: 'center'
      }
    ]);

    const docDefinition: any = {
      pageOrientation: 'portrait',
      pageMargins: [30, 30, 30, 50],
      content: [
        // Header
        {
          columns: [
            {
              width: '*',
              stack: [
                {
                  text:
                    this.centro?.nombre_centro +
                    ' ' +
                    (this.centro?.nombre_centro2 || ''),
                  style: 'headerTitle'
                },
                { text: this.centro?.direccion || '', style: 'headerSubtitle' },
                {
                  text: `${this.centro?.cod_post || ''}, ${this.centro?.poblacion || ''}, ${this.centro?.provincia || ''}`,
                  style: 'headerSubtitle'
                }
              ]
            },
            {
              width: 'auto',
              stack: [
                {
                  text: this.translate.instant('INFORME_HISTORIAL_PAGOS'),
                  style: 'reportTitle',
                  alignment: 'right'
                },
                {
                  text:
                    this.translate.instant('CURSO') +
                    ': ' +
                    (resumen?.curso_codigo || ''),
                  style: 'reportSubtitle',
                  alignment: 'right'
                }
              ]
            }
          ],
          columnGap: 20
        },
        {
          canvas: [
            {
              type: 'line',
              x1: 0,
              y1: 10,
              x2: 535,
              y2: 10,
              lineWidth: 1,
              lineColor: '#cccccc'
            }
          ]
        },
        { text: '', margin: [0, 15, 0, 0] },

        // Tutor info section
        {
          text: this.translate.instant('DATOS_TUTOR'),
          style: 'sectionTitle',
          margin: [0, 0, 0, 10]
        },
        {
          columns: [
            {
              width: '50%',
              stack: [
                { text: tutor.tutor_nombre || '-', style: 'tutorName' },
                {
                  text: `${this.translate.instant('DNI')}: ${tutor.tutor_dni || '-'}`,
                  style: 'tutorInfo'
                },
                {
                  text: `${this.translate.instant('TELEFONO')}: ${tutor.tutor_tel || '-'}`,
                  style: 'tutorInfo'
                },
                {
                  text: `${this.translate.instant('EMAIL')}: ${tutor.tutor_email || '-'}`,
                  style: 'tutorInfo'
                }
              ]
            },
            {
              width: '50%',
              stack: [
                {
                  text: tutor.es_socio
                    ? `(${this.translate.instant('SOCIO')})`
                    : '',
                  style: 'tutorInfo',
                  alignment: 'right'
                },
                {
                  text: tutor.tutor_direccion || '',
                  style: 'tutorInfo',
                  alignment: 'right'
                },
                {
                  text: `${tutor.tutor_cod_post || ''} ${tutor.tutor_poblacion || ''}`,
                  style: 'tutorInfo',
                  alignment: 'right'
                },
                {
                  text: tutor.tutor_provincia || '',
                  style: 'tutorInfo',
                  alignment: 'right'
                }
              ]
            }
          ]
        },
        { text: '', margin: [0, 15, 0, 0] },

        // Payment summary
        {
          text: this.translate.instant('RESUMEN_PAGO'),
          style: 'sectionTitle',
          margin: [0, 0, 0, 10]
        },
        {
          columns: [
            {
              width: '25%',
              stack: [
                {
                  text: this.translate.instant('TARIFA'),
                  style: 'summaryLabel'
                },
                {
                  text: `${this.formatNumber(tarifa, 2)} ${this._currencyService.symbol}`,
                  style: 'summaryValue'
                }
              ],
              alignment: 'center'
            },
            {
              width: '25%',
              stack: [
                {
                  text: this.translate.instant('TOTAL_PAGADO'),
                  style: 'summaryLabel'
                },
                {
                  text: `${this.formatNumber(totalPagado, 2)} ${this._currencyService.symbol}`,
                  style: 'summaryValue'
                }
              ],
              alignment: 'center'
            },
            {
              width: '25%',
              stack: [
                {
                  text: this.translate.instant('PENDIENTE'),
                  style: 'summaryLabel'
                },
                {
                  text: `${this.formatNumber(pendiente, 2)} ${this._currencyService.symbol}`,
                  style: 'summaryValue'
                }
              ],
              alignment: 'center'
            },
            {
              width: '25%',
              stack: [
                {
                  text: this.translate.instant('NUM_PAGOS'),
                  style: 'summaryLabel'
                },
                {
                  text: totalPagos.toString(),
                  style: 'summaryValue'
                }
              ],
              alignment: 'center'
            }
          ]
        },
        { text: '', margin: [0, 10, 0, 0] },

        // Progress bar
        {
          text: this.translate.instant('PROGRESO_PAGO'),
          style: 'sectionTitle',
          margin: [0, 0, 0, 8]
        },
        {
          columns: [
            {
              width: 'auto',
              canvas: [
                {
                  type: 'rect',
                  x: 0,
                  y: 0,
                  w: progressBarWidth,
                  h: 20,
                  color: '#666666'
                },
                {
                  type: 'rect',
                  x: 0,
                  y: 0,
                  w: 300,
                  h: 20,
                  lineWidth: 1,
                  lineColor: '#cccccc'
                }
              ]
            },
            {
              text: `${this.formatNumber(porcentajePagado, 2)}%`,
              style: 'summaryValue',
              margin: [10, 2, 0, 0]
            }
          ]
        },
        { text: '', margin: [0, 20, 0, 0] },

        // Children section
        ...(hijos.length > 0
          ? [
              {
                text: this.translate.instant('HIJOS_MATRICULADOS'),
                style: 'sectionTitle',
                margin: [0, 0, 0, 10]
              },
              {
                table: {
                  headerRows: 1,
                  widths: [60, '*', 60, 50],
                  body: [
                    [
                      {
                        text: this.translate.instant('CODIGO'),
                        style: 'tableHeader',
                        alignment: 'center'
                      },
                      {
                        text: this.translate.instant('NOMBRE'),
                        style: 'tableHeader'
                      },
                      {
                        text: this.translate.instant('CLASE'),
                        style: 'tableHeader',
                        alignment: 'center'
                      },
                      {
                        text: this.translate.instant('NIVEL'),
                        style: 'tableHeader',
                        alignment: 'center'
                      }
                    ],
                    ...hijosTableBody
                  ]
                },
                layout: {
                  fillColor: (rowIndex: number) =>
                    rowIndex === 0
                      ? '#e0e0e0'
                      : rowIndex % 2 === 0
                        ? '#f5f5f5'
                        : null,
                  hLineWidth: () => 0.5,
                  vLineWidth: () => 0.5,
                  hLineColor: () => '#cccccc',
                  vLineColor: () => '#cccccc',
                  paddingLeft: () => 4,
                  paddingRight: () => 4,
                  paddingTop: () => 3,
                  paddingBottom: () => 3
                }
              },
              { text: '', margin: [0, 20, 0, 0] }
            ]
          : []),

        // Payment history
        {
          text: this.translate.instant('HISTORIAL_PAGOS'),
          style: 'sectionTitle',
          margin: [0, 0, 0, 10]
        },
        pagos.length > 0
          ? {
              table: {
                headerRows: 1,
                widths: [25, 60, 50, 60, 70, '*'],
                body: [
                  [
                    { text: '#', style: 'tableHeader', alignment: 'center' },
                    {
                      text: this.translate.instant('FECHA'),
                      style: 'tableHeader',
                      alignment: 'center'
                    },
                    {
                      text: this.translate.instant('HORA'),
                      style: 'tableHeader',
                      alignment: 'center'
                    },
                    {
                      text: this.translate.instant('IMPORTE'),
                      style: 'tableHeader',
                      alignment: 'right'
                    },
                    {
                      text: this.translate.instant('TIPO_PAGO'),
                      style: 'tableHeader',
                      alignment: 'center'
                    },
                    {
                      text: this.translate.instant('OBSERVACIONES'),
                      style: 'tableHeader'
                    }
                  ],
                  ...pagosTableBody
                ]
              },
              layout: {
                fillColor: (rowIndex: number) =>
                  rowIndex === 0
                    ? '#e0e0e0'
                    : rowIndex % 2 === 0
                      ? '#f5f5f5'
                      : null,
                hLineWidth: () => 0.5,
                vLineWidth: () => 0.5,
                hLineColor: () => '#cccccc',
                vLineColor: () => '#cccccc',
                paddingLeft: () => 4,
                paddingRight: () => 4,
                paddingTop: () => 3,
                paddingBottom: () => 3
              }
            }
          : {
              text: this.translate.instant('SIN_PAGOS_REGISTRADOS'),
              style: 'noData',
              alignment: 'center'
            }
      ],
      styles: {
        headerTitle: {
          fontSize: 14,
          bold: true,
          color: '#000000',
          margin: [0, 0, 0, 2]
        },
        headerSubtitle: { fontSize: 9, color: '#555555', margin: [0, 0, 0, 1] },
        reportTitle: {
          fontSize: 16,
          bold: true,
          color: '#000000',
          margin: [0, 0, 0, 5]
        },
        reportSubtitle: { fontSize: 10, color: '#444444' },
        sectionTitle: { fontSize: 12, bold: true, color: '#000000' },
        tutorName: {
          fontSize: 14,
          bold: true,
          color: '#333333',
          margin: [0, 0, 0, 5]
        },
        tutorInfo: { fontSize: 9, color: '#555555', margin: [0, 0, 0, 2] },
        tableHeader: {
          fontSize: 8,
          bold: true,
          color: '#000000',
          margin: [0, 2, 0, 2]
        },
        tableCell: { fontSize: 8, color: '#333333' },
        summaryLabel: { fontSize: 8, color: '#555555', margin: [0, 0, 0, 2] },
        summaryValue: { fontSize: 14, bold: true, color: '#000000' },
        noData: { fontSize: 10, color: '#888888', italics: true }
      },
      footer: (currentPage: number, pageCount: number) => ({
        columns: [
          {
            text: new Date().toLocaleString(),
            style: 'footerText',
            alignment: 'left',
            margin: [30, 0, 0, 0]
          },
          {
            text: `${this.translate.instant('PAGINA')} ${currentPage} / ${pageCount}`,
            style: 'footerText',
            alignment: 'right',
            margin: [0, 0, 30, 0]
          }
        ],
        margin: [0, 10, 0, 0]
      }),
      defaultStyle: { font: this.getPdfFont() }
    };

    this.finalizeDocForRtl(docDefinition);

    const fileName = `historial_pagos_${tutor.tutor_dni || 'tutor'}_${Date.now()}.pdf`;
    (pdfMake as any).createPdf(docDefinition, null, pdfFonts, customVfs).getBlob((blob: Blob) => {
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = fileName;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      this._spinnerService.disableSpinner();
    });
  }

  async generateHistorialPagosExcel(): Promise<void> {
    this._spinnerService.enableSpinner();

    this._informesService
      .getHistorialPagos({
        id_curso_matricula: this.selectedCurso.id_curso_matricula,
        id_tutor: this.selectedTutor.id_tutor
      })
      .subscribe({
        next: async (res: any) => {
          if (!res.error && res.data) {
            await this.createHistorialPagosExcel(res.data);
          } else {
            this._spinnerService.disableSpinner();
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
          this._spinnerService.disableSpinner();
          Swal.fire({
            icon: 'error',
            title: 'Error',
            text: this.translate.instant('ERROR_CONEXION'),
            confirmButtonColor: '#3b82f6'
          });
        }
      });
  }

  private async createHistorialPagosExcel(response: any): Promise<void> {
    const tutor = response.tutor || {};
    const resumen = response.resumen || {};
    const pagos = response.pagos || [];
    const hijos = response.hijos || [];

    const workbook = new ExcelJS.Workbook();
    workbook.creator = this.centro?.nombre_centro || 'Sistema';
    workbook.created = new Date();

    const worksheet = workbook.addWorksheet(
      this.translate.instant('HISTORIAL_PAGOS')
    );

    // Title
    worksheet.mergeCells('A1:F1');
    const titleCell = worksheet.getCell('A1');
    titleCell.value =
      this.centro?.nombre_centro + ' ' + (this.centro?.nombre_centro2 || '');
    titleCell.font = { bold: true, size: 14, color: { argb: '000000' } };
    titleCell.alignment = { horizontal: 'center', vertical: 'middle' };

    worksheet.mergeCells('A2:F2');
    const subtitleCell = worksheet.getCell('A2');
    subtitleCell.value = `${this.translate.instant('INFORME_HISTORIAL_PAGOS')} - ${this.translate.instant('CURSO')}: ${resumen?.curso_codigo || ''}`;
    subtitleCell.font = { bold: true, size: 12, color: { argb: '444444' } };
    subtitleCell.alignment = { horizontal: 'center', vertical: 'middle' };

    // Tutor info
    worksheet.addRow([]);
    worksheet.addRow([this.translate.instant('DATOS_TUTOR')]).font = {
      bold: true,
      size: 12
    };
    worksheet.addRow([
      this.translate.instant('NOMBRE'),
      tutor.tutor_nombre || '-'
    ]);
    worksheet.addRow([this.translate.instant('DNI'), tutor.tutor_dni || '-']);
    worksheet.addRow([
      this.translate.instant('TELEFONO'),
      tutor.tutor_tel || '-'
    ]);
    worksheet.addRow([
      this.translate.instant('EMAIL'),
      tutor.tutor_email || '-'
    ]);
    worksheet.addRow([
      this.translate.instant('SOCIO'),
      tutor.es_socio
        ? this.translate.instant('SI')
        : this.translate.instant('NO')
    ]);

    // Payment summary
    worksheet.addRow([]);
    worksheet.addRow([this.translate.instant('RESUMEN_PAGO')]).font = {
      bold: true,
      size: 12
    };
    worksheet.addRow([]);

    const summaryHeaders = [
      this.translate.instant('TARIFA'),
      this.translate.instant('TOTAL_PAGADO'),
      this.translate.instant('PENDIENTE'),
      this.translate.instant('PORCENTAJE_PAGADO')
    ];
    const summaryHeaderRow = worksheet.addRow(summaryHeaders);
    summaryHeaderRow.eachCell((cell) => {
      cell.font = { bold: true, color: { argb: '000000' } };
      cell.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'E0E0E0' }
      };
      cell.alignment = { horizontal: 'center' };
    });

    worksheet
      .addRow([
        `${this.formatNumber(resumen.tarifa || 0, 2)} ${this._currencyService.symbol}`,
        `${this.formatNumber(resumen.total_pagado || 0, 2)} ${this._currencyService.symbol}`,
        `${this.formatNumber(resumen.pendiente || 0, 2)} ${this._currencyService.symbol}`,
        `${this.formatNumber(resumen.porcentaje_pagado || 0, 2)}%`
      ])
      .eachCell((cell) => {
        cell.font = { bold: true, size: 12 };
        cell.alignment = { horizontal: 'center' };
      });

    // Children
    if (hijos.length > 0) {
      worksheet.addRow([]);
      worksheet.addRow([]);
      worksheet.addRow([this.translate.instant('HIJOS_MATRICULADOS')]).font = {
        bold: true,
        size: 12
      };
      worksheet.addRow([]);

      const hijosHeaders = [
        this.translate.instant('CODIGO'),
        this.translate.instant('NOMBRE'),
        this.translate.instant('CLASE'),
        this.translate.instant('NIVEL')
      ];
      const hijosHeaderRow = worksheet.addRow(hijosHeaders);
      hijosHeaderRow.eachCell((cell) => {
        cell.font = { bold: true, color: { argb: '000000' } };
        cell.fill = {
          type: 'pattern',
          pattern: 'solid',
          fgColor: { argb: 'E0E0E0' }
        };
        cell.alignment = { horizontal: 'center' };
      });

      hijos.forEach((hijo: any) => {
        worksheet.addRow([
          hijo.alumno_codigo || '-',
          hijo.alumno_nombre || '-',
          hijo.clase_codigo || '-',
          hijo.nivel_codigo || '-'
        ]);
      });
    }

    // Payment history
    worksheet.addRow([]);
    worksheet.addRow([]);
    worksheet.addRow([this.translate.instant('HISTORIAL_PAGOS')]).font = {
      bold: true,
      size: 12
    };
    worksheet.addRow([]);

    const pagosHeaders = [
      '#',
      this.translate.instant('FECHA'),
      this.translate.instant('HORA'),
      this.translate.instant('IMPORTE'),
      this.translate.instant('TIPO_PAGO'),
      this.translate.instant('OBSERVACIONES')
    ];
    const pagosHeaderRow = worksheet.addRow(pagosHeaders);
    pagosHeaderRow.eachCell((cell) => {
      cell.font = { bold: true, color: { argb: '000000' } };
      cell.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'E0E0E0' }
      };
      cell.alignment = { horizontal: 'center' };
      cell.border = {
        top: { style: 'thin', color: { argb: 'CCCCCC' } },
        bottom: { style: 'thin', color: { argb: 'CCCCCC' } },
        left: { style: 'thin', color: { argb: 'CCCCCC' } },
        right: { style: 'thin', color: { argb: 'CCCCCC' } }
      };
    });

    pagos.forEach((pago: any, idx: number) => {
      const row = worksheet.addRow([
        idx + 1,
        pago.fecha_pago || '-',
        pago.hora_pago || '-',
        `${this.formatNumber(pago.importe || 0, 2)} ${this._currencyService.symbol}`,
        this.translate.instant(pago.tipo_pago),
        pago.observaciones || '-'
      ]);
      row.eachCell((cell) => {
        cell.border = {
          top: { style: 'thin', color: { argb: 'CCCCCC' } },
          bottom: { style: 'thin', color: { argb: 'CCCCCC' } },
          left: { style: 'thin', color: { argb: 'CCCCCC' } },
          right: { style: 'thin', color: { argb: 'CCCCCC' } }
        };
      });
    });

    worksheet.columns = [
      { width: 8 },
      { width: 12 },
      { width: 10 },
      { width: 12 },
      { width: 15 },
      { width: 35 }
    ];

    // Generate file
    const buffer = await workbook.xlsx.writeBuffer();
    const blob = new Blob([buffer], {
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    });
    FileSaver.saveAs(
      blob,
      `historial_pagos_${tutor.tutor_dni || 'tutor'}_${Date.now()}.xlsx`
    );
    this._spinnerService.disableSpinner();
  }

  // ============================================
  //    INFORME: DEUDA VENCIDA
  // ============================================

  generateDeudaVencidaPDF(): void {
    this._spinnerService.enableSpinner();
    this._informesService
      .getDeudaVencida({
        id_curso_matricula: this.selectedCurso.id_curso_matricula
      })
      .subscribe({
        next: (res: any) => {
          if (!res.error && res.data) {
            this.generateDeudaVencidaLTR(res.data);
          } else {
            this._spinnerService.disableSpinner();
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
          this._spinnerService.disableSpinner();
          Swal.fire({
            icon: 'error',
            title: 'Error',
            text: this.translate.instant('ERROR_CONEXION'),
            confirmButtonColor: '#3b82f6'
          });
        }
      });
  }

  private generateDeudaVencidaLTR(response: any): void {
    const tutores = response.tutores || [];
    const resumen = response.resumen || {};
    const distribucionDeuda = response.distribucionDeuda || [];

    // Parse numeric values
    const totalTutoresConDeuda = parseInt(resumen.total_tutores_con_deuda) || 0;
    const totalHijos = parseInt(resumen.total_hijos) || 0;
    const totalDeuda = parseFloat(resumen.total_deuda) || 0;
    const deudaPromedio = parseFloat(resumen.deuda_promedio) || 0;

    // Debt distribution chart
    const totalDistribucion =
      distribucionDeuda.reduce(
        (sum: number, d: any) => sum + Number(d.total),
        0
      ) || 1;
    const deudaChartRows = distribucionDeuda.map((d: any) => {
      const pct = ((Number(d.total) / totalDistribucion) * 100).toFixed(2);
      const barWidth = (Number(d.total) / totalDistribucion) * 150;
      const color =
        d.nivel === 'DEUDA_BAJA'
          ? '#888888'
          : d.nivel === 'DEUDA_MEDIA'
            ? '#555555'
            : '#333333';
      return [
        {
          text: `${this.translate.instant(d.nivel)} (${d.rango})`,
          style: 'chartLabel',
          alignment: 'right'
        },
        {
          canvas: [
            { type: 'rect', x: 0, y: 2, w: barWidth, h: 12, color },
            {
              type: 'rect',
              x: 0,
              y: 2,
              w: 150,
              h: 12,
              lineWidth: 0.5,
              lineColor: '#cccccc'
            }
          ]
        },
        { text: `${d.total} (${pct}%)`, style: 'chartValue', alignment: 'left' }
      ];
    });

    // Tutors table
    const tutoresTableBody = tutores.map((t: any, idx: number) => [
      { text: (idx + 1).toString(), style: 'tableCell', alignment: 'center' },
      { text: t.tutor_codigo || '-', style: 'tableCell', alignment: 'center' },
      { text: t.tutor_nombre || '-', style: 'tableCell' },
      { text: t.tutor_tel || '-', style: 'tableCell', alignment: 'center' },
      {
        text: `${this.formatNumber(parseFloat(t.tarifa) || 0, 2)} ${this._currencyService.symbol}`,
        style: 'tableCell',
        alignment: 'right'
      },
      {
        text: `${this.formatNumber(parseFloat(t.pagado) || 0, 2)} ${this._currencyService.symbol}`,
        style: 'tableCell',
        alignment: 'right'
      },
      {
        text: `${this.formatNumber(parseFloat(t.pendiente) || 0, 2)} ${this._currencyService.symbol}`,
        style: 'tableCellBold',
        alignment: 'right'
      }
    ]);

    const docDefinition: any = {
      pageOrientation: 'landscape',
      pageMargins: [30, 30, 30, 50],
      content: [
        // Header
        {
          columns: [
            {
              width: '*',
              stack: [
                {
                  text:
                    this.centro?.nombre_centro +
                    ' ' +
                    (this.centro?.nombre_centro2 || ''),
                  style: 'headerTitle'
                },
                { text: this.centro?.direccion || '', style: 'headerSubtitle' },
                {
                  text: `${this.centro?.cod_post || ''}, ${this.centro?.poblacion || ''}, ${this.centro?.provincia || ''}`,
                  style: 'headerSubtitle'
                }
              ]
            },
            {
              width: 'auto',
              stack: [
                {
                  text: this.translate.instant('INFORME_DEUDA_VENCIDA'),
                  style: 'reportTitle',
                  alignment: 'right'
                },
                {
                  text:
                    this.translate.instant('CURSO') +
                    ': ' +
                    (resumen?.curso_codigo || ''),
                  style: 'reportSubtitle',
                  alignment: 'right'
                }
              ]
            }
          ],
          columnGap: 20
        },
        {
          canvas: [
            {
              type: 'line',
              x1: 0,
              y1: 10,
              x2: 780,
              y2: 10,
              lineWidth: 1,
              lineColor: '#cccccc'
            }
          ]
        },
        { text: '', margin: [0, 15, 0, 0] },

        // Summary section
        {
          text: this.translate.instant('RESUMEN_GENERAL'),
          style: 'sectionTitle',
          margin: [0, 0, 0, 10]
        },
        {
          columns: [
            {
              width: '25%',
              stack: [
                {
                  text: this.translate.instant('TUTORES_CON_DEUDA'),
                  style: 'summaryLabel'
                },
                { text: totalTutoresConDeuda.toString(), style: 'summaryValue' }
              ],
              alignment: 'center'
            },
            {
              width: '25%',
              stack: [
                {
                  text: this.translate.instant('TOTAL_HIJOS'),
                  style: 'summaryLabel'
                },
                { text: totalHijos.toString(), style: 'summaryValue' }
              ],
              alignment: 'center'
            },
            {
              width: '25%',
              stack: [
                {
                  text: this.translate.instant('TOTAL_DEUDA'),
                  style: 'summaryLabel'
                },
                {
                  text: `${this.formatNumber(totalDeuda, 2)} ${this._currencyService.symbol}`,
                  style: 'summaryValue'
                }
              ],
              alignment: 'center'
            },
            {
              width: '25%',
              stack: [
                {
                  text: this.translate.instant('DEUDA_PROMEDIO'),
                  style: 'summaryLabel'
                },
                {
                  text: `${this.formatNumber(deudaPromedio, 2)} ${this._currencyService.symbol}`,
                  style: 'summaryValue'
                }
              ],
              alignment: 'center'
            }
          ]
        },
        { text: '', margin: [0, 20, 0, 0] },

        // Debt distribution chart
        {
          text: this.translate.instant('DISTRIBUCION_DEUDA'),
          style: 'sectionTitle',
          margin: [0, 0, 0, 10]
        },
        {
          table: {
            widths: [120, 160, 80],
            body: deudaChartRows
          },
          layout: 'noBorders'
        },
        { text: '', margin: [0, 20, 0, 0] },

        // Tutors with debt table
        {
          text: this.translate.instant('DETALLE_TUTORES_DEUDA'),
          style: 'sectionTitle',
          margin: [0, 0, 0, 10]
        },
        tutores.length > 0
          ? {
              table: {
                headerRows: 1,
                widths: [25, 50, '*', 70, 60, 60, 70],
                body: [
                  [
                    { text: '#', style: 'tableHeader', alignment: 'center' },
                    {
                      text: this.translate.instant('CODIGO'),
                      style: 'tableHeader',
                      alignment: 'center'
                    },
                    {
                      text: this.translate.instant('TUTOR'),
                      style: 'tableHeader'
                    },
                    {
                      text: this.translate.instant('TELEFONO'),
                      style: 'tableHeader',
                      alignment: 'center'
                    },
                    {
                      text: this.translate.instant('TARIFA'),
                      style: 'tableHeader',
                      alignment: 'right'
                    },
                    {
                      text: this.translate.instant('PAGADO'),
                      style: 'tableHeader',
                      alignment: 'right'
                    },
                    {
                      text: this.translate.instant('PENDIENTE'),
                      style: 'tableHeader',
                      alignment: 'right'
                    }
                  ],
                  ...tutoresTableBody
                ]
              },
              layout: {
                fillColor: (rowIndex: number) =>
                  rowIndex === 0
                    ? '#e0e0e0'
                    : rowIndex % 2 === 0
                      ? '#f5f5f5'
                      : null,
                hLineWidth: () => 0.5,
                vLineWidth: () => 0.5,
                hLineColor: () => '#cccccc',
                vLineColor: () => '#cccccc',
                paddingLeft: () => 4,
                paddingRight: () => 4,
                paddingTop: () => 3,
                paddingBottom: () => 3
              }
            }
          : {
              text: this.translate.instant('SIN_TUTORES_CON_DEUDA'),
              style: 'noData',
              alignment: 'center'
            }
      ],
      styles: {
        headerTitle: {
          fontSize: 14,
          bold: true,
          color: '#000000',
          margin: [0, 0, 0, 2]
        },
        headerSubtitle: { fontSize: 9, color: '#555555', margin: [0, 0, 0, 1] },
        reportTitle: {
          fontSize: 16,
          bold: true,
          color: '#000000',
          margin: [0, 0, 0, 5]
        },
        reportSubtitle: { fontSize: 10, color: '#444444' },
        sectionTitle: { fontSize: 12, bold: true, color: '#000000' },
        tableHeader: {
          fontSize: 8,
          bold: true,
          color: '#000000',
          margin: [0, 2, 0, 2]
        },
        tableCell: { fontSize: 8, color: '#333333' },
        tableCellBold: { fontSize: 8, bold: true, color: '#000000' },
        summaryLabel: { fontSize: 8, color: '#555555', margin: [0, 0, 0, 2] },
        summaryValue: { fontSize: 14, bold: true, color: '#000000' },
        chartLabel: { fontSize: 8, color: '#333333' },
        chartValue: {
          fontSize: 8,
          bold: true,
          color: '#000000',
          margin: [5, 0, 0, 0]
        },
        noData: { fontSize: 10, color: '#888888', italics: true }
      },
      footer: (currentPage: number, pageCount: number) => ({
        columns: [
          {
            text: new Date().toLocaleString(),
            style: 'footerText',
            alignment: 'left',
            margin: [30, 0, 0, 0]
          },
          {
            text: `${this.translate.instant('PAGINA')} ${currentPage} / ${pageCount}`,
            style: 'footerText',
            alignment: 'right',
            margin: [0, 0, 30, 0]
          }
        ],
        margin: [0, 10, 0, 0]
      }),
      defaultStyle: { font: this.getPdfFont() }
    };

    this.finalizeDocForRtl(docDefinition);

    const fileName = `deuda_vencida_${Date.now()}.pdf`;
    (pdfMake as any).createPdf(docDefinition, null, pdfFonts, customVfs).getBlob((blob: Blob) => {
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = fileName;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      this._spinnerService.disableSpinner();
    });
  }

  async generateDeudaVencidaExcel(): Promise<void> {
    this._spinnerService.enableSpinner();

    this._informesService
      .getDeudaVencida({
        id_curso_matricula: this.selectedCurso.id_curso_matricula
      })
      .subscribe({
        next: async (res: any) => {
          if (!res.error && res.data) {
            await this.createDeudaVencidaExcel(res.data);
          } else {
            this._spinnerService.disableSpinner();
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
          this._spinnerService.disableSpinner();
          Swal.fire({
            icon: 'error',
            title: 'Error',
            text: this.translate.instant('ERROR_CONEXION'),
            confirmButtonColor: '#3b82f6'
          });
        }
      });
  }

  private async createDeudaVencidaExcel(response: any): Promise<void> {
    const tutores = response.tutores || [];
    const resumen = response.resumen || {};
    const distribucionDeuda = response.distribucionDeuda || [];

    const workbook = new ExcelJS.Workbook();
    workbook.creator = this.centro?.nombre_centro || 'Sistema';
    workbook.created = new Date();

    // Sheet 1: Summary
    const summarySheet = workbook.addWorksheet(
      this.translate.instant('RESUMEN')
    );

    summarySheet.mergeCells('A1:D1');
    const titleCell = summarySheet.getCell('A1');
    titleCell.value =
      this.centro?.nombre_centro + ' ' + (this.centro?.nombre_centro2 || '');
    titleCell.font = { bold: true, size: 14, color: { argb: '000000' } };
    titleCell.alignment = { horizontal: 'center', vertical: 'middle' };

    summarySheet.mergeCells('A2:D2');
    const subtitleCell = summarySheet.getCell('A2');
    subtitleCell.value = `${this.translate.instant('INFORME_DEUDA_VENCIDA')} - ${this.translate.instant('CURSO')}: ${resumen?.curso_codigo || ''}`;
    subtitleCell.font = { bold: true, size: 12, color: { argb: '444444' } };
    subtitleCell.alignment = { horizontal: 'center', vertical: 'middle' };

    summarySheet.addRow([]);
    summarySheet.addRow([this.translate.instant('RESUMEN_GENERAL')]).font = {
      bold: true,
      size: 12
    };
    summarySheet.addRow([]);

    const summaryHeaders = [
      this.translate.instant('TUTORES_CON_DEUDA'),
      this.translate.instant('TOTAL_HIJOS'),
      this.translate.instant('TOTAL_DEUDA'),
      this.translate.instant('DEUDA_PROMEDIO')
    ];
    const summaryHeaderRow = summarySheet.addRow(summaryHeaders);
    summaryHeaderRow.eachCell((cell) => {
      cell.font = { bold: true, color: { argb: '000000' } };
      cell.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'E0E0E0' }
      };
      cell.alignment = { horizontal: 'center' };
    });

    summarySheet
      .addRow([
        resumen.total_tutores_con_deuda || 0,
        resumen.total_hijos || 0,
        `${this.formatNumber(parseFloat(resumen.total_deuda) || 0, 2)} ${this._currencyService.symbol}`,
        `${this.formatNumber(parseFloat(resumen.deuda_promedio) || 0, 2)} ${this._currencyService.symbol}`
      ])
      .eachCell((cell) => {
        cell.font = { bold: true, size: 14 };
        cell.alignment = { horizontal: 'center' };
      });

    // Debt distribution
    summarySheet.addRow([]);
    summarySheet.addRow([]);
    summarySheet.addRow([this.translate.instant('DISTRIBUCION_DEUDA')]).font = {
      bold: true,
      size: 12
    };
    summarySheet.addRow([]);

    const deudaHeaders = [
      this.translate.instant('NIVEL'),
      this.translate.instant('RANGO'),
      this.translate.instant('TOTAL')
    ];
    const deudaHeaderRow = summarySheet.addRow(deudaHeaders);
    deudaHeaderRow.eachCell((cell) => {
      cell.font = { bold: true, color: { argb: '000000' } };
      cell.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'E0E0E0' }
      };
      cell.alignment = { horizontal: 'center' };
    });

    distribucionDeuda.forEach((d: any) => {
      summarySheet.addRow([this.translate.instant(d.nivel), d.rango, d.total]);
    });

    summarySheet.columns = [
      { width: 20 },
      { width: 15 },
      { width: 15 },
      { width: 15 }
    ];

    // Sheet 2: Detail
    const detailSheet = workbook.addWorksheet(
      this.translate.instant('DETALLE_TUTORES')
    );

    detailSheet.mergeCells('A1:G1');
    const detailTitleCell = detailSheet.getCell('A1');
    detailTitleCell.value = `${this.translate.instant('INFORME_DEUDA_VENCIDA')} - ${this.translate.instant('CURSO')}: ${resumen?.curso_codigo || ''}`;
    detailTitleCell.font = { bold: true, size: 14, color: { argb: '000000' } };
    detailTitleCell.alignment = { horizontal: 'center', vertical: 'middle' };

    detailSheet.addRow([]);

    const detailHeaders = [
      '#',
      this.translate.instant('CODIGO'),
      this.translate.instant('TUTOR'),
      this.translate.instant('TELEFONO'),
      this.translate.instant('TARIFA'),
      this.translate.instant('PAGADO'),
      this.translate.instant('PENDIENTE')
    ];
    const detailHeaderRow = detailSheet.addRow(detailHeaders);
    detailHeaderRow.eachCell((cell) => {
      cell.font = { bold: true, color: { argb: '000000' } };
      cell.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'E0E0E0' }
      };
      cell.alignment = { horizontal: 'center' };
      cell.border = {
        top: { style: 'thin', color: { argb: 'CCCCCC' } },
        bottom: { style: 'thin', color: { argb: 'CCCCCC' } },
        left: { style: 'thin', color: { argb: 'CCCCCC' } },
        right: { style: 'thin', color: { argb: 'CCCCCC' } }
      };
    });

    tutores.forEach((t: any, idx: number) => {
      const row = detailSheet.addRow([
        idx + 1,
        t.tutor_codigo || '-',
        t.tutor_nombre || '-',
        t.tutor_tel || '-',
        `${this.formatNumber(parseFloat(t.tarifa) || 0, 2)} ${this._currencyService.symbol}`,
        `${this.formatNumber(parseFloat(t.pagado) || 0, 2)} ${this._currencyService.symbol}`,
        `${this.formatNumber(parseFloat(t.pendiente) || 0, 2)} ${this._currencyService.symbol}`
      ]);
      row.eachCell((cell, colNumber) => {
        cell.border = {
          top: { style: 'thin', color: { argb: 'CCCCCC' } },
          bottom: { style: 'thin', color: { argb: 'CCCCCC' } },
          left: { style: 'thin', color: { argb: 'CCCCCC' } },
          right: { style: 'thin', color: { argb: 'CCCCCC' } }
        };
        if (colNumber === 7) {
          cell.font = { bold: true };
        }
      });
    });

    detailSheet.columns = [
      { width: 8 },
      { width: 12 },
      { width: 35 },
      { width: 15 },
      { width: 12 },
      { width: 12 },
      { width: 12 }
    ];

    // Generate file
    const buffer = await workbook.xlsx.writeBuffer();
    const blob = new Blob([buffer], {
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    });
    FileSaver.saveAs(blob, `deuda_vencida_${Date.now()}.xlsx`);
    this._spinnerService.disableSpinner();
  }

  // ============================================
  //    INFORME: ASISTENCIA
  // ============================================

  generateAsistenciaPDF(): void {
    this._spinnerService.enableSpinner();
    this._informesService
      .getAsistencia({
        id_curso_matricula: this.selectedCurso.id_curso_matricula
      })
      .subscribe({
        next: (res: any) => {
          if (!res.error && res.data) {
            this.generateAsistenciaLTR(res.data);
          } else {
            this._spinnerService.disableSpinner();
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
          this._spinnerService.disableSpinner();
          Swal.fire({
            icon: 'error',
            title: 'Error',
            text: this.translate.instant('ERROR_CONEXION'),
            confirmButtonColor: '#3b82f6'
          });
        }
      });
  }

  private generateAsistenciaLTR(response: any): void {
    const resumen = response.resumen || {};
    const porClase = response.porClase || [];
    const topFaltas = response.topFaltas || [];
    const porMes = response.porMes || [];
    const porDiaSemana = response.porDiaSemana || [];

    // Parse numeric values
    const totalRegistros = parseInt(resumen.total_registros) || 0;
    const totalAsistencias = parseInt(resumen.total_asistencias) || 0;
    const totalFaltas = parseInt(resumen.total_faltas) || 0;
    const totalRetrasos = parseInt(resumen.total_retrasos) || 0;
    const totalAlumnos = parseInt(resumen.total_alumnos) || 0;
    const totalDias = parseInt(resumen.total_dias) || 0;
    const porcentajeAsistencia = parseFloat(resumen.porcentaje_asistencia) || 0;
    const porcentajeFaltas = parseFloat(resumen.porcentaje_faltas) || 0;

    // KPI Cards data
    const kpiData = [
      {
        label: this.translate.instant('TOTAL_REGISTROS'),
        value: this.formatNumber(totalRegistros),
        icon: '📊'
      },
      {
        label: this.translate.instant('ASISTENCIAS'),
        value: `${this.formatNumber(totalAsistencias)} (${this.formatNumber(porcentajeAsistencia, 1)}%)`,
        icon: '✓'
      },
      {
        label: this.translate.instant('FALTAS'),
        value: `${this.formatNumber(totalFaltas)} (${this.formatNumber(porcentajeFaltas, 1)}%)`,
        icon: '✗'
      },
      {
        label: this.translate.instant('RETRASOS'),
        value: this.formatNumber(totalRetrasos),
        icon: '⏰'
      },
      {
        label: this.translate.instant('ALUMNOS'),
        value: this.formatNumber(totalAlumnos),
        icon: '👥'
      },
      {
        label: this.translate.instant('DIAS_LECTIVOS'),
        value: this.formatNumber(totalDias),
        icon: '📅'
      }
    ];

    // Progress bar for attendance
    const attendanceBarWidth = Math.min(porcentajeAsistencia, 100) * 4;

    // By class table
    const claseTableBody = porClase.map((c: any) => [
      { text: c.clase_codigo || '-', style: 'tableCell', alignment: 'center' },
      { text: c.nivel_codigo || '-', style: 'tableCell', alignment: 'center' },
      {
        text: this.formatNumber(parseInt(c.num_alumnos) || 0),
        style: 'tableCell',
        alignment: 'center'
      },
      {
        text: this.formatNumber(parseInt(c.asistencias) || 0),
        style: 'tableCell',
        alignment: 'center'
      },
      {
        text: this.formatNumber(parseInt(c.faltas) || 0),
        style: 'tableCell',
        alignment: 'center'
      },
      {
        text: this.formatNumber(parseInt(c.retrasos) || 0),
        style: 'tableCell',
        alignment: 'center'
      },
      {
        text: `${this.formatNumber(parseFloat(c.porcentaje_asistencia) || 0, 1)}%`,
        style:
          c.porcentaje_asistencia >= 90
            ? 'tableCellGood'
            : c.porcentaje_asistencia >= 75
              ? 'tableCell'
              : 'tableCellBad',
        alignment: 'center'
      }
    ]);

    // Top absences table
    const topFaltasTableBody = topFaltas.map((a: any, idx: number) => [
      { text: (idx + 1).toString(), style: 'tableCell', alignment: 'center' },
      { text: a.alumno_codigo || '-', style: 'tableCell', alignment: 'center' },
      { text: a.alumno_nombre || '-', style: 'tableCell' },
      { text: a.clase_codigo || '-', style: 'tableCell', alignment: 'center' },
      {
        text: this.formatNumber(parseInt(a.faltas) || 0),
        style: 'tableCellBold',
        alignment: 'center'
      },
      {
        text: this.formatNumber(parseInt(a.retrasos) || 0),
        style: 'tableCell',
        alignment: 'center'
      },
      {
        text: `${this.formatNumber(parseFloat(a.porcentaje_faltas) || 0, 1)}%`,
        style: 'tableCellBad',
        alignment: 'center'
      }
    ]);

    // Monthly trend chart (horizontal bars)
    const maxMesRegistros = Math.max(
      ...porMes.map((m: any) => parseInt(m.total_registros) || 1),
      1
    );
    const monthNames = [
      '',
      'Ene',
      'Feb',
      'Mar',
      'Abr',
      'May',
      'Jun',
      'Jul',
      'Ago',
      'Sep',
      'Oct',
      'Nov',
      'Dic'
    ];
    const monthChartRows = porMes.map((m: any) => {
      const pctAsist = parseFloat(m.porcentaje_asistencia) || 0;
      const barWidth = (pctAsist / 100) * 200;
      const color =
        pctAsist >= 90 ? '#555555' : pctAsist >= 75 ? '#777777' : '#333333';
      return [
        {
          text: `${monthNames[parseInt(m.mes)] || m.periodo}`,
          style: 'chartLabel',
          alignment: 'right'
        },
        {
          canvas: [
            { type: 'rect', x: 0, y: 2, w: barWidth, h: 12, color },
            {
              type: 'rect',
              x: 0,
              y: 2,
              w: 200,
              h: 12,
              lineWidth: 0.5,
              lineColor: '#cccccc'
            }
          ]
        },
        {
          text: `${this.formatNumber(pctAsist, 1)}%`,
          style: 'chartValue',
          alignment: 'left'
        }
      ];
    });

    // Day of week chart
    const dayChartRows = porDiaSemana.map((d: any) => {
      const pctAsist = parseFloat(d.porcentaje_asistencia) || 0;
      const barWidth = (pctAsist / 100) * 150;
      return [
        { text: d.nombre_dia || '-', style: 'chartLabel', alignment: 'right' },
        {
          canvas: [
            { type: 'rect', x: 0, y: 2, w: barWidth, h: 12, color: '#666666' },
            {
              type: 'rect',
              x: 0,
              y: 2,
              w: 150,
              h: 12,
              lineWidth: 0.5,
              lineColor: '#cccccc'
            }
          ]
        },
        {
          text: `${this.formatNumber(pctAsist, 1)}%`,
          style: 'chartValue',
          alignment: 'left'
        }
      ];
    });

    const docDefinition: any = {
      pageOrientation: 'landscape',
      pageMargins: [30, 30, 30, 50],
      content: [
        // Header
        {
          columns: [
            {
              width: '*',
              stack: [
                {
                  text:
                    this.centro?.nombre_centro +
                    ' ' +
                    (this.centro?.nombre_centro2 || ''),
                  style: 'headerTitle'
                },
                { text: this.centro?.direccion || '', style: 'headerSubtitle' },
                {
                  text: `${this.centro?.cod_post || ''}, ${this.centro?.poblacion || ''}, ${this.centro?.provincia || ''}`,
                  style: 'headerSubtitle'
                }
              ]
            },
            {
              width: 'auto',
              stack: [
                {
                  text: this.translate.instant('INFORME_ASISTENCIA'),
                  style: 'reportTitle',
                  alignment: 'right'
                },
                {
                  text:
                    this.translate.instant('CURSO') +
                    ': ' +
                    (resumen?.curso_codigo || ''),
                  style: 'reportSubtitle',
                  alignment: 'right'
                }
              ]
            }
          ],
          columnGap: 20
        },
        {
          canvas: [
            {
              type: 'line',
              x1: 0,
              y1: 10,
              x2: 780,
              y2: 10,
              lineWidth: 1,
              lineColor: '#cccccc'
            }
          ]
        },
        { text: '', margin: [0, 15, 0, 0] },

        // KPI Summary Cards
        {
          text: this.translate.instant('RESUMEN_GENERAL'),
          style: 'sectionTitle',
          margin: [0, 0, 0, 10]
        },
        {
          columns: kpiData.map((kpi) => ({
            width: '*',
            stack: [
              { text: kpi.label, style: 'kpiLabel', alignment: 'center' },
              { text: kpi.value, style: 'kpiValue', alignment: 'center' }
            ]
          }))
        },
        { text: '', margin: [0, 10, 0, 0] },

        // Attendance progress bar
        {
          text: this.translate.instant('TASA_ASISTENCIA_GLOBAL'),
          style: 'sectionTitle',
          margin: [0, 10, 0, 8]
        },
        {
          columns: [
            {
              width: 'auto',
              canvas: [
                {
                  type: 'rect',
                  x: 0,
                  y: 0,
                  w: attendanceBarWidth,
                  h: 25,
                  color:
                    porcentajeAsistencia >= 90
                      ? '#555555'
                      : porcentajeAsistencia >= 75
                        ? '#777777'
                        : '#333333'
                },
                {
                  type: 'rect',
                  x: 0,
                  y: 0,
                  w: 400,
                  h: 25,
                  lineWidth: 1,
                  lineColor: '#cccccc'
                }
              ]
            },
            {
              text: `${this.formatNumber(porcentajeAsistencia, 2)}%`,
              style: 'progressValue',
              margin: [10, 3, 0, 0]
            }
          ]
        },
        { text: '', margin: [0, 20, 0, 0] },

        // Two columns: By Class + Top Absences
        {
          columns: [
            {
              width: '55%',
              stack: [
                {
                  text: this.translate.instant('ASISTENCIA_POR_CLASE'),
                  style: 'sectionTitle',
                  margin: [0, 0, 0, 8]
                },
                porClase.length > 0
                  ? {
                      table: {
                        headerRows: 1,
                        widths: [50, 40, 35, 45, 35, 40, 50],
                        body: [
                          [
                            {
                              text: this.translate.instant('CLASE'),
                              style: 'tableHeader',
                              alignment: 'center'
                            },
                            {
                              text: this.translate.instant('NIVEL'),
                              style: 'tableHeader',
                              alignment: 'center'
                            },
                            {
                              text: this.translate.instant('ALUM'),
                              style: 'tableHeader',
                              alignment: 'center'
                            },
                            {
                              text: this.translate.instant('ASIST'),
                              style: 'tableHeader',
                              alignment: 'center'
                            },
                            {
                              text: this.translate.instant('FALT'),
                              style: 'tableHeader',
                              alignment: 'center'
                            },
                            {
                              text: this.translate.instant('RETR'),
                              style: 'tableHeader',
                              alignment: 'center'
                            },
                            {
                              text: '% ' + this.translate.instant('ASIST'),
                              style: 'tableHeader',
                              alignment: 'center'
                            }
                          ],
                          ...claseTableBody
                        ]
                      },
                      layout: {
                        fillColor: (rowIndex: number) =>
                          rowIndex === 0
                            ? '#e0e0e0'
                            : rowIndex % 2 === 0
                              ? '#f5f5f5'
                              : null,
                        hLineWidth: () => 0.5,
                        vLineWidth: () => 0.5,
                        hLineColor: () => '#cccccc',
                        vLineColor: () => '#cccccc',
                        paddingLeft: () => 3,
                        paddingRight: () => 3,
                        paddingTop: () => 2,
                        paddingBottom: () => 2
                      }
                    }
                  : {
                      text: this.translate.instant('SIN_DATOS'),
                      style: 'noData'
                    }
              ]
            },
            { width: 20, text: '' },
            {
              width: '*',
              stack: [
                {
                  text: this.translate.instant('TOP_ALUMNOS_FALTAS'),
                  style: 'sectionTitle',
                  margin: [0, 0, 0, 8]
                },
                topFaltas.length > 0
                  ? {
                      table: {
                        headerRows: 1,
                        widths: [15, 35, '*', 35, 25, 25, 35],
                        body: [
                          [
                            {
                              text: '#',
                              style: 'tableHeader',
                              alignment: 'center'
                            },
                            {
                              text: this.translate.instant('COD'),
                              style: 'tableHeader',
                              alignment: 'center'
                            },
                            {
                              text: this.translate.instant('ALUMNO'),
                              style: 'tableHeader'
                            },
                            {
                              text: this.translate.instant('CLASE'),
                              style: 'tableHeader',
                              alignment: 'center'
                            },
                            {
                              text: this.translate.instant('FALT'),
                              style: 'tableHeader',
                              alignment: 'center'
                            },
                            {
                              text: this.translate.instant('RETR'),
                              style: 'tableHeader',
                              alignment: 'center'
                            },
                            {
                              text: '%',
                              style: 'tableHeader',
                              alignment: 'center'
                            }
                          ],
                          ...topFaltasTableBody
                        ]
                      },
                      layout: {
                        fillColor: (rowIndex: number) =>
                          rowIndex === 0
                            ? '#e0e0e0'
                            : rowIndex % 2 === 0
                              ? '#f5f5f5'
                              : null,
                        hLineWidth: () => 0.5,
                        vLineWidth: () => 0.5,
                        hLineColor: () => '#cccccc',
                        vLineColor: () => '#cccccc',
                        paddingLeft: () => 2,
                        paddingRight: () => 2,
                        paddingTop: () => 2,
                        paddingBottom: () => 2
                      }
                    }
                  : {
                      text: this.translate.instant('SIN_ALUMNOS_FALTAS'),
                      style: 'noData'
                    }
              ]
            }
          ]
        },
        { text: '', margin: [0, 20, 0, 0] },

        // Two columns: Monthly trend + Day of week
        {
          columns: [
            {
              width: '55%',
              stack: [
                {
                  text: this.translate.instant('EVOLUCION_MENSUAL'),
                  style: 'sectionTitle',
                  margin: [0, 0, 0, 8]
                },
                porMes.length > 0
                  ? {
                      table: {
                        widths: [50, 210, 50],
                        body: monthChartRows
                      },
                      layout: 'noBorders'
                    }
                  : {
                      text: this.translate.instant('SIN_DATOS'),
                      style: 'noData'
                    }
              ]
            },
            { width: 20, text: '' },
            {
              width: '*',
              stack: [
                {
                  text: this.translate.instant('ASISTENCIA_POR_DIA_SEMANA'),
                  style: 'sectionTitle',
                  margin: [0, 0, 0, 8]
                },
                porDiaSemana.length > 0
                  ? {
                      table: {
                        widths: [70, 160, 50],
                        body: dayChartRows
                      },
                      layout: 'noBorders'
                    }
                  : {
                      text: this.translate.instant('SIN_DATOS'),
                      style: 'noData'
                    }
              ]
            }
          ]
        }
      ],
      styles: {
        headerTitle: {
          fontSize: 14,
          bold: true,
          color: '#000000',
          margin: [0, 0, 0, 2]
        },
        headerSubtitle: { fontSize: 9, color: '#555555', margin: [0, 0, 0, 1] },
        reportTitle: {
          fontSize: 16,
          bold: true,
          color: '#000000',
          margin: [0, 0, 0, 5]
        },
        reportSubtitle: { fontSize: 10, color: '#444444' },
        sectionTitle: { fontSize: 11, bold: true, color: '#000000' },
        kpiLabel: { fontSize: 8, color: '#555555', margin: [0, 0, 0, 2] },
        kpiValue: { fontSize: 16, bold: true, color: '#000000' },
        progressValue: { fontSize: 14, bold: true, color: '#000000' },
        tableHeader: {
          fontSize: 7,
          bold: true,
          color: '#000000',
          margin: [0, 2, 0, 2]
        },
        tableCell: { fontSize: 7, color: '#333333' },
        tableCellBold: { fontSize: 7, bold: true, color: '#000000' },
        tableCellGood: { fontSize: 7, bold: true, color: '#333333' },
        tableCellBad: { fontSize: 7, bold: true, color: '#000000' },
        chartLabel: { fontSize: 8, color: '#333333' },
        chartValue: {
          fontSize: 8,
          bold: true,
          color: '#000000',
          margin: [5, 0, 0, 0]
        },
        noData: { fontSize: 9, color: '#888888', italics: true }
      },
      footer: (currentPage: number, pageCount: number) => ({
        columns: [
          {
            text: new Date().toLocaleString(),
            style: 'footerText',
            alignment: 'left',
            margin: [30, 0, 0, 0]
          },
          {
            text: `${this.translate.instant('PAGINA')} ${currentPage} / ${pageCount}`,
            style: 'footerText',
            alignment: 'right',
            margin: [0, 0, 30, 0]
          }
        ],
        margin: [0, 10, 0, 0]
      }),
      defaultStyle: { font: this.getPdfFont() }
    };

    this.finalizeDocForRtl(docDefinition);

    const fileName = `asistencia_${Date.now()}.pdf`;
    (pdfMake as any).createPdf(docDefinition, null, pdfFonts, customVfs).getBlob((blob: Blob) => {
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = fileName;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      this._spinnerService.disableSpinner();
    });
  }

  async generateAsistenciaExcel(): Promise<void> {
    this._spinnerService.enableSpinner();

    this._informesService
      .getAsistencia({
        id_curso_matricula: this.selectedCurso.id_curso_matricula
      })
      .subscribe({
        next: async (res: any) => {
          if (!res.error && res.data) {
            await this.createAsistenciaExcel(res.data);
          } else {
            this._spinnerService.disableSpinner();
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
          this._spinnerService.disableSpinner();
          Swal.fire({
            icon: 'error',
            title: 'Error',
            text: this.translate.instant('ERROR_CONEXION'),
            confirmButtonColor: '#3b82f6'
          });
        }
      });
  }

  private async createAsistenciaExcel(response: any): Promise<void> {
    const resumen = response.resumen || {};
    const porClase = response.porClase || [];
    const topFaltas = response.topFaltas || [];
    const porMes = response.porMes || [];
    const porDiaSemana = response.porDiaSemana || [];

    const workbook = new ExcelJS.Workbook();
    workbook.creator = this.centro?.nombre_centro || 'Sistema';
    workbook.created = new Date();

    // Sheet 1: Summary
    const summarySheet = workbook.addWorksheet(
      this.translate.instant('RESUMEN')
    );

    summarySheet.mergeCells('A1:F1');
    const titleCell = summarySheet.getCell('A1');
    titleCell.value =
      this.centro?.nombre_centro + ' ' + (this.centro?.nombre_centro2 || '');
    titleCell.font = { bold: true, size: 14, color: { argb: '000000' } };
    titleCell.alignment = { horizontal: 'center', vertical: 'middle' };

    summarySheet.mergeCells('A2:F2');
    const subtitleCell = summarySheet.getCell('A2');
    subtitleCell.value = `${this.translate.instant('INFORME_ASISTENCIA')} - ${this.translate.instant('CURSO')}: ${resumen?.curso_codigo || ''}`;
    subtitleCell.font = { bold: true, size: 12, color: { argb: '444444' } };
    subtitleCell.alignment = { horizontal: 'center', vertical: 'middle' };

    summarySheet.addRow([]);
    summarySheet.addRow([this.translate.instant('RESUMEN_GENERAL')]).font = {
      bold: true,
      size: 12
    };
    summarySheet.addRow([]);

    const summaryHeaders = [
      this.translate.instant('TOTAL_REGISTROS'),
      this.translate.instant('ASISTENCIAS'),
      this.translate.instant('FALTAS'),
      this.translate.instant('RETRASOS'),
      this.translate.instant('ALUMNOS'),
      this.translate.instant('DIAS_LECTIVOS')
    ];
    const summaryHeaderRow = summarySheet.addRow(summaryHeaders);
    summaryHeaderRow.eachCell((cell) => {
      cell.font = { bold: true, color: { argb: '000000' } };
      cell.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'E0E0E0' }
      };
      cell.alignment = { horizontal: 'center' };
    });

    summarySheet
      .addRow([
        this.formatNumber(resumen.total_registros || 0),
        `${this.formatNumber(resumen.total_asistencias || 0)} (${this.formatNumber(parseFloat(resumen.porcentaje_asistencia) || 0, 1)}%)`,
        `${this.formatNumber(resumen.total_faltas || 0)} (${this.formatNumber(parseFloat(resumen.porcentaje_faltas) || 0, 1)}%)`,
        this.formatNumber(resumen.total_retrasos || 0),
        this.formatNumber(resumen.total_alumnos || 0),
        this.formatNumber(resumen.total_dias || 0)
      ])
      .eachCell((cell) => {
        cell.font = { bold: true, size: 12 };
        cell.alignment = { horizontal: 'center' };
      });

    summarySheet.columns = [
      { width: 18 },
      { width: 18 },
      { width: 18 },
      { width: 15 },
      { width: 12 },
      { width: 15 }
    ];

    // Sheet 2: By Class
    const classSheet = workbook.addWorksheet(
      this.translate.instant('POR_CLASE')
    );

    classSheet.mergeCells('A1:G1');
    const classTitleCell = classSheet.getCell('A1');
    classTitleCell.value = `${this.translate.instant('ASISTENCIA_POR_CLASE')} - ${this.translate.instant('CURSO')}: ${resumen?.curso_codigo || ''}`;
    classTitleCell.font = { bold: true, size: 14, color: { argb: '000000' } };
    classTitleCell.alignment = { horizontal: 'center', vertical: 'middle' };

    classSheet.addRow([]);

    const classHeaders = [
      this.translate.instant('CLASE'),
      this.translate.instant('NIVEL'),
      this.translate.instant('ALUMNOS'),
      this.translate.instant('ASISTENCIAS'),
      this.translate.instant('FALTAS'),
      this.translate.instant('RETRASOS'),
      '% ' + this.translate.instant('ASISTENCIA')
    ];
    const classHeaderRow = classSheet.addRow(classHeaders);
    classHeaderRow.eachCell((cell) => {
      cell.font = { bold: true, color: { argb: '000000' } };
      cell.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'E0E0E0' }
      };
      cell.alignment = { horizontal: 'center' };
      cell.border = {
        top: { style: 'thin', color: { argb: 'CCCCCC' } },
        bottom: { style: 'thin', color: { argb: 'CCCCCC' } },
        left: { style: 'thin', color: { argb: 'CCCCCC' } },
        right: { style: 'thin', color: { argb: 'CCCCCC' } }
      };
    });

    porClase.forEach((c: any) => {
      const row = classSheet.addRow([
        c.clase_codigo || '-',
        c.nivel_codigo || '-',
        this.formatNumber(c.num_alumnos || 0),
        this.formatNumber(c.asistencias || 0),
        this.formatNumber(c.faltas || 0),
        this.formatNumber(c.retrasos || 0),
        `${this.formatNumber(parseFloat(c.porcentaje_asistencia) || 0, 1)}%`
      ]);
      row.eachCell((cell) => {
        cell.border = {
          top: { style: 'thin', color: { argb: 'CCCCCC' } },
          bottom: { style: 'thin', color: { argb: 'CCCCCC' } },
          left: { style: 'thin', color: { argb: 'CCCCCC' } },
          right: { style: 'thin', color: { argb: 'CCCCCC' } }
        };
        cell.alignment = { horizontal: 'center' };
      });
    });

    classSheet.columns = [
      { width: 15 },
      { width: 12 },
      { width: 12 },
      { width: 14 },
      { width: 12 },
      { width: 12 },
      { width: 15 }
    ];

    // Sheet 3: Top Absences
    const absencesSheet = workbook.addWorksheet(
      this.translate.instant('TOP_FALTAS')
    );

    absencesSheet.mergeCells('A1:G1');
    const absencesTitleCell = absencesSheet.getCell('A1');
    absencesTitleCell.value = this.translate.instant('TOP_ALUMNOS_FALTAS');
    absencesTitleCell.font = {
      bold: true,
      size: 14,
      color: { argb: '000000' }
    };
    absencesTitleCell.alignment = { horizontal: 'center', vertical: 'middle' };

    absencesSheet.addRow([]);

    const absencesHeaders = [
      '#',
      this.translate.instant('CODIGO'),
      this.translate.instant('ALUMNO'),
      this.translate.instant('CLASE'),
      this.translate.instant('FALTAS'),
      this.translate.instant('RETRASOS'),
      '% ' + this.translate.instant('FALTAS')
    ];
    const absencesHeaderRow = absencesSheet.addRow(absencesHeaders);
    absencesHeaderRow.eachCell((cell) => {
      cell.font = { bold: true, color: { argb: '000000' } };
      cell.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'E0E0E0' }
      };
      cell.alignment = { horizontal: 'center' };
      cell.border = {
        top: { style: 'thin', color: { argb: 'CCCCCC' } },
        bottom: { style: 'thin', color: { argb: 'CCCCCC' } },
        left: { style: 'thin', color: { argb: 'CCCCCC' } },
        right: { style: 'thin', color: { argb: 'CCCCCC' } }
      };
    });

    topFaltas.forEach((a: any, idx: number) => {
      const row = absencesSheet.addRow([
        idx + 1,
        a.alumno_codigo || '-',
        a.alumno_nombre || '-',
        a.clase_codigo || '-',
        this.formatNumber(a.faltas || 0),
        this.formatNumber(a.retrasos || 0),
        `${this.formatNumber(parseFloat(a.porcentaje_faltas) || 0, 1)}%`
      ]);
      row.eachCell((cell, colNumber) => {
        cell.border = {
          top: { style: 'thin', color: { argb: 'CCCCCC' } },
          bottom: { style: 'thin', color: { argb: 'CCCCCC' } },
          left: { style: 'thin', color: { argb: 'CCCCCC' } },
          right: { style: 'thin', color: { argb: 'CCCCCC' } }
        };
        if (colNumber === 5) {
          cell.font = { bold: true };
        }
      });
    });

    absencesSheet.columns = [
      { width: 6 },
      { width: 12 },
      { width: 35 },
      { width: 12 },
      { width: 10 },
      { width: 12 },
      { width: 12 }
    ];

    // Sheet 4: Monthly Trend
    const monthlySheet = workbook.addWorksheet(
      this.translate.instant('EVOLUCION_MENSUAL')
    );

    monthlySheet.mergeCells('A1:E1');
    const monthlyTitleCell = monthlySheet.getCell('A1');
    monthlyTitleCell.value = this.translate.instant('EVOLUCION_MENSUAL');
    monthlyTitleCell.font = { bold: true, size: 14, color: { argb: '000000' } };
    monthlyTitleCell.alignment = { horizontal: 'center', vertical: 'middle' };

    monthlySheet.addRow([]);

    const monthlyHeaders = [
      this.translate.instant('PERIODO'),
      this.translate.instant('REGISTROS'),
      this.translate.instant('ASISTENCIAS'),
      this.translate.instant('FALTAS'),
      '% ' + this.translate.instant('ASISTENCIA')
    ];
    const monthlyHeaderRow = monthlySheet.addRow(monthlyHeaders);
    monthlyHeaderRow.eachCell((cell) => {
      cell.font = { bold: true, color: { argb: '000000' } };
      cell.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'E0E0E0' }
      };
      cell.alignment = { horizontal: 'center' };
    });

    porMes.forEach((m: any) => {
      monthlySheet.addRow([
        m.periodo || '-',
        this.formatNumber(m.total_registros || 0),
        this.formatNumber(m.asistencias || 0),
        this.formatNumber(m.faltas || 0),
        `${this.formatNumber(parseFloat(m.porcentaje_asistencia) || 0, 1)}%`
      ]);
    });

    monthlySheet.columns = [
      { width: 12 },
      { width: 12 },
      { width: 14 },
      { width: 10 },
      { width: 15 }
    ];

    // Generate file
    const buffer = await workbook.xlsx.writeBuffer();
    const blob = new Blob([buffer], {
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    });
    FileSaver.saveAs(blob, `asistencia_${Date.now()}.xlsx`);
    this._spinnerService.disableSpinner();
  }

  // ==================== ESTADÍSTICAS DE ASISTENCIA ====================

  generateEstadisticasAsistenciaPDF(): void {
    this._spinnerService.enableSpinner();
    this._informesService
      .getEstadisticasAsistencia({
        id_curso_matricula: this.selectedCurso!.id_curso_matricula
      })
      .subscribe({
        next: (response) => {
          if (response?.data) {
            this.createEstadisticasAsistenciaPDF(response.data);
          } else {
            this._spinnerService.disableSpinner();
            Swal.fire({
              icon: 'warning',
              title: this.translate.instant('ATENCION'),
              text: this.translate.instant('SIN_DATOS'),
              confirmButtonColor: '#3b82f6'
            });
          }
        },
        error: () => {
          this._spinnerService.disableSpinner();
          Swal.fire({
            icon: 'error',
            title: 'Error',
            text: this.translate.instant('ERROR_CONEXION'),
            confirmButtonColor: '#3b82f6'
          });
        }
      });
  }

  private createEstadisticasAsistenciaPDF(response: any): void {
    const resumen = response.resumen || {};
    const porMateria = response.porMateria || [];
    const porEvaluacion = response.porEvaluacion || [];
    const porNivel = response.porNivel || [];
    const alumnosCriticos = response.alumnosCriticos || [];
    const alertas = response.alertas || {};

    // Parse numeric values
    const totalRegistros = parseInt(resumen.total_registros) || 0;
    const totalAsistencias = parseInt(resumen.total_asistencias) || 0;
    const totalFaltas = parseInt(resumen.total_faltas) || 0;
    const totalRetrasos = parseInt(resumen.total_retrasos) || 0;
    const totalAlumnos = parseInt(resumen.total_alumnos) || 0;
    const totalClases = parseInt(resumen.total_clases) || 0;
    const totalMaterias = parseInt(resumen.total_materias) || 0;
    const porcentajeAsistencia = parseFloat(resumen.porcentaje_asistencia) || 0;

    // KPI Cards
    const kpiData = [
      {
        label: this.translate.instant('REGISTROS'),
        value: this.formatNumber(totalRegistros),
        icon: '📊'
      },
      {
        label: this.translate.instant('ASISTENCIA'),
        value: `${this.formatNumber(porcentajeAsistencia, 1)}%`,
        icon: '✓'
      },
      {
        label: this.translate.instant('ALUMNOS'),
        value: this.formatNumber(totalAlumnos),
        icon: '👥'
      },
      {
        label: this.translate.instant('CLASES'),
        value: this.formatNumber(totalClases),
        icon: '🏫'
      },
      {
        label: this.translate.instant('MATERIAS'),
        value: this.formatNumber(totalMaterias),
        icon: '📚'
      }
    ];

    // By subject table
    const materiaTableBody = porMateria.slice(0, 10).map((m: any) => [
      {
        text: m.materia_codigo || '-',
        style: 'tableCell',
        alignment: 'center'
      },
      { text: m.materia_nombre || '-', style: 'tableCell' },
      {
        text: this.formatNumber(parseInt(m.asistencias) || 0),
        style: 'tableCell',
        alignment: 'center'
      },
      {
        text: this.formatNumber(parseInt(m.faltas) || 0),
        style: 'tableCellBold',
        alignment: 'center'
      },
      {
        text: `${this.formatNumber(parseFloat(m.porcentaje_asistencia) || 0, 1)}%`,
        style:
          m.porcentaje_asistencia >= 90
            ? 'tableCellGood'
            : m.porcentaje_asistencia >= 75
              ? 'tableCell'
              : 'tableCellBad',
        alignment: 'center'
      }
    ]);

    // By evaluation table
    const evalTableBody = porEvaluacion.map((e: any) => [
      {
        text: e.evaluacion_codigo || '-',
        style: 'tableCell',
        alignment: 'center'
      },
      { text: e.fecha_ini || '-', style: 'tableCell', alignment: 'center' },
      { text: e.fecha_fin || '-', style: 'tableCell', alignment: 'center' },
      {
        text: this.formatNumber(parseInt(e.asistencias) || 0),
        style: 'tableCell',
        alignment: 'center'
      },
      {
        text: this.formatNumber(parseInt(e.faltas) || 0),
        style: 'tableCell',
        alignment: 'center'
      },
      {
        text: `${this.formatNumber(parseFloat(e.porcentaje_asistencia) || 0, 1)}%`,
        style:
          e.porcentaje_asistencia >= 90
            ? 'tableCellGood'
            : e.porcentaje_asistencia >= 75
              ? 'tableCell'
              : 'tableCellBad',
        alignment: 'center'
      }
    ]);

    // By level chart
    const maxNivelRegistros = Math.max(
      ...porNivel.map((n: any) => parseInt(n.total_registros) || 1),
      1
    );
    const nivelChartRows = porNivel.map((n: any) => {
      const pct = parseFloat(n.porcentaje_asistencia) || 0;
      const barWidth = (pct / 100) * 200;
      const color = pct >= 90 ? '#555555' : pct >= 75 ? '#777777' : '#333333';
      return [
        {
          text: `${n.nivel_codigo || '-'}`,
          style: 'chartLabel',
          alignment: 'right'
        },
        {
          canvas: [
            { type: 'rect', x: 0, y: 2, w: barWidth, h: 14, color },
            {
              type: 'rect',
              x: 0,
              y: 2,
              w: 200,
              h: 14,
              lineWidth: 0.5,
              lineColor: '#cccccc'
            }
          ]
        },
        {
          text: `${this.formatNumber(pct, 1)}%`,
          style: 'chartValue',
          alignment: 'left'
        }
      ];
    });

    // Critical students table
    const criticalTableBody = alumnosCriticos
      .slice(0, 10)
      .map((a: any, idx: number) => [
        { text: (idx + 1).toString(), style: 'tableCell', alignment: 'center' },
        {
          text: a.alumno_codigo || '-',
          style: 'tableCell',
          alignment: 'center'
        },
        { text: a.alumno_nombre || '-', style: 'tableCell' },
        {
          text: a.clase_codigo || '-',
          style: 'tableCell',
          alignment: 'center'
        },
        {
          text: this.formatNumber(parseInt(a.faltas) || 0),
          style: 'tableCellBold',
          alignment: 'center'
        },
        {
          text: `${this.formatNumber(parseFloat(a.porcentaje_asistencia) || 0, 1)}%`,
          style: 'tableCellBad',
          alignment: 'center'
        }
      ]);

    // Alerts section
    const alertsContent = [];
    if (alertas.alumnos_criticos > 0) {
      alertsContent.push({
        text: `⚠️ ${this.formatNumber(alertas.alumnos_criticos)} ${this.translate.instant('ALUMNOS_ASISTENCIA_CRITICA')}`,
        style: 'alertText',
        margin: [0, 2, 0, 2]
      });
    }
    if (alertas.materias_problematicas > 0) {
      alertsContent.push({
        text: `⚠️ ${this.formatNumber(alertas.materias_problematicas)} ${this.translate.instant('MATERIAS_BAJA_ASISTENCIA')}`,
        style: 'alertText',
        margin: [0, 2, 0, 2]
      });
    }
    if (alertas.evaluacion_peor) {
      alertsContent.push({
        text: `📉 ${this.translate.instant('EVALUACION_MENOR_ASISTENCIA')}: ${alertas.evaluacion_peor}`,
        style: 'alertText',
        margin: [0, 2, 0, 2]
      });
    }
    if (alertas.nivel_peor) {
      alertsContent.push({
        text: `📉 ${this.translate.instant('NIVEL_MENOR_ASISTENCIA')}: ${alertas.nivel_peor}`,
        style: 'alertText',
        margin: [0, 2, 0, 2]
      });
    }

    const docDefinition: any = {
      pageOrientation: 'landscape',
      pageMargins: [30, 30, 30, 50],
      content: [
        // Header
        {
          columns: [
            {
              width: '*',
              stack: [
                {
                  text:
                    this.centro?.nombre_centro +
                    ' ' +
                    (this.centro?.nombre_centro2 || ''),
                  style: 'headerTitle'
                },
                {
                  text: `${this.centro?.direccion || ''}`,
                  style: 'headerSubtitle'
                }
              ]
            },
            {
              width: 'auto',
              stack: [
                {
                  text: this.translate.instant(
                    'INFORME_ESTADISTICAS_ASISTENCIA'
                  ),
                  style: 'reportTitle',
                  alignment: 'right'
                },
                {
                  text: `${this.translate.instant('CURSO')}: ${resumen?.curso_codigo || ''}`,
                  style: 'reportSubtitle',
                  alignment: 'right'
                }
              ]
            }
          ]
        },
        {
          canvas: [
            {
              type: 'line',
              x1: 0,
              y1: 10,
              x2: 780,
              y2: 10,
              lineWidth: 1,
              lineColor: '#cccccc'
            }
          ]
        },
        { text: '', margin: [0, 15, 0, 0] },

        // KPI Cards
        {
          text: this.translate.instant('RESUMEN_GENERAL'),
          style: 'sectionTitle',
          margin: [0, 0, 0, 10]
        },
        {
          columns: kpiData.map((kpi) => ({
            width: '*',
            stack: [
              { text: kpi.label, style: 'kpiLabel', alignment: 'center' },
              { text: kpi.value, style: 'kpiValue', alignment: 'center' }
            ]
          }))
        },
        { text: '', margin: [0, 10, 0, 0] },

        // Alerts section
        ...(alertsContent.length > 0
          ? [
              {
                text: this.translate.instant('ALERTAS'),
                style: 'sectionTitle',
                margin: [0, 10, 0, 5]
              },
              {
                stack: alertsContent,
                margin: [0, 0, 0, 10]
              }
            ]
          : []),

        // Two columns: By Subject + By Evaluation
        {
          columns: [
            {
              width: '50%',
              stack: [
                {
                  text: this.translate.instant('ASISTENCIA_POR_MATERIA'),
                  style: 'sectionTitle',
                  margin: [0, 10, 0, 8]
                },
                porMateria.length > 0
                  ? {
                      table: {
                        headerRows: 1,
                        widths: [40, '*', 45, 35, 50],
                        body: [
                          [
                            {
                              text: this.translate.instant('CODIGO'),
                              style: 'tableHeader',
                              alignment: 'center'
                            },
                            {
                              text: this.translate.instant('MATERIA'),
                              style: 'tableHeader'
                            },
                            {
                              text: this.translate.instant('ASIST'),
                              style: 'tableHeader',
                              alignment: 'center'
                            },
                            {
                              text: this.translate.instant('FALTAS'),
                              style: 'tableHeader',
                              alignment: 'center'
                            },
                            {
                              text: '%',
                              style: 'tableHeader',
                              alignment: 'center'
                            }
                          ],
                          ...materiaTableBody
                        ]
                      },
                      layout: {
                        hLineWidth: () => 0.5,
                        vLineWidth: () => 0.5,
                        hLineColor: () => '#cccccc',
                        vLineColor: () => '#cccccc',
                        paddingLeft: () => 4,
                        paddingRight: () => 4,
                        paddingTop: () => 2,
                        paddingBottom: () => 2
                      }
                    }
                  : {
                      text: this.translate.instant('SIN_DATOS'),
                      style: 'noData'
                    }
              ]
            },
            { width: 20, text: '' },
            {
              width: '*',
              stack: [
                {
                  text: this.translate.instant('COMPARATIVA_EVALUACIONES'),
                  style: 'sectionTitle',
                  margin: [0, 10, 0, 8]
                },
                porEvaluacion.length > 0
                  ? {
                      table: {
                        headerRows: 1,
                        widths: [50, 55, 55, 40, 35, 45],
                        body: [
                          [
                            {
                              text: this.translate.instant('EVAL'),
                              style: 'tableHeader',
                              alignment: 'center'
                            },
                            {
                              text: this.translate.instant('INICIO'),
                              style: 'tableHeader',
                              alignment: 'center'
                            },
                            {
                              text: this.translate.instant('FIN'),
                              style: 'tableHeader',
                              alignment: 'center'
                            },
                            {
                              text: this.translate.instant('ASIST'),
                              style: 'tableHeader',
                              alignment: 'center'
                            },
                            {
                              text: this.translate.instant('FALTAS'),
                              style: 'tableHeader',
                              alignment: 'center'
                            },
                            {
                              text: '%',
                              style: 'tableHeader',
                              alignment: 'center'
                            }
                          ],
                          ...evalTableBody
                        ]
                      },
                      layout: {
                        hLineWidth: () => 0.5,
                        vLineWidth: () => 0.5,
                        hLineColor: () => '#cccccc',
                        vLineColor: () => '#cccccc',
                        paddingLeft: () => 4,
                        paddingRight: () => 4,
                        paddingTop: () => 2,
                        paddingBottom: () => 2
                      }
                    }
                  : {
                      text: this.translate.instant('SIN_DATOS'),
                      style: 'noData'
                    }
              ]
            }
          ]
        },
        { text: '', margin: [0, 15, 0, 0] },

        // Two columns: By Level + Critical Students
        {
          columns: [
            {
              width: '40%',
              stack: [
                {
                  text: this.translate.instant('ASISTENCIA_POR_NIVEL'),
                  style: 'sectionTitle',
                  margin: [0, 0, 0, 8]
                },
                porNivel.length > 0
                  ? {
                      table: {
                        widths: [60, 210, 50],
                        body: nivelChartRows
                      },
                      layout: 'noBorders'
                    }
                  : {
                      text: this.translate.instant('SIN_DATOS'),
                      style: 'noData'
                    }
              ]
            },
            { width: 20, text: '' },
            {
              width: '*',
              stack: [
                {
                  text: this.translate.instant('ALUMNOS_ASISTENCIA_CRITICA'),
                  style: 'sectionTitle',
                  margin: [0, 0, 0, 8]
                },
                alumnosCriticos.length > 0
                  ? {
                      table: {
                        headerRows: 1,
                        widths: [20, 40, '*', 40, 35, 45],
                        body: [
                          [
                            {
                              text: '#',
                              style: 'tableHeader',
                              alignment: 'center'
                            },
                            {
                              text: this.translate.instant('CODIGO'),
                              style: 'tableHeader',
                              alignment: 'center'
                            },
                            {
                              text: this.translate.instant('ALUMNO'),
                              style: 'tableHeader'
                            },
                            {
                              text: this.translate.instant('CLASE'),
                              style: 'tableHeader',
                              alignment: 'center'
                            },
                            {
                              text: this.translate.instant('FALTAS'),
                              style: 'tableHeader',
                              alignment: 'center'
                            },
                            {
                              text: '% ' + this.translate.instant('ASIST'),
                              style: 'tableHeader',
                              alignment: 'center'
                            }
                          ],
                          ...criticalTableBody
                        ]
                      },
                      layout: {
                        hLineWidth: () => 0.5,
                        vLineWidth: () => 0.5,
                        hLineColor: () => '#cccccc',
                        vLineColor: () => '#cccccc',
                        paddingLeft: () => 4,
                        paddingRight: () => 4,
                        paddingTop: () => 2,
                        paddingBottom: () => 2
                      }
                    }
                  : {
                      text: this.translate.instant('SIN_ALUMNOS_CRITICOS'),
                      style: 'noDataGood'
                    }
              ]
            }
          ]
        }
      ],
      styles: {
        headerTitle: {
          fontSize: 14,
          bold: true,
          color: '#000000',
          margin: [0, 0, 0, 2]
        },
        headerSubtitle: { fontSize: 9, color: '#555555', margin: [0, 0, 0, 1] },
        reportTitle: {
          fontSize: 16,
          bold: true,
          color: '#000000',
          margin: [0, 0, 0, 5]
        },
        reportSubtitle: { fontSize: 10, color: '#444444' },
        sectionTitle: { fontSize: 11, bold: true, color: '#000000' },
        kpiLabel: { fontSize: 8, color: '#555555', margin: [0, 0, 0, 2] },
        kpiValue: { fontSize: 16, bold: true, color: '#000000' },
        alertText: { fontSize: 9, color: '#333333' },
        tableHeader: {
          fontSize: 7,
          bold: true,
          color: '#000000',
          margin: [0, 2, 0, 2]
        },
        tableCell: { fontSize: 7, color: '#333333' },
        tableCellBold: { fontSize: 7, bold: true, color: '#000000' },
        tableCellGood: { fontSize: 7, bold: true, color: '#333333' },
        tableCellBad: { fontSize: 7, bold: true, color: '#000000' },
        chartLabel: { fontSize: 8, color: '#333333' },
        chartValue: {
          fontSize: 8,
          bold: true,
          color: '#000000',
          margin: [5, 0, 0, 0]
        },
        noData: { fontSize: 9, italics: true, color: '#888888' },
        noDataGood: { fontSize: 9, italics: true, color: '#555555' }
      },
      footer: (currentPage: number, pageCount: number) => ({
        columns: [
          {
            text: `${this.translate.instant('GENERADO_EL')}: ${new Date().toLocaleDateString('es-ES')} ${new Date().toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })}`,
            fontSize: 7,
            color: '#888888',
            margin: [30, 0, 0, 0]
          },
          {
            text: `${currentPage}/${pageCount}`,
            fontSize: 7,
            color: '#888888',
            alignment: 'right',
            margin: [0, 0, 30, 0]
          }
        ]
      }),
      defaultStyle: { font: this.getPdfFont() }
    };

    this.finalizeDocForRtl(docDefinition);

    (pdfMake as any).createPdf(docDefinition, null, pdfFonts, customVfs).getBlob((blob: Blob) => {
      FileSaver.saveAs(blob, `estadisticas_asistencia_${Date.now()}.pdf`);
      this._spinnerService.disableSpinner();
    });
  }

  generateEstadisticasAsistenciaExcel(): void {
    this._spinnerService.enableSpinner();
    this._informesService
      .getEstadisticasAsistencia({
        id_curso_matricula: this.selectedCurso!.id_curso_matricula
      })
      .subscribe({
        next: async (response) => {
          if (response?.data) {
            await this.createEstadisticasAsistenciaExcel(response.data);
          } else {
            this._spinnerService.disableSpinner();
            Swal.fire({
              icon: 'warning',
              title: this.translate.instant('ATENCION'),
              text: this.translate.instant('SIN_DATOS'),
              confirmButtonColor: '#3b82f6'
            });
          }
        },
        error: () => {
          this._spinnerService.disableSpinner();
          Swal.fire({
            icon: 'error',
            title: 'Error',
            text: this.translate.instant('ERROR_CONEXION'),
            confirmButtonColor: '#3b82f6'
          });
        }
      });
  }

  private async createEstadisticasAsistenciaExcel(
    response: any
  ): Promise<void> {
    const resumen = response.resumen || {};
    const porMateria = response.porMateria || [];
    const porEvaluacion = response.porEvaluacion || [];
    const porNivel = response.porNivel || [];
    const alumnosCriticos = response.alumnosCriticos || [];
    const alertas = response.alertas || {};

    const workbook = new ExcelJS.Workbook();
    workbook.creator = this.centro?.nombre_centro || 'Sistema';
    workbook.created = new Date();

    // Sheet 1: Summary
    const summarySheet = workbook.addWorksheet(
      this.translate.instant('RESUMEN')
    );

    summarySheet.mergeCells('A1:F1');
    const titleCell = summarySheet.getCell('A1');
    titleCell.value =
      this.centro?.nombre_centro + ' ' + (this.centro?.nombre_centro2 || '');
    titleCell.font = { bold: true, size: 14, color: { argb: '000000' } };
    titleCell.alignment = { horizontal: 'center', vertical: 'middle' };

    summarySheet.mergeCells('A2:F2');
    const subtitleCell = summarySheet.getCell('A2');
    subtitleCell.value = `${this.translate.instant('INFORME_ESTADISTICAS_ASISTENCIA')} - ${this.translate.instant('CURSO')}: ${resumen?.curso_codigo || ''}`;
    subtitleCell.font = { bold: true, size: 12, color: { argb: '444444' } };
    subtitleCell.alignment = { horizontal: 'center', vertical: 'middle' };

    summarySheet.addRow([]);
    summarySheet.addRow([this.translate.instant('RESUMEN_GENERAL')]).font = {
      bold: true,
      size: 12
    };
    summarySheet.addRow([]);

    const summaryHeaders = [
      this.translate.instant('REGISTROS'),
      this.translate.instant('ASISTENCIAS'),
      this.translate.instant('FALTAS'),
      this.translate.instant('RETRASOS'),
      this.translate.instant('ALUMNOS'),
      '% ' + this.translate.instant('ASISTENCIA')
    ];
    const summaryHeaderRow = summarySheet.addRow(summaryHeaders);
    summaryHeaderRow.eachCell((cell) => {
      cell.font = { bold: true, color: { argb: '000000' } };
      cell.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'E0E0E0' }
      };
      cell.alignment = { horizontal: 'center' };
    });

    summarySheet
      .addRow([
        this.formatNumber(resumen.total_registros || 0),
        this.formatNumber(resumen.total_asistencias || 0),
        this.formatNumber(resumen.total_faltas || 0),
        this.formatNumber(resumen.total_retrasos || 0),
        this.formatNumber(resumen.total_alumnos || 0),
        `${this.formatNumber(parseFloat(resumen.porcentaje_asistencia) || 0, 1)}%`
      ])
      .eachCell((cell) => {
        cell.font = { bold: true, size: 12 };
        cell.alignment = { horizontal: 'center' };
      });

    // Alerts
    if (alertas.alumnos_criticos > 0 || alertas.materias_problematicas > 0) {
      summarySheet.addRow([]);
      summarySheet.addRow([this.translate.instant('ALERTAS')]).font = {
        bold: true,
        size: 12
      };
      if (alertas.alumnos_criticos > 0) {
        summarySheet.addRow([
          `⚠️ ${this.formatNumber(alertas.alumnos_criticos)} ${this.translate.instant('ALUMNOS_ASISTENCIA_CRITICA')}`
        ]);
      }
      if (alertas.materias_problematicas > 0) {
        summarySheet.addRow([
          `⚠️ ${this.formatNumber(alertas.materias_problematicas)} ${this.translate.instant('MATERIAS_BAJA_ASISTENCIA')}`
        ]);
      }
    }

    summarySheet.columns = [
      { width: 15 },
      { width: 15 },
      { width: 12 },
      { width: 12 },
      { width: 12 },
      { width: 15 }
    ];

    // Sheet 2: By Subject
    const subjectSheet = workbook.addWorksheet(
      this.translate.instant('POR_MATERIA')
    );

    subjectSheet.mergeCells('A1:F1');
    const subjectTitleCell = subjectSheet.getCell('A1');
    subjectTitleCell.value = this.translate.instant('ASISTENCIA_POR_MATERIA');
    subjectTitleCell.font = { bold: true, size: 14, color: { argb: '000000' } };
    subjectTitleCell.alignment = { horizontal: 'center', vertical: 'middle' };

    subjectSheet.addRow([]);

    const subjectHeaders = [
      this.translate.instant('CODIGO'),
      this.translate.instant('MATERIA'),
      this.translate.instant('ASISTENCIAS'),
      this.translate.instant('FALTAS'),
      this.translate.instant('RETRASOS'),
      '% ' + this.translate.instant('ASISTENCIA')
    ];
    const subjectHeaderRow = subjectSheet.addRow(subjectHeaders);
    subjectHeaderRow.eachCell((cell) => {
      cell.font = { bold: true, color: { argb: '000000' } };
      cell.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'E0E0E0' }
      };
      cell.alignment = { horizontal: 'center' };
      cell.border = {
        top: { style: 'thin', color: { argb: 'CCCCCC' } },
        bottom: { style: 'thin', color: { argb: 'CCCCCC' } },
        left: { style: 'thin', color: { argb: 'CCCCCC' } },
        right: { style: 'thin', color: { argb: 'CCCCCC' } }
      };
    });

    porMateria.forEach((m: any) => {
      const row = subjectSheet.addRow([
        m.materia_codigo || '-',
        m.materia_nombre || '-',
        this.formatNumber(m.asistencias || 0),
        this.formatNumber(m.faltas || 0),
        this.formatNumber(m.retrasos || 0),
        `${this.formatNumber(parseFloat(m.porcentaje_asistencia) || 0, 1)}%`
      ]);
      row.eachCell((cell) => {
        cell.border = {
          top: { style: 'thin', color: { argb: 'CCCCCC' } },
          bottom: { style: 'thin', color: { argb: 'CCCCCC' } },
          left: { style: 'thin', color: { argb: 'CCCCCC' } },
          right: { style: 'thin', color: { argb: 'CCCCCC' } }
        };
      });
    });

    subjectSheet.columns = [
      { width: 12 },
      { width: 35 },
      { width: 14 },
      { width: 12 },
      { width: 12 },
      { width: 15 }
    ];

    // Sheet 3: By Evaluation
    const evalSheet = workbook.addWorksheet(
      this.translate.instant('POR_EVALUACION')
    );

    evalSheet.mergeCells('A1:G1');
    const evalTitleCell = evalSheet.getCell('A1');
    evalTitleCell.value = this.translate.instant('COMPARATIVA_EVALUACIONES');
    evalTitleCell.font = { bold: true, size: 14, color: { argb: '000000' } };
    evalTitleCell.alignment = { horizontal: 'center', vertical: 'middle' };

    evalSheet.addRow([]);

    const evalHeaders = [
      this.translate.instant('EVALUACION'),
      this.translate.instant('INICIO'),
      this.translate.instant('FIN'),
      this.translate.instant('ASISTENCIAS'),
      this.translate.instant('FALTAS'),
      this.translate.instant('DIAS'),
      '% ' + this.translate.instant('ASISTENCIA')
    ];
    const evalHeaderRow = evalSheet.addRow(evalHeaders);
    evalHeaderRow.eachCell((cell) => {
      cell.font = { bold: true, color: { argb: '000000' } };
      cell.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'E0E0E0' }
      };
      cell.alignment = { horizontal: 'center' };
    });

    porEvaluacion.forEach((e: any) => {
      evalSheet.addRow([
        e.evaluacion_codigo || '-',
        e.fecha_ini || '-',
        e.fecha_fin || '-',
        this.formatNumber(e.asistencias || 0),
        this.formatNumber(e.faltas || 0),
        this.formatNumber(e.dias_lectivos || 0),
        `${this.formatNumber(parseFloat(e.porcentaje_asistencia) || 0, 1)}%`
      ]);
    });

    evalSheet.columns = [
      { width: 15 },
      { width: 12 },
      { width: 12 },
      { width: 14 },
      { width: 12 },
      { width: 10 },
      { width: 15 }
    ];

    // Sheet 4: By Level
    const levelSheet = workbook.addWorksheet(
      this.translate.instant('POR_NIVEL')
    );

    levelSheet.mergeCells('A1:F1');
    const levelTitleCell = levelSheet.getCell('A1');
    levelTitleCell.value = this.translate.instant('ASISTENCIA_POR_NIVEL');
    levelTitleCell.font = { bold: true, size: 14, color: { argb: '000000' } };
    levelTitleCell.alignment = { horizontal: 'center', vertical: 'middle' };

    levelSheet.addRow([]);

    const levelHeaders = [
      this.translate.instant('NIVEL'),
      this.translate.instant('NOMBRE'),
      this.translate.instant('ALUMNOS'),
      this.translate.instant('ASISTENCIAS'),
      this.translate.instant('FALTAS'),
      '% ' + this.translate.instant('ASISTENCIA')
    ];
    const levelHeaderRow = levelSheet.addRow(levelHeaders);
    levelHeaderRow.eachCell((cell) => {
      cell.font = { bold: true, color: { argb: '000000' } };
      cell.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'E0E0E0' }
      };
      cell.alignment = { horizontal: 'center' };
    });

    porNivel.forEach((n: any) => {
      levelSheet.addRow([
        n.nivel_codigo || '-',
        n.nivel_nombre || '-',
        this.formatNumber(n.num_alumnos || 0),
        this.formatNumber(n.asistencias || 0),
        this.formatNumber(n.faltas || 0),
        `${this.formatNumber(parseFloat(n.porcentaje_asistencia) || 0, 1)}%`
      ]);
    });

    levelSheet.columns = [
      { width: 12 },
      { width: 30 },
      { width: 12 },
      { width: 14 },
      { width: 12 },
      { width: 15 }
    ];

    // Sheet 5: Critical Students
    const criticalSheet = workbook.addWorksheet(
      this.translate.instant('ALUMNOS_CRITICOS')
    );

    criticalSheet.mergeCells('A1:G1');
    const criticalTitleCell = criticalSheet.getCell('A1');
    criticalTitleCell.value = this.translate.instant(
      'ALUMNOS_ASISTENCIA_CRITICA'
    );
    criticalTitleCell.font = {
      bold: true,
      size: 14,
      color: { argb: '000000' }
    };
    criticalTitleCell.alignment = { horizontal: 'center', vertical: 'middle' };

    criticalSheet.addRow([]);

    const criticalHeaders = [
      '#',
      this.translate.instant('CODIGO'),
      this.translate.instant('ALUMNO'),
      this.translate.instant('CLASE'),
      this.translate.instant('NIVEL'),
      this.translate.instant('FALTAS'),
      '% ' + this.translate.instant('ASISTENCIA')
    ];
    const criticalHeaderRow = criticalSheet.addRow(criticalHeaders);
    criticalHeaderRow.eachCell((cell) => {
      cell.font = { bold: true, color: { argb: '000000' } };
      cell.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'E0E0E0' }
      };
      cell.alignment = { horizontal: 'center' };
      cell.border = {
        top: { style: 'thin', color: { argb: 'CCCCCC' } },
        bottom: { style: 'thin', color: { argb: 'CCCCCC' } },
        left: { style: 'thin', color: { argb: 'CCCCCC' } },
        right: { style: 'thin', color: { argb: 'CCCCCC' } }
      };
    });

    alumnosCriticos.forEach((a: any, idx: number) => {
      const row = criticalSheet.addRow([
        idx + 1,
        a.alumno_codigo || '-',
        a.alumno_nombre || '-',
        a.clase_codigo || '-',
        a.nivel_codigo || '-',
        this.formatNumber(a.faltas || 0),
        `${this.formatNumber(parseFloat(a.porcentaje_asistencia) || 0, 1)}%`
      ]);
      row.eachCell((cell, colNumber) => {
        cell.border = {
          top: { style: 'thin', color: { argb: 'CCCCCC' } },
          bottom: { style: 'thin', color: { argb: 'CCCCCC' } },
          left: { style: 'thin', color: { argb: 'CCCCCC' } },
          right: { style: 'thin', color: { argb: 'CCCCCC' } }
        };
        if (colNumber === 6) {
          cell.font = { bold: true };
        }
      });
    });

    criticalSheet.columns = [
      { width: 6 },
      { width: 12 },
      { width: 35 },
      { width: 12 },
      { width: 12 },
      { width: 10 },
      { width: 15 }
    ];

    // Generate file
    const buffer = await workbook.xlsx.writeBuffer();
    const blob = new Blob([buffer], {
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    });
    FileSaver.saveAs(blob, `estadisticas_asistencia_${Date.now()}.xlsx`);
    this._spinnerService.disableSpinner();
  }

  // ==================== CALIFICACIONES ====================

  generateCalificacionesPDF(): void {
    this._spinnerService.enableSpinner();
    this._informesService
      .getCalificaciones({
        id_curso_matricula: this.selectedCurso!.id_curso_matricula
      })
      .subscribe({
        next: (response) => {
          if (response?.data) {
            this.createCalificacionesPDF(response.data);
          } else {
            this._spinnerService.disableSpinner();
            Swal.fire({
              icon: 'warning',
              title: this.translate.instant('ATENCION'),
              text: this.translate.instant('SIN_DATOS'),
              confirmButtonColor: '#3b82f6'
            });
          }
        },
        error: () => {
          this._spinnerService.disableSpinner();
          Swal.fire({
            icon: 'error',
            title: 'Error',
            text: this.translate.instant('ERROR_CONEXION'),
            confirmButtonColor: '#3b82f6'
          });
        }
      });
  }

  private createCalificacionesPDF(response: any): void {
    const resumen = response.resumen || {};
    const porClase = response.porClase || [];
    const porNivel = response.porNivel || [];
    const topAlumnos = response.topAlumnos || [];
    const alumnosEnRiesgo = response.alumnosEnRiesgo || [];
    const distribucion = response.distribucion || [];
    const alertas = response.alertas || {};

    // Parse numeric values
    const mediaGeneral = parseFloat(resumen.media_general) || 0;
    const totalAlumnos = parseInt(resumen.total_alumnos) || 0;
    const totalClases = parseInt(resumen.total_clases) || 0;
    const porcentajeAprobados = parseFloat(resumen.porcentaje_aprobados) || 0;
    const porcentajeSuspensos = parseFloat(resumen.porcentaje_suspensos) || 0;

    // KPI Cards
    const kpiData = [
      {
        label: this.translate.instant('MEDIA_GENERAL'),
        value: this.formatNumber(mediaGeneral, 2)
      },
      {
        label: this.translate.instant('APROBADOS'),
        value: `${this.formatNumber(porcentajeAprobados, 1)}%`
      },
      {
        label: this.translate.instant('SUSPENSOS'),
        value: `${this.formatNumber(porcentajeSuspensos, 1)}%`
      },
      {
        label: this.translate.instant('ALUMNOS'),
        value: this.formatNumber(totalAlumnos)
      },
      {
        label: this.translate.instant('CLASES'),
        value: this.formatNumber(totalClases)
      }
    ];

    // By level table
    const nivelTableBody = porNivel.map((n: any) => [
      { text: n.nivel_codigo || '-', style: 'tableCell', alignment: 'center' },
      {
        text: this.formatNumber(parseInt(n.num_alumnos) || 0),
        style: 'tableCell',
        alignment: 'center'
      },
      {
        text: this.formatNumber(parseFloat(n.media) || 0, 2),
        style: 'tableCellBold',
        alignment: 'center'
      },
      {
        text: this.formatNumber(parseInt(n.aprobados) || 0),
        style: 'tableCell',
        alignment: 'center'
      },
      {
        text: this.formatNumber(parseInt(n.suspensos) || 0),
        style: 'tableCell',
        alignment: 'center'
      },
      {
        text: `${this.formatNumber(parseFloat(n.porcentaje_aprobados) || 0, 1)}%`,
        style:
          n.porcentaje_aprobados >= 70
            ? 'tableCellGood'
            : n.porcentaje_aprobados >= 50
              ? 'tableCell'
              : 'tableCellBad',
        alignment: 'center'
      }
    ]);

    // By class table
    const claseTableBody = porClase.slice(0, 15).map((c: any) => [
      { text: c.clase_codigo || '-', style: 'tableCell', alignment: 'center' },
      { text: c.nivel_codigo || '-', style: 'tableCell', alignment: 'center' },
      {
        text: this.formatNumber(parseInt(c.num_alumnos) || 0),
        style: 'tableCell',
        alignment: 'center'
      },
      {
        text: this.formatNumber(parseFloat(c.media) || 0, 2),
        style: 'tableCellBold',
        alignment: 'center'
      },
      {
        text: this.formatNumber(parseInt(c.aprobados) || 0),
        style: 'tableCell',
        alignment: 'center'
      },
      {
        text: `${this.formatNumber(parseFloat(c.porcentaje_aprobados) || 0, 1)}%`,
        style:
          c.porcentaje_aprobados >= 70
            ? 'tableCellGood'
            : c.porcentaje_aprobados >= 50
              ? 'tableCell'
              : 'tableCellBad',
        alignment: 'center'
      }
    ]);

    // Top students table
    const topTableBody = topAlumnos.slice(0, 10).map((a: any, idx: number) => [
      { text: (idx + 1).toString(), style: 'tableCell', alignment: 'center' },
      { text: a.alumno_codigo || '-', style: 'tableCell', alignment: 'center' },
      { text: (a.alumno_nombre || '-').substring(0, 30), style: 'tableCell' },
      { text: a.clase_codigo || '-', style: 'tableCell', alignment: 'center' },
      {
        text: this.formatNumber(parseFloat(a.media) || 0, 2),
        style: 'tableCellBold',
        alignment: 'center'
      }
    ]);

    // At risk students table
    const riskTableBody = alumnosEnRiesgo
      .slice(0, 10)
      .map((a: any, idx: number) => [
        { text: (idx + 1).toString(), style: 'tableCell', alignment: 'center' },
        {
          text: a.alumno_codigo || '-',
          style: 'tableCell',
          alignment: 'center'
        },
        { text: (a.alumno_nombre || '-').substring(0, 30), style: 'tableCell' },
        {
          text: a.clase_codigo || '-',
          style: 'tableCell',
          alignment: 'center'
        },
        {
          text: this.formatNumber(parseFloat(a.media) || 0, 2),
          style: 'tableCellBad',
          alignment: 'center'
        }
      ]);

    // Distribution chart
    const maxDistribucion = Math.max(
      ...distribucion.map((d: any) => parseInt(d.cantidad) || 0),
      1
    );
    const distribucionChartRows = distribucion.map((d: any) => {
      const cantidad = parseInt(d.cantidad) || 0;
      const barWidth = (cantidad / maxDistribucion) * 150;
      return [
        { text: d.rango || '-', style: 'chartLabelSmall', alignment: 'right' },
        {
          canvas: [
            { type: 'rect', x: 0, y: 2, w: barWidth, h: 12, color: '#555555' }
          ]
        },
        {
          text: this.formatNumber(cantidad),
          style: 'chartValueSmall',
          alignment: 'left'
        }
      ];
    });

    // Alerts section
    const alertsContent: any[] = [];
    if (alertas.alumnos_en_riesgo > 0) {
      alertsContent.push({
        text: `${this.formatNumber(alertas.alumnos_en_riesgo)} ${this.translate.instant('ALUMNOS_EN_RIESGO')}`,
        style: 'alertText',
        margin: [0, 2, 0, 2]
      });
    }
    if (alertas.clases_bajo_rendimiento > 0) {
      alertsContent.push({
        text: `${this.formatNumber(alertas.clases_bajo_rendimiento)} ${this.translate.instant('CLASES_BAJO_RENDIMIENTO')}`,
        style: 'alertText',
        margin: [0, 2, 0, 2]
      });
    }
    if (alertas.clase_peor) {
      alertsContent.push({
        text: `${this.translate.instant('CLASE_MENOR_APROBADOS')}: ${alertas.clase_peor}`,
        style: 'alertText',
        margin: [0, 2, 0, 2]
      });
    }

    const docDefinition: any = {
      pageOrientation: 'landscape',
      pageMargins: [30, 30, 30, 50],
      content: [
        // Header
        {
          columns: [
            {
              width: '*',
              stack: [
                {
                  text:
                    this.centro?.nombre_centro +
                    ' ' +
                    (this.centro?.nombre_centro2 || ''),
                  style: 'headerTitle'
                },
                { text: this.centro?.direccion || '', style: 'headerSubtitle' }
              ]
            },
            {
              width: 'auto',
              stack: [
                {
                  text: this.translate.instant('INFORME_CALIFICACIONES'),
                  style: 'reportTitle',
                  alignment: 'right'
                },
                {
                  text: `${this.translate.instant('CURSO')}: ${resumen?.curso_codigo || ''}`,
                  style: 'reportSubtitle',
                  alignment: 'right'
                }
              ]
            }
          ]
        },
        {
          canvas: [
            {
              type: 'line',
              x1: 0,
              y1: 10,
              x2: 780,
              y2: 10,
              lineWidth: 1,
              lineColor: '#cccccc'
            }
          ]
        },
        { text: '', margin: [0, 15, 0, 0] },

        // KPI Cards
        {
          text: this.translate.instant('RESUMEN_GENERAL'),
          style: 'sectionTitle',
          margin: [0, 0, 0, 10]
        },
        {
          columns: kpiData.map((kpi) => ({
            width: '*',
            stack: [
              { text: kpi.label, style: 'kpiLabel', alignment: 'center' },
              { text: kpi.value, style: 'kpiValue', alignment: 'center' }
            ]
          }))
        },
        { text: '', margin: [0, 10, 0, 0] },

        // Alerts section
        ...(alertsContent.length > 0
          ? [
              {
                text: this.translate.instant('ALERTAS'),
                style: 'sectionTitle',
                margin: [0, 10, 0, 5]
              },
              { stack: alertsContent, margin: [0, 0, 0, 10] }
            ]
          : []),

        // Two columns: By Level + Distribution
        {
          columns: [
            {
              width: '50%',
              stack: [
                {
                  text: this.translate.instant('RENDIMIENTO_POR_NIVEL'),
                  style: 'sectionTitle',
                  margin: [0, 10, 0, 8]
                },
                porNivel.length > 0
                  ? {
                      table: {
                        headerRows: 1,
                        widths: [50, 40, 40, 40, 40, 50],
                        body: [
                          [
                            {
                              text: this.translate.instant('NIVEL'),
                              style: 'tableHeader',
                              alignment: 'center'
                            },
                            {
                              text: this.translate.instant('ALUM'),
                              style: 'tableHeader',
                              alignment: 'center'
                            },
                            {
                              text: this.translate.instant('MEDIA'),
                              style: 'tableHeader',
                              alignment: 'center'
                            },
                            {
                              text: this.translate.instant('APROB'),
                              style: 'tableHeader',
                              alignment: 'center'
                            },
                            {
                              text: this.translate.instant('SUSP'),
                              style: 'tableHeader',
                              alignment: 'center'
                            },
                            {
                              text: '% ' + this.translate.instant('APROB'),
                              style: 'tableHeader',
                              alignment: 'center'
                            }
                          ],
                          ...nivelTableBody
                        ]
                      },
                      layout: {
                        hLineWidth: () => 0.5,
                        vLineWidth: () => 0.5,
                        hLineColor: () => '#cccccc',
                        vLineColor: () => '#cccccc',
                        paddingLeft: () => 4,
                        paddingRight: () => 4,
                        paddingTop: () => 2,
                        paddingBottom: () => 2
                      }
                    }
                  : {
                      text: this.translate.instant('SIN_DATOS'),
                      style: 'noData'
                    }
              ]
            },
            { width: 20, text: '' },
            {
              width: '*',
              stack: [
                {
                  text: this.translate.instant('DISTRIBUCION_NOTAS'),
                  style: 'sectionTitle',
                  margin: [0, 10, 0, 8]
                },
                distribucion.length > 0
                  ? {
                      table: {
                        widths: [100, 160, 40],
                        body: distribucionChartRows
                      },
                      layout: 'noBorders'
                    }
                  : {
                      text: this.translate.instant('SIN_DATOS'),
                      style: 'noData'
                    }
              ]
            }
          ]
        },
        { text: '', margin: [0, 15, 0, 0] },

        // By Class table
        {
          text: this.translate.instant('RENDIMIENTO_POR_CLASE'),
          style: 'sectionTitle',
          margin: [0, 0, 0, 8]
        },
        porClase.length > 0
          ? {
              table: {
                headerRows: 1,
                widths: [50, 50, 40, 50, 50, 60],
                body: [
                  [
                    {
                      text: this.translate.instant('CLASE'),
                      style: 'tableHeader',
                      alignment: 'center'
                    },
                    {
                      text: this.translate.instant('NIVEL'),
                      style: 'tableHeader',
                      alignment: 'center'
                    },
                    {
                      text: this.translate.instant('ALUM'),
                      style: 'tableHeader',
                      alignment: 'center'
                    },
                    {
                      text: this.translate.instant('MEDIA'),
                      style: 'tableHeader',
                      alignment: 'center'
                    },
                    {
                      text: this.translate.instant('APROB'),
                      style: 'tableHeader',
                      alignment: 'center'
                    },
                    {
                      text: '% ' + this.translate.instant('APROB'),
                      style: 'tableHeader',
                      alignment: 'center'
                    }
                  ],
                  ...claseTableBody
                ]
              },
              layout: {
                hLineWidth: () => 0.5,
                vLineWidth: () => 0.5,
                hLineColor: () => '#cccccc',
                vLineColor: () => '#cccccc',
                paddingLeft: () => 4,
                paddingRight: () => 4,
                paddingTop: () => 2,
                paddingBottom: () => 2
              }
            }
          : { text: this.translate.instant('SIN_DATOS'), style: 'noData' },
        { text: '', pageBreak: 'after' },

        // Page 2: Top students + At risk
        {
          text:
            this.translate.instant('INFORME_CALIFICACIONES') +
            ' - ' +
            this.translate.instant('DETALLE_ALUMNOS'),
          style: 'reportTitle',
          margin: [0, 0, 0, 20]
        },
        {
          columns: [
            {
              width: '48%',
              stack: [
                {
                  text: this.translate.instant('TOP_ALUMNOS'),
                  style: 'sectionTitle',
                  margin: [0, 0, 0, 8]
                },
                topAlumnos.length > 0
                  ? {
                      table: {
                        headerRows: 1,
                        widths: [20, 40, '*', 40, 45],
                        body: [
                          [
                            {
                              text: '#',
                              style: 'tableHeader',
                              alignment: 'center'
                            },
                            {
                              text: this.translate.instant('COD'),
                              style: 'tableHeader',
                              alignment: 'center'
                            },
                            {
                              text: this.translate.instant('ALUMNO'),
                              style: 'tableHeader'
                            },
                            {
                              text: this.translate.instant('CLASE'),
                              style: 'tableHeader',
                              alignment: 'center'
                            },
                            {
                              text: this.translate.instant('MEDIA'),
                              style: 'tableHeader',
                              alignment: 'center'
                            }
                          ],
                          ...topTableBody
                        ]
                      },
                      layout: {
                        hLineWidth: () => 0.5,
                        vLineWidth: () => 0.5,
                        hLineColor: () => '#cccccc',
                        vLineColor: () => '#cccccc',
                        paddingLeft: () => 4,
                        paddingRight: () => 4,
                        paddingTop: () => 2,
                        paddingBottom: () => 2
                      }
                    }
                  : {
                      text: this.translate.instant('SIN_DATOS'),
                      style: 'noData'
                    }
              ]
            },
            { width: '4%', text: '' },
            {
              width: '48%',
              stack: [
                {
                  text: this.translate.instant('ALUMNOS_EN_RIESGO'),
                  style: 'sectionTitle',
                  margin: [0, 0, 0, 8]
                },
                alumnosEnRiesgo.length > 0
                  ? {
                      table: {
                        headerRows: 1,
                        widths: [20, 40, '*', 40, 45],
                        body: [
                          [
                            {
                              text: '#',
                              style: 'tableHeader',
                              alignment: 'center'
                            },
                            {
                              text: this.translate.instant('COD'),
                              style: 'tableHeader',
                              alignment: 'center'
                            },
                            {
                              text: this.translate.instant('ALUMNO'),
                              style: 'tableHeader'
                            },
                            {
                              text: this.translate.instant('CLASE'),
                              style: 'tableHeader',
                              alignment: 'center'
                            },
                            {
                              text: this.translate.instant('MEDIA'),
                              style: 'tableHeader',
                              alignment: 'center'
                            }
                          ],
                          ...riskTableBody
                        ]
                      },
                      layout: {
                        hLineWidth: () => 0.5,
                        vLineWidth: () => 0.5,
                        hLineColor: () => '#cccccc',
                        vLineColor: () => '#cccccc',
                        paddingLeft: () => 4,
                        paddingRight: () => 4,
                        paddingTop: () => 2,
                        paddingBottom: () => 2
                      }
                    }
                  : {
                      text: this.translate.instant('SIN_ALUMNOS_RIESGO'),
                      style: 'noDataGood'
                    }
              ]
            }
          ]
        }
      ],
      styles: {
        headerTitle: {
          fontSize: 14,
          bold: true,
          color: '#000000',
          margin: [0, 0, 0, 2]
        },
        headerSubtitle: { fontSize: 9, color: '#555555', margin: [0, 0, 0, 1] },
        reportTitle: {
          fontSize: 16,
          bold: true,
          color: '#000000',
          margin: [0, 0, 0, 5]
        },
        reportSubtitle: { fontSize: 10, color: '#444444' },
        sectionTitle: { fontSize: 11, bold: true, color: '#000000' },
        kpiLabel: { fontSize: 8, color: '#555555', margin: [0, 0, 0, 2] },
        kpiValue: { fontSize: 16, bold: true, color: '#000000' },
        alertText: { fontSize: 9, color: '#333333' },
        tableHeader: {
          fontSize: 7,
          bold: true,
          color: '#000000',
          margin: [0, 2, 0, 2]
        },
        tableCell: { fontSize: 7, color: '#333333' },
        tableCellBold: { fontSize: 7, bold: true, color: '#000000' },
        tableCellGood: { fontSize: 7, bold: true, color: '#333333' },
        tableCellBad: { fontSize: 7, bold: true, color: '#000000' },
        chartLabel: { fontSize: 8, color: '#333333' },
        chartValue: {
          fontSize: 8,
          bold: true,
          color: '#000000',
          margin: [5, 0, 0, 0]
        },
        chartLabelSmall: { fontSize: 7, color: '#333333' },
        chartValueSmall: {
          fontSize: 7,
          bold: true,
          color: '#000000',
          margin: [5, 0, 0, 0]
        },
        noData: { fontSize: 9, italics: true, color: '#888888' },
        noDataGood: { fontSize: 9, italics: true, color: '#555555' },
        footerText: { fontSize: 7, color: '#888888' }
      },
      footer: (currentPage: number, pageCount: number) => ({
        columns: [
          {
            text: `${this.translate.instant('GENERADO_EL')}: ${new Date().toLocaleDateString('es-ES')} ${new Date().toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })}`,
            style: 'footerText',
            margin: [30, 0, 0, 0]
          },
          {
            text: `${this.translate.instant('PAGINA')} ${currentPage} / ${pageCount}`,
            style: 'footerText',
            alignment: 'right',
            margin: [0, 0, 30, 0]
          }
        ],
        margin: [0, 10, 0, 0]
      }),
      defaultStyle: { font: this.getPdfFont() }
    };

    this.finalizeDocForRtl(docDefinition);

    (pdfMake as any).createPdf(docDefinition, null, pdfFonts, customVfs).getBlob((blob: Blob) => {
      FileSaver.saveAs(blob, `calificaciones_${Date.now()}.pdf`);
      this._spinnerService.disableSpinner();
    });
  }

  generateCalificacionesExcel(): void {
    this._spinnerService.enableSpinner();
    this._informesService
      .getCalificaciones({
        id_curso_matricula: this.selectedCurso!.id_curso_matricula
      })
      .subscribe({
        next: async (response) => {
          if (response?.data) {
            await this.createCalificacionesExcel(response.data);
          } else {
            this._spinnerService.disableSpinner();
            Swal.fire({
              icon: 'warning',
              title: this.translate.instant('ATENCION'),
              text: this.translate.instant('SIN_DATOS'),
              confirmButtonColor: '#3b82f6'
            });
          }
        },
        error: () => {
          this._spinnerService.disableSpinner();
          Swal.fire({
            icon: 'error',
            title: 'Error',
            text: this.translate.instant('ERROR_CONEXION'),
            confirmButtonColor: '#3b82f6'
          });
        }
      });
  }

  private async createCalificacionesExcel(response: any): Promise<void> {
    const resumen = response.resumen || {};
    const porClase = response.porClase || [];
    const porNivel = response.porNivel || [];
    const topAlumnos = response.topAlumnos || [];
    const alumnosEnRiesgo = response.alumnosEnRiesgo || [];
    const distribucion = response.distribucion || [];
    const alertas = response.alertas || {};

    const workbook = new ExcelJS.Workbook();
    workbook.creator = this.centro?.nombre_centro || 'Sistema';
    workbook.created = new Date();

    // Sheet 1: Summary
    const summarySheet = workbook.addWorksheet(
      this.translate.instant('RESUMEN')
    );

    summarySheet.mergeCells('A1:F1');
    const titleCell = summarySheet.getCell('A1');
    titleCell.value =
      this.centro?.nombre_centro + ' ' + (this.centro?.nombre_centro2 || '');
    titleCell.font = { bold: true, size: 14, color: { argb: '000000' } };
    titleCell.alignment = { horizontal: 'center', vertical: 'middle' };

    summarySheet.mergeCells('A2:F2');
    const subtitleCell = summarySheet.getCell('A2');
    subtitleCell.value = `${this.translate.instant('INFORME_CALIFICACIONES')} - ${this.translate.instant('CURSO')}: ${resumen?.curso_codigo || ''}`;
    subtitleCell.font = { bold: true, size: 12, color: { argb: '444444' } };
    subtitleCell.alignment = { horizontal: 'center', vertical: 'middle' };

    summarySheet.addRow([]);
    summarySheet.addRow([this.translate.instant('RESUMEN_GENERAL')]).font = {
      bold: true,
      size: 12
    };
    summarySheet.addRow([]);

    const summaryHeaders = [
      this.translate.instant('MEDIA_GENERAL'),
      this.translate.instant('APROBADOS'),
      this.translate.instant('SUSPENSOS'),
      '% ' + this.translate.instant('APROBADOS'),
      this.translate.instant('ALUMNOS'),
      this.translate.instant('CLASES')
    ];
    const summaryHeaderRow = summarySheet.addRow(summaryHeaders);
    summaryHeaderRow.eachCell((cell) => {
      cell.font = { bold: true, color: { argb: '000000' } };
      cell.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'E0E0E0' }
      };
      cell.alignment = { horizontal: 'center' };
    });

    summarySheet
      .addRow([
        this.formatNumber(parseFloat(resumen.media_general) || 0, 2),
        this.formatNumber(resumen.aprobados || 0),
        this.formatNumber(resumen.suspensos || 0),
        `${this.formatNumber(parseFloat(resumen.porcentaje_aprobados) || 0, 1)}%`,
        this.formatNumber(resumen.total_alumnos || 0),
        this.formatNumber(resumen.total_clases || 0)
      ])
      .eachCell((cell) => {
        cell.font = { bold: true, size: 12 };
        cell.alignment = { horizontal: 'center' };
      });

    // Alerts
    if (alertas.alumnos_en_riesgo > 0 || alertas.clases_bajo_rendimiento > 0) {
      summarySheet.addRow([]);
      summarySheet.addRow([this.translate.instant('ALERTAS')]).font = {
        bold: true,
        size: 12
      };
      if (alertas.alumnos_en_riesgo > 0) {
        summarySheet.addRow([
          `${this.formatNumber(alertas.alumnos_en_riesgo)} ${this.translate.instant('ALUMNOS_EN_RIESGO')}`
        ]);
      }
      if (alertas.clases_bajo_rendimiento > 0) {
        summarySheet.addRow([
          `${this.formatNumber(alertas.clases_bajo_rendimiento)} ${this.translate.instant('CLASES_BAJO_RENDIMIENTO')}`
        ]);
      }
    }

    // Distribution
    summarySheet.addRow([]);
    summarySheet.addRow([this.translate.instant('DISTRIBUCION_NOTAS')]).font = {
      bold: true,
      size: 12
    };
    summarySheet.addRow([
      this.translate.instant('RANGO'),
      this.translate.instant('CANTIDAD')
    ]);
    distribucion.forEach((d: any) => {
      summarySheet.addRow([d.rango || '-', this.formatNumber(d.cantidad || 0)]);
    });

    summarySheet.columns = [
      { width: 25 },
      { width: 12 },
      { width: 12 },
      { width: 15 },
      { width: 12 },
      { width: 12 }
    ];

    // Sheet 2: By Level
    const levelSheet = workbook.addWorksheet(
      this.translate.instant('POR_NIVEL')
    );

    levelSheet.mergeCells('A1:F1');
    const levelTitleCell = levelSheet.getCell('A1');
    levelTitleCell.value = this.translate.instant('RENDIMIENTO_POR_NIVEL');
    levelTitleCell.font = { bold: true, size: 14, color: { argb: '000000' } };
    levelTitleCell.alignment = { horizontal: 'center', vertical: 'middle' };

    levelSheet.addRow([]);

    const levelHeaders = [
      this.translate.instant('NIVEL'),
      this.translate.instant('ALUMNOS'),
      this.translate.instant('MEDIA'),
      this.translate.instant('APROBADOS'),
      this.translate.instant('SUSPENSOS'),
      '% ' + this.translate.instant('APROBADOS')
    ];
    const levelHeaderRow = levelSheet.addRow(levelHeaders);
    levelHeaderRow.eachCell((cell) => {
      cell.font = { bold: true, color: { argb: '000000' } };
      cell.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'E0E0E0' }
      };
      cell.alignment = { horizontal: 'center' };
    });

    porNivel.forEach((n: any) => {
      levelSheet.addRow([
        n.nivel_codigo || '-',
        this.formatNumber(n.num_alumnos || 0),
        this.formatNumber(parseFloat(n.media) || 0, 2),
        this.formatNumber(n.aprobados || 0),
        this.formatNumber(n.suspensos || 0),
        `${this.formatNumber(parseFloat(n.porcentaje_aprobados) || 0, 1)}%`
      ]);
    });

    levelSheet.columns = [
      { width: 15 },
      { width: 12 },
      { width: 12 },
      { width: 12 },
      { width: 12 },
      { width: 15 }
    ];

    // Sheet 3: By Class
    const classSheet = workbook.addWorksheet(
      this.translate.instant('POR_CLASE')
    );

    classSheet.mergeCells('A1:F1');
    const classTitleCell = classSheet.getCell('A1');
    classTitleCell.value = this.translate.instant('RENDIMIENTO_POR_CLASE');
    classTitleCell.font = { bold: true, size: 14, color: { argb: '000000' } };
    classTitleCell.alignment = { horizontal: 'center', vertical: 'middle' };

    classSheet.addRow([]);

    const classHeaders = [
      this.translate.instant('CLASE'),
      this.translate.instant('NIVEL'),
      this.translate.instant('ALUMNOS'),
      this.translate.instant('MEDIA'),
      this.translate.instant('APROBADOS'),
      '% ' + this.translate.instant('APROBADOS')
    ];
    const classHeaderRow = classSheet.addRow(classHeaders);
    classHeaderRow.eachCell((cell) => {
      cell.font = { bold: true, color: { argb: '000000' } };
      cell.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'E0E0E0' }
      };
      cell.alignment = { horizontal: 'center' };
    });

    porClase.forEach((c: any) => {
      classSheet.addRow([
        c.clase_codigo || '-',
        c.nivel_codigo || '-',
        this.formatNumber(c.num_alumnos || 0),
        this.formatNumber(parseFloat(c.media) || 0, 2),
        this.formatNumber(c.aprobados || 0),
        `${this.formatNumber(parseFloat(c.porcentaje_aprobados) || 0, 1)}%`
      ]);
    });

    classSheet.columns = [
      { width: 12 },
      { width: 12 },
      { width: 12 },
      { width: 12 },
      { width: 12 },
      { width: 15 }
    ];

    // Sheet 4: Top Students
    const topSheet = workbook.addWorksheet(
      this.translate.instant('TOP_ALUMNOS')
    );

    topSheet.mergeCells('A1:E1');
    const topTitleCell = topSheet.getCell('A1');
    topTitleCell.value = this.translate.instant('TOP_ALUMNOS');
    topTitleCell.font = { bold: true, size: 14, color: { argb: '000000' } };
    topTitleCell.alignment = { horizontal: 'center', vertical: 'middle' };

    topSheet.addRow([]);

    const topHeaders = [
      '#',
      this.translate.instant('CODIGO'),
      this.translate.instant('ALUMNO'),
      this.translate.instant('CLASE'),
      this.translate.instant('MEDIA')
    ];
    const topHeaderRow = topSheet.addRow(topHeaders);
    topHeaderRow.eachCell((cell) => {
      cell.font = { bold: true, color: { argb: '000000' } };
      cell.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'E0E0E0' }
      };
      cell.alignment = { horizontal: 'center' };
    });

    topAlumnos.forEach((a: any, idx: number) => {
      topSheet.addRow([
        idx + 1,
        a.alumno_codigo || '-',
        a.alumno_nombre || '-',
        a.clase_codigo || '-',
        this.formatNumber(parseFloat(a.media) || 0, 2)
      ]);
    });

    topSheet.columns = [
      { width: 6 },
      { width: 12 },
      { width: 35 },
      { width: 12 },
      { width: 12 }
    ];

    // Sheet 5: At Risk Students
    const riskSheet = workbook.addWorksheet(
      this.translate.instant('ALUMNOS_EN_RIESGO')
    );

    riskSheet.mergeCells('A1:E1');
    const riskTitleCell = riskSheet.getCell('A1');
    riskTitleCell.value = this.translate.instant('ALUMNOS_EN_RIESGO');
    riskTitleCell.font = { bold: true, size: 14, color: { argb: '000000' } };
    riskTitleCell.alignment = { horizontal: 'center', vertical: 'middle' };

    riskSheet.addRow([]);

    const riskHeaders = [
      '#',
      this.translate.instant('CODIGO'),
      this.translate.instant('ALUMNO'),
      this.translate.instant('CLASE'),
      this.translate.instant('MEDIA')
    ];
    const riskHeaderRow = riskSheet.addRow(riskHeaders);
    riskHeaderRow.eachCell((cell) => {
      cell.font = { bold: true, color: { argb: '000000' } };
      cell.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'E0E0E0' }
      };
      cell.alignment = { horizontal: 'center' };
    });

    alumnosEnRiesgo.forEach((a: any, idx: number) => {
      const row = riskSheet.addRow([
        idx + 1,
        a.alumno_codigo || '-',
        a.alumno_nombre || '-',
        a.clase_codigo || '-',
        this.formatNumber(parseFloat(a.media) || 0, 2)
      ]);
      row.getCell(5).font = { bold: true };
    });

    riskSheet.columns = [
      { width: 6 },
      { width: 12 },
      { width: 35 },
      { width: 12 },
      { width: 12 }
    ];

    // Generate file
    const buffer = await workbook.xlsx.writeBuffer();
    const blob = new Blob([buffer], {
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    });
    FileSaver.saveAs(blob, `calificaciones_${Date.now()}.xlsx`);
    this._spinnerService.disableSpinner();
  }

  // ============================================
  //    INFORME: CERTIFICADO DE MATRICULA
  // ============================================

  generateCertificadoMatriculaPDF(): void {
    this._spinnerService.enableSpinner();
    this._informesService
      .getCertificadoMatricula({
        id_alumno: this.selectedAlumno.id_alumno,
        id_curso_matricula: this.selectedCurso.id_curso_matricula
      })
      .subscribe({
        next: (res: any) => {
          if (!res.error && res.data) {
            this.createCertificadoMatriculaPDF(res.data);
          } else {
            this._spinnerService.disableSpinner();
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
          this._spinnerService.disableSpinner();
          Swal.fire({
            icon: 'error',
            title: 'Error',
            text: this.translate.instant('ERROR_CONEXION'),
            confirmButtonColor: '#3b82f6'
          });
        }
      });
  }

  private createCertificadoMatriculaPDF(data: any): void {
    const alumno = data.alumno || {};
    const tutores = data.tutores || [];
    const curso = data.curso || {};
    const materias = data.materias || [];

    const fechaActual = new Date();
    const fechaFormateada = fechaActual.toLocaleDateString('es-ES', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });

    const cursoAcademico =
      curso.anyo_inicio && curso.anyo_fin
        ? `${curso.anyo_inicio}/${curso.anyo_fin}`
        : curso.curso_codigo || '';

    const tutorPrincipal = tutores.length > 0 ? tutores[0] : null;

    const docDefinition: any = {
      pageSize: 'A4',
      pageMargins: [50, 60, 50, 60],
      content: [
        // Header with center name
        {
          columns: [
            this.centro?.logo
              ? { image: this.centro.logo, width: 60, margin: [0, 0, 0, 0] }
              : { text: '', width: 60 },
            {
              stack: [
                {
                  text:
                    this.centro?.nombre_centro +
                      ' ' +
                      this.centro?.nombre_centro2 || '',
                  style: 'headerTitle',
                  alignment: 'center'
                },
                {
                  text: this.centro?.direccion || '',
                  style: 'headerSubtitle',
                  alignment: 'center'
                },
                {
                  text: `${this.centro?.tel || ''} - ${this.centro?.email || ''}`,
                  style: 'headerSubtitle',
                  alignment: 'center'
                }
              ],
              width: '*'
            },
            { text: '', width: 60 }
          ],
          margin: [0, 0, 0, 30]
        },

        // Certificate title
        {
          text: this.translate.instant('CERTIFICADO_MATRICULA'),
          style: 'certificateTitle',
          alignment: 'center',
          margin: [0, 20, 0, 30]
        },

        // Certificate body
        {
          text: [
            {
              text: `${this.translate.instant('CERTIFICADO_INTRO_1')} `,
              style: 'bodyText'
            },
            {
              text:
                this.centro?.nombre_centro +
                  ' ' +
                  this.centro?.nombre_centro2 || '',
              style: 'bodyTextBold'
            },
            {
              text: `, ${this.translate.instant('CERTIFICADO_INTRO_2')}:`,
              style: 'bodyText'
            }
          ],
          margin: [0, 0, 0, 20]
        },

        {
          text: [
            { text: `${this.translate.instant('QUE')} `, style: 'bodyText' },
            {
              text: alumno.alumno_nombre_completo || '',
              style: 'bodyTextBold'
            },
            {
              text: `, ${this.translate.instant('CON_DNI')} `,
              style: 'bodyText'
            },
            {
              text:
                alumno.alumno_dni || this.translate.instant('NO_DISPONIBLE'),
              style: 'bodyTextBold'
            },
            {
              text: `, ${this.translate.instant('SE_ENCUENTRA_MATRICULADO')} `,
              style: 'bodyText'
            },
            { text: cursoAcademico, style: 'bodyTextBold' },
            {
              text: ` ${this.translate.instant('EN_EL_NIVEL')} `,
              style: 'bodyText'
            },
            { text: alumno.nivel_codigo || '', style: 'bodyTextBold' },
            { text: '.', style: 'bodyText' }
          ],
          margin: [0, 0, 0, 20]
        },

        // Tutor info (if any)
        ...(tutorPrincipal
          ? [
              {
                text: [
                  {
                    text: `${this.translate.instant('TUTOR_RESPONSABLE')}: `,
                    style: 'bodyText'
                  },
                  {
                    text: tutorPrincipal.tutor_nombre || '',
                    style: 'bodyTextBold'
                  },
                  tutorPrincipal.tutor_dni
                    ? {
                        text: ` (${this.translate.instant('DNI')}: ${tutorPrincipal.tutor_dni})`,
                        style: 'bodyText'
                      }
                    : { text: '', style: 'bodyText' }
                ],
                margin: [0, 0, 0, 20] as [number, number, number, number]
              }
            ]
          : []),

        // Closing text
        {
          text: `${this.translate.instant('CERTIFICADO_CIERRE')}`,
          style: 'bodyText',
          margin: [0, 20, 0, 40]
        },

        // Date and location
        {
          text: fechaFormateada,
          style: 'bodyText',
          alignment: 'right',
          margin: [0, 0, 0, 60]
        },

        // Signature area
        {
          columns: [
            { text: '', width: '*' },
            {
              stack: [
                {
                  canvas: [
                    { type: 'line', x1: 0, y1: 0, x2: 150, y2: 0, lineWidth: 1 }
                  ]
                },
                {
                  text: this.translate.instant('FIRMA_SELLO'),
                  style: 'signatureLabel',
                  alignment: 'center',
                  margin: [0, 5, 0, 0]
                }
              ],
              width: 'auto'
            },
            { text: '', width: '*' }
          ]
        }
      ],
      styles: {
        headerTitle: { fontSize: 14, bold: true, color: '#000000' },
        headerSubtitle: { fontSize: 9, color: '#555555' },
        certificateTitle: {
          fontSize: 18,
          bold: true,
          color: '#000000',
          decoration: 'underline'
        },
        sectionTitle: { fontSize: 11, bold: true, color: '#000000' },
        bodyText: { fontSize: 11, color: '#333333', lineHeight: 1.5 },
        bodyTextBold: {
          fontSize: 11,
          bold: true,
          color: '#000000',
          lineHeight: 1.5
        },
        signatureLabel: { fontSize: 9, color: '#666666' }
      },
      defaultStyle: { font: this.getPdfFont() }
    };

    this.finalizeDocForRtl(docDefinition);

    (pdfMake as any)
      .createPdf(docDefinition, null, pdfFonts, customVfs)
      .download(
        `certificado_matricula_${alumno.alumno_codigo || 'alumno'}_${Date.now()}.pdf`
      );
    this._spinnerService.disableSpinner();
  }

  // ============================================
  //    INFORME: BOLETIN INDIVIDUAL
  // ============================================

  generateBoletinIndividualPDF(): void {
    this._spinnerService.enableSpinner();
    this._informesService
      .getBoletinIndividual({
        id_alumno: this.selectedAlumno.id_alumno,
        id_curso_matricula: this.selectedCurso.id_curso_matricula
      })
      .subscribe({
        next: (res: any) => {
          if (!res.error && res.data) {
            this.createBoletinIndividualPDF(res.data);
          } else {
            this._spinnerService.disableSpinner();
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
          this._spinnerService.disableSpinner();
          Swal.fire({
            icon: 'error',
            title: 'Error',
            text: this.translate.instant('ERROR_CONEXION'),
            confirmButtonColor: '#3b82f6'
          });
        }
      });
  }

  private createBoletinIndividualPDF(data: any): void {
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
                  text: ` ${this.sanitizeTextForPdf(alumnoData.alumno_nombre || '')}`,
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
                  text: ` ${this.sanitizeTextForPdf(alumnoData.clase_grupo || '')}`,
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
        alumnoData.all_marks_available == 1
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
            alumnoData.all_marks_available == 1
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
        checkboxCheckedGray: { fontSize: 14, bold: true, color: '#333333' },
        checkboxCheckedDark: { fontSize: 14, bold: true, color: '#000000' },
        checkboxUnchecked: { fontSize: 14, color: '#999999' },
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
        `boletin_${alumnoData.alumno_codigo || 'alumno'}_${Date.now()}.pdf`
      );
    this._spinnerService.disableSpinner();
  }

  /**
   * Reverse word order while leaving whitespace runs and individual
   * letter sequences untouched. pdfkit splits every string on spaces
   * and shapes each word independently via fontkit. fontkit already
   * reverses glyphs inside each Arabic word (OTLayoutEngine direction
   * 'rtl'), so letters render correctly. What pdfkit does NOT do is
   * reorder words — they stay in logical order, which an RTL reader
   * perceives as swapped. Pre-reversing word order compensates for that.
   */
  private reverseWordOrder(text: string): string {
    if (!text) return '';
    return text.split(/(\s+)/).reverse().join('');
  }

  /**
   * Walk a pdfmake content tree and (a) reverse word order on every
   * text leaf and (b) mirror hardcoded 'left'/'right' alignments so
   * tables read correctly when the document is RTL. Returns a new
   * tree — does not mutate the original.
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
   * Apply RTL transform to a docDefinition in place if the current language
   * is RTL: reverses word order across every text leaf, mirrors hardcoded
   * alignments, reverses columns, and flips the default alignment to right.
   * Leaves the docDefinition untouched in LTR mode.
   */
  private finalizeDocForRtl(docDefinition: any): any {
    if (!this.isRtl()) return docDefinition;
    if (docDefinition.content) {
      docDefinition.content = this.applyRtlToContent(docDefinition.content);
    }
    // Header/footer are usually callbacks returning a content fragment; wrap
    // them so the fragment is also run through applyRtlToContent per page.
    if (typeof docDefinition.footer === 'function') {
      const originalFooter = docDefinition.footer;
      docDefinition.footer = (...args: any[]) =>
        this.applyRtlToContent(originalFooter(...args));
    } else if (docDefinition.footer) {
      docDefinition.footer = this.applyRtlToContent(docDefinition.footer);
    }
    if (typeof docDefinition.header === 'function') {
      const originalHeader = docDefinition.header;
      docDefinition.header = (...args: any[]) =>
        this.applyRtlToContent(originalHeader(...args));
    } else if (docDefinition.header) {
      docDefinition.header = this.applyRtlToContent(docDefinition.header);
    }
    docDefinition.defaultStyle = {
      ...(docDefinition.defaultStyle || {}),
      alignment: 'right'
    };
    return docDefinition;
  }

  /**
   * Sanitize text for PDF to avoid font rendering issues.
   * Removes or replaces characters that Amiri font doesn't support well.
   */
  private sanitizeTextForPdf(text: string | null | undefined): string {
    if (!text) return '';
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
}
