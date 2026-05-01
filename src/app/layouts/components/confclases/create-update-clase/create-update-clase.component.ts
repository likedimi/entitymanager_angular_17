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
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatDividerModule } from '@angular/material/divider';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { NivelSelectorComponent } from 'src/app/layouts/reusables/nivel-selector/nivel-selector.component';
import { ClaseService } from 'src/app/services/api/clase.service';

@Component({
  selector: 'app-create-update-clase',
  templateUrl: './create-update-clase.component.html',
  styleUrls: ['./create-update-clase.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: true,
  providers: [ClaseService],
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
    NivelSelectorComponent
  ]
})
export class CreateUpdateClaseComponent implements OnInit {
  form: FormGroup;
  mode: 'create' | 'update' = 'create';

  constructor(
    @Inject(MAT_DIALOG_DATA) public data: any,
    private dialogRef: MatDialogRef<CreateUpdateClaseComponent>,
    private fb: FormBuilder,
    private _claseService: ClaseService,
    private translate: TranslateService
  ) {
    this.mode = data?.mode || 'create';

    this.form = this.fb.group({
      id_clase: [data?.id_clase || ''],
      orden: [Validators.required, Validators.pattern('^[0-9]+$')],
      nivel: [null, Validators.required],
      codigo: [data?.codigo || '', Validators.required],
      activo: [data?.activo ?? '1']
    });
  }

  ngOnInit(): void {
    if (this.mode === 'update') {
      this.form.patchValue(
        {
          nivel: this.data.id_nivel,
          id_clase: this.data.id_clase,
          orden: this.data.orden,
          codigo: this.data.codigo,
          activo: this.data.activo ?? '1'
        },
        { emitEvent: false }
      );

      // Si se quiere precargar el selector de nivel
      const matched = this.data?.niveles?.find(
        (n) => n.id_nivel === this.data.id_nivel
      );
      if (matched) {
        this.form.patchValue({ nivel: matched }, { emitEvent: false });
      }
    }
  }

  save(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const claseData = { ...this.form.value };

    if (this.mode === 'create') {
      this._claseService
        .existsCodigoClase(claseData)
        .subscribe((requestResponse: any) => {
          if (requestResponse?.data?.exists) {
            Swal.fire({
              icon: 'warning',
              title: this.translate.instant('AVISO'),
              text: this.translate.instant('CODIGO_NIVEL_O_CLASE_EXISTE'),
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
              this.insertClase(claseData);
            }
          });
        });
    } else if (this.mode === 'update') {
      this._claseService
        .existsClase(claseData)
        .subscribe((requestResponse: any) => {
          if (requestResponse?.data?.exists) {
            Swal.fire({
              icon: 'warning',
              title: this.translate.instant('AVISO'),
              text: this.translate.instant('CODIGO_NIVEL_Y_CLASE_EXISTE'),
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
              this.updateClase(claseData);
            }
          });
        });
    }
  }

  private insertClase(claseData: any) {
    this._claseService
      .insertClase(claseData)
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

        Swal.fire({
          icon: 'success',
          title: this.translate.instant(requestResponse?.title),
          text: this.translate.instant(requestResponse?.message),
          timer: 1200,
          showConfirmButton: false
        });

        this.dialogRef.close(claseData);
      });
  }

  private updateClase(claseData: any) {
    this._claseService
      .updateClase(claseData)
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

        Swal.fire({
          icon: 'success',
          title: this.translate.instant(requestResponse?.title),
          text: this.translate.instant(requestResponse?.message),
          timer: 1200,
          showConfirmButton: false
        });

        this.dialogRef.close(claseData);
      });
  }
}
