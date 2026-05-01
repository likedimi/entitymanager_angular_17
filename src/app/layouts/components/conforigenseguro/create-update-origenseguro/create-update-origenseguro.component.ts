import { CommonModule } from '@angular/common';
import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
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
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import Swal from 'sweetalert2';
import { OrigenSeguroService } from 'src/app/services/api/origenseguro.service';

@Component({
  selector: 'create-update-origenseguro',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [OrigenSeguroService],
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatIconModule,
    MatDividerModule,
    TranslateModule
  ],
  templateUrl: './create-update-origenseguro.component.html',
  styleUrls: ['./create-update-origenseguro.component.scss']
})
export class CreateUpdateOrigenSeguroComponent implements OnInit {
  form: FormGroup;
  mode: 'create' | 'update' = 'create';

  constructor(
    @Inject(MAT_DIALOG_DATA) public data: any,
    private dialogRef: MatDialogRef<CreateUpdateOrigenSeguroComponent>,
    private fb: FormBuilder,
    private _origenSeguroService: OrigenSeguroService,
    public translate: TranslateService,
    private cd: ChangeDetectorRef
  ) {
    this.mode = data?.mode || 'create';
    this.form = this.fb.group({
      id_origen_seguro: [this.data?.id_origen_seguro || 0],
      codigo: [this.data?.codigo || '', Validators.required],
      descripcion: [this.data?.descripcion || '', Validators.required],
      comision: [
        this.data?.comision || 0,
        [Validators.required, Validators.min(0)]
      ]
    });
  }

  ngOnInit(): void {
    if (this.mode === 'update') {
      this.form.patchValue(this.data);
    }
  }

  save(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const origenData = this.form.getRawValue();

    if (this.mode === 'create') {
      this.insertOrigenSeguro(origenData);
    } else if (this.mode === 'update') {
      this.updateOrigenSeguro(origenData);
    }
  }

  insertOrigenSeguro(origenData: any): void {
    Swal.fire({
      icon: 'question',
      title: this.translate.instant('DESEA_CONTINUAR'),
      showConfirmButton: true,
      showCancelButton: true,
      confirmButtonText: this.translate.instant('ACEPTAR'),
      cancelButtonText: this.translate.instant('VOLVER')
    }).then((result) => {
      if (result.isConfirmed) {
        this._origenSeguroService
          .insertOrigenSeguro(origenData)
          .subscribe((res: any) => {
            if (res?.error) {
              if (res?.data?.exists || res?.exists === 'true') {
                Swal.fire({
                  icon: 'warning',
                  title: this.translate.instant('AVISO'),
                  text: this.translate.instant('CODIGO_YA_EXISTE'),
                  showCancelButton: false,
                  showConfirmButton: true,
                  confirmButtonText: this.translate.instant('ACEPTAR')
                });
                return;
              }

              Swal.fire({
                icon: 'error',
                title: this.translate.instant('ERROR'),
                text: this.translate.instant('ERROR_CONTACT_ADMIN'),
                showConfirmButton: true,
                confirmButtonText: this.translate.instant('ACEPTAR')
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
            this.dialogRef.close(origenData);
          });
      }
    });
  }

  updateOrigenSeguro(origenData: any): void {
    Swal.fire({
      icon: 'question',
      title: this.translate.instant('DESEA_CONTINUAR'),
      showConfirmButton: true,
      showCancelButton: true,
      confirmButtonText: this.translate.instant('ACEPTAR'),
      cancelButtonText: this.translate.instant('VOLVER')
    }).then((result) => {
      if (result.isConfirmed) {
        this._origenSeguroService
          .updateOrigenSeguro(origenData)
          .subscribe((res: any) => {
            if (res?.error) {
              if (res?.data?.exists || res?.exists === 'true') {
                Swal.fire({
                  icon: 'warning',
                  title: this.translate.instant('AVISO'),
                  text: this.translate.instant('CODIGO_YA_EXISTE'),
                  showCancelButton: false,
                  showConfirmButton: true,
                  confirmButtonText: this.translate.instant('ACEPTAR')
                });
                return;
              }

              Swal.fire({
                icon: 'error',
                title: this.translate.instant('ERROR'),
                text: this.translate.instant('ERROR_CONTACT_ADMIN'),
                showConfirmButton: true,
                confirmButtonText: this.translate.instant('ACEPTAR')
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
            this.dialogRef.close(origenData);
          });
      }
    });
  }
}
