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
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatDividerModule } from '@angular/material/divider';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import Swal from 'sweetalert2';
import { CursoMatriculaService } from 'src/app/services/api/cursomatricula.service';
import { DateFormatterPipe } from 'src/app/pipes/date-formatter.pipe';

/**
 * Dialog component for creating or updating a "CursoMatricula".
 */
@Component({
  selector: 'vex-create-update-curso',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [CursoMatriculaService, DateFormatterPipe],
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
    TranslateModule
  ],
  templateUrl: './create-update-cursomatricula.component.html',
  styleUrls: ['./create-update-cursomatricula.component.scss']
})
export class CreateUpdateCursoComponent implements OnInit {
  form: FormGroup;
  mode: 'create' | 'update' = 'create';

  constructor(
    @Inject(MAT_DIALOG_DATA) public data: any,
    private dialogRef: MatDialogRef<CreateUpdateCursoComponent>,
    private fb: FormBuilder,
    private _cursoMatriculaService: CursoMatriculaService,
    public translate: TranslateService,
    private dateFormatterPipe: DateFormatterPipe
  ) {
    this.mode = data?.mode || 'create';

    this.data.fecha_ini = this.dateFormatterPipe.transform(
      this.data.fecha_ini,
      'todate'
    );
    this.data.fecha_fin = this.dateFormatterPipe.transform(
      this.data.fecha_fin,
      'todate'
    );

    this.form = this.fb.group({
      id_curso_matricula: '',
      codigo: [this.data.codigo, Validators.required],
      fecha_ini: [this.data.fecha_ini, Validators.required],
      fecha_fin: [this.data.fecha_fin, Validators.required],
      activo: '1'
    });
  }

  ngOnInit() {
    if (this.mode === 'update') {
      this.form.patchValue(this.data);
    }
  }

  save() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    let cursoData = this.form.value;
    cursoData.fecha_ini = this.dateFormatterPipe.transform(
      cursoData.fecha_ini,
      'tostring'
    );
    cursoData.fecha_fin = this.dateFormatterPipe.transform(
      cursoData.fecha_fin,
      'tostring'
    );

    this.checkOverlapDatesAndInsertOrUpdateCursoMatricula(cursoData);
  }

  checkOverlapDatesAndInsertOrUpdateCursoMatricula(cursoData: any) {
    this._cursoMatriculaService
      .existsOverlapDates(cursoData)
      .subscribe((requestResponse: any) => {
        if (requestResponse?.data?.overlap) {
          Swal.fire({
            icon: 'warning',
            title: this.translate.instant('AVISO'),
            text: this.translate.instant('CURSO_YA_EXISTE_FECHAS_SOLAPAN'),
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
            if (this.mode === 'create') {
              this.insertCursoMatricula(cursoData);
            } else if (this.mode === 'update') {
              this.updateCursoMatricula(cursoData);
            }
          }
        });
      });
  }

  insertCursoMatricula(cursoData: any) {
    this._cursoMatriculaService
      .insertCursoMatricula(cursoData)
      .subscribe((requestResponse: any) => {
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
        this.dialogRef.close(cursoData);
      });
  }

  updateCursoMatricula(cursoData: any) {
    this._cursoMatriculaService
      .updateCursoMatricula(cursoData)
      .subscribe((requestResponse: any) => {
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
        this.dialogRef.close(cursoData);
      });
  }
}
