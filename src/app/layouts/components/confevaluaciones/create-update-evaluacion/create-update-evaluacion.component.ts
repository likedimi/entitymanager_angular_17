import {
  Component,
  Inject,
  OnInit,
  ChangeDetectionStrategy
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
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import Swal from 'sweetalert2';
import { DateFormatterPipe } from 'src/app/pipes/date-formatter.pipe';
import { EvaluacionService } from 'src/app/services/api/evaluacion.service';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatDividerModule } from '@angular/material/divider';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { CursoSelectorComponent } from 'src/app/layouts/reusables/curso-selector/curso-selector.component';
import { CursoService } from 'src/app/services/api/curso.service';

@Component({
  selector: 'app-create-update-evaluacion',
  templateUrl: './create-update-evaluacion.component.html',
  styleUrls: ['./create-update-evaluacion.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: true,
  providers: [EvaluacionService, DateFormatterPipe, CursoService],
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatIconModule,
    MatDatepickerModule,
    MatDividerModule,
    TranslateModule,
    CursoSelectorComponent
  ]
})
export class CreateUpdateEvaluacionComponent implements OnInit {
  form: FormGroup;
  mode: 'create' | 'update' = 'create';

  constructor(
    @Inject(MAT_DIALOG_DATA) public data: any,
    private dialogRef: MatDialogRef<CreateUpdateEvaluacionComponent>,
    private fb: FormBuilder,
    private _evaluacionService: EvaluacionService,
    private _cursoService: CursoService,
    private dateFormatterPipe: DateFormatterPipe,
    private translate: TranslateService
  ) {
    this.mode = data?.mode || 'create';

    // Convertir fechas entrantes al modelo Date si vienen como string
    this.data.fecha_ini = this.dateFormatterPipe.transform(
      this.data.fecha_ini,
      'todate'
    );
    this.data.fecha_fin = this.dateFormatterPipe.transform(
      this.data.fecha_fin,
      'todate'
    );

    this.form = this.fb.group({
      id_evaluacion: [data?.id_evaluacion || ''],
      curso: [null, Validators.required],
      codigo: [data?.codigo || '', Validators.required],
      fecha_ini: [data?.fecha_ini || '', Validators.required],
      fecha_fin: [data?.fecha_fin || '', Validators.required],
      peso: [data?.peso || '', Validators.required],
      activo: [data?.activo ?? '1']
    });
  }

  ngOnInit(): void {
    if (this.mode === 'update') {
      this.form.patchValue(
        {
          id_evaluacion: this.data.id_evaluacion,
          codigo: this.data.codigo,
          fecha_ini: this.data.fecha_ini,
          fecha_fin: this.data.fecha_fin,
          peso: this.data.peso,
          activo: this.data.activo ?? '1'
        },
        { emitEvent: false }
      );

      this._cursoService
        .getAllActiveCursoMatricula()
        .subscribe((requestResponse: any) => {
          if (!requestResponse?.error) {
            const matched =
              requestResponse?.data?.find(
                (c) => c.id_curso_matricula === this.data.id_curso_matricula
              ) || null;
            this.form.patchValue({ curso: matched }, { emitEvent: false });
          }
        });
    }
  }

  save(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const evaluacionData: any = { ...this.form.value };
    evaluacionData.fecha_ini = this.dateFormatterPipe.transform(
      evaluacionData.fecha_ini,
      'tostring'
    );
    evaluacionData.fecha_fin = this.dateFormatterPipe.transform(
      evaluacionData.fecha_fin,
      'tostring'
    );

    this.checkOverlapDatesAndInsertOrUpdateEvaluacion(evaluacionData);
  }

  private checkOverlapDatesAndInsertOrUpdateEvaluacion(evaluacionData: any) {
    this._evaluacionService
      .existsOverlapDates(evaluacionData)
      .subscribe((requestResponse: any) => {
        if (requestResponse?.data?.overlap) {
          Swal.fire({
            icon: 'warning',
            showConfirmButton: true,
            showCancelButton: false,
            title: this.translate.instant('AVISO'),
            text: this.translate.instant('EVAL_YA_EXISTE_FECHAS_SOLAPAN'),
            confirmButtonText: this.translate.instant('ACEPTAR')
          });
          return;
        }

        Swal.fire({
          icon: 'question',
          showConfirmButton: true,
          showCancelButton: true,
          title: this.translate.instant('DESEA_CONTINUAR'),
          confirmButtonText: this.translate.instant('ACEPTAR'),
          cancelButtonText: this.translate.instant('VOLVER')
        }).then((res) => {
          if (res.isConfirmed) {
            if (this.mode === 'create') {
              this.insertEvaluacion(evaluacionData);
            } else {
              this.updateEvaluacion(evaluacionData);
            }
          }
        });
      });
  }

  private insertEvaluacion(evaluacionData: any) {
    this._evaluacionService
      .insertEvaluacion(evaluacionData)
      .subscribe((requestResponse) => {
        if (requestResponse?.error) {
          Swal.fire({
            icon: 'error',
            title: this.translate.instant(requestResponse?.title),
            text: this.translate.instant(requestResponse?.message),
            showConfirmButton: true,
            showCancelButton: false,
            confirmButtonText: this.translate.instant('ACEPTAR')
          });
          return;
        }

        Swal.fire({
          icon: 'success',
          title: this.translate.instant(requestResponse?.title),
          text: this.translate.instant(requestResponse?.message),
          showConfirmButton: false,
          showCancelButton: false,
          timer: 1200
        });
        this.dialogRef.close(evaluacionData);
      });
  }

  private updateEvaluacion(evaluacionData: any) {
    this._evaluacionService
      .updateEvaluacion(evaluacionData)
      .subscribe((requestResponse) => {
        if (requestResponse?.error) {
          Swal.fire({
            icon: 'error',
            title: this.translate.instant(requestResponse?.title),
            text: this.translate.instant(requestResponse?.message),
            showConfirmButton: true,
            showCancelButton: false,
            confirmButtonText: this.translate.instant('ACEPTAR')
          });
          return;
        }

        Swal.fire({
          icon: 'success',
          title: this.translate.instant(requestResponse?.title),
          text: this.translate.instant(requestResponse?.message),
          showConfirmButton: false,
          showCancelButton: false,
          timer: 1200
        });
        this.dialogRef.close(evaluacionData);
      });
  }
}
