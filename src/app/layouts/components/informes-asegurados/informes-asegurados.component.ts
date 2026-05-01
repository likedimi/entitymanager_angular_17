import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  OnDestroy,
  OnInit
} from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  UntypedFormControl,
  FormsModule,
  ReactiveFormsModule
} from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTooltipModule } from '@angular/material/tooltip';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { Subscription } from 'rxjs';
import Swal from 'sweetalert2';
import * as pdfMake from 'pdfmake/build/pdfmake';
import * as pdfFonts from 'pdfmake/build/vfs_fonts';
import * as ExcelJS from 'exceljs';

import { VexBreadcrumbsComponent } from '@vex/components/vex-breadcrumbs/vex-breadcrumbs.component';
import { VexPageLayoutComponent } from '@vex/components/vex-page-layout/vex-page-layout.component';
import { VexPageLayoutContentDirective } from '@vex/components/vex-page-layout/vex-page-layout-content.directive';
import { VexPageLayoutHeaderDirective } from '@vex/components/vex-page-layout/vex-page-layout-header.directive';
import { fadeInUp400ms } from '@vex/animations/fade-in-up.animation';
import { stagger40ms } from '@vex/animations/stagger.animation';

import { InformesAseguradosService } from 'src/app/services/api/informes-asegurados.service';
import { ConfigService } from 'src/app/services/other/config.service';
import { AnyoSelectorComponent } from '../../reusables/anyo-selector/anyo-selector.component';

(pdfMake as any).vfs = pdfFonts.pdfMake.vfs;

interface ReportCard {
  id: string;
  title: string;
  description: string;
  icon: string;
  category: string;
}

@Component({
  selector: 'vex-informes-asegurados',
  standalone: true,
  templateUrl: './informes-asegurados.component.html',
  styleUrl: './informes-asegurados.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  animations: [fadeInUp400ms, stagger40ms],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    MatButtonModule,
    MatCardModule,
    MatIconModule,
    MatProgressSpinnerModule,
    MatTooltipModule,
    TranslateModule,
    VexBreadcrumbsComponent,
    VexPageLayoutComponent,
    VexPageLayoutContentDirective,
    VexPageLayoutHeaderDirective,
    AnyoSelectorComponent
  ],
  providers: [InformesAseguradosService]
})
export class InformesAseguradosComponent implements OnInit, OnDestroy {
  layoutCtrl = new UntypedFormControl('boxed');
  crumbs: string[] = [];
  selectedAnyo: number = new Date().getFullYear();
  isLoading = false;

  reportCards = {
    listados: [
      {
        id: 'listado',
        title: 'LISTADO_ASEGURADOS',
        description: 'LISTADO_ASEGURADOS_DESC',
        icon: 'mat:people',
        category: 'listados'
      },
      {
        id: 'altas_bajas',
        title: 'ALTAS_Y_BAJAS',
        description: 'ALTAS_BAJAS_DESC',
        icon: 'mat:swap_vert',
        category: 'listados'
      },
      {
        id: 'estado_civil',
        title: 'DISTRIBUCION_TIPO',
        description: 'DISTRIBUCION_TIPO_DESC',
        icon: 'mat:family_restroom',
        category: 'listados'
      },
      {
        id: 'tasa_renovacion',
        title: 'TASA_RENOVACION',
        description: 'TASA_RENOVACION_DESC',
        icon: 'mat:autorenew',
        category: 'listados'
      }
    ] as ReportCard[],
    economicos: [
      {
        id: 'estado_pagos',
        title: 'ESTADO_PAGOS',
        description: 'ESTADO_PAGOS_DESC',
        icon: 'mat:payments',
        category: 'economicos'
      },
      {
        id: 'deuda_vencida',
        title: 'DEUDA_VENCIDA',
        description: 'DEUDA_VENCIDA_DESC',
        icon: 'mat:money_off',
        category: 'economicos'
      },
      {
        id: 'resumen_ingresos',
        title: 'RESUMEN_INGRESOS',
        description: 'RESUMEN_INGRESOS_DESC',
        icon: 'mat:trending_up',
        category: 'economicos'
      },
      {
        id: 'rentabilidad_origen',
        title: 'RENTABILIDAD_ORIGEN',
        description: 'RENTABILIDAD_ORIGEN_DESC',
        icon: 'mat:account_balance',
        category: 'economicos'
      }
    ] as ReportCard[],
    analiticos: [
      {
        id: 'distribucion_demografica',
        title: 'DISTRIBUCION_DEMOGRAFICA',
        description: 'DISTRIBUCION_DEMOGRAFICA_DESC',
        icon: 'mat:pie_chart',
        category: 'analiticos'
      },
      {
        id: 'piramide_edad',
        title: 'PIRAMIDE_EDAD',
        description: 'PIRAMIDE_EDAD_DESC',
        icon: 'mat:bar_chart',
        category: 'analiticos'
      },
      {
        id: 'evolucion_historica',
        title: 'EVOLUCION_HISTORICA',
        description: 'EVOLUCION_HISTORICA_DESC',
        icon: 'mat:show_chart',
        category: 'analiticos'
      },
      {
        id: 'cobertura_familiar',
        title: 'COBERTURA_FAMILIAR',
        description: 'COBERTURA_FAMILIAR_DESC',
        icon: 'mat:groups',
        category: 'analiticos'
      }
    ] as ReportCard[]
  };

  private langChangeSub?: Subscription;
  private pdfStyles = {
    header: {
      fontSize: 18,
      bold: true,
      margin: [0, 0, 0, 10] as [number, number, number, number]
    },
    subheader: {
      fontSize: 14,
      bold: true,
      margin: [0, 10, 0, 5] as [number, number, number, number]
    },
    tableHeader: {
      bold: true,
      fontSize: 10,
      fillColor: '#4f46e5',
      color: 'white'
    },
    tableCell: { fontSize: 9 },
    kpi: { fontSize: 12, bold: true, color: '#4f46e5' }
  };

  constructor(
    private informesService: InformesAseguradosService,
    private translate: TranslateService,
    private cd: ChangeDetectorRef,
    public configService: ConfigService
  ) {}

  ngOnInit(): void {
    this.updateCrumbs();
    this.langChangeSub = this.translate.onLangChange.subscribe(() =>
      this.updateCrumbs()
    );
  }

  ngOnDestroy(): void {
    if (this.langChangeSub) this.langChangeSub.unsubscribe();
  }

  updateCrumbs(): void {
    this.crumbs = [
      this.translate.instant('INFORMES'),
      this.translate.instant('ASEGURADOS')
    ];
  }

  onAnyoSelected(anyoRef: any): void {
    console.log(anyoRef);
    this.selectedAnyo = anyoRef.anyo;
    this.cd.markForCheck();
  }

  generateReport(reportId: string, format: 'pdf' | 'excel'): void {
    if (!this.selectedAnyo) {
      Swal.fire({
        icon: 'warning',
        title: this.translate.instant('ATENCION'),
        text: this.translate.instant('SELECCIONE_ANYO')
      });
      return;
    }
    this.isLoading = true;
    this.cd.markForCheck();
    const methods: { [key: string]: () => void } = {
      listado: () => this.genListado(format),
      altas_bajas: () => this.genAltasBajas(format),
      estado_civil: () => this.genEstadoCivil(format),
      tasa_renovacion: () => this.genTasaRenovacion(format),
      estado_pagos: () => this.genEstadoPagos(format),
      deuda_vencida: () => this.genDeudaVencida(format),
      resumen_ingresos: () => this.genResumenIngresos(format),
      rentabilidad_origen: () => this.genRentabilidadOrigen(format),
      distribucion_demografica: () => this.genDistribucionDemografica(format),
      piramide_edad: () => this.genPiramideEdad(format),
      evolucion_historica: () => this.genEvolucionHistorica(format),
      cobertura_familiar: () => this.genCoberturaFamiliar(format)
    };
    if (methods[reportId]) methods[reportId]();
    else {
      this.isLoading = false;
      this.cd.markForCheck();
    }
  }

  private genListado(f: 'pdf' | 'excel'): void {
    this.informesService
      .getListadoAsegurados({ anyo: this.selectedAnyo })
      .subscribe({
        next: (r: any) => {
          if (r.error) {
            this.showError();
            return;
          }
          f === 'pdf' ? this.listadoPdf(r?.data) : this.listadoExcel(r?.data);
        },
        error: () => this.showError()
      });
  }

  private listadoPdf(data: any): void {
    const aseg = data.asegurados || [],
      res = data.resumen || {};
    const body = [
      [
        { text: 'Nº', style: 'tableHeader' },
        { text: this.translate.instant('NOMBRE'), style: 'tableHeader' },
        { text: 'DNI', style: 'tableHeader' },
        { text: this.translate.instant('TELEFONO'), style: 'tableHeader' },
        { text: this.translate.instant('TIPO'), style: 'tableHeader' },
        { text: this.translate.instant('ESTADO'), style: 'tableHeader' }
      ],
      ...aseg.map((a: any) => [
        { text: a.num_asegurado || '-', style: 'tableCell' },
        { text: a.nombre || '-', style: 'tableCell' },
        { text: a.dni || '-', style: 'tableCell' },
        { text: a.tel || '-', style: 'tableCell' },
        {
          text: a.estado_civil == 1 ? 'Familiar' : 'Individual',
          style: 'tableCell'
        },
        { text: a.activo == 1 ? 'Activo' : 'Inactivo', style: 'tableCell' }
      ])
    ];
    const doc: any = {
      pageOrientation: 'landscape',
      content: [
        {
          text: `${this.translate.instant('LISTADO_ASEGURADOS')} - ${this.selectedAnyo}`,
          style: 'header'
        },
        {
          columns: [
            { text: `Total: ${res.total_asegurados || 0}`, style: 'kpi' },
            { text: `Activos: ${res.asegurados_activos || 0}`, style: 'kpi' },
            { text: `Familiares: ${res.total_casados || 0}`, style: 'kpi' },
            {
              text: `Individuales: ${res.total_individuales || 0}`,
              style: 'kpi'
            }
          ]
        },
        { text: '', margin: [0, 10, 0, 0] },
        {
          table: {
            headerRows: 1,
            widths: ['auto', '*', 'auto', 'auto', 'auto', 'auto'],
            body
          },
          layout: 'lightHorizontalLines'
        }
      ],
      styles: this.pdfStyles
    };
    pdfMake
      .createPdf(doc)
      .download(`listado_asegurados_${this.selectedAnyo}.pdf`);
    this.finishLoading();
  }

  private listadoExcel(data: any): void {
    const wb = new ExcelJS.Workbook(),
      ws = wb.addWorksheet('Listado');
    ws.columns = [
      { header: 'Nº', key: 'num_asegurado', width: 15 },
      { header: 'Nombre', key: 'nombre', width: 30 },
      { header: 'DNI', key: 'dni', width: 15 },
      { header: 'Teléfono', key: 'tel', width: 15 },
      { header: 'Email', key: 'email', width: 25 },
      { header: 'Tipo', key: 'tipo', width: 12 },
      { header: 'Estado', key: 'estado', width: 10 }
    ];
    (data.asegurados || []).forEach((a: any) =>
      ws.addRow({
        ...a,
        tipo: a.estado_civil == 1 ? 'Familiar' : 'Individual',
        estado: a.activo == 1 ? 'Activo' : 'Inactivo'
      })
    );
    this.styleExcelHeader(ws);
    this.downloadExcel(wb, `listado_asegurados_${this.selectedAnyo}.xlsx`);
  }

  private genAltasBajas(f: 'pdf' | 'excel'): void {
    this.informesService.getAltasBajas({ anyo: this.selectedAnyo }).subscribe({
      next: (r: any) => {
        if (r.error) {
          this.showError();
          return;
        }
        f === 'pdf'
          ? this.altasBajasPdf(r?.data)
          : this.altasBajasExcel(r?.data);
      },
      error: () => this.showError()
    });
  }

  private altasBajasPdf(data: any): void {
    const altas = data.altas || [],
      bajas = data.bajas || [],
      res = data.resumen || {};
    const altasBody = [
      [
        { text: 'Nº', style: 'tableHeader' },
        { text: 'Nombre', style: 'tableHeader' },
        { text: 'Tel', style: 'tableHeader' },
        { text: 'Fecha Alta', style: 'tableHeader' }
      ],
      ...altas.map((a: any) => [
        { text: a.num_asegurado || '-', style: 'tableCell' },
        { text: a.nombre || '-', style: 'tableCell' },
        { text: a.tel || '-', style: 'tableCell' },
        { text: a.fecha_alta || '-', style: 'tableCell' }
      ])
    ];
    const bajasBody = [
      [
        { text: 'Nº', style: 'tableHeader' },
        { text: 'Nombre', style: 'tableHeader' },
        { text: 'Tel', style: 'tableHeader' },
        { text: 'Fecha Baja', style: 'tableHeader' }
      ],
      ...bajas.map((b: any) => [
        { text: b.num_asegurado || '-', style: 'tableCell' },
        { text: b.nombre || '-', style: 'tableCell' },
        { text: b.tel || '-', style: 'tableCell' },
        { text: b.fecha_baja || '-', style: 'tableCell' }
      ])
    ];
    const crecColor = (res.crecimiento_neto || 0) >= 0 ? '#22c55e' : '#ef4444';
    const doc: any = {
      content: [
        { text: `Altas y Bajas - ${this.selectedAnyo}`, style: 'header' },
        {
          columns: [
            { text: `Altas: ${res.total_altas || 0}`, style: 'kpi' },
            { text: `Bajas: ${res.total_bajas || 0}`, style: 'kpi' },
            {
              text: `Crecimiento: ${res.crecimiento_neto || 0}`,
              style: 'kpi',
              color: crecColor
            }
          ]
        },
        { text: '', margin: [0, 10, 0, 0] },
        { text: `Altas (${altas.length})`, style: 'subheader' },
        {
          table: {
            headerRows: 1,
            widths: ['auto', '*', 'auto', 'auto'],
            body: altasBody
          },
          layout: 'lightHorizontalLines'
        },
        { text: '', margin: [0, 15, 0, 0] },
        { text: `Bajas (${bajas.length})`, style: 'subheader' },
        {
          table: {
            headerRows: 1,
            widths: ['auto', '*', 'auto', 'auto'],
            body: bajasBody
          },
          layout: 'lightHorizontalLines'
        }
      ],
      styles: this.pdfStyles
    };
    pdfMake.createPdf(doc).download(`altas_bajas_${this.selectedAnyo}.pdf`);
    this.finishLoading();
  }

  private altasBajasExcel(data: any): void {
    const wb = new ExcelJS.Workbook();
    const wsA = wb.addWorksheet('Altas');
    wsA.columns = [
      { header: 'Nº', key: 'num_asegurado', width: 15 },
      { header: 'Nombre', key: 'nombre', width: 30 },
      { header: 'Tel', key: 'tel', width: 15 },
      { header: 'Fecha Alta', key: 'fecha_alta', width: 12 }
    ];
    (data.altas || []).forEach((a: any) => wsA.addRow(a));
    this.styleExcelHeader(wsA);
    const wsB = wb.addWorksheet('Bajas');
    wsB.columns = [
      { header: 'Nº', key: 'num_asegurado', width: 15 },
      { header: 'Nombre', key: 'nombre', width: 30 },
      { header: 'Tel', key: 'tel', width: 15 },
      { header: 'Fecha Baja', key: 'fecha_baja', width: 12 }
    ];
    (data.bajas || []).forEach((b: any) => wsB.addRow(b));
    this.styleExcelHeader(wsB);
    this.downloadExcel(wb, `altas_bajas_${this.selectedAnyo}.xlsx`);
  }

  private genEstadoCivil(f: 'pdf' | 'excel'): void {
    this.informesService
      .getDistribucionEstadoCivil({ anyo: this.selectedAnyo })
      .subscribe({
        next: (r: any) => {
          if (r.error) {
            this.showError();
            return;
          }
          f === 'pdf'
            ? this.estadoCivilPdf(r?.data)
            : this.estadoCivilExcel(r?.data);
        },
        error: () => this.showError()
      });
  }

  private estadoCivilPdf(data: any): void {
    const dist = data.distribucion || [],
      res = data.resumen || {};
    const body = [
      [
        { text: 'Tipo', style: 'tableHeader' },
        { text: 'Cantidad', style: 'tableHeader' },
        { text: 'Tarifa', style: 'tableHeader' },
        { text: 'Cobrado', style: 'tableHeader' }
      ],
      ...dist.map((d: any) => [
        { text: d.tipo, style: 'tableCell' },
        { text: d.cantidad, style: 'tableCell', alignment: 'right' },
        {
          text: this.formatCurrency(d.tarifa_total),
          style: 'tableCell',
          alignment: 'right'
        },
        {
          text: this.formatCurrency(d.total_cobrado),
          style: 'tableCell',
          alignment: 'right'
        }
      ])
    ];
    const doc: any = {
      content: [
        {
          text: `Distribución por Tipo - ${this.selectedAnyo}`,
          style: 'header'
        },
        {
          columns: [
            { text: `Total: ${res.total_asegurados || 0}`, style: 'kpi' },
            {
              text: `Familiares cubiertos: ${data.total_familiares_cubiertos || 0}`,
              style: 'kpi'
            }
          ]
        },
        { text: '', margin: [0, 10, 0, 0] },
        {
          table: { headerRows: 1, widths: ['*', 'auto', 'auto', 'auto'], body },
          layout: 'lightHorizontalLines'
        }
      ],
      styles: this.pdfStyles
    };
    pdfMake
      .createPdf(doc)
      .download(`distribucion_tipo_${this.selectedAnyo}.pdf`);
    this.finishLoading();
  }

  private estadoCivilExcel(data: any): void {
    const wb = new ExcelJS.Workbook(),
      ws = wb.addWorksheet('Distribución');
    ws.columns = [
      { header: 'Tipo', key: 'tipo', width: 20 },
      { header: 'Cantidad', key: 'cantidad', width: 12 },
      { header: 'Tarifa', key: 'tarifa_total', width: 15 },
      { header: 'Cobrado', key: 'total_cobrado', width: 15 }
    ];
    (data.distribucion || []).forEach((d: any) => ws.addRow(d));
    this.styleExcelHeader(ws);
    this.downloadExcel(wb, `distribucion_tipo_${this.selectedAnyo}.xlsx`);
  }

  private genTasaRenovacion(f: 'pdf' | 'excel'): void {
    this.informesService
      .getTasaRenovacion({ anyo: this.selectedAnyo })
      .subscribe({
        next: (r: any) => {
          if (r.error) {
            this.showError();
            return;
          }
          f === 'pdf'
            ? this.tasaRenovacionPdf(r?.data)
            : this.tasaRenovacionExcel(r?.data);
        },
        error: () => this.showError()
      });
  }

  private tasaRenovacionPdf(data: any): void {
    const ren = data.renovaciones || [],
      res = data.resumen || {};
    const body = [
      [
        { text: 'Nº', style: 'tableHeader' },
        { text: 'Nombre', style: 'tableHeader' },
        { text: 'F.Renovación', style: 'tableHeader' },
        { text: 'F.Expiración', style: 'tableHeader' }
      ],
      ...ren.slice(0, 50).map((r: any) => [
        { text: r.num_asegurado || '-', style: 'tableCell' },
        { text: r.nombre || '-', style: 'tableCell' },
        { text: r.fecha_renovacion || '-', style: 'tableCell' },
        { text: r.fecha_expire || '-', style: 'tableCell' }
      ])
    ];
    const tasaColor = (res.tasa_renovacion || 0) >= 70 ? '#22c55e' : '#ef4444';
    const doc: any = {
      content: [
        { text: `Tasa de Renovación - ${this.selectedAnyo}`, style: 'header' },
        {
          text: `Tasa: ${res.tasa_renovacion || 0}%`,
          fontSize: 24,
          bold: true,
          color: tasaColor,
          margin: [0, 5, 0, 10]
        },
        {
          columns: [
            {
              text: `Renovaciones: ${res.total_renovaciones || 0}`,
              style: 'kpi'
            },
            {
              text: `No renovados: ${res.total_no_renovados || 0}`,
              style: 'kpi'
            },
            { text: `Variación: ${res.variacion || 0}%`, style: 'kpi' }
          ]
        },
        { text: '', margin: [0, 10, 0, 0] },
        {
          table: { headerRows: 1, widths: ['auto', '*', 'auto', 'auto'], body },
          layout: 'lightHorizontalLines'
        }
      ],
      styles: this.pdfStyles
    };
    pdfMake.createPdf(doc).download(`tasa_renovacion_${this.selectedAnyo}.pdf`);
    this.finishLoading();
  }

  private tasaRenovacionExcel(data: any): void {
    const wb = new ExcelJS.Workbook();
    const wsR = wb.addWorksheet('Renovaciones');
    wsR.columns = [
      { header: 'Nº', key: 'num_asegurado', width: 15 },
      { header: 'Nombre', key: 'nombre', width: 30 },
      { header: 'F.Renovación', key: 'fecha_renovacion', width: 15 },
      { header: 'F.Expiración', key: 'fecha_expire', width: 15 }
    ];
    (data.renovaciones || []).forEach((r: any) => wsR.addRow(r));
    this.styleExcelHeader(wsR);
    const wsN = wb.addWorksheet('No Renovados');
    wsN.columns = [
      { header: 'Nº', key: 'num_asegurado', width: 15 },
      { header: 'Nombre', key: 'nombre', width: 30 },
      { header: 'F.Expiración', key: 'fecha_expire', width: 15 },
      { header: 'Días vencido', key: 'dias_vencido', width: 12 }
    ];
    (data.noRenovados || []).forEach((n: any) => wsN.addRow(n));
    this.styleExcelHeader(wsN);
    this.downloadExcel(wb, `tasa_renovacion_${this.selectedAnyo}.xlsx`);
  }

  private genEstadoPagos(f: 'pdf' | 'excel'): void {
    this.informesService.getEstadoPagos({ anyo: this.selectedAnyo }).subscribe({
      next: (r: any) => {
        if (r.error) {
          this.showError();
          return;
        }
        f === 'pdf'
          ? this.estadoPagosPdf(r?.data)
          : this.estadoPagosExcel(r?.data);
      },
      error: () => this.showError()
    });
  }

  private estadoPagosPdf(data: any): void {
    const aseg = data.asegurados || [],
      res = data.resumen || {};
    const body = [
      [
        { text: 'Nº', style: 'tableHeader' },
        { text: 'Nombre', style: 'tableHeader' },
        { text: 'Tarifa', style: 'tableHeader' },
        { text: 'Pagado', style: 'tableHeader' },
        { text: 'Pendiente', style: 'tableHeader' }
      ],
      ...aseg.map((a: any) => [
        { text: a.num_asegurado || '-', style: 'tableCell' },
        { text: a.nombre_asegurado || '-', style: 'tableCell' },
        {
          text: this.formatCurrency(a.qtt_tarifa),
          style: 'tableCell',
          alignment: 'right'
        },
        {
          text: this.formatCurrency(a.qtt_pagada),
          style: 'tableCell',
          alignment: 'right'
        },
        {
          text: this.formatCurrency(a.qtt_pendiente),
          style: 'tableCell',
          alignment: 'right',
          color: parseFloat(a.qtt_pendiente) > 0 ? '#ef4444' : '#22c55e'
        }
      ])
    ];
    const doc: any = {
      pageOrientation: 'landscape',
      content: [
        { text: `Estado de Pagos - ${this.selectedAnyo}`, style: 'header' },
        {
          columns: [
            {
              text: `Tarifa: ${this.formatCurrency(res.total_tarifa)}`,
              style: 'kpi'
            },
            {
              text: `Pagado: ${this.formatCurrency(res.total_pagado)}`,
              style: 'kpi'
            },
            {
              text: `Pendiente: ${this.formatCurrency(res.total_pendiente)}`,
              style: 'kpi',
              color: '#ef4444'
            },
            { text: `Cobrado: ${res.porcentaje_cobrado || 0}%`, style: 'kpi' }
          ]
        },
        { text: '', margin: [0, 10, 0, 0] },
        {
          table: {
            headerRows: 1,
            widths: ['auto', '*', 'auto', 'auto', 'auto'],
            body
          },
          layout: 'lightHorizontalLines'
        }
      ],
      styles: this.pdfStyles
    };
    pdfMake.createPdf(doc).download(`estado_pagos_${this.selectedAnyo}.pdf`);
    this.finishLoading();
  }

  private estadoPagosExcel(data: any): void {
    const wb = new ExcelJS.Workbook(),
      ws = wb.addWorksheet('Estado Pagos');
    ws.columns = [
      { header: 'Nº', key: 'num_asegurado', width: 15 },
      { header: 'Nombre', key: 'nombre_asegurado', width: 30 },
      { header: 'Tarifa', key: 'qtt_tarifa', width: 12 },
      { header: 'Pagado', key: 'qtt_pagada', width: 12 },
      { header: 'Pendiente', key: 'qtt_pendiente', width: 12 }
    ];
    (data.asegurados || []).forEach((a: any) => ws.addRow(a));
    this.styleExcelHeader(ws);
    this.downloadExcel(wb, `estado_pagos_${this.selectedAnyo}.xlsx`);
  }

  private genDeudaVencida(f: 'pdf' | 'excel'): void {
    this.informesService
      .getDeudaVencida({ anyo: this.selectedAnyo })
      .subscribe({
        next: (r: any) => {
          if (r.error) {
            this.showError();
            return;
          }
          f === 'pdf'
            ? this.deudaVencidaPdf(r?.data)
            : this.deudaVencidaExcel(r?.data);
        },
        error: () => this.showError()
      });
  }

  private deudaVencidaPdf(data: any): void {
    const aseg = data.asegurados || [],
      res = data.resumen || {};
    const body = [
      [
        { text: 'Nº', style: 'tableHeader' },
        { text: 'Nombre', style: 'tableHeader' },
        { text: 'Tel', style: 'tableHeader' },
        { text: 'Deuda', style: 'tableHeader' }
      ],
      ...aseg.map((a: any) => [
        { text: a.num_asegurado || '-', style: 'tableCell' },
        { text: a.nombre_asegurado || '-', style: 'tableCell' },
        { text: a.tel || '-', style: 'tableCell' },
        {
          text: this.formatCurrency(a.qtt_pendiente),
          style: 'tableCell',
          alignment: 'right',
          color: '#ef4444'
        }
      ])
    ];
    const doc: any = {
      content: [
        { text: `Deuda Vencida - ${this.selectedAnyo}`, style: 'header' },
        {
          columns: [
            {
              text: `Asegurados con deuda: ${res.total_asegurados_deuda || 0}`,
              style: 'kpi'
            },
            {
              text: `Total deuda: ${this.formatCurrency(res.total_deuda)}`,
              style: 'kpi',
              color: '#ef4444'
            }
          ]
        },
        { text: '', margin: [0, 10, 0, 0] },
        {
          table: { headerRows: 1, widths: ['auto', '*', 'auto', 'auto'], body },
          layout: 'lightHorizontalLines'
        }
      ],
      styles: this.pdfStyles
    };
    pdfMake.createPdf(doc).download(`deuda_vencida_${this.selectedAnyo}.pdf`);
    this.finishLoading();
  }

  private deudaVencidaExcel(data: any): void {
    const wb = new ExcelJS.Workbook(),
      ws = wb.addWorksheet('Deuda Vencida');
    ws.columns = [
      { header: 'Nº', key: 'num_asegurado', width: 15 },
      { header: 'Nombre', key: 'nombre_asegurado', width: 30 },
      { header: 'Tel', key: 'tel', width: 15 },
      { header: 'Email', key: 'email', width: 25 },
      { header: 'Deuda', key: 'qtt_pendiente', width: 12 }
    ];
    (data.asegurados || []).forEach((a: any) => ws.addRow(a));
    this.styleExcelHeader(ws);
    this.downloadExcel(wb, `deuda_vencida_${this.selectedAnyo}.xlsx`);
  }

  private genResumenIngresos(f: 'pdf' | 'excel'): void {
    this.informesService
      .getResumenIngresos({ anyo: this.selectedAnyo })
      .subscribe({
        next: (r: any) => {
          if (r.error) {
            this.showError();
            return;
          }
          f === 'pdf'
            ? this.resumenIngresosPdf(r?.data)
            : this.resumenIngresosExcel(r?.data);
        },
        error: () => this.showError()
      });
  }

  private resumenIngresosPdf(data: any): void {
    const res = data.resumen || {},
      porOrigen = data.porOrigen || [];
    const body = [
      [
        { text: 'Origen', style: 'tableHeader' },
        { text: 'Cantidad', style: 'tableHeader' },
        { text: 'Cobrado', style: 'tableHeader' },
        { text: 'Beneficio', style: 'tableHeader' }
      ],
      ...porOrigen.map((o: any) => [
        { text: o.origen || '-', style: 'tableCell' },
        { text: o.cantidad || 0, style: 'tableCell', alignment: 'right' },
        {
          text: this.formatCurrency(o.cobrado),
          style: 'tableCell',
          alignment: 'right'
        },
        {
          text: this.formatCurrency(o.beneficio),
          style: 'tableCell',
          alignment: 'right'
        }
      ])
    ];
    const varColor = (res.variacion || 0) >= 0 ? '#22c55e' : '#ef4444';
    const doc: any = {
      content: [
        { text: `Resumen de Ingresos - ${this.selectedAnyo}`, style: 'header' },
        {
          columns: [
            {
              text: `Tarifa: ${this.formatCurrency(res.total_tarifa)}`,
              style: 'kpi'
            },
            {
              text: `Cobrado: ${this.formatCurrency(res.total_cobrado)}`,
              style: 'kpi'
            }
          ]
        },
        {
          columns: [
            {
              text: `Beneficio: ${this.formatCurrency(res.total_beneficio)}`,
              style: 'kpi',
              color: '#22c55e'
            },
            {
              text: `Variación: ${res.variacion || 0}%`,
              style: 'kpi',
              color: varColor
            }
          ]
        },
        { text: '', margin: [0, 15, 0, 0] },
        { text: 'Ingresos por Origen', style: 'subheader' },
        {
          table: { headerRows: 1, widths: ['*', 'auto', 'auto', 'auto'], body },
          layout: 'lightHorizontalLines'
        }
      ],
      styles: this.pdfStyles
    };
    pdfMake
      .createPdf(doc)
      .download(`resumen_ingresos_${this.selectedAnyo}.pdf`);
    this.finishLoading();
  }

  private resumenIngresosExcel(data: any): void {
    const wb = new ExcelJS.Workbook(),
      ws = wb.addWorksheet('Ingresos por Origen');
    ws.columns = [
      { header: 'Origen', key: 'origen', width: 20 },
      { header: 'Cantidad', key: 'cantidad', width: 12 },
      { header: 'Cobrado', key: 'cobrado', width: 15 },
      { header: 'Beneficio', key: 'beneficio', width: 15 }
    ];
    (data.porOrigen || []).forEach((o: any) => ws.addRow(o));
    this.styleExcelHeader(ws);
    this.downloadExcel(wb, `resumen_ingresos_${this.selectedAnyo}.xlsx`);
  }

  private genRentabilidadOrigen(f: 'pdf' | 'excel'): void {
    this.informesService
      .getRentabilidadPorOrigen({ anyo: this.selectedAnyo })
      .subscribe({
        next: (r: any) => {
          if (r.error) {
            this.showError();
            return;
          }
          f === 'pdf'
            ? this.rentabilidadOrigenPdf(r?.data)
            : this.rentabilidadOrigenExcel(r?.data);
        },
        error: () => this.showError()
      });
  }

  private rentabilidadOrigenPdf(data: any): void {
    const orig = data.origenes || [],
      res = data.resumen || {};
    const body = [
      [
        { text: 'Origen', style: 'tableHeader' },
        { text: 'Aseg.', style: 'tableHeader' },
        { text: 'Cobrado', style: 'tableHeader' },
        { text: 'Comisión', style: 'tableHeader' },
        { text: 'Benef.Neto', style: 'tableHeader' }
      ],
      ...orig.map((o: any) => [
        { text: o.origen || '-', style: 'tableCell' },
        {
          text: o.cantidad_asegurados || 0,
          style: 'tableCell',
          alignment: 'right'
        },
        {
          text: this.formatCurrency(o.total_cobrado),
          style: 'tableCell',
          alignment: 'right'
        },
        {
          text: this.formatCurrency(o.comision_total),
          style: 'tableCell',
          alignment: 'right',
          color: '#ef4444'
        },
        {
          text: this.formatCurrency(o.beneficio_neto),
          style: 'tableCell',
          alignment: 'right',
          color: '#22c55e'
        }
      ])
    ];
    const doc: any = {
      pageOrientation: 'landscape',
      content: [
        {
          text: `Rentabilidad por Origen - ${this.selectedAnyo}`,
          style: 'header'
        },
        {
          columns: [
            {
              text: `Cobrado: ${this.formatCurrency(res.total_cobrado)}`,
              style: 'kpi'
            },
            {
              text: `Comisiones: ${this.formatCurrency(res.total_comisiones)}`,
              style: 'kpi',
              color: '#ef4444'
            },
            {
              text: `Benef.Neto: ${this.formatCurrency(res.total_beneficio_neto)}`,
              style: 'kpi',
              color: '#22c55e'
            }
          ]
        },
        { text: '', margin: [0, 10, 0, 0] },
        {
          table: {
            headerRows: 1,
            widths: ['*', 'auto', 'auto', 'auto', 'auto'],
            body
          },
          layout: 'lightHorizontalLines'
        }
      ],
      styles: this.pdfStyles
    };
    pdfMake
      .createPdf(doc)
      .download(`rentabilidad_origen_${this.selectedAnyo}.pdf`);
    this.finishLoading();
  }

  private rentabilidadOrigenExcel(data: any): void {
    const wb = new ExcelJS.Workbook(),
      ws = wb.addWorksheet('Rentabilidad');
    ws.columns = [
      { header: 'Origen', key: 'origen', width: 20 },
      { header: 'Descripción', key: 'descripcion', width: 30 },
      { header: 'Asegurados', key: 'cantidad_asegurados', width: 12 },
      { header: 'Cobrado', key: 'total_cobrado', width: 15 },
      { header: 'Comisión %', key: 'comision_porcentaje', width: 12 },
      { header: 'Comisión', key: 'comision_total', width: 12 },
      { header: 'Benef.Neto', key: 'beneficio_neto', width: 15 }
    ];
    (data.origenes || []).forEach((o: any) => ws.addRow(o));
    this.styleExcelHeader(ws);
    this.downloadExcel(wb, `rentabilidad_origen_${this.selectedAnyo}.xlsx`);
  }

  private genDistribucionDemografica(f: 'pdf' | 'excel'): void {
    this.informesService
      .getDistribucionDemografica({ anyo: this.selectedAnyo })
      .subscribe({
        next: (r: any) => {
          if (r.error) {
            this.showError();
            return;
          }
          f === 'pdf'
            ? this.distribucionDemograficaPdf(r?.data)
            : this.distribucionDemograficaExcel(r?.data);
        },
        error: () => this.showError()
      });
  }

  private distribucionDemograficaPdf(data: any): void {
    const porGenero = data.porGenero || [],
      porEdad = data.porEdad || [],
      porLocalidad = (data.porLocalidad || []).slice(0, 10);
    const genBody = [
      [
        { text: 'Género', style: 'tableHeader' },
        { text: 'Cant.', style: 'tableHeader' }
      ],
      ...porGenero.map((g: any) => [
        { text: g.genero, style: 'tableCell' },
        { text: g.cantidad, style: 'tableCell', alignment: 'right' }
      ])
    ];
    const edadBody = [
      [
        { text: 'Rango', style: 'tableHeader' },
        { text: 'Cant.', style: 'tableHeader' }
      ],
      ...porEdad.map((e: any) => [
        { text: e.rango_edad, style: 'tableCell' },
        { text: e.cantidad, style: 'tableCell', alignment: 'right' }
      ])
    ];
    const locBody = [
      [
        { text: 'Localidad', style: 'tableHeader' },
        { text: 'Cant.', style: 'tableHeader' }
      ],
      ...porLocalidad.map((l: any) => [
        { text: l.localidad, style: 'tableCell' },
        { text: l.cantidad, style: 'tableCell', alignment: 'right' }
      ])
    ];
    const doc: any = {
      content: [
        {
          text: `Distribución Demográfica - ${this.selectedAnyo}`,
          style: 'header'
        },
        {
          columns: [
            {
              width: '30%',
              stack: [
                { text: 'Por Género', style: 'subheader' },
                {
                  table: {
                    headerRows: 1,
                    widths: ['*', 'auto'],
                    body: genBody
                  },
                  layout: 'lightHorizontalLines'
                }
              ]
            },
            {
              width: '35%',
              stack: [
                { text: 'Por Edad', style: 'subheader' },
                {
                  table: {
                    headerRows: 1,
                    widths: ['*', 'auto'],
                    body: edadBody
                  },
                  layout: 'lightHorizontalLines'
                }
              ]
            },
            {
              width: '35%',
              stack: [
                { text: 'Por Localidad', style: 'subheader' },
                {
                  table: {
                    headerRows: 1,
                    widths: ['*', 'auto'],
                    body: locBody
                  },
                  layout: 'lightHorizontalLines'
                }
              ]
            }
          ],
          columnGap: 15
        }
      ],
      styles: this.pdfStyles
    };
    pdfMake
      .createPdf(doc)
      .download(`distribucion_demografica_${this.selectedAnyo}.pdf`);
    this.finishLoading();
  }

  private distribucionDemograficaExcel(data: any): void {
    const wb = new ExcelJS.Workbook();
    const wsG = wb.addWorksheet('Por Género');
    wsG.columns = [
      { header: 'Género', key: 'genero', width: 20 },
      { header: 'Cantidad', key: 'cantidad', width: 12 }
    ];
    (data.porGenero || []).forEach((g: any) => wsG.addRow(g));
    this.styleExcelHeader(wsG);
    const wsE = wb.addWorksheet('Por Edad');
    wsE.columns = [
      { header: 'Rango', key: 'rango_edad', width: 15 },
      { header: 'Cantidad', key: 'cantidad', width: 12 }
    ];
    (data.porEdad || []).forEach((e: any) => wsE.addRow(e));
    this.styleExcelHeader(wsE);
    const wsL = wb.addWorksheet('Por Localidad');
    wsL.columns = [
      { header: 'Localidad', key: 'localidad', width: 30 },
      { header: 'Cantidad', key: 'cantidad', width: 12 }
    ];
    (data.porLocalidad || []).forEach((l: any) => wsL.addRow(l));
    this.styleExcelHeader(wsL);
    this.downloadExcel(
      wb,
      `distribucion_demografica_${this.selectedAnyo}.xlsx`
    );
  }

  private genPiramideEdad(f: 'pdf' | 'excel'): void {
    this.informesService
      .getPiramideEdad({ anyo: this.selectedAnyo })
      .subscribe({
        next: (r: any) => {
          if (r.error) {
            this.showError();
            return;
          }
          f === 'pdf'
            ? this.piramideEdadPdf(r?.data)
            : this.piramideEdadExcel(r?.data);
        },
        error: () => this.showError()
      });
  }

  private piramideEdadPdf(data: any): void {
    const pir = data.piramide || [];
    const body = [
      [
        { text: 'Rango', style: 'tableHeader' },
        { text: 'Masc.', style: 'tableHeader' },
        { text: 'Fem.', style: 'tableHeader' },
        { text: 'Total', style: 'tableHeader' }
      ],
      ...pir.map((p: any) => [
        { text: p.rango_edad, style: 'tableCell' },
        { text: p.masculino || 0, style: 'tableCell', alignment: 'right' },
        { text: p.femenino || 0, style: 'tableCell', alignment: 'right' },
        {
          text: p.total || 0,
          style: 'tableCell',
          alignment: 'right',
          bold: true
        }
      ])
    ];
    const doc: any = {
      content: [
        { text: `Pirámide de Edad - ${this.selectedAnyo}`, style: 'header' },
        {
          table: { headerRows: 1, widths: ['*', 'auto', 'auto', 'auto'], body },
          layout: 'lightHorizontalLines'
        }
      ],
      styles: this.pdfStyles
    };
    pdfMake.createPdf(doc).download(`piramide_edad_${this.selectedAnyo}.pdf`);
    this.finishLoading();
  }

  private piramideEdadExcel(data: any): void {
    const wb = new ExcelJS.Workbook(),
      ws = wb.addWorksheet('Pirámide');
    ws.columns = [
      { header: 'Rango', key: 'rango_edad', width: 15 },
      { header: 'Masculino', key: 'masculino', width: 12 },
      { header: 'Femenino', key: 'femenino', width: 12 },
      { header: 'Total', key: 'total', width: 12 }
    ];
    (data.piramide || []).forEach((p: any) => ws.addRow(p));
    this.styleExcelHeader(ws);
    this.downloadExcel(wb, `piramide_edad_${this.selectedAnyo}.xlsx`);
  }

  private genEvolucionHistorica(f: 'pdf' | 'excel'): void {
    this.informesService
      .getEvolucionHistorica({ anyo: this.selectedAnyo })
      .subscribe({
        next: (r: any) => {
          if (r.error) {
            this.showError();
            return;
          }
          f === 'pdf'
            ? this.evolucionHistoricaPdf(r?.data)
            : this.evolucionHistoricaExcel(r?.data);
        },
        error: () => this.showError()
      });
  }

  private evolucionHistoricaPdf(data: any): void {
    const evo = data.evolucion || [];
    const body = [
      [
        { text: 'Año', style: 'tableHeader' },
        { text: 'Altas', style: 'tableHeader' },
        { text: 'Bajas', style: 'tableHeader' },
        { text: 'Crec.Neto', style: 'tableHeader' },
        { text: 'Total Activos', style: 'tableHeader' }
      ],
      ...evo.map((e: any) => [
        { text: e.anyo, style: 'tableCell' },
        { text: e.altas || 0, style: 'tableCell', alignment: 'right' },
        { text: e.bajas || 0, style: 'tableCell', alignment: 'right' },
        {
          text: e.crecimiento_neto || 0,
          style: 'tableCell',
          alignment: 'right',
          color: (e.crecimiento_neto || 0) >= 0 ? '#22c55e' : '#ef4444'
        },
        {
          text: e.total_activos || 0,
          style: 'tableCell',
          alignment: 'right',
          bold: true
        }
      ])
    ];
    const doc: any = {
      content: [
        { text: `Evolución Histórica - ${this.selectedAnyo}`, style: 'header' },
        {
          table: {
            headerRows: 1,
            widths: ['auto', 'auto', 'auto', 'auto', '*'],
            body
          },
          layout: 'lightHorizontalLines'
        }
      ],
      styles: this.pdfStyles
    };
    pdfMake
      .createPdf(doc)
      .download(`evolucion_historica_${this.selectedAnyo}.pdf`);
    this.finishLoading();
  }

  private evolucionHistoricaExcel(data: any): void {
    const wb = new ExcelJS.Workbook(),
      ws = wb.addWorksheet('Evolución');
    ws.columns = [
      { header: 'Año', key: 'anyo', width: 10 },
      { header: 'Altas', key: 'altas', width: 10 },
      { header: 'Bajas', key: 'bajas', width: 10 },
      { header: 'Crec.Neto', key: 'crecimiento_neto', width: 12 },
      { header: 'Total Activos', key: 'total_activos', width: 15 }
    ];
    (data.evolucion || []).forEach((e: any) => ws.addRow(e));
    this.styleExcelHeader(ws);
    this.downloadExcel(wb, `evolucion_historica_${this.selectedAnyo}.xlsx`);
  }

  private genCoberturaFamiliar(f: 'pdf' | 'excel'): void {
    this.informesService
      .getCoberturaFamiliar({ anyo: this.selectedAnyo })
      .subscribe({
        next: (r: any) => {
          if (r.error) {
            this.showError();
            return;
          }
          f === 'pdf'
            ? this.coberturaFamiliarPdf(r?.data)
            : this.coberturaFamiliarExcel(r?.data);
        },
        error: () => this.showError()
      });
  }

  private coberturaFamiliarPdf(data: any): void {
    const aseg = data.asegurados || [],
      res = data.resumen || {};
    const body = [
      [
        { text: 'Nº', style: 'tableHeader' },
        { text: 'Nombre', style: 'tableHeader' },
        { text: 'Tel', style: 'tableHeader' },
        { text: 'Familiares', style: 'tableHeader' },
        { text: 'F.Expiración', style: 'tableHeader' }
      ],
      ...aseg.map((a: any) => [
        { text: a.num_asegurado || '-', style: 'tableCell' },
        { text: a.nombre || '-', style: 'tableCell' },
        { text: a.tel || '-', style: 'tableCell' },
        { text: a.num_familiares || 0, style: 'tableCell', alignment: 'right' },
        { text: a.fecha_expire || '-', style: 'tableCell' }
      ])
    ];
    const doc: any = {
      content: [
        { text: `Cobertura Familiar - ${this.selectedAnyo}`, style: 'header' },
        {
          columns: [
            {
              text: `Aseg. Familiares: ${res.total_asegurados_familiar || 0}`,
              style: 'kpi'
            },
            {
              text: `Familiares cubiertos: ${res.total_familiares_cubiertos || 0}`,
              style: 'kpi'
            },
            { text: `Promedio: ${res.promedio_familiares || 0}`, style: 'kpi' }
          ]
        },
        {
          columns: [
            {
              text: `Individuales: ${res.total_individuales || 0}`,
              style: 'kpi'
            },
            {
              text: `Tipo Familiar: ${res.total_familiares_tipo || 0}`,
              style: 'kpi'
            }
          ]
        },
        { text: '', margin: [0, 10, 0, 0] },
        {
          table: {
            headerRows: 1,
            widths: ['auto', '*', 'auto', 'auto', 'auto'],
            body
          },
          layout: 'lightHorizontalLines'
        }
      ],
      styles: this.pdfStyles
    };
    pdfMake
      .createPdf(doc)
      .download(`cobertura_familiar_${this.selectedAnyo}.pdf`);
    this.finishLoading();
  }

  private coberturaFamiliarExcel(data: any): void {
    const wb = new ExcelJS.Workbook(),
      ws = wb.addWorksheet('Cobertura Familiar');
    ws.columns = [
      { header: 'Nº', key: 'num_asegurado', width: 15 },
      { header: 'Nombre', key: 'nombre', width: 30 },
      { header: 'Tel', key: 'tel', width: 15 },
      { header: 'Familiares', key: 'num_familiares', width: 12 },
      { header: 'F.Expiración', key: 'fecha_expire', width: 15 }
    ];
    (data.asegurados || []).forEach((a: any) => ws.addRow(a));
    this.styleExcelHeader(ws);
    this.downloadExcel(wb, `cobertura_familiar_${this.selectedAnyo}.xlsx`);
  }

  // Helpers
  private formatCurrency(value: any): string {
    const num = parseFloat(value) || 0;
    return new Intl.NumberFormat('es-ES', {
      style: 'currency',
      currency: 'EUR',
      minimumFractionDigits: 2
    }).format(num);
  }

  private styleExcelHeader(ws: ExcelJS.Worksheet): void {
    const headerRow = ws.getRow(1);
    headerRow.font = { bold: true, color: { argb: 'FFFFFFFF' } };
    headerRow.fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FF4f46e5' }
    };
    headerRow.alignment = { horizontal: 'center' };
  }

  private downloadExcel(wb: ExcelJS.Workbook, filename: string): void {
    wb.xlsx.writeBuffer().then((buffer) => {
      const blob = new Blob([buffer], {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
      });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      a.click();
      window.URL.revokeObjectURL(url);
    });
    this.finishLoading();
  }

  private showError(): void {
    Swal.fire({
      icon: 'error',
      title: 'Error',
      text: this.translate.instant('ERROR_GENERAR_INFORME')
    });
    this.finishLoading();
  }

  private finishLoading(): void {
    this.isLoading = false;
    this.cd.markForCheck();
  }
}
