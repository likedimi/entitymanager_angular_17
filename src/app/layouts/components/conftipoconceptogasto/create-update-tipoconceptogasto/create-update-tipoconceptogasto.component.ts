import { CommonModule } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  Inject,
  OnInit
} from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';
import {
  MAT_DIALOG_DATA,
  MatDialogModule,
  MatDialogRef
} from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatIconModule } from '@angular/material/icon';
import { MatDividerModule } from '@angular/material/divider';
import { MatSelectModule } from '@angular/material/select';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import Swal from 'sweetalert2';
import { TipoConceptoGastoService } from 'src/app/services/api/tipoconceptogasto.service';

@Component({
  selector: 'create-update-tipoconceptogasto',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [TipoConceptoGastoService],
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatIconModule,
    MatDividerModule,
    MatSelectModule,
    MatCheckboxModule,
    TranslateModule
  ],
  templateUrl: './create-update-tipoconceptogasto.component.html',
  styleUrls: ['./create-update-tipoconceptogasto.component.scss']
})
export class CreateUpdateTipoConceptoGastoComponent implements OnInit {
  form: FormGroup;
  mode: 'create' | 'update' = 'create';

  tiposGasto = [
    { value: 2, label: 'INGRESO' },
    { value: 3, label: 'GASTO' }
  ];

  constructor(
    @Inject(MAT_DIALOG_DATA) public data: any,
    private dialogRef: MatDialogRef<CreateUpdateTipoConceptoGastoComponent>,
    private fb: FormBuilder,
    private _tipoConceptoGastoService: TipoConceptoGastoService,
    public translate: TranslateService
  ) {
    this.mode = data?.mode || 'create';
    this.form = this.fb.group({
      id_tipo_concepto_gasto: '',
      id_tipogasto: [this.data?.id_tipogasto || null, Validators.required],
      concepto: [this.data?.concepto || '', Validators.required],
      codigo: [this.data?.codigo || ''],
      incluir_en_histogasto: [this.data?.incluir_en_histogasto || 0],
      incluir_en_prevision: [this.data?.incluir_en_prevision || 0],
      incluir_en_histogastoBool: [
        this.data?.incluir_en_histogastoBool === 'true' || false
      ],
      incluir_en_previsionBool: [
        this.data?.incluir_en_previsionBool === 'true' || false
      ],
      activo: 1
    });
  }

  ngOnInit() {
    if (this.mode === 'update') {
      this.form.patchValue(this.data);
      // Convertir los valores booleanos de string a boolean
      this.form.patchValue({
        incluir_en_histogastoBool:
          this.data?.incluir_en_histogastoBool === 'true',
        incluir_en_previsionBool: this.data?.incluir_en_previsionBool === 'true'
      });
    }
  }

  onCheckboxChange(): void {
    const histogastoBool = this.form.get('incluir_en_histogastoBool')?.value;
    const previsionBool = this.form.get('incluir_en_previsionBool')?.value;

    this.form.patchValue({
      incluir_en_histogasto: histogastoBool ? 1 : 0,
      incluir_en_prevision: previsionBool ? 1 : 0
    });
  }

  save() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.onCheckboxChange();
    const tcgData = this.form.value;

    if (this.mode === 'create') {
      this._tipoConceptoGastoService
        .existsCodigoTCG(tcgData)
        .subscribe((requestResponse: any) => {
          if (requestResponse?.data?.exists) {
            Swal.fire({
              icon: 'warning',
              title: this.translate.instant('AVISO'),
              text: this.translate.instant('CONCEPTO_YA_EXISTE'),
              showCancelButton: false,
              showConfirmButton: true,
              confirmButtonText: this.translate.instant('ACEPTAR')
            });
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
              this.insertTCG(tcgData);
            }
          });
        });
    } else if (this.mode === 'update') {
      this._tipoConceptoGastoService
        .existsTCG(tcgData)
        .subscribe((requestResponse: any) => {
          if (
            requestResponse?.data?.exists ||
            requestResponse?.exists === 'true'
          ) {
            Swal.fire({
              icon: 'warning',
              title: this.translate.instant('AVISO'),
              text: this.translate.instant('CONCEPTO_YA_EXISTE'),
              showCancelButton: false,
              showConfirmButton: true,
              confirmButtonText: this.translate.instant('ACEPTAR')
            });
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
              this.updateTCG(tcgData);
            }
          });
        });
    }
  }

  insertTCG(tcgData: any) {
    this._tipoConceptoGastoService.insertTCG(tcgData).subscribe((res: any) => {
      if (res?.error) {
        Swal.fire({
          icon: 'error',
          title: this.translate.instant(res?.title),
          text: this.translate.instant(res?.message),
          showConfirmButton: true
        });
        return;
      }

      Swal.fire({
        icon: 'success',
        title: this.translate.instant(res?.title || 'DATOS_GUARDADOS'),
        text: this.translate.instant(
          res?.message || 'DATOS_GUARDADOS_CORRECTAMENTE'
        ),
        showConfirmButton: false,
        timer: 1200
      });
      this.dialogRef.close(tcgData);
    });
  }

  updateTCG(tcgData: any) {
    this._tipoConceptoGastoService.updateTCG(tcgData).subscribe((res: any) => {
      if (res?.error) {
        Swal.fire({
          icon: 'error',
          title: this.translate.instant(res?.title),
          text: this.translate.instant(res?.message),
          showConfirmButton: true
        });
        return;
      }

      Swal.fire({
        icon: 'success',
        title: this.translate.instant(res?.title || 'DATOS_GUARDADOS'),
        text: this.translate.instant(
          res?.message || 'DATOS_GUARDADOS_CORRECTAMENTE'
        ),
        showConfirmButton: false,
        timer: 1200
      });
      this.dialogRef.close(tcgData);
    });
  }
}
