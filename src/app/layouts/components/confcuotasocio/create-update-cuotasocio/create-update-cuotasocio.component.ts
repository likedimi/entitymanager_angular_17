import { CommonModule } from '@angular/common';
import { CurrencySymbolPipe } from 'src/app/core/pipes/currency-symbol.pipe';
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
import { MatSelectModule } from '@angular/material/select';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import Swal from 'sweetalert2';
import { TarifaService } from 'src/app/services/api/tarifa.service';
import { GlobalMethodsService } from 'src/app/services/api/globalmethods.service';
import { Subject } from 'rxjs';

@Component({
  selector: 'create-update-cuotasocio',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [TarifaService, GlobalMethodsService],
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
    CurrencySymbolPipe
  ],
  templateUrl: './create-update-cuotasocio.component.html',
  styleUrls: ['./create-update-cuotasocio.component.scss']
})
export class CreateUpdateCuotaSocioComponent implements OnInit {
  form: FormGroup;
  mode: 'create' | 'update' = 'create';

  public anyos: any[] = [];
  private _onDestroy = new Subject<void>();

  constructor(
    @Inject(MAT_DIALOG_DATA) public data: any,
    private dialogRef: MatDialogRef<CreateUpdateCuotaSocioComponent>,
    private fb: FormBuilder,
    private _tarifaService: TarifaService,
    private _globalMethodsService: GlobalMethodsService,
    public translate: TranslateService,
    private cd: ChangeDetectorRef
  ) {
    this.mode = data?.mode || 'create';
    this.form = this.fb.group({
      id_tarifa: [this.data?.id_tarifa || 0],
      id_tipopersona: [4], // Tipo persona socio
      anyo: [this.data?.anyo || null, Validators.required],
      qtt_tarifa: [
        this.data?.qtt_tarifa || null,
        [Validators.required, Validators.min(0)]
      ],
      activo: [1]
    });
  }

  ngOnInit(): void {
    if (this.mode === 'update') {
      this.form.patchValue(this.data);
      this.form.get('anyo')?.disable();
    } else {
      this.getYears();
    }
  }

  getYears(): void {
    this._globalMethodsService.getYears().subscribe((result: any) => {
      if (result?.data) {
        this.anyos = result.data;
      } else if (Array.isArray(result)) {
        this.anyos = result;
      }
      this.cd.markForCheck();
    });
  }

  save(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const tarifaData = {
      ...this.form.getRawValue(),
      anyo:
        this.mode === 'update'
          ? this.data.anyo
          : this.form.get('anyo')?.value?.anyo,
      edad_ini: 0,
      edad_fin: 0,
      estado: -1,
      entrada: 0
    };

    if (this.mode === 'create') {
      this.insertTarifaSocio(tarifaData);
    } else if (this.mode === 'update') {
      this.updateTarifaSocio(tarifaData);
    }
  }

  insertTarifaSocio(tarifaData: any): void {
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
          .insertTarifaSocio(tarifaData)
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
                  icon: 'warning',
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

  updateTarifaSocio(tarifaData: any): void {
    Swal.fire({
      icon: 'question',
      title: this.translate.instant('DESEA_CONTINUAR'),
      showConfirmButton: true,
      showCancelButton: true,
      confirmButtonText: this.translate.instant('ACEPTAR'),
      cancelButtonText: this.translate.instant('VOLVER')
    }).then((result) => {
      if (result.isConfirmed) {
        tarifaData = {
          ...tarifaData,
          qtt_tarifa_socio: 0,
          modelo_seguro: 0,
          estado: 0,
          edad_asegurado: 0,
          beneficio_seguro: 0
        };
        this._tarifaService.updateTarifa(tarifaData).subscribe((res: any) => {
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
