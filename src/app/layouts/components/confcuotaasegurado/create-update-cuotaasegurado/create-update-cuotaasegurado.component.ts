import { CommonModule } from '@angular/common';
import { CurrencySymbolPipe } from 'src/app/core/pipes/currency-symbol.pipe';
import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  Inject,
  OnInit,
  OnDestroy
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
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import Swal from 'sweetalert2';
import { TarifaService } from 'src/app/services/api/tarifa.service';
import { Subject } from 'rxjs';
import { AnyoSelectorComponent } from 'src/app/layouts/reusables/anyo-selector/anyo-selector.component';
import { EstadoCivilSelectorComponent } from 'src/app/layouts/reusables/estado-civil-selector/estado-civil-selector.component';

@Component({
  selector: 'create-update-cuotaasegurado',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [TarifaService],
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
    MatSlideToggleModule,
    TranslateModule,
    AnyoSelectorComponent,
    EstadoCivilSelectorComponent,
    CurrencySymbolPipe
  ],
  templateUrl: './create-update-cuotaasegurado.component.html',
  styleUrls: ['./create-update-cuotaasegurado.component.scss']
})
export class CreateUpdateCuotaAseguradoComponent implements OnInit, OnDestroy {
  form: FormGroup;
  mode: 'create' | 'update' = 'create';
  private _onDestroy = new Subject<void>();

  constructor(
    @Inject(MAT_DIALOG_DATA) public data: any,
    private dialogRef: MatDialogRef<CreateUpdateCuotaAseguradoComponent>,
    private fb: FormBuilder,
    private _tarifaService: TarifaService,
    public translate: TranslateService,
    private cd: ChangeDetectorRef
  ) {
    this.mode = data?.mode || 'create';

    this.form = this.fb.group({
      id_tarifa: [this.data?.id_tarifa || 0],
      id_tipopersona: [5], // Tipo persona asegurado
      anyo: [this.data?.anyo || null, Validators.required],
      estado: [this.data?.estado ?? null, Validators.required],
      edad_ini: [this.data?.edad_ini || null],
      edad_fin: [this.data?.edad_fin || null],
      qtt_tarifa: [
        this.data?.qtt_tarifa || null,
        [Validators.required, Validators.min(0)]
      ],
      beneficio_seguro: [
        this.data?.beneficio_seguro || null,
        [Validators.required, Validators.min(0)]
      ],
      entrada: [
        this.data?.entrada || null,
        [Validators.required, Validators.min(0)]
      ],
      tarifa_individual: [this.data?.tarifa_individual || 0],
      tarifa_individualBool: [
        this.data?.tarifa_individualBool === 'true' || false
      ],
      activo: [1]
    });
  }

  ngOnInit(): void {
    if (this.mode === 'update') {
      this.form.patchValue(this.data);
      this.form.get('anyo')?.disable();
      this.form.get('estado')?.disable();
    }
  }

  onEstadoChange(estado: any): void {
    if (estado) {
      this.form.get('estado')?.setValue(estado.id);

      // edad_ini y edad_fin solo si estado es casado (id=0)
      if (estado.id === 0) {
        this.form
          .get('edad_ini')
          ?.setValidators([Validators.required, Validators.min(0)]);
        this.form
          .get('edad_fin')
          ?.setValidators([Validators.required, Validators.min(0)]);
      } else {
        this.form.get('edad_ini')?.clearValidators();
        this.form.get('edad_fin')?.clearValidators();
      }
      this.form.get('edad_ini')?.updateValueAndValidity();
      this.form.get('edad_fin')?.updateValueAndValidity();
    }
    this.cd.markForCheck();
  }

  onAnyoChange(anyo: any): void {
    if (anyo) {
      this.form.get('anyo')?.setValue(anyo.anyo);
    }
  }

  onTarifaIndividualChange(event: any): void {
    this.form.get('tarifa_individualBool')?.setValue(event.checked);
    this.form.get('tarifa_individual')?.setValue(event.checked ? 1 : 0);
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

  private resolveEstadoValue(): number | null {
    if (this.mode === 'update') {
      return this.data?.estado ?? null;
    }

    const estadoControlValue = this.form.get('estado')?.value;
    if (typeof estadoControlValue === 'object') {
      return estadoControlValue?.id ?? null;
    }

    return estadoControlValue ?? null;
  }

  save(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const tarifaData = {
      ...this.form.getRawValue(),
      anyo: this.resolveAnyoValue(),
      estado: this.resolveEstadoValue()
    };

    if (this.mode === 'create') {
      this.insertTarifaAsegurado(tarifaData);
    } else if (this.mode === 'update') {
      this.updateTarifaAsegurado(tarifaData);
    }
  }

  insertTarifaAsegurado(tarifaData: any): void {
    Swal.fire({
      icon: 'question',
      title: this.translate.instant('DESEA_CONTINUAR'),
      showConfirmButton: true,
      showCancelButton: true,
      confirmButtonText: this.translate.instant('ACEPTAR'),
      cancelButtonText: this.translate.instant('VOLVER')
    }).then((result) => {
      if (result.isConfirmed) {
        this._tarifaService
          .insertTarifaAsegurado(tarifaData)
          .subscribe((res: any) => {
            if (res?.error) {
              if (res?.data?.exists) {
                Swal.fire({
                  icon: 'warning',
                  title: this.translate.instant('AVISO'),
                  text: this.translate.instant('COMBINACION_TARIFA_YA_EXISTE'),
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
            this.dialogRef.close(tarifaData);
          });
      }
    });
  }

  updateTarifaAsegurado(tarifaData: any): void {
    Swal.fire({
      icon: 'question',
      title: this.translate.instant('DESEA_CONTINUAR'),
      showConfirmButton: true,
      showCancelButton: true,
      confirmButtonText: this.translate.instant('ACEPTAR'),
      cancelButtonText: this.translate.instant('VOLVER')
    }).then((result) => {
      if (result.isConfirmed) {
        this._tarifaService.updateTarifa(tarifaData).subscribe((res: any) => {
          if (res?.error) {
            if (res?.data?.exists) {
              Swal.fire({
                icon: 'warning',
                title: this.translate.instant('AVISO'),
                text: this.translate.instant('COMBINACION_TARIFA_YA_EXISTE'),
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
          this.dialogRef.close(tarifaData);
        });
      }
    });
  }

  ngOnDestroy(): void {
    this._onDestroy.next();
    this._onDestroy.complete();
  }
}
