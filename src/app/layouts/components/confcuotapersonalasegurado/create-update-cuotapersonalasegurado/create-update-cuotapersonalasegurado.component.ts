import { CommonModule } from '@angular/common';
import { CurrencySymbolPipe } from 'src/app/core/pipes/currency-symbol.pipe';
import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  Inject,
  OnDestroy,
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
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import Swal from 'sweetalert2';
import { CuotaPersonalAlumnoService } from 'src/app/services/api/cuotaspersonalizadas.service';
import { Subject } from 'rxjs';
import { AnyoSelectorComponent } from 'src/app/layouts/reusables/anyo-selector/anyo-selector.component';
import { AseguradoSelectorComponent } from 'src/app/layouts/reusables/asegurado-selector/asegurado-selector.component';

@Component({
  selector: 'create-update-cuotapersonalasegurado',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [CuotaPersonalAlumnoService],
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
    TranslateModule,
    AnyoSelectorComponent,
    AseguradoSelectorComponent,
    CurrencySymbolPipe
  ],
  templateUrl: './create-update-cuotapersonalasegurado.component.html',
  styleUrls: ['./create-update-cuotapersonalasegurado.component.scss']
})
export class CreateUpdateCuotaPersonalAseguradoComponent
  implements OnInit, OnDestroy
{
  form: FormGroup;
  mode: 'create' | 'update' = 'create';
  private _onDestroy = new Subject<void>();

  constructor(
    @Inject(MAT_DIALOG_DATA) public data: any,
    private dialogRef: MatDialogRef<CreateUpdateCuotaPersonalAseguradoComponent>,
    private fb: FormBuilder,
    private _cuotaPersonalAlumnoService: CuotaPersonalAlumnoService,
    public translate: TranslateService,
    private cd: ChangeDetectorRef
  ) {
    this.mode = data?.mode || 'create';
    this.form = this.fb.group({
      id_cuota_personalizada: [this.data?.id_cuota_personalizada || 0],
      id_tipopersona: [5], // Tipo persona asegurado
      anyo: [this.data?.anyo || null, Validators.required],
      id_persona: [this.data?.id_persona || null, Validators.required],
      tarifa: [
        this.data?.tarifa || null,
        [Validators.required, Validators.min(0)]
      ],
      observaciones: [this.data?.observaciones || ''],
      activo: ['1']
    });
  }

  ngOnInit(): void {
    if (this.mode === 'update') {
      this.form.patchValue(this.data);
      this.form.get('anyo')?.disable();
      this.form.get('id_persona')?.disable();
    }
  }

  onAnyoChange(anyo: any): void {
    if (anyo) {
      this.form.get('anyo')?.setValue(anyo.anyo);
    }
  }

  private resolveAnyoValue(): number | null {
    if (this.mode === 'update') {
      return this.data?.anyo ?? null;
    }

    const anyoControlValue = this.form.get('anyo')?.value;
    if (typeof anyoControlValue === 'object') {
      return anyoControlValue?.anyo ?? null;
    }

    return anyoControlValue ?? null;
  }

  private resolveAseguradoValue(): number | null {
    if (this.mode === 'update') {
      return this.data?.id_persona ?? null;
    }

    const aseguradoControlValue = this.form.get('id_persona')?.value;
    if (typeof aseguradoControlValue === 'object') {
      return aseguradoControlValue?.id_asegurado ?? null;
    }

    return aseguradoControlValue ?? null;
  }

  save(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const cuotaData = {
      ...this.form.getRawValue(),
      anyo: this.resolveAnyoValue(),
      id_persona: this.resolveAseguradoValue()
    };

    if (this.mode === 'create') {
      this.insertCuotaPersonalizada(cuotaData);
    } else if (this.mode === 'update') {
      this.updateCuotaPersonalizada(cuotaData);
    }
  }

  insertCuotaPersonalizada(cuotaData: any): void {
    Swal.fire({
      icon: 'question',
      title: this.translate.instant('DESEA_CONTINUAR'),
      showConfirmButton: true,
      showCancelButton: true,
      confirmButtonText: this.translate.instant('ACEPTAR'),
      cancelButtonText: this.translate.instant('VOLVER')
    }).then((result) => {
      if (result.isConfirmed) {
        this._cuotaPersonalAlumnoService
          .insertCuotaPersonalizada(cuotaData)
          .subscribe((res: any) => {
            if (res?.error) {
              if (res?.data?.exists) {
                Swal.fire({
                  icon: 'warning',
                  title: this.translate.instant('AVISO'),
                  text: this.translate.instant('CUOTA_YA_CONFIGURADA'),
                  showCancelButton: false,
                  showConfirmButton: true,
                  confirmButtonText: this.translate.instant('ACEPTAR')
                });
                return;
              } else {
                Swal.fire({
                  icon: 'error',
                  title: this.translate.instant('ERROR'),
                  text: this.translate.instant('ERROR_CONTACT_ADMIN'),
                  showCancelButton: false,
                  showConfirmButton: true,
                  confirmButtonText: this.translate.instant('ACEPTAR')
                });
                return;
              }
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
            this.dialogRef.close(cuotaData);
          });
      }
    });
  }

  updateCuotaPersonalizada(cuotaData: any): void {
    Swal.fire({
      icon: 'question',
      title: this.translate.instant('DESEA_CONTINUAR'),
      showConfirmButton: true,
      showCancelButton: true,
      confirmButtonText: this.translate.instant('ACEPTAR'),
      cancelButtonText: this.translate.instant('VOLVER')
    }).then((result) => {
      if (result.isConfirmed) {
        this._cuotaPersonalAlumnoService
          .updateCuotaPersonalizada(cuotaData)
          .subscribe((res: any) => {
            if (res?.error) {
              if (res?.data?.exists) {
                Swal.fire({
                  icon: 'warning',
                  title: this.translate.instant('AVISO'),
                  text: this.translate.instant('CUOTA_YA_CONFIGURADA'),
                  showCancelButton: false,
                  showConfirmButton: true,
                  confirmButtonText: this.translate.instant('ACEPTAR')
                });
                return;
              } else {
                Swal.fire({
                  icon: 'error',
                  title: this.translate.instant('ERROR'),
                  text: this.translate.instant('ERROR_CONTACT_ADMIN'),
                  showCancelButton: false,
                  showConfirmButton: true,
                  confirmButtonText: this.translate.instant('ACEPTAR')
                });
                return;
              }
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
            this.dialogRef.close(cuotaData);
          });
      }
    });
  }

  ngOnDestroy(): void {
    this._onDestroy.next();
    this._onDestroy.complete();
  }
}
