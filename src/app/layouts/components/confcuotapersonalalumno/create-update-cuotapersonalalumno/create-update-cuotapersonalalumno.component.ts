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
import { CursoSelectorComponent } from 'src/app/layouts/reusables/curso-selector/curso-selector.component';
import { TutorSelectorComponent } from 'src/app/layouts/reusables/tutor-selector/tutor-selector.component';

@Component({
  selector: 'create-update-cuotapersonalalumno',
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
    CursoSelectorComponent,
    TutorSelectorComponent,
    CurrencySymbolPipe
  ],
  templateUrl: './create-update-cuotapersonalalumno.component.html',
  styleUrls: ['./create-update-cuotapersonalalumno.component.scss']
})
export class CreateUpdateCuotaPersonalAlumnoComponent
  implements OnInit, OnDestroy
{
  form: FormGroup;
  mode: 'create' | 'update' = 'create';
  private _onDestroy = new Subject<void>();
  cursoData: any = null;

  constructor(
    @Inject(MAT_DIALOG_DATA) public data: any,
    private dialogRef: MatDialogRef<CreateUpdateCuotaPersonalAlumnoComponent>,
    private fb: FormBuilder,
    private _cuotaPersonalAlumnoService: CuotaPersonalAlumnoService,
    public translate: TranslateService,
    private cd: ChangeDetectorRef
  ) {
    this.mode = data?.mode || 'create';
    this.form = this.fb.group({
      id_cuota_personalizada: [this.data?.id_cuota_personalizada || 0],
      id_tipopersona: [2], // Tipo persona tutor/alumno
      id_curso_matricula: [
        this.data?.id_curso_matricula || null,
        Validators.required
      ],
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
      this.form.get('id_curso_matricula')?.disable();
      this.form.get('id_persona')?.disable();
    }
  }

  onCursoSelected(cursoId: number): void {
    if (cursoId) {
      this.cursoData = { id_curso_matricula: cursoId };
      this.form.get('id_persona')?.setValue(null);
      this.cd.markForCheck();
    }
  }

  private resolveCursoValue(): number | null {
    if (this.mode === 'update') {
      return this.data?.id_curso_matricula ?? null;
    }

    const cursoControlValue = this.form.get('id_curso_matricula')?.value;
    if (typeof cursoControlValue === 'object') {
      return cursoControlValue?.id_curso_matricula ?? null;
    }

    return cursoControlValue ?? null;
  }

  private resolveTutorValue(): number | null {
    if (this.mode === 'update') {
      return this.data?.id_persona ?? null;
    }

    const tutorControlValue = this.form.get('id_persona')?.value;
    if (typeof tutorControlValue === 'object') {
      return tutorControlValue?.id_tutor ?? null;
    }

    return tutorControlValue ?? null;
  }

  save(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const cuotaData = {
      ...this.form.getRawValue(),
      id_curso_matricula: this.resolveCursoValue(),
      id_persona: this.resolveTutorValue(),
      anyo: 0
    };

    if (this.mode === 'create') {
      this.insertCuotaPersonalizada(cuotaData);
    } else if (this.mode === 'update') {
      this.updateCuotaPersonalizada(cuotaData);
    }
  }

  insertCuotaPersonalizada(cuotaData: any): void {
    console.log(cuotaData);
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
