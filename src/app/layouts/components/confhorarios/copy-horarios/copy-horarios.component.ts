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
import { HorarioCursoService } from 'src/app/services/api/horario-curso.service';
import Swal from 'sweetalert2';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { stagger40ms } from '@vex/animations/stagger.animation';
import { fadeInUp400ms } from '@vex/animations/fade-in-up.animation';
import { MatCheckboxModule } from '@angular/material/checkbox';

@Component({
  selector: 'copy-horarios',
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
  providers: [HorarioCursoService],
  templateUrl: './copy-horarios.component.html',
  styleUrl: './copy-horarios.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class CopyHorariosComponent implements OnInit {
  private readonly destroyRef: DestroyRef = inject(DestroyRef);
  public dataSource!: MatTableDataSource<any>;
  form: FormGroup;

  public columns = [
    {
      label: this.translate.instant('HORARIOS'),
      property: 'horarios',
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
    private _horarioCursoService: HorarioCursoService,
    private cd: ChangeDetectorRef,
    private translate: TranslateService,
    private dialogRef: MatDialogRef<CopyHorariosComponent>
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
    const cursoOrigen = this.form.get('curso_origen')!.value;
    if (!cursoOrigen?.id_curso_matricula) {
      this.dataSource = new MatTableDataSource([]);
      this.cd.markForCheck();
      return;
    }

    let jsonData = {
      id_curso_matricula: cursoOrigen.id_curso_matricula
    };

    this._horarioCursoService
      .getHorariosOfCourse(jsonData)
      .subscribe((requestResponse: any) => {
        if (requestResponse?.error) {
          Swal.fire({
            icon: 'error',
            title: this.translate.instant(requestResponse?.title),
            text: this.translate.instant(requestResponse?.message),
            confirmButtonText: this.translate.instant('ACEPTAR')
          });
          this.dataSource = new MatTableDataSource([]);
          this.cd.markForCheck();
          return;
        }

        if (!requestResponse?.error) {
          const rows = requestResponse?.data ?? [];
          this.dataSource = new MatTableDataSource(
            rows.map((r: any) => ({ ...r, selector: true }))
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

    if (!this.dataSource?.data?.length) {
      Swal.fire({
        title: this.translate.instant('ERROR'),
        text: this.translate.instant('NO_HAY_HORARIOS_PARA_COPIAR'),
        icon: 'error'
      });
      return;
    }

    const horariosSeleccionados = this.dataSource.data.filter(
      (r) => r.selector
    );
    const horariosExcluidos = this.dataSource.data
      .filter((r) => !r.selector)
      .map((r) => r.id_horario_curso);

    if (horariosSeleccionados.length === 0) {
      Swal.fire({
        title: this.translate.instant('ERROR'),
        text: this.translate.instant('SELECCIONA_ALMENOS_UN_HORARIO'),
        icon: 'error'
      });
      return;
    }

    const jsonData = {
      id_curso_origen: this.form.get('curso_origen')!.value?.id_curso_matricula,
      id_curso_destino:
        this.form.get('curso_destino')!.value?.id_curso_matricula,
      horarios_excluidos: horariosExcluidos
    };

    Swal.fire({
      icon: 'question',
      title: this.translate.instant('DESEA_CONTINUAR'),
      showCancelButton: true,
      confirmButtonText: this.translate.instant('ACEPTAR'),
      cancelButtonText: this.translate.instant('VOLVER')
    }).then((result) => {
      if (result.isConfirmed) {
        this._horarioCursoService
          .copyHorariosToCourse(jsonData)
          .subscribe((requestResponse: any) => {
            if (requestResponse?.error) {
              Swal.fire({
                icon: 'error',
                title: this.translate.instant(
                  requestResponse?.title || 'ERROR'
                ),
                text: this.translate.instant(
                  requestResponse?.message || 'ERROR_CONTACT_ADMIN'
                )
              });
              return;
            }

            Swal.fire({
              icon: 'success',
              title: this.translate.instant(
                requestResponse?.title || 'DATOS_GUARDADOS'
              ),
              text: this.translate.instant(
                requestResponse?.message || 'HORARIOS_COPIADOS'
              ),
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
