import {
  Component,
  Inject,
  OnInit,
  ChangeDetectionStrategy,
  ViewChild
} from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  Validators,
  ReactiveFormsModule,
  AbstractControl,
  ValidationErrors
} from '@angular/forms';
import {
  MAT_DIALOG_DATA,
  MatDialogModule,
  MatDialogRef
} from '@angular/material/dialog';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import Swal from 'sweetalert2';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatDividerModule } from '@angular/material/divider';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { PrematriculaConfigService } from 'src/app/services/api/prematriculaconfig.service';
import { CursoSelectorComponent } from 'src/app/layouts/reusables/curso-selector/curso-selector.component';

function rangoValidator(group: AbstractControl): ValidationErrors | null {
  const start = group.get('start')?.value;
  const end = group.get('end')?.value;
  if (start && end && end < start) return { rangoInvalido: true };
  return null;
}

@Component({
  selector: 'app-create-update-prematricula-config',
  templateUrl: './create-update-prematricula-config.component.html',
  styleUrls: ['./create-update-prematricula-config.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: true,
  providers: [PrematriculaConfigService],
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatIconModule,
    MatDividerModule,
    MatDatepickerModule,
    MatNativeDateModule,
    TranslateModule,
    CursoSelectorComponent
  ]
})
export class CreateUpdatePrematriculaConfigComponent implements OnInit {
  form: FormGroup;
  mode: 'create' | 'update' = 'create';

  @ViewChild(CursoSelectorComponent)
  CursoSelectorComponent: CursoSelectorComponent;

  constructor(
    @Inject(MAT_DIALOG_DATA) public data: any,
    private dialogRef: MatDialogRef<CreateUpdatePrematriculaConfigComponent>,
    private fb: FormBuilder,
    private _prematriculaConfigService: PrematriculaConfigService,
    private translate: TranslateService
  ) {
    this.mode = data?.mode || 'create';

    this.form = this.fb.group({
      id_periodo: [data?.id_periodo || ''],
      curso: [null, Validators.required],
      rango: this.fb.group(
        {
          start: [null],
          end: [null]
        },
        { validators: rangoValidator }
      ),
      puntos_socio: [
        data?.puntos_socio ?? 0,
        [Validators.required, Validators.pattern('^-?\\d+$')]
      ],
      puntos_asegurado: [
        data?.puntos_asegurado ?? 0,
        [Validators.required, Validators.pattern('^-?\\d+$')]
      ],
      puntos_por_hermano: [
        data?.puntos_por_hermano ?? 0,
        [Validators.required, Validators.pattern('^-?\\d+$')]
      ],
      factor_nota: [
        data?.factor_nota ?? 0,
        [Validators.required, Validators.pattern('^-?\\d+$')]
      ],
      anyos_antiguedad: [
        data?.anyos_antiguedad ?? 0,
        [Validators.required, Validators.pattern('^-?\\d+$')]
      ],
      asistencia: [
        data?.asistencia ?? 0,
        [Validators.required, Validators.pattern('^-?\\d+$')]
      ],
      residencia_local: [
        data?.residencia_local ?? 0,
        [Validators.required, Validators.pattern('^-?\\d+$')]
      ],
      penalizacion_deuda: [
        data?.penalizacion_deuda ?? 0,
        [Validators.required, Validators.pattern('^-?\\d+$')]
      ]
    });
  }

  ngOnInit(): void {
    if (this.mode === 'update') {
      // Preload curso si viene en data
      if (this.data?.curso) {
        this.form.patchValue({ curso: this.data.curso }, { emitEvent: false });
      } else if (this.data?.id_curso_matricula) {
        this.form.patchValue(
          { curso: { id_curso_matricula: this.data.id_curso_matricula } },
          { emitEvent: false }
        );
      }
      // Preload fechas (usar versión datepicker yyyy/MM/dd para parseo correcto)
      const rawStart = this.data?.fecha_ini_datepicker || this.data?.fecha_ini;
      const rawEnd = this.data?.fecha_fin_datepicker || this.data?.fecha_fin;
      const start = rawStart ? new Date(rawStart) : null;
      const end = rawEnd ? new Date(rawEnd) : null;
      this.form.patchValue({ rango: { start, end } }, { emitEvent: false });
    }
  }

  private toISO(d: any): string | null {
    if (!d) return null;
    try {
      return new Date(d).toISOString().slice(0, 10);
    } catch {
      return null;
    }
  }

  save(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.CursoSelectorComponent.markAsTouched();
      return;
    }
    const v = this.form.value;
    const cursoId =
      typeof v.curso === 'object'
        ? v.curso?.id_curso_matricula ?? v.curso?.id
        : v.curso;
    const jsonData = {
      id_periodo: v.id_periodo,
      id_curso_matricula: cursoId,
      fecha_ini: this.toISO(v.rango?.start),
      fecha_fin: this.toISO(v.rango?.end),
      puntos_socio: +v.puntos_socio,
      puntos_asegurado: +v.puntos_asegurado,
      puntos_por_hermano: +v.puntos_por_hermano,
      factor_nota: +v.factor_nota,
      anyos_antiguedad: +v.anyos_antiguedad,
      asistencia: +v.asistencia,
      residencia_local: +v.residencia_local,
      penalizacion_deuda: +v.penalizacion_deuda
    };

    Swal.fire({
      icon: 'question',
      title: this.translate.instant('DESEA_CONTINUAR'),
      showCancelButton: true,
      confirmButtonText: this.translate.instant('ACEPTAR'),
      cancelButtonText: this.translate.instant('VOLVER')
    }).then((result) => {
      if (result.isConfirmed) {
        if (this.mode === 'create') {
          this.insertConfigPuntos(jsonData);
        } else {
          this.updateConfigPuntos(jsonData);
        }
      }
    });
  }

  private insertConfigPuntos(jsonData): void {
    this._prematriculaConfigService
      .insertConfigPuntos(jsonData)
      .subscribe((requestResponse: any) => {
        if (requestResponse?.error && requestResponse?.data?.overlap) {
          Swal.fire({
            icon: 'error',
            title: this.translate.instant('ATENCION'),
            text: this.translate.instant(
              'CURSO_YA_EXISTE_O_FECHAS_SOLAPAN_OTRA_CONFIGURACION'
            ),
            confirmButtonText: this.translate.instant('ACEPTAR')
          });
          return;
        }

        if (requestResponse?.error) {
          Swal.fire({
            icon: 'error',
            title: this.translate.instant(requestResponse?.title),
            text: this.translate.instant(requestResponse?.message),
            showConfirmButton: true,
            confirmButtonText: this.translate.instant('ACEPTAR')
          });
          return;
        }

        Swal.fire({
          icon: 'success',
          title: this.translate.instant(requestResponse?.title),
          text: this.translate.instant(requestResponse?.message),
          timer: 1200,
          showConfirmButton: false
        });

        this.dialogRef.close(true);
      });
  }

  private updateConfigPuntos(jsonData: any): void {
    this._prematriculaConfigService
      .updateConfigPuntos(jsonData)
      .subscribe((requestResponse: any) => {
        if (requestResponse?.error && requestResponse?.data?.overlap) {
          Swal.fire({
            icon: 'error',
            title: this.translate.instant('ATENCION'),
            text: this.translate.instant(
              'CURSO_YA_EXISTE_O_FECHAS_SOLAPAN_OTRA_CONFIGURACION'
            ),
            confirmButtonText: this.translate.instant('ACEPTAR')
          });
          return;
        }

        if (requestResponse?.error) {
          Swal.fire({
            icon: 'error',
            title: this.translate.instant(requestResponse?.title),
            text: this.translate.instant(requestResponse?.message),
            showConfirmButton: true,
            confirmButtonText: this.translate.instant('ACEPTAR')
          });
          return;
        }

        Swal.fire({
          icon: 'success',
          title: this.translate.instant(requestResponse?.title),
          text: this.translate.instant(requestResponse?.message),
          timer: 1200,
          showConfirmButton: false
        });

        this.dialogRef.close(true);
      });
  }
}
