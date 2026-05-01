import {
  Component,
  Inject,
  OnInit,
  ChangeDetectionStrategy,
  DestroyRef,
  inject,
  ViewChild
} from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';
import {
  MAT_DIALOG_DATA,
  MatDialogRef,
  MatDialogModule
} from '@angular/material/dialog';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatDividerModule } from '@angular/material/divider';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import Swal from 'sweetalert2';

// Reusable selectors
import { CursoSelectorComponent } from 'src/app/layouts/reusables/curso-selector/curso-selector.component';
import { EvaluacionSelectorComponent } from 'src/app/layouts/reusables/evaluacion-selector/evaluacion-selector.component';
import { ClaseSelectorComponent } from 'src/app/layouts/reusables/clase-selector/clase-selector.component';
import { MateriaSelectorComponent } from 'src/app/layouts/reusables/materia-selector/materia-selector.component';
import { SalaSelectorComponent } from 'src/app/layouts/reusables/sala-selector/sala-selector.component';
import { FranjaSelectorComponent } from 'src/app/layouts/reusables/franja-selector/franja-selector.component';
import { DaySelectorComponent } from 'src/app/layouts/reusables/day-selector/day-selector.component';

import { HorarioCursoService } from '../../../../services/api/horario-curso.service';
import { HorarioCurso } from '../../../../dbinterfaces/horario_curso';

@Component({
  selector: 'app-create-update-horario',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatButtonModule,
    MatDividerModule,
    MatFormFieldModule,
    MatInputModule,
    MatIconModule,
    TranslateModule,
    CursoSelectorComponent,
    EvaluacionSelectorComponent,
    ClaseSelectorComponent,
    MateriaSelectorComponent,
    SalaSelectorComponent,
    FranjaSelectorComponent,
    DaySelectorComponent
  ],
  providers: [HorarioCursoService],
  templateUrl: './create-update-horario.component.html',
  styleUrls: ['./create-update-horario.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class CreateUpdateHorarioComponent implements OnInit {
  form: FormGroup;
  mode: 'create' | 'update' = 'create';
  private readonly destroyRef: DestroyRef = inject(DestroyRef);
  private isInitialLoad: boolean = true;

  @ViewChild(CursoSelectorComponent)
  CursoSelectorComponent: CursoSelectorComponent;
  @ViewChild(EvaluacionSelectorComponent)
  EvaluacionSelectorComponent: EvaluacionSelectorComponent;
  @ViewChild(ClaseSelectorComponent)
  ClaseSelectorComponent: ClaseSelectorComponent;
  @ViewChild(MateriaSelectorComponent)
  MateriaSelectorComponent: MateriaSelectorComponent;
  @ViewChild(SalaSelectorComponent)
  SalaSelectorComponent: SalaSelectorComponent;
  @ViewChild(FranjaSelectorComponent)
  FranjaSelectorComponent: FranjaSelectorComponent;
  @ViewChild(DaySelectorComponent)
  DaySelectorComponent: DaySelectorComponent;

  constructor(
    @Inject(MAT_DIALOG_DATA) public data: HorarioCurso,
    private dialogRef: MatDialogRef<CreateUpdateHorarioComponent>,
    private fb: FormBuilder,
    private horarioCursoService: HorarioCursoService,
    protected translate: TranslateService
  ) {
    this.form = this.fb.group({
      curso: [null, Validators.required],
      evaluacion: [null, Validators.required],
      clase: [null, Validators.required],
      materia: [null, Validators.required],
      sala: [null, Validators.required],
      franja: [null, Validators.required],
      dia: [null, Validators.required]
    });
  }

  ngOnInit(): void {
    if (this.data) {
      this.mode = 'update';
      this.form.patchValue({
        curso: { id_curso_matricula: this.data.id_curso_matricula },
        evaluacion: { id_evaluacion: this.data.id_evaluacion },
        clase: { id_clase: this.data.id_clase },
        materia: { id_materia: this.data.id_materia },
        sala: { id_sala: this.data.id_sala },
        franja: { id_franja: this.data.id_franja },
        dia: { id_dia_semana: Number(this.data.id_dia_semana) }
      });
    }

    this.form
      .get('curso')!
      .valueChanges.pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => {
        setTimeout(() => this.refreshEvals());
      });

    this.form
      .get('evaluacion')!
      .valueChanges.pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => {
        setTimeout(() => this.refreshClasses());
      });

    this.form
      .get('clase')!
      .valueChanges.pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => {
        setTimeout(() => this.refreshMaterias());
      });
  }

  private refreshEvals() {
    if (!this.isInitialLoad) {
      this.EvaluacionSelectorComponent.resetData();
    }

    if (this.form.get('curso')!.value?.id_curso_matricula) {
      this.EvaluacionSelectorComponent.data = {
        id_curso_matricula: this.form.get('curso')!.value?.id_curso_matricula
      };
    }
  }

  private refreshClasses() {
    if (!this.isInitialLoad) {
      this.ClaseSelectorComponent.resetData();
    }

    if (this.form.get('evaluacion')!.value?.id_evaluacion) {
      this.ClaseSelectorComponent.data = {
        id_evaluacion: this.form.get('evaluacion')!.value?.id_evaluacion
      };
    }
  }

  private refreshMaterias() {
    if (!this.isInitialLoad) {
      this.MateriaSelectorComponent.resetData();
    }
    if (
      this.form.get('curso')!.value?.id_curso_matricula &&
      this.form.get('evaluacion')!.value?.id_evaluacion &&
      this.form.get('clase')!.value?.id_clase
    ) {
      this.MateriaSelectorComponent.data = {
        id_curso_matricula: this.form.get('curso')!.value?.id_curso_matricula,
        id_evaluacion: this.form.get('evaluacion')!.value?.id_evaluacion,
        id_clase: this.form.get('clase')!.value?.id_clase
      };

      this.isInitialLoad = false;
    }
  }

  save() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.CursoSelectorComponent.markAsTouched();
      this.EvaluacionSelectorComponent.markAsTouched();
      this.ClaseSelectorComponent.markAsTouched();
      this.MateriaSelectorComponent.markAsTouched();
      this.SalaSelectorComponent.markAsTouched();
      this.FranjaSelectorComponent.markAsTouched();
      this.DaySelectorComponent.markAsTouched();
      return;
    }
    const formValue = this.form.value;
    const horarioData: Partial<HorarioCurso> = {
      id_horario_curso: this.data?.id_horario_curso,
      id_curso_matricula: formValue.curso.id_curso_matricula,
      id_evaluacion: formValue.evaluacion.id_evaluacion,
      id_clase: formValue.clase.id_clase,
      id_materia: formValue.materia.id_materia,
      id_sala: formValue.sala.id_sala,
      id_franja: formValue.franja.id_franja,
      id_dia_semana: formValue.dia.id_dia_semana,
      activo: 1
    };

    // Confirmation dialog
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
          this.horarioCursoService
            .insertHorarioCurso(horarioData as HorarioCurso)
            .subscribe((requestResponse: any) => {
              if (requestResponse?.error) {
                Swal.fire({
                  icon: 'error',
                  title: this.translate.instant('ERROR'),
                  text: this.translate.instant('ERROR_CONTACT_ADMIN'),
                  showConfirmButton: true
                });
                return;
              }

              Swal.fire({
                icon: 'success',
                title: this.translate.instant('DATOS_GUARDADOS'),
                text: this.translate.instant('DATOS_GUARDADOS_CORRECTAMENTE'),
                timer: 1200,
                showConfirmButton: false
              });

              this.dialogRef.close(true);
            });
        } else {
          this.horarioCursoService
            .updateHorarioCurso(horarioData as HorarioCurso)
            .subscribe((requestResponse: any) => {
              if (requestResponse?.error) {
                Swal.fire({
                  icon: 'error',
                  title: this.translate.instant('ERROR'),
                  text: this.translate.instant('ERROR_CONTACT_ADMIN'),
                  showConfirmButton: true
                });
                return;
              }

              Swal.fire({
                icon: 'success',
                title: this.translate.instant('DATOS_GUARDADOS'),
                text: this.translate.instant('DATOS_GUARDADOS_CORRECTAMENTE'),
                timer: 1200,
                showConfirmButton: false
              });
              this.dialogRef.close(true);
            });
        }
      }
    });
  }
}
