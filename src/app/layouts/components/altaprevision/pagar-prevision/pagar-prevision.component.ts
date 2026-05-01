import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  Inject,
  OnInit
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { CurrencySymbolPipe } from 'src/app/core/pipes/currency-symbol.pipe';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatDividerModule } from '@angular/material/divider';
import {
  MAT_DIALOG_DATA,
  MatDialogModule,
  MatDialogRef
} from '@angular/material/dialog';

import { TranslateModule, TranslateService } from '@ngx-translate/core';
import Swal from 'sweetalert2';

import { HistoGastoService } from 'src/app/services/api/histogasto.service';
import { IndexedDBService } from 'src/app/services/other/indexeddb.service';
import { PermissionService } from 'src/app/services/other/permission.service';

/**
 * Dialog component for making a payment on a prevision.
 */
@Component({
  selector: 'app-pagar-prevision',
  standalone: true,
  providers: [HistoGastoService],
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatIconModule,
    MatTooltipModule,
    MatDividerModule,
    MatDialogModule,
    TranslateModule,
    CurrencySymbolPipe
  ],
  templateUrl: './pagar-prevision.component.html',
  styleUrls: ['./pagar-prevision.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class PagarPrevisionComponent implements OnInit {
  // Prevision data
  prevision: any;

  // Form definition
  form = this.fb.group({
    cantidad: [null as any, [Validators.required, Validators.min(0.01)]]
  });

  // User Info
  id_usr: number = 0;

  constructor(
    @Inject(MAT_DIALOG_DATA) public data: any,
    private dialogRef: MatDialogRef<PagarPrevisionComponent>,
    private fb: FormBuilder,
    private cd: ChangeDetectorRef,
    public translate: TranslateService,
    private _histoGastoService: HistoGastoService,
    private _indexedDBService: IndexedDBService,
    public _permissionService: PermissionService
  ) {
    if (this.data?.prevision) {
      this.prevision = this.data.prevision;
    }
  }

  ngOnInit(): void {
    this.getUsrOtherInfo();
  }

  getUsrOtherInfo() {
    this._indexedDBService
      .getUsrId()
      .subscribe((value) => (this.id_usr = value));
  }

  save() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.cd.markForCheck();
      return;
    }

    Swal.fire({
      icon: 'question',
      title: this.translate.instant('DESEA_CONTINUAR'),
      showConfirmButton: true,
      showCancelButton: true,
      confirmButtonText: this.translate.instant('ACEPTAR'),
      cancelButtonText: this.translate.instant('VOLVER')
    }).then((result) => {
      if (result.isConfirmed) {
        this.insertPayment();
      }
    });
  }

  private insertPayment() {
    const histoGasto = {
      id_tipogasto: this.prevision.id_tipogasto || 2, // Default ingreso
      id_tipo_concepto_gasto: this.prevision.id_tipo_concepto_gasto,
      descripcion: this.prevision.descripcion || '',
      cantidad: this.form.get('cantidad')!.value,
      id_histo_prevision: this.prevision.id_histo_prevision,
      activo: 1,
      adjunto: '',
      fecha: this.formatDDMMYYYY(new Date()),
      id_usr_trans: this.id_usr
    };

    this._histoGastoService.insertHistoGasto(histoGasto).subscribe(
      (result: any) => {
        if (!result?.error) {
          this.showMessage(
            'success',
            this.translate.instant('DATOS_GUARDADOS'),
            this.translate.instant('DATOS_GUARDADOS_CORRECTAMENTE')
          );
          this.dialogRef.close({ success: true });
        } else {
          this.handleError();
        }
      },
      () => this.handleError()
    );
  }

  private formatDDMMYYYY(date: Date): string {
    const day = ('0' + date.getDate()).slice(-2);
    const month = ('0' + (date.getMonth() + 1)).slice(-2);
    const year = date.getFullYear();
    return `${day}/${month}/${year}`;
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
