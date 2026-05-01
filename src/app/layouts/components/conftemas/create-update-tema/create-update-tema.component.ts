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
import { MateriaSelectorComponent } from 'src/app/layouts/reusables/materia-selector/materia-selector.component';
import { TemaService } from 'src/app/services/api/tema.service';
import Swal from 'sweetalert2';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { filter, pairwise, startWith } from 'rxjs';

@Component({
  selector: 'app-create-update-tema',
  templateUrl: './create-update-tema.component.html',
  styleUrls: ['./create-update-tema.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: true,
  providers: [TemaService],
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
    ClaseSelectorComponent,
    MateriaSelectorComponent
  ]
})
export class CreateUpdateTemaComponent implements OnInit {
  form: FormGroup;
  mode: 'create' | 'update' = 'create';
  private readonly destroyRef: DestroyRef = inject(DestroyRef);
  @ViewChild(EvaluacionSelectorComponent)
  EvaluacionSelectorComponent: EvaluacionSelectorComponent;
  @ViewChild(ClaseSelectorComponent)
  ClaseSelectorComponent: ClaseSelectorComponent;
  @ViewChild(MateriaSelectorComponent)
  MateriaSelectorComponent: MateriaSelectorComponent;

  constructor(
    @Inject(MAT_DIALOG_DATA) public data: any,
    private dialogRef: MatDialogRef<CreateUpdateTemaComponent>,
    private fb: FormBuilder,
    private _temaService: TemaService,
    private translate: TranslateService
  ) {
    this.mode = data?.mode || 'create';

    this.form = this.fb.group({
      curso: [null, Validators.required],
      evaluacion: [null, Validators.required],
      clase: [null, Validators.required],
      materia: [null, Validators.required],
      codigo: [null, Validators.required],
      conversion: [null, Validators.required],
      peso: [null, Validators.required]
    });
  }

  ngOnInit(): void {
    if (this.mode === 'update') {
      this.form.patchValue(
        {
          curso: this.data.id_curso_matricula,
          evaluacion: this.data.id_evaluacion,
          clase: this.data.id_clase,
          materia: this.data.id_materia,
          codigo: this.data.codigo,
          conversion: Number(this.data.conversion),
          peso: Number(this.data.peso)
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
    this.EvaluacionSelectorComponent.resetData();
    this.ClaseSelectorComponent.resetData();
    this.MateriaSelectorComponent.resetData();
    console.log('Refreshing evaluations');
    if (this.form.get('curso')!.value?.id_curso_matricula) {
      console.log('Refreshing evaluations INSIDE');
      this.form.get('evaluacion')?.setValue(null);
      this.EvaluacionSelectorComponent.data = {
        id_curso_matricula: this.form.get('curso')!.value?.id_curso_matricula
      };
    }
  }

  private refreshClasses() {
    this.ClaseSelectorComponent.resetData();
    this.MateriaSelectorComponent.resetData();
    console.log('Refreshing CLASES');
    if (this.form.get('evaluacion')!.value?.id_evaluacion) {
      console.log('Refreshing CLASES INSIDE');
      this.form.get('clase')?.setValue(null);
      this.ClaseSelectorComponent.data = {
        id_evaluacion: this.form.get('evaluacion')!.value?.id_evaluacion
      };
    }
  }

  private refreshMaterias() {
    this.MateriaSelectorComponent.resetData();

    if (
      this.form.get('curso')!.value?.id_curso_matricula &&
      this.form.get('evaluacion')!.value?.id_evaluacion &&
      this.form.get('clase')!.value?.id_clase
    ) {
      this.form.get('materia')?.setValue(null);
      this.MateriaSelectorComponent.data = {
        id_curso_matricula: this.form.get('curso')!.value?.id_curso_matricula,
        id_evaluacion: this.form.get('evaluacion')!.value?.id_evaluacion,
        id_clase: this.form.get('clase')!.value?.id_clase
      };
    }
  }

  save(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const jsonData = {
      id_curso_matricula: this.form.get('curso')?.value?.id_curso_matricula,
      id_evaluacion: this.form.get('evaluacion')?.value?.id_evaluacion,
      id_clase: this.form.get('clase')?.value?.id_clase,
      id_materia: this.form.get('materia')?.value?.id_materia,
      codigo: this.form.get('codigo')?.value,
      peso: this.form.get('peso')?.value,
      conversion: this.form.get('conversion')?.value,
      activo: 1,
      id_tema: this.data?.id_tema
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
          this.insertTema(jsonData);
        } else {
          this.updateTema(jsonData);
        }
      }
    });
  }

  private insertTema(data: any): void {
    this._temaService.insertTema(data).subscribe((requestResponse: any) => {
      if (requestResponse?.error) {
        Swal.fire({
          icon: 'error',
          title: this.translate.instant(requestResponse?.title),
          text: this.translate.instant(requestResponse?.message),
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

  private updateTema(data: any): void {
    this._temaService.updateTema(data).subscribe((requestResponse: any) => {
      if (requestResponse?.error) {
        Swal.fire({
          icon: 'error',
          title: this.translate.instant(requestResponse?.title),
          text: this.translate.instant(requestResponse?.message)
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
