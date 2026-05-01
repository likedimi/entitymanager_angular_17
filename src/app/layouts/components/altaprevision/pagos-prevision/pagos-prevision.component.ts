import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  Inject,
  OnInit
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { CurrencySymbolPipe } from 'src/app/core/pipes/currency-symbol.pipe';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatDividerModule } from '@angular/material/divider';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import {
  MAT_DIALOG_DATA,
  MatDialogModule,
  MatDialogRef
} from '@angular/material/dialog';

import { TranslateModule, TranslateService } from '@ngx-translate/core';
import Swal from 'sweetalert2';

import { HistoPrevisionService } from 'src/app/services/api/histoprevision.service';
import { HistoGastoService } from 'src/app/services/api/histogasto.service';
import { CentroService } from 'src/app/services/api/centro.service';
import { PermissionService } from 'src/app/services/other/permission.service';
import { PrintService } from 'src/app/services/other/print.service';

/**
 * Dialog component for viewing payments of a prevision.
 */
@Component({
  selector: 'app-pagos-prevision',
  standalone: true,
  providers: [HistoPrevisionService, HistoGastoService, CentroService],
  imports: [
    CommonModule,
    MatButtonModule,
    MatIconModule,
    MatTooltipModule,
    MatDividerModule,
    MatDialogModule,
    MatTableModule,
    TranslateModule,
    CurrencySymbolPipe
  ],
  templateUrl: './pagos-prevision.component.html',
  styleUrls: ['./pagos-prevision.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class PagosPrevisionComponent implements OnInit {
  // Prevision data
  prevision: any;

  // Pagos data
  pagos: any[] = [];
  dataSource: MatTableDataSource<any>;
  displayedColumns: string[] = ['fecha', 'cantidad', 'recibo', 'eliminar'];

  // Centro data for ticket
  centro: any;

  // Loading state
  loading = false;

  constructor(
    @Inject(MAT_DIALOG_DATA) public data: any,
    private dialogRef: MatDialogRef<PagosPrevisionComponent>,
    private cd: ChangeDetectorRef,
    public translate: TranslateService,
    private _histoPrevisionService: HistoPrevisionService,
    private _histoGastoService: HistoGastoService,
    private _centroService: CentroService,
    public _permissionService: PermissionService,
    private _printService: PrintService
  ) {
    if (this.data?.prevision) {
      this.prevision = this.data.prevision;
    }
    this.dataSource = new MatTableDataSource([]);
  }

  ngOnInit(): void {
    this.getCentroData();
    this.getPagosByPrevision();
  }

  getCentroData() {
    this._centroService.getCentroData().subscribe((requestResponse: any) => {
      if (!requestResponse?.error) {
        this.centro = requestResponse?.data;
        this.cd.markForCheck();
      }
    });
  }

  getPagosByPrevision() {
    if (!this.prevision?.id_histo_prevision) return;

    this.loading = true;
    const json = { id_histo_prevision: this.prevision.id_histo_prevision };

    this._histoPrevisionService.getPrevisionById(json).subscribe(
      (result: any) => {
        this.loading = false;
        if (!result?.error && result?.data) {
          this.pagos = result.data;
          this.dataSource = new MatTableDataSource(this.pagos);
        } else {
          this.pagos = [];
          this.dataSource = new MatTableDataSource([]);
        }
        this.cd.markForCheck();
      },
      () => {
        this.loading = false;
        this.pagos = [];
        this.dataSource = new MatTableDataSource([]);
        this.cd.markForCheck();
      }
    );
  }

  deletePago(pago: any) {
    Swal.fire({
      icon: 'question',
      title: this.translate.instant('DESEA_CONTINUAR'),
      showConfirmButton: true,
      showCancelButton: true,
      confirmButtonText: this.translate.instant('ACEPTAR'),
      cancelButtonText: this.translate.instant('VOLVER')
    }).then((result) => {
      if (result.isConfirmed) {
        this.executeDeletePago(pago);
      }
    });
  }

  private executeDeletePago(pago: any) {
    const json = { id_histo_gasto: pago.id_histo_gasto };

    this._histoGastoService.deleteIngresoGastoLine(json).subscribe(
      (result: any) => {
        if (!result?.error) {
          this.showMessage(
            'success',
            this.translate.instant('ELIMINADO'),
            this.translate.instant('REGISTRO_ELIMINADO_CORRECTAMENTE')
          );
          this.getPagosByPrevision();
          // Notify parent that data changed
          this.dialogRef.close({ success: true, deleted: true });
        } else {
          this.handleError();
        }
      },
      () => this.handleError()
    );
  }

  printReceipt(pago: any) {
    if (!pago) return;

    const ticketData = {
      tipo: 'prevision',
      nombre: this.prevision?.nombre_completo || this.prevision?.nombre,
      qtt_pagada: pago.cantidad,
      fecha_pago_hora: pago.fecha_insercion,
      nombre_centro: this.centro?.nombre_centro,
      nombre_centro2: this.centro?.nombre_centro2 || '',
      direccion: this.centro?.direccion,
      poblacion: this.centro?.poblacion,
      cod_post: this.centro?.cod_post,
      provincia: this.centro?.provincia,
      tel: this.centro?.tel,
      email: this.centro?.email
    };

    this._printService.printTicket(ticketData);
  }

  close() {
    this.dialogRef.close({ success: false });
  }

  // Helpers
  showMessage(type: string, title: string, message: string) {
    Swal.fire({
      icon:
        type === 'success'
          ? 'success'
          : type === 'warning'
            ? 'warning'
            : 'error',
      title: title,
      text: message,
      timer: type === 'success' ? 1200 : 3500,
      showConfirmButton: type !== 'success'
    });
  }

  handleError() {
    this.showMessage(
      'error',
      this.translate.instant('ERROR'),
      this.translate.instant('ERROR_CONTACT_ADMIN')
    );
  }
}
