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
import { CursoSelectorComponent } from 'src/app/layouts/reusables/curso-selector/curso-selector.component';
import { EvaluacionSelectorComponent } from 'src/app/layouts/reusables/evaluacion-selector/evaluacion-selector.component';
import { ClaseSelectorComponent } from 'src/app/layouts/reusables/clase-selector/clase-selector.component';
import { MateriaService } from 'src/app/services/api/materia.service';
import Swal from 'sweetalert2';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { filter, pairwise, startWith } from 'rxjs';

@Component({
  selector: 'app-create-update-materia',
  templateUrl: './create-update-materia.component.html',
  styleUrls: ['./create-update-materia.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: true,
  providers: [MateriaService],
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatIconModule,
    MatDividerModule,
    TranslateModule,
    CursoSelectorComponent,
    EvaluacionSelectorComponent,
    ClaseSelectorComponent
  ]
})
export class CreateUpdateMateriaComponent implements OnInit {
  form: FormGroup;
  mode: 'create' | 'update' = 'create';
  private readonly destroyRef: DestroyRef = inject(DestroyRef);

  @ViewChild(CursoSelectorComponent)
  CursoSelectorComponent: CursoSelectorComponent;
  @ViewChild(EvaluacionSelectorComponent)
  EvaluacionSelectorComponent: EvaluacionSelectorComponent;
  @ViewChild(ClaseSelectorComponent)
  ClaseSelectorComponent: ClaseSelectorComponent;

  constructor(
    @Inject(MAT_DIALOG_DATA) public data: any,
    private dialogRef: MatDialogRef<CreateUpdateMateriaComponent>,
    private fb: FormBuilder,
    private _materiaService: MateriaService,
    private translate: TranslateService
  ) {
    this.mode = data?.mode || 'create';

    this.form = this.fb.group({
      curso: [null, Validators.required],
      evaluacion: [null, Validators.required],
      clase: [null, Validators.required],
      codigo: [null, Validators.required],
      peso: [null, Validators.required],
      seguimiento: [null, Validators.required],
      nota_minima: [null, Validators.required]
    });
  }

  ngOnInit(): void {
    if (this.mode === 'update') {
      this.form.patchValue(
        {
          curso: this.data.id_curso_matricula,
          evaluacion: this.data.id_evaluacion,
          clase: this.data.id_clase,
          codigo: this.data.codigo,
          peso: Number(this.data.peso),
          seguimiento: Number(this.data.actitud),
          nota_minima: Number(this.data.nota_minima)
        },
        { emitEvent: false }
      );
    }

    this.form
      .get('curso')!
      .valueChanges.pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => {
        setTimeout(() => this.refreshEvals());
      });

    const getEvalId = (v: any) =>
      v == null ? null : typeof v === 'object' ? +v.id_evaluacion : +v;

    this.form
      .get('evaluacion')!
      .valueChanges.pipe(
        takeUntilDestroyed(this.destroyRef),
        startWith(null),
        pairwise(),
        filter(
          ([prev, curr]) => prev !== null && getEvalId(prev) !== getEvalId(curr)
        )
      )
      .subscribe(() => this.refreshClasses());
  }

  private refreshEvals() {
    this.EvaluacionSelectorComponent.resetData();
    this.form.get('clase')?.setValue(null);
    if (this.form.get('curso')!.value?.id_curso_matricula) {
      this.form.get('evaluacion')?.setValue(null);
      this.EvaluacionSelectorComponent.data = {
        id_curso_matricula: this.form.get('curso')!.value?.id_curso_matricula
      };
    }
  }

  private refreshClasses() {
    if (this.form.get('clase')!.value != null) {
      this.form.get('clase')!.setValue(null);
    }
  }

  save(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.CursoSelectorComponent.markAsTouched();
      this.EvaluacionSelectorComponent.markAsTouched();
      this.ClaseSelectorComponent.markAsTouched();
      return;
    }

    const jsonData = {
      id_curso_matricula: this.form.get('curso')?.value?.id_curso_matricula,
      id_evaluacion: this.form.get('evaluacion')?.value?.id_evaluacion,
      id_clase: this.form.get('clase')?.value?.id_clase,
      codigo: this.form.get('codigo')?.value,
      peso: this.form.get('peso')?.value,
      descripcion: null,
      actitud: this.form.get('seguimiento')?.value,
      nota_minima: this.form.get('nota_minima')?.value,
      activo: 1,
      id_materia: this.data?.id_materia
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
          this.insertMateria(jsonData);
        } else {
          this.updateMateria(jsonData);
        }
      }
    });
  }

  private insertMateria(data: any): void {
    this._materiaService
      .insertMateria(data)
      .subscribe((requestResponse: any) => {
        if (requestResponse?.error && requestResponse?.data?.exists) {
          Swal.fire({
            icon: 'error',
            title: this.translate.instant('AVISO'),
            text: this.translate.instant('MATERIA_YA_EXISTE'),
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

        this.dialogRef.close(data);
      });
  }

  private updateMateria(data: any): void {
    this._materiaService
      .updateMateria(data)
      .subscribe((requestResponse: any) => {
        if (requestResponse?.error && requestResponse?.data?.exists) {
          Swal.fire({
            icon: 'error',
            title: this.translate.instant('AVISO'),
            text: this.translate.instant('MATERIA_YA_EXISTE'),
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

        this.dialogRef.close(data);
      });
  }
}
