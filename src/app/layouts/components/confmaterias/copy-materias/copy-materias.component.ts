import {
  Component,
  OnInit,
  ChangeDetectionStrategy,
  DestroyRef,
  inject,
  ChangeDetectorRef
} from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';
import { MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatDividerModule } from '@angular/material/divider';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { CursoSelectorComponent } from 'src/app/layouts/reusables/curso-selector/curso-selector.component';
import { MateriaService } from 'src/app/services/api/materia.service';
import Swal from 'sweetalert2';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { stagger40ms } from '@vex/animations/stagger.animation';
import { fadeInUp400ms } from '@vex/animations/fade-in-up.animation';
import { MatCheckboxModule } from '@angular/material/checkbox';

@Component({
  selector: 'copy-materias',
  animations: [fadeInUp400ms, stagger40ms],
  standalone: true,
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
    MatTableModule,
    MatCheckboxModule
  ],
  providers: [MateriaService],
  templateUrl: './copy-materias.component.html',
  styleUrl: './copy-materias.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class CopyMateriasComponent implements OnInit {
  private readonly destroyRef: DestroyRef = inject(DestroyRef);
  public dataSource!: MatTableDataSource<any>;
  form: FormGroup;

  public columns = [
    {
      label: this.translate.instant('MATERIAS'),
      property: 'materias',
      type: 'text',
      visible: true
    },
    {
      label: this.translate.instant('SELECTOR'),
      property: 'selector',
      type: 'button',
      visible: true
    }
  ];

  constructor(
    private fb: FormBuilder,
    private _materiaService: MateriaService,
    private cd: ChangeDetectorRef,
    private translate: TranslateService,
    private dialogRef: MatDialogRef<CopyMateriasComponent>
  ) {
    this.form = this.fb.group({
      curso_destino: [null, Validators.required],
      curso_origen: [null, Validators.required]
    });
  }
  ngOnInit(): void {
    this.form
      .get('curso_origen')!
      .valueChanges.pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => {
        setTimeout(() => this.refreshData());
      });
  }

  refreshData() {
    let jsonData = {
      id_curso_matricula:
        this.form.get('curso_origen')!.value?.id_curso_matricula,
      id_evaluacion: 0
    };

    this._materiaService
      .getAllActiveMatClassEvalCourse(jsonData)
      .subscribe((requestResponse: any) => {
        if (requestResponse?.error) {
          Swal.fire({
            icon: 'error',
            title: this.translate.instant(requestResponse?.title),
            text: this.translate.instant(requestResponse?.message),
            confirmButtonText: this.translate.instant('ACEPTAR')
          });
          return;
        }

        if (!requestResponse?.error) {
          const rows = requestResponse?.data ?? [];
          this.dataSource = new MatTableDataSource(
            rows.map((r) => ({ ...r, selector: true }))
          );
          this.cd.markForCheck();
        }
      });
  }

  save() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const jsonData = this.dataSource.data.filter((r) => r.selector);
    jsonData.forEach(
      (r) =>
        (r.id_curso_matricula_destino =
          this.form.get('curso_destino')!.value?.id_curso_matricula)
    );

    if (jsonData.length === 0) {
      Swal.fire({
        title: this.translate.instant('ERROR'),
        text: this.translate.instant('SELECCIONA_ALMENOS_UNA_MATERIA'),
        icon: 'error'
      });
      return;
    }

    Swal.fire({
      icon: 'question',
      title: this.translate.instant('DESEA_CONTINUAR'),
      showCancelButton: true,
      confirmButtonText: this.translate.instant('ACEPTAR'),
      cancelButtonText: this.translate.instant('VOLVER')
    }).then((result) => {
      if (result.isConfirmed) {
        this._materiaService
          .copyMateriasToCourse(jsonData)
          .subscribe((requestResponse: any) => {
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

            this.dialogRef.close();
          });
      }
    });
  }

  get displayedColumns(): string[] {
    return this.columns.filter((c) => c.visible).map((c) => c.property);
  }

  isAllSelected(): boolean {
    if (this.dataSource && this.dataSource.data) {
      const data = this.dataSource.data || [];
      return data.length > 0 && data.every((r) => !!r.selector);
    }
    return false;
  }

  isIndeterminate(): boolean {
    if (this.dataSource && this.dataSource.data) {
      const data = this.dataSource.data || [];
      const sel = data.filter((r) => !!r.selector).length;
      return sel > 0 && sel < data.length;
    }
    return false;
  }

  toggleAll(checked: boolean) {
    if (this.dataSource && this.dataSource.data) {
      this.dataSource.data = this.dataSource.data.map((r) => ({
        ...r,
        selector: checked
      }));
    }
  }
}
