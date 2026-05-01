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
import { AnyoSelectorComponent } from '../../reusables/anyo-selector/anyo-selector.component';
import { SocioSelectorComponent } from '../../reusables/socio-selector/socio-selector.component';
import { InformesSociosService } from 'src/app/services/api/informes-socios.service';
import { CentroService } from 'src/app/services/api/centro.service';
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
  category: 'listados' | 'economicos' | 'analiticos' | 'individuales';
  hasPdf: boolean;
  hasExcel: boolean;
  requiresSocio?: boolean;
  enabled: boolean;
}

@Component({
  selector: 'vex-informes-socios',
  standalone: true,
  templateUrl: './informes-socios.component.html',
  styleUrls: ['./informes-socios.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  animations: [fadeInUp400ms, stagger40ms],
  providers: [InformesSociosService, CentroService],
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
    AnyoSelectorComponent,
    SocioSelectorComponent,
    FontAwesomeModule
  ]
})
export class InformesSociosComponent implements OnInit, OnDestroy {
  faFilePDF = faFilePdf;
  faFileExcel = faFileExcel;

  crumbs: string[] = [];
  selectedAnyo: any = null;
  selectedSocio: any = null;
  centro: Centro;
  isLoading = false;
  // Año actual que se pasa al selector como valor por defecto
  anyoActual: number = new Date().getFullYear();

  private langChangeSub: Subscription;

  reports: ReportCard[] = [
    // LISTADOS (4)
    {
      id: 'listado-socios',
      icon: 'mat:groups',
      titleKey: 'INFORME_LISTADO_SOCIOS',
      descriptionKey: 'INFORME_LISTADO_SOCIOS_DESC',
      category: 'listados',
      hasPdf: true,
      hasExcel: true,
      enabled: true
    },
    {
      id: 'socios-antiguedad',
      icon: 'mat:military_tech',
      titleKey: 'INFORME_SOCIOS_ANTIGUEDAD',
      descriptionKey: 'INFORME_SOCIOS_ANTIGUEDAD_DESC',
      category: 'listados',
      hasPdf: true,
      hasExcel: true,
      enabled: true
    },
    {
      id: 'altas-bajas',
      icon: 'mat:swap_vert',
      titleKey: 'INFORME_ALTAS_BAJAS',
      descriptionKey: 'INFORME_ALTAS_BAJAS_DESC',
      category: 'listados',
      hasPdf: true,
      hasExcel: true,
      enabled: true
    },
    {
      id: 'socios-tutores',
      icon: 'mat:family_restroom',
      titleKey: 'INFORME_SOCIOS_TUTORES',
      descriptionKey: 'INFORME_SOCIOS_TUTORES_DESC',
      category: 'listados',
      hasPdf: true,
      hasExcel: true,
      enabled: true
    },
    // ECONÓMICOS (4)
    {
      id: 'estado-pagos-socios',
      icon: 'mat:account_balance_wallet',
      titleKey: 'INFORME_ESTADO_PAGOS_SOCIOS',
      descriptionKey: 'INFORME_ESTADO_PAGOS_SOCIOS_DESC',
      category: 'economicos',
      hasPdf: true,
      hasExcel: true,
      enabled: true
    },
    {
      id: 'deuda-vencida-socios',
      icon: 'mat:warning',
      titleKey: 'INFORME_DEUDA_VENCIDA_SOCIOS',
      descriptionKey: 'INFORME_DEUDA_VENCIDA_SOCIOS_DESC',
      category: 'economicos',
      hasPdf: true,
      hasExcel: true,
      enabled: true
    },
    {
      id: 'historial-pagos-socio',
      icon: 'mat:receipt_long',
      titleKey: 'INFORME_HISTORIAL_PAGOS_SOCIO',
      descriptionKey: 'INFORME_HISTORIAL_PAGOS_SOCIO_DESC',
      category: 'economicos',
      hasPdf: true,
      hasExcel: true,
      requiresSocio: true,
      enabled: true
    },
    {
      id: 'resumen-ingresos',
      icon: 'mat:trending_up',
      titleKey: 'INFORME_RESUMEN_INGRESOS_SOCIOS',
      descriptionKey: 'INFORME_RESUMEN_INGRESOS_SOCIOS_DESC',
      category: 'economicos',
      hasPdf: true,
      hasExcel: true,
      enabled: true
    },
    // ANALÍTICOS (4)
    {
      id: 'distribucion-demografica',
      icon: 'mat:pie_chart',
      titleKey: 'INFORME_DISTRIBUCION_DEMOGRAFICA',
      descriptionKey: 'INFORME_DISTRIBUCION_DEMOGRAFICA_DESC',
      category: 'analiticos',
      hasPdf: true,
      hasExcel: true,
      enabled: true
    },
    {
      id: 'piramide-edad',
      icon: 'mat:bar_chart',
      titleKey: 'INFORME_PIRAMIDE_EDAD',
      descriptionKey: 'INFORME_PIRAMIDE_EDAD_DESC',
      category: 'analiticos',
      hasPdf: true,
      hasExcel: true,
      enabled: true
    },
    {
      id: 'tasa-retencion',
      icon: 'mat:autorenew',
      titleKey: 'INFORME_TASA_RETENCION',
      descriptionKey: 'INFORME_TASA_RETENCION_DESC',
      category: 'analiticos',
      hasPdf: true,
      hasExcel: true,
      enabled: true
    },
    // INDIVIDUALES (4)
    {
      id: 'ficha-socio',
      icon: 'mat:badge',
      titleKey: 'INFORME_FICHA_SOCIO',
      descriptionKey: 'INFORME_FICHA_SOCIO_DESC',
      category: 'individuales',
      hasPdf: true,
      hasExcel: false,
      requiresSocio: true,
      enabled: true
    },
    {
      id: 'certificado-socio',
      icon: 'mat:verified',
      titleKey: 'INFORME_CERTIFICADO_SOCIO',
      descriptionKey: 'INFORME_CERTIFICADO_SOCIO_DESC',
      category: 'individuales',
      hasPdf: true,
      hasExcel: false,
      requiresSocio: true,
      enabled: true
    }
  ];

  constructor(
    private _informesSociosService: InformesSociosService,
    private _centroService: CentroService,
    private _spinnerService: SpinnerService,
    private _vexConfigService: VexConfigService,
    private translate: TranslateService,
    private cd: ChangeDetectorRef,
    protected _currencyService: CurrencyService
  ) {
    this.setCrumbs();
  }

  ngOnInit(): void {
    this.langChangeSub = this.translate.onLangChange.subscribe(() => {
      this.setCrumbs();
    });
    this.getCentroData();
  }

  ngOnDestroy(): void {
    if (this.langChangeSub) this.langChangeSub.unsubscribe();
  }

  setCrumbs(): void {
    this.crumbs = [
      this.translate.instant('SOCIOS'),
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

  onAnyoSelected(anyo: any): void {
    if (anyo) {
      this.selectedAnyo = anyo;
    } else {
      this.selectedAnyo = null;
    }
    this.cd.markForCheck();
  }

  onSocioSelected(id_socio: number): void {
    this.selectedSocio = id_socio ? { id_socio } : null;
    this.cd.markForCheck();
  }

  formatNumber(value: number | string, decimals: number = 0): string {
    const num = typeof value === 'string' ? parseFloat(value) : value;
    if (isNaN(num)) return '0';
    return num.toLocaleString('es-ES', {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals
    });
  }

  getPdfFont(): string {
    return 'Amiri';
  }

  isRtl(): boolean {
    const currentLang =
      this.translate.currentLang || this.translate.defaultLang;
    return currentLang === 'ar';
  }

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
    if (!this.selectedAnyo) return false;
    return report.enabled;
  }

  generateReport(report: ReportCard, format: 'pdf' | 'excel'): void {
    if (!this.canGenerateReport(report)) {
      Swal.fire({
        icon: 'warning',
        title: this.translate.instant('ATENCION'),
        text: this.translate.instant('SELECCIONE_ANYO_PRIMERO'),
        confirmButtonColor: '#3b82f6'
      });
      return;
    }

    switch (report.id) {
      // LISTADOS
      case 'listado-socios':
        if (format === 'pdf') this.generateListadoSociosPDF();
        else this.generateListadoSociosExcel();
        break;
      case 'socios-antiguedad':
        if (format === 'pdf') this.generateSociosAntiguedadPDF();
        else this.generateSociosAntiguedadExcel();
        break;
      case 'altas-bajas':
        if (format === 'pdf') this.generateAltasBajasPDF();
        else this.generateAltasBajasExcel();
        break;
      case 'socios-tutores':
        if (format === 'pdf') this.generateSociosTutoresPDF();
        else this.generateSociosTutoresExcel();
        break;
      // ECONÓMICOS
      case 'estado-pagos-socios':
        if (format === 'pdf') this.generateEstadoPagosSociosPDF();
        else this.generateEstadoPagosSociosExcel();
        break;
      case 'deuda-vencida-socios':
        if (format === 'pdf') this.generateDeudaVencidaSociosPDF();
        else this.generateDeudaVencidaSociosExcel();
        break;
      case 'historial-pagos-socio':
        if (!this.selectedSocio) {
          Swal.fire({
            icon: 'warning',
            title: this.translate.instant('ATENCION'),
            text: this.translate.instant('SELECCIONE_SOCIO_PRIMERO'),
            confirmButtonColor: '#3b82f6'
          });
          return;
        }
        if (format === 'pdf') this.generateHistorialPagosSocioPDF();
        else this.generateHistorialPagosSocioExcel();
        break;
      case 'resumen-ingresos':
        if (format === 'pdf') this.generateResumenIngresosPDF();
        else this.generateResumenIngresosExcel();
        break;
      // ANALÍTICOS
      case 'distribucion-demografica':
        if (format === 'pdf') this.generateDistribucionDemograficaPDF();
        else this.generateDistribucionDemograficaExcel();
        break;
      case 'piramide-edad':
        if (format === 'pdf') this.generatePiramideEdadPDF();
        else this.generatePiramideEdadExcel();
        break;
      case 'tasa-retencion':
        if (format === 'pdf') this.generateTasaRetencionPDF();
        else this.generateTasaRetencionExcel();
        break;
      // INDIVIDUALES
      case 'ficha-socio':
        if (!this.selectedSocio) {
          Swal.fire({
            icon: 'warning',
            title: this.translate.instant('ATENCION'),
            text: this.translate.instant('SELECCIONE_SOCIO_PRIMERO'),
            confirmButtonColor: '#3b82f6'
          });
          return;
        }
        if (format === 'pdf') this.generateFichaSocioPDF();
        break;
      case 'certificado-socio':
        if (!this.selectedSocio) {
          Swal.fire({
            icon: 'warning',
            title: this.translate.instant('ATENCION'),
            text: this.translate.instant('SELECCIONE_SOCIO_PRIMERO'),
            confirmButtonColor: '#3b82f6'
          });
          return;
        }
        if (format === 'pdf') this.generateCertificadoSocioPDF();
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
  //    INFORME: LISTADO DE SOCIOS
  // ============================================

  generateListadoSociosPDF(): void {
    this._spinnerService.enableSpinner();
    this._informesSociosService
      .getListadoSocios({ anyo: this.selectedAnyo.anyo })
      .subscribe({
        next: (res: any) => {
          if (!res.error && res.data) {
            const direction = this._vexConfigService.currentDirection;
            if (direction === 'rtl') {
              this.generateListadoSociosRTL(res.data);
            } else {
              this.generateListadoSociosLTR(res.data);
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

  private generateListadoSociosLTR(response: any): void {
    const data = response.socios || [];
    const resumen = response.resumen || {};
    const porGenero = response.porGenero || [];
    const porEstado = response.porEstado || [];

    // Fix: use == instead of === for comparison (value may come as string)
    const tableBody = data.map((socio: any, index: number) => [
      { text: (index + 1).toString(), style: 'tableCell', alignment: 'center' },
      { text: socio.num_socio || '-', style: 'tableCell', alignment: 'center' },
      { text: socio.dni || '-', style: 'tableCell', alignment: 'center' },
      { text: socio.nombre || '-', style: 'tableCell', alignment: 'left' },
      { text: socio.tel || '-', style: 'tableCell', alignment: 'center' },
      { text: socio.email || '-', style: 'tableCell', alignment: 'left' },
      {
        text: socio.fecha_alta || '-',
        style: 'tableCell',
        alignment: 'center'
      },
      {
        text:
          socio.activo == 1
            ? this.translate.instant('SI')
            : this.translate.instant('NO'),
        style: 'tableCell',
        alignment: 'center'
      }
    ]);

    const docDefinition: any = {
      pageOrientation: 'landscape',
      pageMargins: [30, 30, 30, 50],
      content: [
        // HEADER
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
                  text: this.translate.instant('INFORME_LISTADO_SOCIOS'),
                  style: 'reportTitle',
                  alignment: 'right'
                },
                {
                  text:
                    this.translate.instant('ANYO') +
                    ': ' +
                    this.selectedAnyo.anyo,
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
        { text: '', margin: [0, 10, 0, 0] },
        // RESUMEN AL PRINCIPIO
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
                  text: this.translate.instant('TOTAL_SOCIOS'),
                  style: 'summaryLabel'
                },
                {
                  text: (resumen?.total_socios || data.length).toString(),
                  style: 'summaryValue'
                }
              ],
              alignment: 'center'
            },
            {
              width: '20%',
              stack: [
                {
                  text: this.translate.instant('SOCIOS_ACTIVOS'),
                  style: 'summaryLabel'
                },
                {
                  text: (resumen?.socios_activos || 0).toString(),
                  style: 'summaryValue'
                }
              ],
              alignment: 'center'
            },
            {
              width: '20%',
              stack: [
                {
                  text: this.translate.instant('SOCIOS_INACTIVOS'),
                  style: 'summaryLabel'
                },
                {
                  text: (resumen?.socios_inactivos || 0).toString(),
                  style: 'summaryValue'
                }
              ],
              alignment: 'center'
            },
            {
              width: '20%',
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
              width: '20%',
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
        // DISTRIBUCIONES (GRÁFICAS)
        {
          columns: [
            {
              width: '50%',
              stack: [
                {
                  text: this.translate.instant('DISTRIBUCION_GENERO'),
                  style: 'miniSectionTitle',
                  margin: [0, 0, 0, 5]
                },
                porGenero.length > 0
                  ? {
                      table: {
                        headerRows: 1,
                        widths: Array(porGenero.length).fill('*'),
                        body: [
                          porGenero.map((g: any) => ({
                            text: g.genero,
                            style: 'miniTableHeader',
                            alignment: 'center'
                          })),
                          porGenero.map((g: any) => ({
                            text: g.cantidad.toString(),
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
              ]
            },
            {
              width: '50%',
              stack: [
                {
                  text: this.translate.instant('DISTRIBUCION_ESTADO'),
                  style: 'miniSectionTitle',
                  margin: [0, 0, 0, 5]
                },
                porEstado.length > 0
                  ? {
                      table: {
                        headerRows: 1,
                        widths: Array(porEstado.length).fill('*'),
                        body: [
                          porEstado.map((e: any) => ({
                            text: e.estado,
                            style: 'miniTableHeader',
                            alignment: 'center'
                          })),
                          porEstado.map((e: any) => ({
                            text: e.cantidad.toString(),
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
              ]
            }
          ],
          columnGap: 20
        },
        { text: '', margin: [0, 15, 0, 0] },
        // TABLA DE DATOS
        {
          text: this.translate.instant('LISTADO_SOCIOS'),
          style: 'sectionTitle',
          margin: [0, 0, 0, 8]
        },
        {
          table: {
            headerRows: 1,
            widths: [25, 50, 70, '*', 80, '*', 70, 50],
            body: [
              [
                { text: '#', style: 'tableHeader', alignment: 'center' },
                {
                  text: this.translate.instant('NUM_SOCIO'),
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
                  text: this.translate.instant('TELEFONO'),
                  style: 'tableHeader',
                  alignment: 'center'
                },
                {
                  text: this.translate.instant('EMAIL'),
                  style: 'tableHeader',
                  alignment: 'left'
                },
                {
                  text: this.translate.instant('FECHA_ALTA'),
                  style: 'tableHeader',
                  alignment: 'center'
                },
                {
                  text: this.translate.instant('ACTIVO'),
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
          fontSize: 9,
          bold: true,
          color: '#000000',
          margin: [0, 3, 0, 3]
        },
        tableCell: { fontSize: 8, color: '#333333' },
        sectionTitle: { fontSize: 11, bold: true, color: '#000000' },
        miniSectionTitle: { fontSize: 10, bold: true, color: '#333333' },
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

    this.finalizeDocForRtl(docDefinition);

    pdfMake
      .createPdf(docDefinition, null, pdfFonts, customVfs)
      .download(`listado_socios_${this.selectedAnyo.anyo}_${Date.now()}.pdf`);
    this._spinnerService.disableSpinner();
  }

  private generateListadoSociosRTL(response: any): void {
    const data = response.socios || [];
    const resumen = response.resumen || {};
    const porGenero = response.porGenero || [];
    const porEstado = response.porEstado || [];

    // Fix: use == instead of === for comparison (value may come as string)
    const tableBody = data.map((socio: any, index: number) => [
      {
        text:
          socio.activo == 1
            ? this.translate.instant('SI')
            : this.translate.instant('NO'),
        style: 'tableCell',
        alignment: 'center'
      },
      {
        text: socio.fecha_alta || '-',
        style: 'tableCell',
        alignment: 'center'
      },
      { text: socio.email || '-', style: 'tableCell', alignment: 'right' },
      { text: socio.tel || '-', style: 'tableCell', alignment: 'center' },
      { text: socio.nombre || '-', style: 'tableCell', alignment: 'right' },
      { text: socio.dni || '-', style: 'tableCell', alignment: 'center' },
      { text: socio.num_socio || '-', style: 'tableCell', alignment: 'center' },
      { text: (index + 1).toString(), style: 'tableCell', alignment: 'center' }
    ]);

    const docDefinition: any = {
      pageOrientation: 'landscape',
      pageMargins: [30, 30, 30, 50],
      content: [
        {
          columns: [
            {
              width: 'auto',
              stack: [
                {
                  text: this.translate.instant('INFORME_LISTADO_SOCIOS'),
                  style: 'reportTitle',
                  alignment: 'left'
                },
                {
                  text:
                    this.translate.instant('ANYO') +
                    ': ' +
                    this.selectedAnyo.anyo,
                  style: 'reportSubtitle',
                  alignment: 'left'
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
                  alignment: 'right'
                },
                {
                  text: this.centro?.direccion || '',
                  style: 'headerSubtitle',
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
            widths: [50, 70, '*', 80, '*', 70, 50, 25],
            body: [
              [
                {
                  text: this.translate.instant('ACTIVO'),
                  style: 'tableHeader',
                  alignment: 'center'
                },
                {
                  text: this.translate.instant('FECHA_ALTA'),
                  style: 'tableHeader',
                  alignment: 'center'
                },
                {
                  text: this.translate.instant('EMAIL'),
                  style: 'tableHeader',
                  alignment: 'right'
                },
                {
                  text: this.translate.instant('TELEFONO'),
                  style: 'tableHeader',
                  alignment: 'center'
                },
                {
                  text: this.translate.instant('NOMBRE'),
                  style: 'tableHeader',
                  alignment: 'right'
                },
                {
                  text: this.translate.instant('NUM_DOC'),
                  style: 'tableHeader',
                  alignment: 'center'
                },
                {
                  text: this.translate.instant('NUM_SOCIO'),
                  style: 'tableHeader',
                  alignment: 'center'
                },
                { text: '#', style: 'tableHeader', alignment: 'center' }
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
            vLineColor: () => '#cccccc'
          }
        },
        { text: '', margin: [0, 15, 0, 0] },
        {
          text: this.translate.instant('RESUMEN'),
          style: 'sectionTitle',
          margin: [0, 0, 0, 8],
          alignment: 'right'
        },
        {
          columns: [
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
                  text: this.translate.instant('SOCIOS_ACTIVOS'),
                  style: 'summaryLabel'
                },
                {
                  text: (resumen?.socios_activos || 0).toString(),
                  style: 'summaryValue'
                }
              ],
              alignment: 'center'
            },
            {
              width: '25%',
              stack: [
                {
                  text: this.translate.instant('TOTAL_SOCIOS'),
                  style: 'summaryLabel'
                },
                {
                  text: (resumen?.total_socios || data.length).toString(),
                  style: 'summaryValue'
                }
              ],
              alignment: 'center'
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
        tableHeader: {
          fontSize: 9,
          bold: true,
          color: '#000000',
          margin: [0, 3, 0, 3]
        },
        tableCell: { fontSize: 8, color: '#333333' },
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
            margin: [30, 0, 0, 0]
          },
          {
            text: new Date().toLocaleString(),
            style: 'footerText',
            alignment: 'right',
            margin: [0, 0, 30, 0]
          }
        ],
        margin: [0, 10, 0, 0]
      }),
      defaultStyle: { font: this.getPdfFont() }
    };

    // RTL layout is built manually in this method (column order
    // pre-reversed, alignments hardcoded for RTL reading), so do not
    // run finalizeDocForRtl here — it would double-invert everything.
    pdfMake
      .createPdf(docDefinition, null, pdfFonts, customVfs)
      .download(`listado_socios_${this.selectedAnyo.anyo}_${Date.now()}.pdf`);
    this._spinnerService.disableSpinner();
  }

  generateListadoSociosExcel(): void {
    this._spinnerService.enableSpinner();
    this._informesSociosService
      .getListadoSocios({ anyo: this.selectedAnyo.anyo })
      .subscribe({
        next: (res: any) => {
          if (!res.error && res.data) {
            const data = res.data.socios || [];
            const workbook = new ExcelJS.Workbook();
            const worksheet = workbook.addWorksheet(
              this.translate.instant('LISTADO_SOCIOS')
            );

            worksheet.columns = [
              { header: '#', key: 'index', width: 5 },
              {
                header: this.translate.instant('NUM_SOCIO'),
                key: 'num_socio',
                width: 12
              },
              {
                header: this.translate.instant('NUM_DOC'),
                key: 'dni',
                width: 15
              },
              {
                header: this.translate.instant('NOMBRE'),
                key: 'nombre',
                width: 35
              },
              {
                header: this.translate.instant('TELEFONO'),
                key: 'tel',
                width: 15
              },
              {
                header: this.translate.instant('EMAIL'),
                key: 'email',
                width: 30
              },
              {
                header: this.translate.instant('FECHA_ALTA'),
                key: 'fecha_alta',
                width: 12
              },
              {
                header: this.translate.instant('ACTIVO'),
                key: 'activo',
                width: 10
              }
            ];

            data.forEach((socio: any, index: number) => {
              worksheet.addRow({
                index: index + 1,
                num_socio: socio.num_socio || '-',
                dni: socio.dni || '-',
                nombre: socio.nombre || '-',
                tel: socio.tel || '-',
                email: socio.email || '-',
                fecha_alta: socio.fecha_alta || '-',
                activo:
                  socio.activo == 1
                    ? this.translate.instant('SI')
                    : this.translate.instant('NO')
              });
            });

            worksheet.getRow(1).font = { bold: true };
            worksheet.getRow(1).fill = {
              type: 'pattern',
              pattern: 'solid',
              fgColor: { argb: 'FFE0E0E0' }
            };

            workbook.xlsx.writeBuffer().then((buffer) => {
              const blob = new Blob([buffer], {
                type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
              });
              FileSaver.saveAs(
                blob,
                `listado_socios_${this.selectedAnyo.anyo}_${Date.now()}.xlsx`
              );
              this._spinnerService.disableSpinner();
            });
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

  // ============================================
  //    STUB METHODS - To be implemented
  // ============================================

  // Helper methods
  private getCommonStyles(): any {
    return {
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
      sectionTitle: { fontSize: 11, bold: true, color: '#000000' },
      miniSectionTitle: { fontSize: 10, bold: true, color: '#333333' },
      summaryLabel: { fontSize: 8, color: '#555555', margin: [0, 0, 0, 2] },
      summaryValue: { fontSize: 14, bold: true, color: '#000000' },
      miniTableHeader: { fontSize: 8, bold: true, color: '#000000' },
      miniTableCell: { fontSize: 9, color: '#333333' },
      chartLabel: { fontSize: 8, color: '#333333' },
      chartValue: { fontSize: 8, color: '#333333' }
    };
  }

  private getFooter(currentPage: number, pageCount: number): any {
    return {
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
    };
  }

  private generateGenericPDF(serviceFn: any, params: any, config: any): void {
    this._spinnerService.enableSpinner();
    serviceFn(params).subscribe({
      next: (res: any) => {
        if (!res.error && res.data) {
          config.buildPdf(res.data);
          this._spinnerService.disableSpinner();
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

  private generateGenericExcel(serviceFn: any, params: any, config: any): void {
    this._spinnerService.enableSpinner();
    serviceFn(params).subscribe({
      next: (res: any) => {
        if (!res.error && res.data) {
          config.buildExcel(res.data);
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

  generateSociosAntiguedadPDF(): void {
    this._spinnerService.enableSpinner();
    this._informesSociosService
      .getSociosAntiguedad({ anyo: this.selectedAnyo.anyo })
      .subscribe({
        next: (res: any) => {
          if (!res.error && res.data) {
            const data = res.data.socios || [];
            const resumen = res.data.resumen || {};
            const rangos = res.data.rangos || [];
            const tableBody = data.map((s: any, i: number) => [
              {
                text: (i + 1).toString(),
                style: 'tableCell',
                alignment: 'center'
              },
              {
                text: s.num_socio || '-',
                style: 'tableCell',
                alignment: 'center'
              },
              { text: s.nombre || '-', style: 'tableCell', alignment: 'left' },
              {
                text: s.fecha_alta || '-',
                style: 'tableCell',
                alignment: 'center'
              },
              {
                text: (s.anyos_socio || 0).toString(),
                style: 'tableCell',
                alignment: 'center'
              },
              { text: s.tel || '-', style: 'tableCell', alignment: 'center' },
              { text: s.email || '-', style: 'tableCell', alignment: 'left' }
            ]);

            // Build chart bars for distribution
            const maxCantidad = Math.max(
              ...rangos.map((r: any) => r.cantidad),
              1
            );
            const barWidth = 120;
            const chartRows = rangos.map((r: any) => {
              const fillWidth = (r.cantidad / maxCantidad) * barWidth;
              return [
                { text: r.rango, style: 'chartLabel', alignment: 'right' },
                {
                  canvas: [
                    {
                      type: 'rect',
                      x: 0,
                      y: 2,
                      w: barWidth,
                      h: 12,
                      color: '#e0e0e0'
                    },
                    {
                      type: 'rect',
                      x: 0,
                      y: 2,
                      w: fillWidth,
                      h: 12,
                      color: '#666666'
                    }
                  ]
                },
                {
                  text: r.cantidad.toString(),
                  style: 'chartValue',
                  alignment: 'left',
                  margin: [5, 0, 0, 0]
                }
              ];
            });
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
                            (this.centro?.nombre_centro || '') +
                            ' ' +
                            (this.centro?.nombre_centro2 || ''),
                          style: 'headerTitle'
                        }
                      ]
                    },
                    {
                      width: 'auto',
                      stack: [
                        {
                          text: this.translate.instant(
                            'INFORME_SOCIOS_ANTIGUEDAD'
                          ),
                          style: 'reportTitle',
                          alignment: 'right'
                        },
                        {
                          text:
                            this.translate.instant('ANYO') +
                            ': ' +
                            this.selectedAnyo.anyo,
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
                { text: '', margin: [0, 10, 0, 0] },
                {
                  text: this.translate.instant('RESUMEN'),
                  style: 'sectionTitle',
                  margin: [0, 0, 0, 8]
                },
                {
                  columns: [
                    {
                      width: '50%',
                      stack: [
                        {
                          text: this.translate.instant('TOTAL_SOCIOS'),
                          style: 'summaryLabel'
                        },
                        {
                          text: (
                            resumen?.total_socios || data.length
                          ).toString(),
                          style: 'summaryValue'
                        }
                      ],
                      alignment: 'center'
                    },
                    {
                      width: '50%',
                      stack: [
                        {
                          text: this.translate.instant('PROMEDIO_ANTIGUEDAD'),
                          style: 'summaryLabel'
                        },
                        {
                          text:
                            (resumen?.promedio_antiguedad || 0) +
                            ' ' +
                            this.translate.instant('ANYOS'),
                          style: 'summaryValue'
                        }
                      ],
                      alignment: 'center'
                    }
                  ]
                },
                { text: '', margin: [0, 10, 0, 0] },
                rangos.length > 0
                  ? {
                      text: this.translate.instant('DISTRIBUCION_ANTIGUEDAD'),
                      style: 'miniSectionTitle',
                      margin: [0, 0, 0, 5]
                    }
                  : {},
                rangos.length > 0
                  ? {
                      columns: [
                        {
                          width: '50%',
                          table: {
                            headerRows: 1,
                            widths: ['*', 'auto'],
                            body: [
                              [
                                {
                                  text: this.translate.instant('RANGO'),
                                  style: 'miniTableHeader',
                                  alignment: 'center'
                                },
                                {
                                  text: this.translate.instant('CANTIDAD'),
                                  style: 'miniTableHeader',
                                  alignment: 'center'
                                }
                              ],
                              ...rangos.map((r: any) => [
                                {
                                  text: r.rango,
                                  style: 'miniTableCell',
                                  alignment: 'center'
                                },
                                {
                                  text: r.cantidad.toString(),
                                  style: 'miniTableCell',
                                  alignment: 'center'
                                }
                              ])
                            ]
                          },
                          layout: {
                            fillColor: (ri: number) =>
                              ri === 0
                                ? '#e0e0e0'
                                : ri % 2 === 0
                                  ? '#f5f5f5'
                                  : null,
                            hLineWidth: () => 0.5,
                            vLineWidth: () => 0.5,
                            hLineColor: () => '#ccc',
                            vLineColor: () => '#ccc'
                          }
                        },
                        {
                          width: '50%',
                          margin: [10, 0, 0, 0],
                          table: {
                            widths: ['auto', 'auto', 'auto'],
                            body: chartRows
                          },
                          layout: 'noBorders'
                        }
                      ],
                      columnGap: 10
                    }
                  : {},
                { text: '', margin: [0, 15, 0, 0] },
                {
                  text: this.translate.instant('RANKING_ANTIGUEDAD'),
                  style: 'sectionTitle',
                  margin: [0, 0, 0, 8]
                },
                {
                  table: {
                    headerRows: 1,
                    widths: [25, 50, '*', 70, 45, 80, '*'],
                    body: [
                      [
                        {
                          text: '#',
                          style: 'tableHeader',
                          alignment: 'center'
                        },
                        {
                          text: this.translate.instant('NUM_SOCIO'),
                          style: 'tableHeader',
                          alignment: 'center'
                        },
                        {
                          text: this.translate.instant('NOMBRE'),
                          style: 'tableHeader',
                          alignment: 'left'
                        },
                        {
                          text: this.translate.instant('FECHA_ALTA'),
                          style: 'tableHeader',
                          alignment: 'center'
                        },
                        {
                          text: this.translate.instant('ANYOS_SOCIO'),
                          style: 'tableHeader',
                          alignment: 'center'
                        },
                        {
                          text: this.translate.instant('TELEFONO'),
                          style: 'tableHeader',
                          alignment: 'center'
                        },
                        {
                          text: this.translate.instant('EMAIL'),
                          style: 'tableHeader',
                          alignment: 'left'
                        }
                      ],
                      ...tableBody
                    ]
                  },
                  layout: {
                    fillColor: (ri: number) =>
                      ri === 0 ? '#e0e0e0' : ri % 2 === 0 ? '#f5f5f5' : null,
                    hLineWidth: () => 0.5,
                    vLineWidth: () => 0.5,
                    hLineColor: () => '#ccc',
                    vLineColor: () => '#ccc'
                  }
                }
              ],
              styles: this.getCommonStyles(),
              footer: (cp: number, pc: number) => this.getFooter(cp, pc),
              defaultStyle: { font: this.getPdfFont() }
            };
            this.finalizeDocForRtl(docDefinition);

            pdfMake
              .createPdf(docDefinition, null, pdfFonts, customVfs)
              .download(
                `socios_antiguedad_${this.selectedAnyo.anyo}_${Date.now()}.pdf`
              );
            this._spinnerService.disableSpinner();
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

  generateSociosAntiguedadExcel(): void {
    this._spinnerService.enableSpinner();
    this._informesSociosService
      .getSociosAntiguedad({ anyo: this.selectedAnyo.anyo })
      .subscribe({
        next: (res: any) => {
          if (!res.error && res.data) {
            const data = res.data.socios || [];
            const workbook = new ExcelJS.Workbook();
            const ws = workbook.addWorksheet(
              this.translate.instant('INFORME_SOCIOS_ANTIGUEDAD')
            );
            ws.columns = [
              { header: '#', key: 'i', width: 5 },
              {
                header: this.translate.instant('NUM_SOCIO'),
                key: 'num',
                width: 12
              },
              {
                header: this.translate.instant('NOMBRE'),
                key: 'nom',
                width: 35
              },
              {
                header: this.translate.instant('FECHA_ALTA'),
                key: 'fa',
                width: 12
              },
              {
                header: this.translate.instant('ANYOS_SOCIO'),
                key: 'ay',
                width: 12
              },
              {
                header: this.translate.instant('TELEFONO'),
                key: 'tel',
                width: 15
              }
            ];
            data.forEach((s: any, i: number) =>
              ws.addRow({
                i: i + 1,
                num: s.num_socio,
                nom: s.nombre,
                fa: s.fecha_alta,
                ay: s.anyos_socio,
                tel: s.tel
              })
            );
            ws.getRow(1).font = { bold: true };
            ws.getRow(1).fill = {
              type: 'pattern',
              pattern: 'solid',
              fgColor: { argb: 'FFE0E0E0' }
            };
            workbook.xlsx.writeBuffer().then((b) => {
              FileSaver.saveAs(
                new Blob([b], {
                  type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
                }),
                `socios_antiguedad_${this.selectedAnyo.anyo}_${Date.now()}.xlsx`
              );
              this._spinnerService.disableSpinner();
            });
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
  generateAltasBajasPDF(): void {
    this._spinnerService.enableSpinner();
    this._informesSociosService
      .getAltasBajas({ anyo: this.selectedAnyo.anyo })
      .subscribe({
        next: (res: any) => {
          if (!res.error && res.data) {
            const altas = res.data.altas || [];
            const bajas = res.data.bajas || [];
            const resumen = res.data.resumen || {};
            const altasBody = altas.map((s: any, i: number) => [
              {
                text: (i + 1).toString(),
                style: 'tableCell',
                alignment: 'center'
              },
              {
                text: s.num_socio || '-',
                style: 'tableCell',
                alignment: 'center'
              },
              { text: s.nombre || '-', style: 'tableCell', alignment: 'left' },
              {
                text: s.fecha_alta || '-',
                style: 'tableCell',
                alignment: 'center'
              },
              { text: s.tel || '-', style: 'tableCell', alignment: 'center' },
              { text: s.email || '-', style: 'tableCell', alignment: 'left' }
            ]);
            const bajasBody = bajas.map((s: any, i: number) => [
              {
                text: (i + 1).toString(),
                style: 'tableCell',
                alignment: 'center'
              },
              {
                text: s.num_socio || '-',
                style: 'tableCell',
                alignment: 'center'
              },
              { text: s.nombre || '-', style: 'tableCell', alignment: 'left' },
              {
                text: s.fecha_baja || '-',
                style: 'tableCell',
                alignment: 'center'
              },
              { text: s.tel || '-', style: 'tableCell', alignment: 'center' },
              { text: s.email || '-', style: 'tableCell', alignment: 'left' }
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
                            (this.centro?.nombre_centro || '') +
                            ' ' +
                            (this.centro?.nombre_centro2 || ''),
                          style: 'headerTitle'
                        }
                      ]
                    },
                    {
                      width: 'auto',
                      stack: [
                        {
                          text: this.translate.instant('INFORME_ALTAS_BAJAS'),
                          style: 'reportTitle',
                          alignment: 'right'
                        },
                        {
                          text:
                            this.translate.instant('ANYO') +
                            ': ' +
                            this.selectedAnyo.anyo,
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
                { text: '', margin: [0, 10, 0, 0] },
                {
                  text: this.translate.instant('RESUMEN'),
                  style: 'sectionTitle',
                  margin: [0, 0, 0, 8]
                },
                {
                  columns: [
                    {
                      width: '33%',
                      stack: [
                        {
                          text: this.translate.instant('ALTAS'),
                          style: 'summaryLabel'
                        },
                        {
                          text: (resumen?.total_altas || 0).toString(),
                          style: 'summaryValue'
                        }
                      ],
                      alignment: 'center'
                    },
                    {
                      width: '33%',
                      stack: [
                        {
                          text: this.translate.instant('BAJAS'),
                          style: 'summaryLabel'
                        },
                        {
                          text: (resumen?.total_bajas || 0).toString(),
                          style: 'summaryValue'
                        }
                      ],
                      alignment: 'center'
                    },
                    {
                      width: '33%',
                      stack: [
                        {
                          text: this.translate.instant('BALANCE'),
                          style: 'summaryLabel'
                        },
                        {
                          text: (resumen?.balance || 0).toString(),
                          style: 'summaryValue'
                        }
                      ],
                      alignment: 'center'
                    }
                  ]
                },
                { text: '', margin: [0, 15, 0, 0] },
                {
                  text:
                    this.translate.instant('ALTAS') + ' (' + altas.length + ')',
                  style: 'sectionTitle',
                  margin: [0, 0, 0, 8]
                },
                altas.length > 0
                  ? {
                      table: {
                        headerRows: 1,
                        widths: [25, 50, '*', 70, 70, '*'],
                        body: [
                          [
                            {
                              text: '#',
                              style: 'tableHeader',
                              alignment: 'center'
                            },
                            {
                              text: this.translate.instant('NUM_SOCIO'),
                              style: 'tableHeader',
                              alignment: 'center'
                            },
                            {
                              text: this.translate.instant('NOMBRE'),
                              style: 'tableHeader',
                              alignment: 'left'
                            },
                            {
                              text: this.translate.instant('FECHA_ALTA'),
                              style: 'tableHeader',
                              alignment: 'center'
                            },
                            {
                              text: this.translate.instant('TELEFONO'),
                              style: 'tableHeader',
                              alignment: 'center'
                            },
                            {
                              text: this.translate.instant('EMAIL'),
                              style: 'tableHeader',
                              alignment: 'left'
                            }
                          ],
                          ...altasBody
                        ]
                      },
                      layout: {
                        fillColor: (ri: number) =>
                          ri === 0
                            ? '#e0e0e0'
                            : ri % 2 === 0
                              ? '#f5f5f5'
                              : null,
                        hLineWidth: () => 0.5,
                        vLineWidth: () => 0.5,
                        hLineColor: () => '#ccc',
                        vLineColor: () => '#ccc'
                      }
                    }
                  : {
                      text: this.translate.instant('SIN_DATOS'),
                      style: 'tableCell',
                      margin: [0, 5, 0, 10]
                    },
                { text: '', margin: [0, 15, 0, 0] },
                {
                  text:
                    this.translate.instant('BAJAS') + ' (' + bajas.length + ')',
                  style: 'sectionTitle',
                  margin: [0, 0, 0, 8]
                },
                bajas.length > 0
                  ? {
                      table: {
                        headerRows: 1,
                        widths: [25, 50, '*', 70, 70, '*'],
                        body: [
                          [
                            {
                              text: '#',
                              style: 'tableHeader',
                              alignment: 'center'
                            },
                            {
                              text: this.translate.instant('NUM_SOCIO'),
                              style: 'tableHeader',
                              alignment: 'center'
                            },
                            {
                              text: this.translate.instant('NOMBRE'),
                              style: 'tableHeader',
                              alignment: 'left'
                            },
                            {
                              text: this.translate.instant('FECHA_BAJA'),
                              style: 'tableHeader',
                              alignment: 'center'
                            },
                            {
                              text: this.translate.instant('TELEFONO'),
                              style: 'tableHeader',
                              alignment: 'center'
                            },
                            {
                              text: this.translate.instant('EMAIL'),
                              style: 'tableHeader',
                              alignment: 'left'
                            }
                          ],
                          ...bajasBody
                        ]
                      },
                      layout: {
                        fillColor: (ri: number) =>
                          ri === 0
                            ? '#e0e0e0'
                            : ri % 2 === 0
                              ? '#f5f5f5'
                              : null,
                        hLineWidth: () => 0.5,
                        vLineWidth: () => 0.5,
                        hLineColor: () => '#ccc',
                        vLineColor: () => '#ccc'
                      }
                    }
                  : {
                      text: this.translate.instant('SIN_DATOS'),
                      style: 'tableCell',
                      margin: [0, 5, 0, 10]
                    }
              ],
              styles: this.getCommonStyles(),
              footer: (cp: number, pc: number) => this.getFooter(cp, pc),
              defaultStyle: { font: this.getPdfFont() }
            };
            this.finalizeDocForRtl(docDefinition);

            pdfMake
              .createPdf(docDefinition, null, pdfFonts, customVfs)
              .download(
                `altas_bajas_${this.selectedAnyo.anyo}_${Date.now()}.pdf`
              );
            this._spinnerService.disableSpinner();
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

  generateAltasBajasExcel(): void {
    this._spinnerService.enableSpinner();
    this._informesSociosService
      .getAltasBajas({ anyo: this.selectedAnyo.anyo })
      .subscribe({
        next: (res: any) => {
          if (!res.error && res.data) {
            const altas = res.data.altas || [];
            const bajas = res.data.bajas || [];
            const workbook = new ExcelJS.Workbook();
            const wsAltas = workbook.addWorksheet(
              this.translate.instant('ALTAS')
            );
            wsAltas.columns = [
              { header: '#', key: 'i', width: 5 },
              {
                header: this.translate.instant('NUM_SOCIO'),
                key: 'num',
                width: 12
              },
              {
                header: this.translate.instant('NOMBRE'),
                key: 'nom',
                width: 35
              },
              {
                header: this.translate.instant('FECHA_ALTA'),
                key: 'fa',
                width: 12
              },
              {
                header: this.translate.instant('TELEFONO'),
                key: 'tel',
                width: 15
              }
            ];
            altas.forEach((s: any, i: number) =>
              wsAltas.addRow({
                i: i + 1,
                num: s.num_socio,
                nom: s.nombre,
                fa: s.fecha_alta,
                tel: s.tel
              })
            );
            wsAltas.getRow(1).font = { bold: true };
            wsAltas.getRow(1).fill = {
              type: 'pattern',
              pattern: 'solid',
              fgColor: { argb: 'FFC8E6C9' }
            };
            const wsBajas = workbook.addWorksheet(
              this.translate.instant('BAJAS')
            );
            wsBajas.columns = [
              { header: '#', key: 'i', width: 5 },
              {
                header: this.translate.instant('NUM_SOCIO'),
                key: 'num',
                width: 12
              },
              {
                header: this.translate.instant('NOMBRE'),
                key: 'nom',
                width: 35
              },
              {
                header: this.translate.instant('FECHA_BAJA'),
                key: 'fb',
                width: 12
              },
              {
                header: this.translate.instant('TELEFONO'),
                key: 'tel',
                width: 15
              }
            ];
            bajas.forEach((s: any, i: number) =>
              wsBajas.addRow({
                i: i + 1,
                num: s.num_socio,
                nom: s.nombre,
                fb: s.fecha_baja,
                tel: s.tel
              })
            );
            wsBajas.getRow(1).font = { bold: true };
            wsBajas.getRow(1).fill = {
              type: 'pattern',
              pattern: 'solid',
              fgColor: { argb: 'FFFFCDD2' }
            };
            workbook.xlsx.writeBuffer().then((b) => {
              FileSaver.saveAs(
                new Blob([b], {
                  type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
                }),
                `altas_bajas_${this.selectedAnyo.anyo}_${Date.now()}.xlsx`
              );
              this._spinnerService.disableSpinner();
            });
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
  generateSociosTutoresPDF(): void {
    this._spinnerService.enableSpinner();
    this._informesSociosService
      .getSociosTutores({ anyo: this.selectedAnyo.anyo })
      .subscribe({
        next: (res: any) => {
          if (!res.error && res.data) {
            const data = res.data.socios || [];
            const resumen = res.data.resumen || {};
            const tableBody = data.map((s: any, i: number) => [
              {
                text: (i + 1).toString(),
                style: 'tableCell',
                alignment: 'center'
              },
              {
                text: s.num_socio || '-',
                style: 'tableCell',
                alignment: 'center'
              },
              { text: s.nombre || '-', style: 'tableCell', alignment: 'left' },
              { text: s.tel || '-', style: 'tableCell', alignment: 'center' },
              { text: s.email || '-', style: 'tableCell', alignment: 'left' },
              {
                text: (s.num_hijos || 0).toString(),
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
                            (this.centro?.nombre_centro || '') +
                            ' ' +
                            (this.centro?.nombre_centro2 || ''),
                          style: 'headerTitle'
                        }
                      ]
                    },
                    {
                      width: 'auto',
                      stack: [
                        {
                          text: this.translate.instant(
                            'INFORME_SOCIOS_TUTORES'
                          ),
                          style: 'reportTitle',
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
                { text: '', margin: [0, 10, 0, 0] },
                {
                  text: this.translate.instant('RESUMEN'),
                  style: 'sectionTitle',
                  margin: [0, 0, 0, 8]
                },
                {
                  columns: [
                    {
                      width: '33%',
                      stack: [
                        {
                          text: this.translate.instant('TOTAL_SOCIOS'),
                          style: 'summaryLabel'
                        },
                        {
                          text: (resumen?.total_socios || 0).toString(),
                          style: 'summaryValue'
                        }
                      ],
                      alignment: 'center'
                    },
                    {
                      width: '33%',
                      stack: [
                        {
                          text: this.translate.instant('SOCIOS_TUTORES'),
                          style: 'summaryLabel'
                        },
                        {
                          text: (
                            resumen?.total_socios_tutores || data.length
                          ).toString(),
                          style: 'summaryValue'
                        }
                      ],
                      alignment: 'center'
                    },
                    {
                      width: '33%',
                      stack: [
                        {
                          text: this.translate.instant('TOTAL_HIJOS'),
                          style: 'summaryLabel'
                        },
                        {
                          text: (resumen?.total_hijos || 0).toString(),
                          style: 'summaryValue'
                        }
                      ],
                      alignment: 'center'
                    }
                  ]
                },
                { text: '', margin: [0, 15, 0, 0] },
                {
                  text: this.translate.instant('SOCIOS_TUTORES'),
                  style: 'sectionTitle',
                  margin: [0, 0, 0, 8]
                },
                {
                  table: {
                    headerRows: 1,
                    widths: [25, 60, '*', 90, '*', 50],
                    body: [
                      [
                        {
                          text: '#',
                          style: 'tableHeader',
                          alignment: 'center'
                        },
                        {
                          text: this.translate.instant('NUM_SOCIO'),
                          style: 'tableHeader',
                          alignment: 'center'
                        },
                        {
                          text: this.translate.instant('NOMBRE'),
                          style: 'tableHeader',
                          alignment: 'left'
                        },
                        {
                          text: this.translate.instant('TELEFONO'),
                          style: 'tableHeader',
                          alignment: 'center'
                        },
                        {
                          text: this.translate.instant('EMAIL'),
                          style: 'tableHeader',
                          alignment: 'left'
                        },
                        {
                          text: this.translate.instant('NUM_HIJOS'),
                          style: 'tableHeader',
                          alignment: 'center'
                        }
                      ],
                      ...tableBody
                    ]
                  },
                  layout: {
                    fillColor: (ri: number) =>
                      ri === 0 ? '#e0e0e0' : ri % 2 === 0 ? '#f5f5f5' : null,
                    hLineWidth: () => 0.5,
                    vLineWidth: () => 0.5,
                    hLineColor: () => '#ccc',
                    vLineColor: () => '#ccc'
                  }
                }
              ],
              styles: this.getCommonStyles(),
              footer: (cp: number, pc: number) => this.getFooter(cp, pc),
              defaultStyle: { font: this.getPdfFont() }
            };
            this.finalizeDocForRtl(docDefinition);

            pdfMake
              .createPdf(docDefinition, null, pdfFonts, customVfs)
              .download(`socios_tutores_${Date.now()}.pdf`);
            this._spinnerService.disableSpinner();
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

  generateSociosTutoresExcel(): void {
    this._spinnerService.enableSpinner();
    this._informesSociosService
      .getSociosTutores({ anyo: this.selectedAnyo.anyo })
      .subscribe({
        next: (res: any) => {
          if (!res.error && res.data) {
            const data = res.data.socios || [];
            const workbook = new ExcelJS.Workbook();
            const ws = workbook.addWorksheet(
              this.translate.instant('SOCIOS_TUTORES')
            );
            ws.columns = [
              { header: '#', key: 'i', width: 5 },
              {
                header: this.translate.instant('NUM_SOCIO'),
                key: 'num',
                width: 12
              },
              {
                header: this.translate.instant('NOMBRE'),
                key: 'nom',
                width: 35
              },
              {
                header: this.translate.instant('TELEFONO'),
                key: 'tel',
                width: 15
              },
              {
                header: this.translate.instant('EMAIL'),
                key: 'email',
                width: 30
              },
              {
                header: this.translate.instant('NUM_HIJOS'),
                key: 'hijos',
                width: 10
              }
            ];
            data.forEach((s: any, i: number) =>
              ws.addRow({
                i: i + 1,
                num: s.num_socio,
                nom: s.nombre,
                tel: s.tel,
                email: s.email,
                hijos: s.num_hijos
              })
            );
            ws.getRow(1).font = { bold: true };
            ws.getRow(1).fill = {
              type: 'pattern',
              pattern: 'solid',
              fgColor: { argb: 'FFE0E0E0' }
            };
            workbook.xlsx.writeBuffer().then((b) => {
              FileSaver.saveAs(
                new Blob([b], {
                  type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
                }),
                `socios_tutores_${Date.now()}.xlsx`
              );
              this._spinnerService.disableSpinner();
            });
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
  generateEstadoPagosSociosPDF(): void {
    this._spinnerService.enableSpinner();
    this._informesSociosService
      .getEstadoPagosSocios({ anyo: this.selectedAnyo.anyo })
      .subscribe({
        next: (res: any) => {
          if (!res.error && res.data) {
            const data = res.data.socios || [];
            const resumen = res.data.resumen || {};
            const tableBody = data.map((s: any, i: number) => [
              {
                text: (i + 1).toString(),
                style: 'tableCell',
                alignment: 'center'
              },
              {
                text: s.num_socio || '-',
                style: 'tableCell',
                alignment: 'center'
              },
              { text: s.nombre || '-', style: 'tableCell', alignment: 'left' },
              {
                text:
                  this.formatNumber(s.qtt_tarifa || 0, 2) +
                  ' ' +
                  this._currencyService.symbol,
                style: 'tableCell',
                alignment: 'center'
              },
              {
                text:
                  this.formatNumber(s.qtt_pagada || 0, 2) +
                  ' ' +
                  this._currencyService.symbol,
                style: 'tableCell',
                alignment: 'center'
              },
              {
                text:
                  this.formatNumber(s.qtt_pendiente || 0, 2) +
                  ' ' +
                  this._currencyService.symbol,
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
                            (this.centro?.nombre_centro || '') +
                            ' ' +
                            (this.centro?.nombre_centro2 || ''),
                          style: 'headerTitle'
                        }
                      ]
                    },
                    {
                      width: 'auto',
                      stack: [
                        {
                          text: this.translate.instant(
                            'INFORME_ESTADO_PAGOS_SOCIOS'
                          ),
                          style: 'reportTitle',
                          alignment: 'right'
                        },
                        {
                          text:
                            this.translate.instant('ANYO') +
                            ': ' +
                            this.selectedAnyo.anyo,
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
                { text: '', margin: [0, 10, 0, 0] },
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
                          text: this.translate.instant('TOTAL_TARIFA'),
                          style: 'summaryLabel'
                        },
                        {
                          text:
                            this.formatNumber(resumen?.total_tarifa || 0, 2) +
                            ' ' +
                            this._currencyService.symbol,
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
                          text:
                            this.formatNumber(resumen?.total_pagado || 0, 2) +
                            ' ' +
                            this._currencyService.symbol,
                          style: 'summaryValue'
                        }
                      ],
                      alignment: 'center'
                    },
                    {
                      width: '25%',
                      stack: [
                        {
                          text: this.translate.instant('TOTAL_PENDIENTE'),
                          style: 'summaryLabel'
                        },
                        {
                          text:
                            this.formatNumber(
                              resumen?.total_pendiente || 0,
                              2
                            ) +
                            ' ' +
                            this._currencyService.symbol,
                          style: 'summaryValue'
                        }
                      ],
                      alignment: 'center'
                    },
                    {
                      width: '25%',
                      stack: [
                        {
                          text: this.translate.instant('PORCENTAJE_COBRADO'),
                          style: 'summaryLabel'
                        },
                        {
                          text: (resumen?.porcentaje_cobrado || 0) + '%',
                          style: 'summaryValue'
                        }
                      ],
                      alignment: 'center'
                    }
                  ]
                },
                { text: '', margin: [0, 10, 0, 0] },
                {
                  columns: [
                    {
                      width: '50%',
                      stack: [
                        {
                          text: this.translate.instant('SOCIOS_AL_DIA'),
                          style: 'summaryLabel'
                        },
                        {
                          text: (resumen?.socios_al_dia || 0).toString(),
                          style: 'summaryValue'
                        }
                      ],
                      alignment: 'center'
                    },
                    {
                      width: '50%',
                      stack: [
                        {
                          text: this.translate.instant('SOCIOS_CON_DEUDA'),
                          style: 'summaryLabel'
                        },
                        {
                          text: (resumen?.socios_con_deuda || 0).toString(),
                          style: 'summaryValue'
                        }
                      ],
                      alignment: 'center'
                    }
                  ]
                },
                { text: '', margin: [0, 15, 0, 0] },
                {
                  text: this.translate.instant('DETALLE_PAGOS'),
                  style: 'sectionTitle',
                  margin: [0, 0, 0, 8]
                },
                {
                  table: {
                    headerRows: 1,
                    widths: [25, 60, '*', 70, 70, 70],
                    body: [
                      [
                        {
                          text: '#',
                          style: 'tableHeader',
                          alignment: 'center'
                        },
                        {
                          text: this.translate.instant('NUM_SOCIO'),
                          style: 'tableHeader',
                          alignment: 'center'
                        },
                        {
                          text: this.translate.instant('NOMBRE'),
                          style: 'tableHeader',
                          alignment: 'left'
                        },
                        {
                          text: this.translate.instant('TARIFA'),
                          style: 'tableHeader',
                          alignment: 'center'
                        },
                        {
                          text: this.translate.instant('PAGADO'),
                          style: 'tableHeader',
                          alignment: 'center'
                        },
                        {
                          text: this.translate.instant('PENDIENTE'),
                          style: 'tableHeader',
                          alignment: 'center'
                        }
                      ],
                      ...tableBody
                    ]
                  },
                  layout: {
                    fillColor: (ri: number) =>
                      ri === 0 ? '#e0e0e0' : ri % 2 === 0 ? '#f5f5f5' : null,
                    hLineWidth: () => 0.5,
                    vLineWidth: () => 0.5,
                    hLineColor: () => '#ccc',
                    vLineColor: () => '#ccc'
                  }
                }
              ],
              styles: this.getCommonStyles(),
              footer: (cp: number, pc: number) => this.getFooter(cp, pc),
              defaultStyle: { font: this.getPdfFont() }
            };
            this.finalizeDocForRtl(docDefinition);

            pdfMake
              .createPdf(docDefinition, null, pdfFonts, customVfs)
              .download(
                `estado_pagos_socios_${this.selectedAnyo.anyo}_${Date.now()}.pdf`
              );
            this._spinnerService.disableSpinner();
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

  generateEstadoPagosSociosExcel(): void {
    this._spinnerService.enableSpinner();
    this._informesSociosService
      .getEstadoPagosSocios({ anyo: this.selectedAnyo.anyo })
      .subscribe({
        next: (res: any) => {
          if (!res.error && res.data) {
            const data = res.data.socios || [];
            const workbook = new ExcelJS.Workbook();
            const ws = workbook.addWorksheet(
              this.translate.instant('ESTADO_PAGOS')
            );
            ws.columns = [
              { header: '#', key: 'i', width: 5 },
              {
                header: this.translate.instant('NUM_SOCIO'),
                key: 'num',
                width: 12
              },
              {
                header: this.translate.instant('NOMBRE'),
                key: 'nom',
                width: 35
              },
              {
                header: this.translate.instant('TARIFA'),
                key: 'tar',
                width: 12
              },
              {
                header: this.translate.instant('PAGADO'),
                key: 'pag',
                width: 12
              },
              {
                header: this.translate.instant('PENDIENTE'),
                key: 'pen',
                width: 12
              }
            ];
            data.forEach((s: any, i: number) =>
              ws.addRow({
                i: i + 1,
                num: s.num_socio,
                nom: s.nombre,
                tar: parseFloat(s.qtt_tarifa || 0),
                pag: parseFloat(s.qtt_pagada || 0),
                pen: parseFloat(s.qtt_pendiente || 0)
              })
            );
            ws.getRow(1).font = { bold: true };
            ws.getRow(1).fill = {
              type: 'pattern',
              pattern: 'solid',
              fgColor: { argb: 'FFE0E0E0' }
            };
            workbook.xlsx.writeBuffer().then((b) => {
              FileSaver.saveAs(
                new Blob([b], {
                  type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
                }),
                `estado_pagos_socios_${this.selectedAnyo.anyo}_${Date.now()}.xlsx`
              );
              this._spinnerService.disableSpinner();
            });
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
  generateDeudaVencidaSociosPDF(): void {
    this._spinnerService.enableSpinner();
    this._informesSociosService
      .getDeudaVencidaSocios({ anyo: this.selectedAnyo.anyo })
      .subscribe({
        next: (res: any) => {
          if (!res.error && res.data) {
            const data = res.data.socios || [];
            const resumen = res.data.resumen || {};
            const tableBody = data.map((s: any, i: number) => [
              {
                text: (i + 1).toString(),
                style: 'tableCell',
                alignment: 'center'
              },
              {
                text: s.num_socio || '-',
                style: 'tableCell',
                alignment: 'center'
              },
              { text: s.nombre || '-', style: 'tableCell', alignment: 'left' },
              { text: s.tel || '-', style: 'tableCell', alignment: 'center' },
              {
                text:
                  this.formatNumber(s.qtt_pendiente || 0, 2) +
                  ' ' +
                  this._currencyService.symbol,
                style: 'tableCell',
                alignment: 'center',
                bold: true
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
                            (this.centro?.nombre_centro || '') +
                            ' ' +
                            (this.centro?.nombre_centro2 || ''),
                          style: 'headerTitle'
                        }
                      ]
                    },
                    {
                      width: 'auto',
                      stack: [
                        {
                          text: this.translate.instant(
                            'INFORME_DEUDA_VENCIDA_SOCIOS'
                          ),
                          style: 'reportTitle',
                          alignment: 'right'
                        },
                        {
                          text:
                            this.translate.instant('ANYO') +
                            ': ' +
                            this.selectedAnyo.anyo,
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
                {
                  text: this.translate.instant('RESUMEN'),
                  style: 'sectionTitle',
                  margin: [0, 0, 0, 8]
                },
                {
                  columns: [
                    {
                      width: '50%',
                      stack: [
                        {
                          text: this.translate.instant('SOCIOS_CON_DEUDA'),
                          style: 'summaryLabel'
                        },
                        {
                          text: (
                            resumen?.total_socios_deuda || data.length
                          ).toString(),
                          style: 'summaryValue'
                        }
                      ],
                      alignment: 'center'
                    },
                    {
                      width: '50%',
                      stack: [
                        {
                          text: this.translate.instant('TOTAL_DEUDA'),
                          style: 'summaryLabel'
                        },
                        {
                          text:
                            this.formatNumber(resumen?.total_deuda || 0, 2) +
                            ' ' +
                            this._currencyService.symbol,
                          style: 'summaryValue'
                        }
                      ],
                      alignment: 'center'
                    }
                  ]
                },
                { text: '', margin: [0, 15, 0, 0] },
                {
                  text: this.translate.instant('SOCIOS_MOROSOS'),
                  style: 'sectionTitle',
                  margin: [0, 0, 0, 8]
                },
                data.length > 0
                  ? {
                      table: {
                        headerRows: 1,
                        widths: [25, 60, '*', 80, 80],
                        body: [
                          [
                            {
                              text: '#',
                              style: 'tableHeader',
                              alignment: 'center'
                            },
                            {
                              text: this.translate.instant('NUM_SOCIO'),
                              style: 'tableHeader',
                              alignment: 'center'
                            },
                            {
                              text: this.translate.instant('NOMBRE'),
                              style: 'tableHeader',
                              alignment: 'left'
                            },
                            {
                              text: this.translate.instant('TELEFONO'),
                              style: 'tableHeader',
                              alignment: 'center'
                            },
                            {
                              text: this.translate.instant('DEUDA'),
                              style: 'tableHeader',
                              alignment: 'right'
                            }
                          ],
                          ...tableBody
                        ]
                      },
                      layout: {
                        fillColor: (ri: number) =>
                          ri === 0
                            ? '#e0e0e0'
                            : ri % 2 === 0
                              ? '#f5f5f5'
                              : null,
                        hLineWidth: () => 0.5,
                        vLineWidth: () => 0.5,
                        hLineColor: () => '#ccc',
                        vLineColor: () => '#ccc'
                      }
                    }
                  : {
                      text: this.translate.instant('SIN_DEUDAS'),
                      style: 'tableCell',
                      margin: [0, 5, 0, 10]
                    }
              ],
              styles: this.getCommonStyles(),
              footer: (cp: number, pc: number) => this.getFooter(cp, pc),
              defaultStyle: { font: this.getPdfFont() }
            };
            this.finalizeDocForRtl(docDefinition);

            pdfMake
              .createPdf(docDefinition, null, pdfFonts, customVfs)
              .download(
                `deuda_vencida_socios_${this.selectedAnyo.anyo}_${Date.now()}.pdf`
              );
            this._spinnerService.disableSpinner();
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

  generateDeudaVencidaSociosExcel(): void {
    this._spinnerService.enableSpinner();
    this._informesSociosService
      .getDeudaVencidaSocios({ anyo: this.selectedAnyo.anyo })
      .subscribe({
        next: (res: any) => {
          if (!res.error && res.data) {
            const data = res.data.socios || [];
            const workbook = new ExcelJS.Workbook();
            const ws = workbook.addWorksheet(
              this.translate.instant('DEUDA_VENCIDA')
            );
            ws.columns = [
              { header: '#', key: 'i', width: 5 },
              {
                header: this.translate.instant('NUM_SOCIO'),
                key: 'num',
                width: 12
              },
              {
                header: this.translate.instant('NOMBRE'),
                key: 'nom',
                width: 35
              },
              {
                header: this.translate.instant('TELEFONO'),
                key: 'tel',
                width: 15
              },
              {
                header: this.translate.instant('DEUDA'),
                key: 'deuda',
                width: 12
              }
            ];
            data.forEach((s: any, i: number) =>
              ws.addRow({
                i: i + 1,
                num: s.num_socio,
                nom: s.nombre,
                tel: s.tel,
                deuda: parseFloat(s.qtt_pendiente || 0)
              })
            );
            ws.getRow(1).font = { bold: true };
            ws.getRow(1).fill = {
              type: 'pattern',
              pattern: 'solid',
              fgColor: { argb: 'FFFFCDD2' }
            };
            workbook.xlsx.writeBuffer().then((b) => {
              FileSaver.saveAs(
                new Blob([b], {
                  type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
                }),
                `deuda_vencida_socios_${this.selectedAnyo.anyo}_${Date.now()}.xlsx`
              );
              this._spinnerService.disableSpinner();
            });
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
  generateHistorialPagosSocioPDF(): void {
    this._spinnerService.enableSpinner();
    this._informesSociosService
      .getHistorialPagosSocio({
        anyo: this.selectedAnyo.anyo,
        id_socio: this.selectedSocio.id_socio
      })
      .subscribe({
        next: (res: any) => {
          if (!res.error && res.data) {
            const socio = res.data.socio || {};
            const pagos = res.data.pagos || [];
            const resumen = res.data.resumen || {};
            const tableBody = pagos.map((p: any, i: number) => [
              {
                text: (i + 1).toString(),
                style: 'tableCell',
                alignment: 'center'
              },
              {
                text: p.fecha_pago || '-',
                style: 'tableCell',
                alignment: 'center'
              },
              {
                text: p.mensualidad || '-',
                style: 'tableCell',
                alignment: 'center'
              },
              {
                text:
                  this.formatNumber(p.qtt_pagada || 0, 2) +
                  ' ' +
                  this._currencyService.symbol,
                style: 'tableCell',
                alignment: 'right'
              },
              {
                text: p.tipo_pago || '-',
                style: 'tableCell',
                alignment: 'center'
              },
              {
                text: p.observaciones || '-',
                style: 'tableCell',
                alignment: 'left'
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
                            (this.centro?.nombre_centro || '') +
                            ' ' +
                            (this.centro?.nombre_centro2 || ''),
                          style: 'headerTitle'
                        }
                      ]
                    },
                    {
                      width: 'auto',
                      stack: [
                        {
                          text: this.translate.instant(
                            'INFORME_HISTORIAL_PAGOS_SOCIO'
                          ),
                          style: 'reportTitle',
                          alignment: 'right'
                        },
                        {
                          text:
                            this.translate.instant('ANYO') +
                            ': ' +
                            this.selectedAnyo.anyo,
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
                {
                  text: this.translate.instant('DATOS_SOCIO'),
                  style: 'sectionTitle',
                  margin: [0, 0, 0, 8]
                },
                {
                  columns: [
                    {
                      width: '50%',
                      text:
                        this.translate.instant('NOMBRE') +
                        ': ' +
                        (socio?.nombre || '-'),
                      style: 'tableCell'
                    },
                    {
                      width: '50%',
                      text:
                        this.translate.instant('NUM_SOCIO') +
                        ': ' +
                        (socio?.num_socio || '-'),
                      style: 'tableCell'
                    }
                  ]
                },
                {
                  columns: [
                    {
                      width: '50%',
                      text:
                        this.translate.instant('TELEFONO') +
                        ': ' +
                        (socio?.tel || '-'),
                      style: 'tableCell'
                    },
                    {
                      width: '50%',
                      text:
                        this.translate.instant('EMAIL') +
                        ': ' +
                        (socio?.email || '-'),
                      style: 'tableCell'
                    }
                  ]
                },
                { text: '', margin: [0, 10, 0, 0] },
                {
                  text: this.translate.instant('RESUMEN'),
                  style: 'sectionTitle',
                  margin: [0, 0, 0, 8]
                },
                {
                  columns: [
                    {
                      width: '50%',
                      stack: [
                        {
                          text: this.translate.instant('TOTAL_PAGOS'),
                          style: 'summaryLabel'
                        },
                        {
                          text: (
                            resumen?.total_pagos || pagos.length
                          ).toString(),
                          style: 'summaryValue'
                        }
                      ],
                      alignment: 'center'
                    },
                    {
                      width: '50%',
                      stack: [
                        {
                          text: this.translate.instant('TOTAL_PAGADO'),
                          style: 'summaryLabel'
                        },
                        {
                          text:
                            this.formatNumber(resumen?.total_pagado || 0, 2) +
                            ' ' +
                            this._currencyService.symbol,
                          style: 'summaryValue'
                        }
                      ],
                      alignment: 'center'
                    }
                  ]
                },
                { text: '', margin: [0, 15, 0, 0] },
                {
                  text: this.translate.instant('HISTORIAL_PAGOS'),
                  style: 'sectionTitle',
                  margin: [0, 0, 0, 8]
                },
                pagos.length > 0
                  ? {
                      table: {
                        headerRows: 1,
                        widths: [25, 70, 60, 60, 70, '*'],
                        body: [
                          [
                            {
                              text: '#',
                              style: 'tableHeader',
                              alignment: 'center'
                            },
                            {
                              text: this.translate.instant('FECHA'),
                              style: 'tableHeader',
                              alignment: 'center'
                            },
                            {
                              text: this.translate.instant('MES'),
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
                              style: 'tableHeader',
                              alignment: 'left'
                            }
                          ],
                          ...tableBody
                        ]
                      },
                      layout: {
                        fillColor: (ri: number) =>
                          ri === 0
                            ? '#e0e0e0'
                            : ri % 2 === 0
                              ? '#f5f5f5'
                              : null,
                        hLineWidth: () => 0.5,
                        vLineWidth: () => 0.5,
                        hLineColor: () => '#ccc',
                        vLineColor: () => '#ccc'
                      }
                    }
                  : {
                      text: this.translate.instant('SIN_PAGOS'),
                      style: 'tableCell',
                      margin: [0, 5, 0, 10]
                    }
              ],
              styles: this.getCommonStyles(),
              footer: (cp: number, pc: number) => this.getFooter(cp, pc),
              defaultStyle: { font: this.getPdfFont() }
            };
            this.finalizeDocForRtl(docDefinition);

            pdfMake
              .createPdf(docDefinition, null, pdfFonts, customVfs)
              .download(
                `historial_pagos_${socio?.num_socio || 'socio'}_${this.selectedAnyo.anyo}_${Date.now()}.pdf`
              );
            this._spinnerService.disableSpinner();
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

  generateHistorialPagosSocioExcel(): void {
    this._spinnerService.enableSpinner();
    this._informesSociosService
      .getHistorialPagosSocio({
        anyo: this.selectedAnyo.anyo,
        id_socio: this.selectedSocio.id_socio
      })
      .subscribe({
        next: (res: any) => {
          if (!res.error && res.data) {
            const socio = res.data.socio || {};
            const pagos = res.data.pagos || [];
            const workbook = new ExcelJS.Workbook();
            const ws = workbook.addWorksheet(
              this.translate.instant('HISTORIAL_PAGOS')
            );
            ws.columns = [
              { header: '#', key: 'i', width: 5 },
              {
                header: this.translate.instant('FECHA'),
                key: 'fecha',
                width: 12
              },
              { header: this.translate.instant('MES'), key: 'mes', width: 10 },
              {
                header: this.translate.instant('IMPORTE'),
                key: 'imp',
                width: 12
              },
              {
                header: this.translate.instant('TIPO_PAGO'),
                key: 'tipo',
                width: 15
              },
              {
                header: this.translate.instant('OBSERVACIONES'),
                key: 'obs',
                width: 30
              }
            ];
            pagos.forEach((p: any, i: number) =>
              ws.addRow({
                i: i + 1,
                fecha: p.fecha_pago,
                mes: p.mensualidad,
                imp: parseFloat(p.qtt_pagada || 0),
                tipo: p.tipo_pago,
                obs: p.observaciones
              })
            );
            ws.getRow(1).font = { bold: true };
            ws.getRow(1).fill = {
              type: 'pattern',
              pattern: 'solid',
              fgColor: { argb: 'FFE0E0E0' }
            };
            workbook.xlsx.writeBuffer().then((b) => {
              FileSaver.saveAs(
                new Blob([b], {
                  type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
                }),
                `historial_pagos_${socio?.num_socio || 'socio'}_${this.selectedAnyo.anyo}_${Date.now()}.xlsx`
              );
              this._spinnerService.disableSpinner();
            });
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
  generateResumenIngresosPDF(): void {
    this._spinnerService.enableSpinner();
    this._informesSociosService
      .getResumenIngresosSocios({ anyo: this.selectedAnyo.anyo })
      .subscribe({
        next: (res: any) => {
          if (!res.error && res.data) {
            const resumen = res.data.resumen || {};
            const mensual = res.data.mensual || [];
            const porTipoPago = res.data.porTipoPago || [];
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
                            (this.centro?.nombre_centro || '') +
                            ' ' +
                            (this.centro?.nombre_centro2 || ''),
                          style: 'headerTitle'
                        }
                      ]
                    },
                    {
                      width: 'auto',
                      stack: [
                        {
                          text: this.translate.instant(
                            'INFORME_RESUMEN_INGRESOS_SOCIOS'
                          ),
                          style: 'reportTitle',
                          alignment: 'right'
                        },
                        {
                          text:
                            this.translate.instant('ANYO') +
                            ': ' +
                            this.selectedAnyo.anyo,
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
                {
                  text: this.translate.instant('RESUMEN_GENERAL'),
                  style: 'sectionTitle',
                  margin: [0, 0, 0, 8]
                },
                {
                  columns: [
                    {
                      width: '25%',
                      stack: [
                        {
                          text: this.translate.instant('TOTAL_FACTURADO'),
                          style: 'summaryLabel'
                        },
                        {
                          text:
                            this.formatNumber(
                              resumen?.total_facturado || 0,
                              2
                            ) +
                            ' ' +
                            this._currencyService.symbol,
                          style: 'summaryValue'
                        }
                      ],
                      alignment: 'center'
                    },
                    {
                      width: '25%',
                      stack: [
                        {
                          text: this.translate.instant('TOTAL_COBRADO'),
                          style: 'summaryLabel'
                        },
                        {
                          text:
                            this.formatNumber(resumen?.total_cobrado || 0, 2) +
                            ' ' +
                            this._currencyService.symbol,
                          style: 'summaryValue'
                        }
                      ],
                      alignment: 'center'
                    },
                    {
                      width: '25%',
                      stack: [
                        {
                          text: this.translate.instant('TOTAL_PENDIENTE'),
                          style: 'summaryLabel'
                        },
                        {
                          text:
                            this.formatNumber(
                              resumen?.total_pendiente || 0,
                              2
                            ) +
                            ' ' +
                            this._currencyService.symbol,
                          style: 'summaryValue'
                        }
                      ],
                      alignment: 'center'
                    },
                    {
                      width: '25%',
                      stack: [
                        {
                          text: this.translate.instant('TOTAL_SOCIOS'),
                          style: 'summaryLabel'
                        },
                        {
                          text: (resumen?.total_socios || 0).toString(),
                          style: 'summaryValue'
                        }
                      ],
                      alignment: 'center'
                    }
                  ]
                },
                { text: '', margin: [0, 15, 0, 0] },
                mensual.length > 0
                  ? {
                      text: this.translate.instant('INGRESOS_MENSUALES'),
                      style: 'sectionTitle',
                      margin: [0, 0, 0, 8]
                    }
                  : {},
                mensual.length > 0
                  ? {
                      table: {
                        headerRows: 1,
                        widths: Array(mensual.length).fill('*'),
                        body: [
                          mensual.map((m: any) => ({
                            text: m.mes?.toString() || '-',
                            style: 'miniTableHeader',
                            alignment: 'center'
                          })),
                          mensual.map((m: any) => ({
                            text:
                              this.formatNumber(m.cobrado || 0, 2) +
                              ' ' +
                              this._currencyService.symbol,
                            style: 'miniTableCell',
                            alignment: 'center'
                          }))
                        ]
                      },
                      layout: {
                        fillColor: (ri: number) =>
                          ri === 0 ? '#e0e0e0' : null,
                        hLineWidth: () => 0.5,
                        vLineWidth: () => 0.5,
                        hLineColor: () => '#ccc',
                        vLineColor: () => '#ccc'
                      }
                    }
                  : {}
              ],
              styles: this.getCommonStyles(),
              footer: (cp: number, pc: number) => this.getFooter(cp, pc),
              defaultStyle: { font: this.getPdfFont() }
            };
            this.finalizeDocForRtl(docDefinition);

            pdfMake
              .createPdf(docDefinition, null, pdfFonts, customVfs)
              .download(
                `resumen_ingresos_socios_${this.selectedAnyo.anyo}_${Date.now()}.pdf`
              );
            this._spinnerService.disableSpinner();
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

  generateResumenIngresosExcel(): void {
    this._spinnerService.enableSpinner();
    this._informesSociosService
      .getResumenIngresosSocios({ anyo: this.selectedAnyo.anyo })
      .subscribe({
        next: (res: any) => {
          if (!res.error && res.data) {
            const resumen = res.data.resumen || {};
            const mensual = res.data.mensual || [];
            const workbook = new ExcelJS.Workbook();
            const ws = workbook.addWorksheet(
              this.translate.instant('RESUMEN_INGRESOS')
            );
            ws.addRow([this.translate.instant('RESUMEN_GENERAL')]);
            ws.addRow([
              this.translate.instant('TOTAL_FACTURADO'),
              parseFloat(resumen?.total_facturado || 0)
            ]);
            ws.addRow([
              this.translate.instant('TOTAL_COBRADO'),
              parseFloat(resumen?.total_cobrado || 0)
            ]);
            ws.addRow([
              this.translate.instant('TOTAL_PENDIENTE'),
              parseFloat(resumen?.total_pendiente || 0)
            ]);
            ws.addRow([
              this.translate.instant('TOTAL_SOCIOS'),
              resumen?.total_socios || 0
            ]);
            ws.addRow([]);
            ws.addRow([this.translate.instant('INGRESOS_MENSUALES')]);
            ws.addRow([
              this.translate.instant('MES'),
              this.translate.instant('COBRADO')
            ]);
            mensual.forEach((m: any) =>
              ws.addRow([m.mes, parseFloat(m.cobrado || 0)])
            );
            ws.getRow(1).font = { bold: true };
            ws.getRow(7).font = { bold: true };
            ws.getRow(8).font = { bold: true };
            workbook.xlsx.writeBuffer().then((b) => {
              FileSaver.saveAs(
                new Blob([b], {
                  type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
                }),
                `resumen_ingresos_socios_${this.selectedAnyo.anyo}_${Date.now()}.xlsx`
              );
              this._spinnerService.disableSpinner();
            });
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
  generateDistribucionDemograficaPDF(): void {
    this._spinnerService.enableSpinner();
    this._informesSociosService
      .getDistribucionDemografica({ anyo: this.selectedAnyo.anyo })
      .subscribe({
        next: (res: any) => {
          if (!res.error && res.data) {
            const porGenero = res.data.porGenero || [];
            const porEdad = res.data.porEdad || [];
            const porProvincia = res.data.porProvincia || [];
            const totalSocios = porGenero.reduce(
              (acc: number, g: any) => acc + Number(g.cantidad || 0),
              0
            );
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
                            (this.centro?.nombre_centro || '') +
                            ' ' +
                            (this.centro?.nombre_centro2 || ''),
                          style: 'headerTitle'
                        }
                      ]
                    },
                    {
                      width: 'auto',
                      stack: [
                        {
                          text: this.translate.instant(
                            'INFORME_DISTRIBUCION_DEMOGRAFICA'
                          ),
                          style: 'reportTitle',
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
                {
                  text: this.translate.instant('RESUMEN'),
                  style: 'sectionTitle',
                  margin: [0, 0, 0, 8]
                },
                {
                  columns: [
                    {
                      width: '100%',
                      stack: [
                        {
                          text: this.translate.instant('TOTAL_SOCIOS_ACTIVOS'),
                          style: 'summaryLabel'
                        },
                        { text: totalSocios, style: 'summaryValue' }
                      ],
                      alignment: 'center'
                    }
                  ]
                },
                { text: '', margin: [0, 15, 0, 0] },
                {
                  text: this.translate.instant('DISTRIBUCION_GENERO'),
                  style: 'sectionTitle',
                  margin: [0, 0, 0, 8]
                },
                porGenero.length > 0
                  ? {
                      table: {
                        headerRows: 1,
                        widths: Array(porGenero.length).fill('*'),
                        body: [
                          porGenero.map((g: any) => ({
                            text: g.genero || '-',
                            style: 'miniTableHeader',
                            alignment: 'center'
                          })),
                          porGenero.map((g: any) => ({
                            text: g.cantidad.toString(),
                            style: 'miniTableCell',
                            alignment: 'center'
                          }))
                        ]
                      },
                      layout: {
                        fillColor: (ri: number) =>
                          ri === 0 ? '#e0e0e0' : null,
                        hLineWidth: () => 0.5,
                        vLineWidth: () => 0.5,
                        hLineColor: () => '#ccc',
                        vLineColor: () => '#ccc'
                      }
                    }
                  : {},
                { text: '', margin: [0, 15, 0, 0] },
                {
                  text: this.translate.instant('DISTRIBUCION_EDAD'),
                  style: 'sectionTitle',
                  margin: [0, 0, 0, 8]
                },
                porEdad.length > 0
                  ? {
                      table: {
                        headerRows: 1,
                        widths: Array(porEdad.length).fill('*'),
                        body: [
                          porEdad.map((e: any) => ({
                            text: e.rango_edad || '-',
                            style: 'miniTableHeader',
                            alignment: 'center'
                          })),
                          porEdad.map((e: any) => ({
                            text: e.cantidad.toString(),
                            style: 'miniTableCell',
                            alignment: 'center'
                          }))
                        ]
                      },
                      layout: {
                        fillColor: (ri: number) =>
                          ri === 0 ? '#e0e0e0' : null,
                        hLineWidth: () => 0.5,
                        vLineWidth: () => 0.5,
                        hLineColor: () => '#ccc',
                        vLineColor: () => '#ccc'
                      }
                    }
                  : {},
                { text: '', margin: [0, 15, 0, 0] },
                {
                  text: this.translate.instant('DISTRIBUCION_PUEBLO'),
                  style: 'sectionTitle',
                  margin: [0, 0, 0, 8]
                },
                porProvincia.length > 0
                  ? {
                      table: {
                        headerRows: 1,
                        widths: ['*', 80],
                        body: [
                          [
                            {
                              text: this.translate.instant('LOCALIDAD'),
                              style: 'tableHeader'
                            },
                            {
                              text: this.translate.instant('CANTIDAD'),
                              style: 'tableHeader',
                              alignment: 'center'
                            }
                          ],
                          ...porProvincia.map((p: any) => [
                            { text: p.localidad || '-', style: 'tableCell' },
                            {
                              text: p.cantidad.toString(),
                              style: 'tableCell',
                              alignment: 'center'
                            }
                          ])
                        ]
                      },
                      layout: {
                        fillColor: (ri: number) =>
                          ri === 0
                            ? '#e0e0e0'
                            : ri % 2 === 0
                              ? '#f5f5f5'
                              : null,
                        hLineWidth: () => 0.5,
                        vLineWidth: () => 0.5,
                        hLineColor: () => '#ccc',
                        vLineColor: () => '#ccc'
                      }
                    }
                  : {}
              ],
              styles: this.getCommonStyles(),
              footer: (cp: number, pc: number) => this.getFooter(cp, pc),
              defaultStyle: { font: this.getPdfFont() }
            };
            this.finalizeDocForRtl(docDefinition);

            pdfMake
              .createPdf(docDefinition, null, pdfFonts, customVfs)
              .download(`distribucion_demografica_${Date.now()}.pdf`);
            this._spinnerService.disableSpinner();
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

  generateDistribucionDemograficaExcel(): void {
    this._spinnerService.enableSpinner();
    this._informesSociosService
      .getDistribucionDemografica({ anyo: this.selectedAnyo.anyo })
      .subscribe({
        next: (res: any) => {
          if (!res.error && res.data) {
            const porGenero = res.data.porGenero || [];
            const porEdad = res.data.porEdad || [];
            const porProvincia = res.data.porProvincia || [];
            const workbook = new ExcelJS.Workbook();
            const ws = workbook.addWorksheet(
              this.translate.instant('DISTRIBUCION_DEMOGRAFICA')
            );
            ws.addRow([this.translate.instant('DISTRIBUCION_GENERO')]);
            ws.getRow(1).font = { bold: true };
            ws.addRow([
              this.translate.instant('GENERO'),
              this.translate.instant('CANTIDAD')
            ]);
            porGenero.forEach((g: any) => ws.addRow([g.genero, g.cantidad]));
            ws.addRow([]);
            ws.addRow([this.translate.instant('DISTRIBUCION_EDAD')]);
            ws.addRow([
              this.translate.instant('RANGO_EDAD'),
              this.translate.instant('CANTIDAD')
            ]);
            porEdad.forEach((e: any) => ws.addRow([e.rango_edad, e.cantidad]));
            ws.addRow([]);
            ws.addRow([this.translate.instant('DISTRIBUCION_PUEBLO')]);
            ws.addRow([
              this.translate.instant('LOCALIDAD'),
              this.translate.instant('CANTIDAD')
            ]);
            porProvincia.forEach((p: any) =>
              ws.addRow([p.localidad, p.cantidad])
            );
            workbook.xlsx.writeBuffer().then((b) => {
              FileSaver.saveAs(
                new Blob([b], {
                  type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
                }),
                `distribucion_demografica_${Date.now()}.xlsx`
              );
              this._spinnerService.disableSpinner();
            });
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
  generatePiramideEdadPDF(): void {
    this._spinnerService.enableSpinner();
    this._informesSociosService
      .getPiramideEdad({ anyo: this.selectedAnyo.anyo })
      .subscribe({
        next: (res: any) => {
          if (!res.error && res.data) {
            const piramide = res.data.piramide || [];
            const totalM = piramide.reduce(
              (acc: number, p: any) => acc + Number(p.masculino || 0),
              0
            );
            const totalF = piramide.reduce(
              (acc: number, p: any) => acc + Number(p.femenino || 0),
              0
            );
            const tableBody = piramide.map((p: any) => [
              {
                text: p.rango_edad || '-',
                style: 'tableCell',
                alignment: 'center'
              },
              {
                text: (p.masculino || 0).toString(),
                style: 'tableCell',
                alignment: 'center'
              },
              {
                text: (p.femenino || 0).toString(),
                style: 'tableCell',
                alignment: 'center'
              },
              {
                text: (p.total || 0).toString(),
                style: 'tableCell',
                alignment: 'center',
                bold: true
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
                            (this.centro?.nombre_centro || '') +
                            ' ' +
                            (this.centro?.nombre_centro2 || ''),
                          style: 'headerTitle'
                        }
                      ]
                    },
                    {
                      width: 'auto',
                      stack: [
                        {
                          text: this.translate.instant('INFORME_PIRAMIDE_EDAD'),
                          style: 'reportTitle',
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
                {
                  text: this.translate.instant('RESUMEN'),
                  style: 'sectionTitle',
                  margin: [0, 0, 0, 8]
                },
                {
                  columns: [
                    {
                      width: '33%',
                      stack: [
                        {
                          text: this.translate.instant('TOTAL_MASCULINO'),
                          style: 'summaryLabel'
                        },
                        {
                          text: totalM.toString(),
                          style: 'summaryValue'
                        }
                      ],
                      alignment: 'center'
                    },
                    {
                      width: '33%',
                      stack: [
                        {
                          text: this.translate.instant('TOTAL_FEMENINO'),
                          style: 'summaryLabel'
                        },
                        {
                          text: totalF.toString(),
                          style: 'summaryValue'
                        }
                      ],
                      alignment: 'center'
                    },
                    {
                      width: '33%',
                      stack: [
                        {
                          text: this.translate.instant('TOTAL'),
                          style: 'summaryLabel'
                        },
                        {
                          text: (totalM + totalF).toString(),
                          style: 'summaryValue'
                        }
                      ],
                      alignment: 'center'
                    }
                  ]
                },
                { text: '', margin: [0, 15, 0, 0] },
                {
                  text: this.translate.instant('PIRAMIDE_POBLACIONAL'),
                  style: 'sectionTitle',
                  margin: [0, 0, 0, 8]
                },
                {
                  table: {
                    headerRows: 1,
                    widths: ['*', 80, 80, 80],
                    body: [
                      [
                        {
                          text: this.translate.instant('RANGO_EDAD'),
                          style: 'tableHeader',
                          alignment: 'center'
                        },
                        {
                          text: this.translate.instant('MASCULINO'),
                          style: 'tableHeader',
                          alignment: 'center'
                        },
                        {
                          text: this.translate.instant('FEMENINO'),
                          style: 'tableHeader',
                          alignment: 'center'
                        },
                        {
                          text: this.translate.instant('TOTAL'),
                          style: 'tableHeader',
                          alignment: 'center'
                        }
                      ],
                      ...tableBody
                    ]
                  },
                  layout: {
                    fillColor: (ri: number) =>
                      ri === 0 ? '#e0e0e0' : ri % 2 === 0 ? '#f5f5f5' : null,
                    hLineWidth: () => 0.5,
                    vLineWidth: () => 0.5,
                    hLineColor: () => '#ccc',
                    vLineColor: () => '#ccc'
                  }
                }
              ],
              styles: this.getCommonStyles(),
              footer: (cp: number, pc: number) => this.getFooter(cp, pc),
              defaultStyle: { font: this.getPdfFont() }
            };
            this.finalizeDocForRtl(docDefinition);

            pdfMake
              .createPdf(docDefinition, null, pdfFonts, customVfs)
              .download(`piramide_edad_${Date.now()}.pdf`);
            this._spinnerService.disableSpinner();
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

  generatePiramideEdadExcel(): void {
    this._spinnerService.enableSpinner();
    this._informesSociosService
      .getPiramideEdad({ anyo: this.selectedAnyo.anyo })
      .subscribe({
        next: (res: any) => {
          if (!res.error && res.data) {
            const piramide = res.data.piramide || [];
            const workbook = new ExcelJS.Workbook();
            const ws = workbook.addWorksheet(
              this.translate.instant('PIRAMIDE_EDAD')
            );
            ws.columns = [
              {
                header: this.translate.instant('RANGO_EDAD'),
                key: 'rango',
                width: 15
              },
              {
                header: this.translate.instant('MASCULINO'),
                key: 'm',
                width: 12
              },
              {
                header: this.translate.instant('FEMENINO'),
                key: 'f',
                width: 12
              },
              { header: this.translate.instant('TOTAL'), key: 't', width: 12 }
            ];
            piramide.forEach((p: any) =>
              ws.addRow({
                rango: p.rango_edad,
                m: p.masculino,
                f: p.femenino,
                t: p.total
              })
            );
            ws.getRow(1).font = { bold: true };
            ws.getRow(1).fill = {
              type: 'pattern',
              pattern: 'solid',
              fgColor: { argb: 'FFE0E0E0' }
            };
            workbook.xlsx.writeBuffer().then((b) => {
              FileSaver.saveAs(
                new Blob([b], {
                  type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
                }),
                `piramide_edad_${Date.now()}.xlsx`
              );
              this._spinnerService.disableSpinner();
            });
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
  generateTasaRetencionPDF(): void {
    this._spinnerService.enableSpinner();
    this._informesSociosService
      .getTasaRetencion({ anyo: this.selectedAnyo.anyo })
      .subscribe({
        next: (res: any) => {
          if (!res.error && res.data) {
            const r = res.data.resumen || {};
            const historico = res.data.historico || [];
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
                            (this.centro?.nombre_centro || '') +
                            ' ' +
                            (this.centro?.nombre_centro2 || ''),
                          style: 'headerTitle'
                        }
                      ]
                    },
                    {
                      width: 'auto',
                      stack: [
                        {
                          text: this.translate.instant(
                            'INFORME_TASA_RETENCION'
                          ),
                          style: 'reportTitle',
                          alignment: 'right'
                        },
                        {
                          text:
                            this.translate.instant('ANYO') +
                            ': ' +
                            this.selectedAnyo.anyo,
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
                {
                  text: this.translate.instant('RESUMEN_ANUAL'),
                  style: 'sectionTitle',
                  margin: [0, 0, 0, 8]
                },
                {
                  columns: [
                    {
                      width: '25%',
                      stack: [
                        {
                          text: this.translate.instant('SOCIOS_INICIO'),
                          style: 'summaryLabel'
                        },
                        {
                          text: (r?.socios_inicio || 0).toString(),
                          style: 'summaryValue'
                        }
                      ],
                      alignment: 'center'
                    },
                    {
                      width: '25%',
                      stack: [
                        {
                          text: this.translate.instant('SOCIOS_FIN'),
                          style: 'summaryLabel'
                        },
                        {
                          text: (r?.socios_fin || 0).toString(),
                          style: 'summaryValue'
                        }
                      ],
                      alignment: 'center'
                    },
                    {
                      width: '25%',
                      stack: [
                        {
                          text: this.translate.instant('ALTAS'),
                          style: 'summaryLabel'
                        },
                        {
                          text: (r?.altas || 0).toString(),
                          style: 'summaryValue'
                        }
                      ],
                      alignment: 'center'
                    },
                    {
                      width: '25%',
                      stack: [
                        {
                          text: this.translate.instant('BAJAS'),
                          style: 'summaryLabel'
                        },
                        {
                          text: (r?.bajas || 0).toString(),
                          style: 'summaryValue'
                        }
                      ],
                      alignment: 'center'
                    }
                  ]
                },
                { text: '', margin: [0, 10, 0, 0] },
                {
                  columns: [
                    {
                      width: '50%',
                      stack: [
                        {
                          text: this.translate.instant('TASA_RETENCION'),
                          style: 'summaryLabel'
                        },
                        {
                          text:
                            this.formatNumber(r?.tasa_retencion || 0, 2) + '%',
                          style: 'summaryValue'
                        }
                      ],
                      alignment: 'center'
                    },
                    {
                      width: '50%',
                      stack: [
                        {
                          text: this.translate.instant('TASA_CRECIMIENTO'),
                          style: 'summaryLabel'
                        },
                        {
                          text:
                            this.formatNumber(r?.tasa_crecimiento || 0, 2) +
                            '%',
                          style: 'summaryValue'
                        }
                      ],
                      alignment: 'center'
                    }
                  ]
                },
                { text: '', margin: [0, 15, 0, 0] },
                historico.length > 0
                  ? {
                      text: this.translate.instant('HISTORICO_5_ANYOS'),
                      style: 'sectionTitle',
                      margin: [0, 0, 0, 8]
                    }
                  : {},
                historico.length > 0
                  ? {
                      table: {
                        headerRows: 1,
                        widths: ['*', 60, 60, 50, 50, 70],
                        body: [
                          [
                            {
                              text: this.translate.instant('ANYO'),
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
                              text: this.translate.instant('ALTAS'),
                              style: 'tableHeader',
                              alignment: 'center'
                            },
                            {
                              text: this.translate.instant('BAJAS'),
                              style: 'tableHeader',
                              alignment: 'center'
                            },
                            {
                              text: this.translate.instant('RETENCION'),
                              style: 'tableHeader',
                              alignment: 'center'
                            }
                          ],
                          ...historico.map((h: any) => [
                            {
                              text: h.anyo?.toString() || '-',
                              style: 'tableCell',
                              alignment: 'center'
                            },
                            {
                              text: (h.socios_inicio || 0).toString(),
                              style: 'tableCell',
                              alignment: 'center'
                            },
                            {
                              text: (h.socios_fin || 0).toString(),
                              style: 'tableCell',
                              alignment: 'center'
                            },
                            {
                              text: (h.altas || 0).toString(),
                              style: 'tableCell',
                              alignment: 'center'
                            },
                            {
                              text: (h.bajas || 0).toString(),
                              style: 'tableCell',
                              alignment: 'center'
                            },
                            {
                              text:
                                this.formatNumber(h.tasa_retencion || 0, 2) +
                                '%',
                              style: 'tableCell',
                              alignment: 'center'
                            }
                          ])
                        ]
                      },
                      layout: {
                        fillColor: (ri: number) =>
                          ri === 0
                            ? '#e0e0e0'
                            : ri % 2 === 0
                              ? '#f5f5f5'
                              : null,
                        hLineWidth: () => 0.5,
                        vLineWidth: () => 0.5,
                        hLineColor: () => '#ccc',
                        vLineColor: () => '#ccc'
                      }
                    }
                  : {}
              ],
              styles: this.getCommonStyles(),
              footer: (cp: number, pc: number) => this.getFooter(cp, pc),
              defaultStyle: { font: this.getPdfFont() }
            };
            this.finalizeDocForRtl(docDefinition);

            pdfMake
              .createPdf(docDefinition, null, pdfFonts, customVfs)
              .download(
                `tasa_retencion_${this.selectedAnyo.anyo}_${Date.now()}.pdf`
              );
            this._spinnerService.disableSpinner();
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

  generateTasaRetencionExcel(): void {
    this._spinnerService.enableSpinner();
    this._informesSociosService
      .getTasaRetencion({ anyo: this.selectedAnyo.anyo })
      .subscribe({
        next: (res: any) => {
          if (!res.error && res.data) {
            const r = res.data.resumen || {};
            const historico = res.data.historico || [];
            const workbook = new ExcelJS.Workbook();
            const ws = workbook.addWorksheet(
              this.translate.instant('TASA_RETENCION')
            );
            ws.addRow([
              this.translate.instant('RESUMEN_ANUAL') +
                ' ' +
                this.selectedAnyo.anyo
            ]);
            ws.getRow(1).font = { bold: true };
            ws.addRow([
              this.translate.instant('SOCIOS_INICIO'),
              r?.socios_inicio || 0
            ]);
            ws.addRow([
              this.translate.instant('SOCIOS_FIN'),
              r?.socios_fin || 0
            ]);
            ws.addRow([this.translate.instant('ALTAS'), r?.altas || 0]);
            ws.addRow([this.translate.instant('BAJAS'), r?.bajas || 0]);
            ws.addRow([
              this.translate.instant('TASA_RETENCION'),
              (r?.tasa_retencion || 0) + '%'
            ]);
            ws.addRow([
              this.translate.instant('TASA_CRECIMIENTO'),
              (r?.tasa_crecimiento || 0) + '%'
            ]);
            ws.addRow([]);
            ws.addRow([this.translate.instant('HISTORICO_5_ANYOS')]);
            ws.addRow([
              this.translate.instant('ANYO'),
              this.translate.instant('INICIO'),
              this.translate.instant('FIN'),
              this.translate.instant('ALTAS'),
              this.translate.instant('BAJAS'),
              this.translate.instant('RETENCION')
            ]);
            historico.forEach((h: any) =>
              ws.addRow([
                h.anyo,
                h.socios_inicio,
                h.socios_fin,
                h.altas,
                h.bajas,
                (h.tasa_retencion || 0) + '%'
              ])
            );
            workbook.xlsx.writeBuffer().then((b) => {
              FileSaver.saveAs(
                new Blob([b], {
                  type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
                }),
                `tasa_retencion_${this.selectedAnyo.anyo}_${Date.now()}.xlsx`
              );
              this._spinnerService.disableSpinner();
            });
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
  generateFichaSocioPDF(): void {
    this._spinnerService.enableSpinner();
    this._informesSociosService
      .getFichaSocio({ id_socio: this.selectedSocio.id_socio })
      .subscribe({
        next: (res: any) => {
          if (!res.error && res.data) {
            const s = res.data.socio || {};
            const historial = res.data.historialPagos || [];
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
                            (this.centro?.nombre_centro || '') +
                            ' ' +
                            (this.centro?.nombre_centro2 || ''),
                          style: 'headerTitle'
                        }
                      ]
                    },
                    {
                      width: 'auto',
                      stack: [
                        {
                          text: this.translate.instant('INFORME_FICHA_SOCIO'),
                          style: 'reportTitle',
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
                {
                  text: this.translate.instant('DATOS_PERSONALES'),
                  style: 'sectionTitle',
                  margin: [0, 0, 0, 8]
                },
                {
                  columns: [
                    {
                      width: '50%',
                      text:
                        this.translate.instant('NOMBRE') +
                        ': ' +
                        (s?.nombre || '-'),
                      style: 'tableCell'
                    },
                    {
                      width: '50%',
                      text:
                        this.translate.instant('NUM_SOCIO') +
                        ': ' +
                        (s?.num_socio || '-'),
                      style: 'tableCell'
                    }
                  ]
                },
                {
                  columns: [
                    {
                      width: '50%',
                      text:
                        this.translate.instant('DNI') + ': ' + (s?.dni || '-'),
                      style: 'tableCell'
                    },
                    {
                      width: '50%',
                      text:
                        this.translate.instant('FECHA_NACIMIENTO') +
                        ': ' +
                        (s?.fecha_nacimiento || '-'),
                      style: 'tableCell'
                    }
                  ]
                },
                {
                  columns: [
                    {
                      width: '50%',
                      text:
                        this.translate.instant('TELEFONO') +
                        ': ' +
                        (s?.tel || '-'),
                      style: 'tableCell'
                    },
                    {
                      width: '50%',
                      text:
                        this.translate.instant('EMAIL') +
                        ': ' +
                        (s?.email || '-'),
                      style: 'tableCell'
                    }
                  ]
                },
                {
                  columns: [
                    {
                      width: '100%',
                      text:
                        this.translate.instant('DIRECCION') +
                        ': ' +
                        (s?.direccion || '-') +
                        ', ' +
                        (s?.cod_post || '') +
                        ' ' +
                        (s?.pueblo || '') +
                        ', ' +
                        (s?.provincia || ''),
                      style: 'tableCell'
                    }
                  ]
                },
                { text: '', margin: [0, 15, 0, 0] },
                {
                  text: this.translate.instant('DATOS_MEMBRESIA'),
                  style: 'sectionTitle',
                  margin: [0, 0, 0, 8]
                },
                {
                  columns: [
                    {
                      width: '33%',
                      stack: [
                        {
                          text: this.translate.instant('FECHA_ALTA'),
                          style: 'summaryLabel'
                        },
                        { text: s?.fecha_alta || '-', style: 'summaryValue' }
                      ],
                      alignment: 'center'
                    },
                    {
                      width: '33%',
                      stack: [
                        {
                          text: this.translate.instant('ANYOS_SOCIO'),
                          style: 'summaryLabel'
                        },
                        {
                          text: (s?.anyos_socio || 0).toString(),
                          style: 'summaryValue'
                        }
                      ],
                      alignment: 'center'
                    },
                    {
                      width: '33%',
                      stack: [
                        {
                          text: this.translate.instant('ESTADO'),
                          style: 'summaryLabel'
                        },
                        {
                          text:
                            s?.activo == 1 || s?.activo === '1'
                              ? this.translate.instant('ACTIVO')
                              : this.translate.instant('INACTIVO'),
                          style: 'summaryValue'
                        }
                      ],
                      alignment: 'center'
                    }
                  ]
                },
                { text: '', margin: [0, 15, 0, 0] },
                historial.length > 0
                  ? {
                      text: this.translate.instant('HISTORIAL_CUOTAS'),
                      style: 'sectionTitle',
                      margin: [0, 0, 0, 8]
                    }
                  : {},
                historial.length > 0
                  ? {
                      table: {
                        headerRows: 1,
                        widths: ['*', 80, 80, 80],
                        body: [
                          [
                            {
                              text: this.translate.instant('ANYO'),
                              style: 'tableHeader',
                              alignment: 'center'
                            },
                            {
                              text: this.translate.instant('CUOTA'),
                              style: 'tableHeader',
                              alignment: 'center'
                            },
                            {
                              text: this.translate.instant('PAGADO'),
                              style: 'tableHeader',
                              alignment: 'center'
                            },
                            {
                              text: this.translate.instant('PENDIENTE'),
                              style: 'tableHeader',
                              alignment: 'center'
                            }
                          ],
                          ...historial.map((h: any) => [
                            {
                              text: h.anyo?.toString() || '-',
                              style: 'tableCell',
                              alignment: 'center'
                            },
                            {
                              text:
                                this.formatNumber(h.total_cuota || 0, 2) +
                                ' ' +
                                this._currencyService.symbol,
                              style: 'tableCell',
                              alignment: 'center'
                            },
                            {
                              text:
                                this.formatNumber(h.total_pagado || 0, 2) +
                                ' ' +
                                this._currencyService.symbol,
                              style: 'tableCell',
                              alignment: 'center'
                            },
                            {
                              text:
                                this.formatNumber(
                                  (h.total_cuota || 0) - (h.total_pagado || 0),
                                  2
                                ) +
                                ' ' +
                                this._currencyService.symbol,
                              style: 'tableCell',
                              alignment: 'center'
                            }
                          ])
                        ]
                      },
                      layout: {
                        fillColor: (ri: number) =>
                          ri === 0
                            ? '#e0e0e0'
                            : ri % 2 === 0
                              ? '#f5f5f5'
                              : null,
                        hLineWidth: () => 0.5,
                        vLineWidth: () => 0.5,
                        hLineColor: () => '#ccc',
                        vLineColor: () => '#ccc'
                      }
                    }
                  : {}
              ],
              styles: this.getCommonStyles(),
              footer: (cp: number, pc: number) => this.getFooter(cp, pc),
              defaultStyle: { font: this.getPdfFont() }
            };
            this.finalizeDocForRtl(docDefinition);

            pdfMake
              .createPdf(docDefinition, null, pdfFonts, customVfs)
              .download(
                `ficha_socio_${s?.num_socio || 'socio'}_${Date.now()}.pdf`
              );
            this._spinnerService.disableSpinner();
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

  generateCertificadoSocioPDF(): void {
    this._spinnerService.enableSpinner();
    this._informesSociosService
      .getCertificadoSocio({ id_socio: this.selectedSocio.id_socio })
      .subscribe({
        next: (res: any) => {
          if (!res.error && res.data) {
            const s = res.data.socio || {};
            const fechaHoy = new Date().toLocaleDateString('es-ES', {
              day: 'numeric',
              month: 'long',
              year: 'numeric'
            });
            const docDefinition: any = {
              pageOrientation: 'landscape',
              pageMargins: [50, 50, 50, 50],
              content: [
                {
                  text:
                    (this.centro?.nombre_centro || '') +
                    ' ' +
                    (this.centro?.nombre_centro2 || ''),
                  style: 'headerTitle',
                  alignment: 'center',
                  margin: [0, 0, 0, 5]
                },
                {
                  text: this.centro?.direccion || '',
                  style: 'headerSubtitle',
                  alignment: 'center'
                },
                { text: '', margin: [0, 30, 0, 0] },
                {
                  text: this.translate.instant('CERTIFICADO'),
                  style: 'certificateTitle',
                  alignment: 'center',
                  margin: [0, 0, 0, 30]
                },
                {
                  text:
                    this.translate.instant('CERTIFICADO_TEXTO_1') +
                    ' ' +
                    (s?.nombre || '-') +
                    ' ' +
                    this.translate.instant('CERTIFICADO_TEXTO_2') +
                    ' ' +
                    (s?.dni || '-') +
                    ' ' +
                    this.translate.instant('CERTIFICADO_TEXTO_3') +
                    ' ' +
                    (s?.num_socio || '-') +
                    ' ' +
                    this.translate.instant('CERTIFICADO_TEXTO_4') +
                    ' ' +
                    (s?.fecha_alta || '-') +
                    '.',
                  style: 'certificateBody',
                  alignment: 'justify',
                  margin: [0, 0, 0, 20]
                },
                {
                  text: this.translate.instant('CERTIFICADO_TEXTO_5'),
                  style: 'certificateBody',
                  alignment: 'justify',
                  margin: [0, 0, 0, 40]
                },
                {
                  text: (this.centro?.poblacion || '') + ', ' + fechaHoy,
                  style: 'certificateBody',
                  alignment: 'right',
                  margin: [0, 0, 0, 60]
                },
                { text: '____________________________', alignment: 'center' },
                {
                  text: this.translate.instant('FIRMA_SELLO'),
                  style: 'certificateFooter',
                  alignment: 'center'
                }
              ],
              styles: {
                ...this.getCommonStyles(),
                certificateTitle: { fontSize: 20, bold: true },
                certificateBody: { fontSize: 12, lineHeight: 1.5 },
                certificateFooter: { fontSize: 10, color: '#666' }
              },
              footer: (cp: number, pc: number) => this.getFooter(cp, pc),
              defaultStyle: { font: this.getPdfFont() }
            };
            this.finalizeDocForRtl(docDefinition);

            pdfMake
              .createPdf(docDefinition, null, pdfFonts, customVfs)
              .download(
                `certificado_socio_${s?.num_socio || 'socio'}_${Date.now()}.pdf`
              );
            this._spinnerService.disableSpinner();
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

  private showComingSoon(): void {
    Swal.fire({
      icon: 'info',
      title: this.translate.instant('PROXIMAMENTE'),
      text: this.translate.instant('INFORME_EN_DESARROLLO'),
      confirmButtonColor: '#3b82f6'
    });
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
   * text leaf, (b) mirror hardcoded 'left'/'right' alignments, and
   * (c) reverse physical column order so tables and justify-between
   * layouts read correctly when the document is RTL. Returns a new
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
      // layouts keep their logical first/last blocks on the correct
      // side of the page. Mirrors CSS flex-direction row → row-reverse.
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
    return String(text)
      .replace(/ٱ/g, 'ا') // Replace alef wasla with regular alef
      .replace(/[​-‍﻿]/g, '') // Remove zero-width characters
      .replace(/ /g, ' ') // Replace non-breaking space with regular space
      .replace(/[ً-ْ]/g, '') // Remove Arabic diacritics (tashkeel)
      .replace(/ٰ/g, '') // Remove superscript alef
      .replace(/[ﹰ-﻿]/g, (char) => char) // Keep presentation forms but normalize
      .replace(/\u200F/g, '') // Remove right-to-left mark
      .replace(/\u200E/g, ''); // Remove left-to-right mark
  }

  /**
   * Apply RTL transform to a docDefinition in place if the current language
   * is RTL: reverses word order across every text leaf, mirrors hardcoded
   * alignments, reverses columns, and flips the default alignment to right.
   * Also wraps footer/header callbacks so per-page fragments are transformed.
   * Leaves the docDefinition untouched in LTR mode.
   */
  private finalizeDocForRtl(docDefinition: any): any {
    if (!this.isRtl()) return docDefinition;
    if (docDefinition.content) {
      docDefinition.content = this.applyRtlToContent(docDefinition.content);
    }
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
}
