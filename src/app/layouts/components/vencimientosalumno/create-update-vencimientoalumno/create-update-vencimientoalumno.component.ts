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
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import Swal from 'sweetalert2';
import { VencimientoService } from 'src/app/services/api/vencimiento.service';
import { Subject } from 'rxjs';
import { CursoSelectorComponent } from 'src/app/layouts/reusables/curso-selector/curso-selector.component';
import { NumHijosSelectorComponent } from 'src/app/layouts/reusables/num-hijos-selector/num-hijos-selector.component';

@Component({
  selector: 'create-update-vencimientoalumno',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [VencimientoService],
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
    MatDatepickerModule,
    MatNativeDateModule,
    TranslateModule,
    CursoSelectorComponent,
    NumHijosSelectorComponent,
    CurrencySymbolPipe
  ],
  templateUrl: './create-update-vencimientoalumno.component.html',
  styleUrls: ['./create-update-vencimientoalumno.component.scss']
})
export class CreateUpdateVencimientoAlumnoComponent
  implements OnInit, OnDestroy
{
  form: FormGroup;
  mode: 'create' | 'update' = 'create';
  private _onDestroy = new Subject<void>();

  constructor(
    @Inject(MAT_DIALOG_DATA) public data: any,
    private dialogRef: MatDialogRef<CreateUpdateVencimientoAlumnoComponent>,
    private fb: FormBuilder,
    private _vencimientoService: VencimientoService,
    public translate: TranslateService,
    private cd: ChangeDetectorRef
  ) {
    this.mode = data?.mode || 'create';
    this.form = this.fb.group({
      id_vencimiento: [this.data?.id_vencimiento || 0],
      id_tipopersona: [this.data?.id_tipopersona || 2],
      id_curso_matricula: [
        this.data?.id_curso_matricula || null,
        Validators.required
      ],
      num_hijos: [this.data?.num_hijos || null, Validators.required],
      qtt_vencimiento_socio: [
        this.data?.qtt_vencimiento_socio || null,
        [Validators.required, Validators.min(0)]
      ],
      qtt_vencimiento: [
        this.data?.qtt_vencimiento || null,
        [Validators.required, Validators.min(0)]
      ],
      fecha_fin: [this.data?.fecha_fin || null, Validators.required],
      margen: [this.data?.margen || 0, [Validators.required, Validators.min(0)]]
    });
  }

  ngOnInit(): void {
    if (this.mode === 'update') {
      this.form.patchValue({
        ...this.data,
        fecha_fin: this.parseDate(this.data?.fecha_fin)
      });
      this.form.get('id_curso_matricula')?.disable();
      this.form.get('num_hijos')?.disable();
    }
  }

  private parseDate(date: any): Date | null {
    if (!date) return null;

    if (typeof date === 'string' && date.includes('/')) {
      const [day, month, year] = date
        .split('/')
        .map((value: string) => Number(value));
      if (!isNaN(day) && !isNaN(month) && !isNaN(year)) {
        return new Date(year, month - 1, day);
      }
    }

    const parsedDate = new Date(date);
    return isNaN(parsedDate.getTime()) ? null : parsedDate;
  }

  private formatDate(date: any): string {
    if (!date) return '';

    if (typeof date === 'string') {
      // Si ya está en formato DD/MM/YYYY, devolverlo
      if (date.match(/^\d{2}\/\d{2}\/\d{4}$/)) {
        return date;
      }
    }

    const d = new Date(date);
    const day = ('0' + d.getDate()).slice(-2);
    const month = ('0' + (d.getMonth() + 1)).slice(-2);
    const year = d.getFullYear();
    return `${day}/${month}/${year}`;
  }

  save(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const vencimientoData = {
      ...this.form.getRawValue(),
      id_curso_matricula:
        this.mode === 'update'
          ? this.data.id_curso_matricula
          : this.form.get('id_curso_matricula')?.value?.id_curso_matricula,
      num_hijos:
        this.mode === 'update'
          ? this.data.num_hijos
          : this.form.get('num_hijos')?.value?.codigo,
      fecha_fin: this.formatDate(this.form.getRawValue().fecha_fin)
    };

    if (this.mode === 'create') {
      this.insertVencimiento(vencimientoData);
    } else if (this.mode === 'update') {
      this.updateVencimiento(vencimientoData);
    }
  }

  insertVencimiento(vencimientoData: any): void {
    Swal.fire({
      icon: 'question',
      title: this.translate.instant('DESEA_CONTINUAR'),
      showConfirmButton: true,
      showCancelButton: true,
      confirmButtonText: this.translate.instant('ACEPTAR'),
      cancelButtonText: this.translate.instant('VOLVER')
    }).then((result) => {
      if (result.isConfirmed) {
        this._vencimientoService
          .insertVencimiento(vencimientoData)
          .subscribe((res: any) => {
            if (res?.error) {
              if (res?.data?.exists) {
                Swal.fire({
                  icon: 'warning',
                  title: this.translate.instant('AVISO'),
                  text: this.translate.instant('VENCIMIENTO_YA_EXISTE'),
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
            this.dialogRef.close(vencimientoData);
          });
      }
    });
  }

  updateVencimiento(vencimientoData: any): void {
    Swal.fire({
      icon: 'question',
      title: this.translate.instant('DESEA_CONTINUAR'),
      showConfirmButton: true,
      showCancelButton: true,
      confirmButtonText: this.translate.instant('ACEPTAR'),
      cancelButtonText: this.translate.instant('VOLVER')
    }).then((result) => {
      if (result.isConfirmed) {
        this._vencimientoService
          .updateVencimiento(vencimientoData)
          .subscribe((res: any) => {
            if (res?.error) {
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

            Swal.fire({
              icon: 'success',
              title: this.translate.instant(res?.title || 'DATOS_GUARDADOS'),
              text: this.translate.instant(
                res?.message || 'DATOS_GUARDADOS_CORRECTAMENTE'
              ),
              showConfirmButton: false,
              timer: 1200
            });
            this.dialogRef.close(vencimientoData);
          });
      }
    });
  }

  ngOnDestroy(): void {
    this._onDestroy.next();
    this._onDestroy.complete();
  }
}
