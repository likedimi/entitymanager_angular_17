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
import { MatDividerModule } from '@angular/material/divider';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import Swal from 'sweetalert2';
import { NivelService } from 'src/app/services/api/nivel.service';

@Component({
  selector: 'create-update-nivel',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [NivelService],
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatIconModule,
    MatDividerModule,
    TranslateModule
  ],
  templateUrl: './create-update-nivel.component.html',
  styleUrls: ['./create-update-nivel.component.scss']
})
export class CreateUpdateNivelComponent implements OnInit {
  form: FormGroup;
  mode: 'create' | 'update' = 'create';

  constructor(
    @Inject(MAT_DIALOG_DATA) public data: any,
    private dialogRef: MatDialogRef<CreateUpdateNivelComponent>,
    private fb: FormBuilder,
    private _nivelService: NivelService,
    public translate: TranslateService
  ) {
    this.mode = data?.mode || 'create';
    this.form = this.fb.group({
      id_nivel: '',
      codigo: [this.data.codigo, Validators.required],
      orden: [
        this.data.orden,
        [Validators.required, Validators.pattern('^[0-9]+$')]
      ],
      activo: 1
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

    const nivelData = this.form.value;

    if (this.mode === 'create') {
      this._nivelService
        .existsCodigoNivel(nivelData)
        .subscribe((requestResponse: any) => {
          if (requestResponse?.data?.exists) {
            Swal.fire({
              icon: 'warning',
              title: this.translate.instant('AVISO'),
              text: this.translate.instant('ORDEN_CODIGO_NIVEL_YA_EXISTE'),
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
              this.insertNivel(nivelData);
            }
          });
        });
    } else if (this.mode === 'update') {
      this._nivelService
        .existsNivel(nivelData)
        .subscribe((requestResponse: any) => {
          if (requestResponse?.data?.exists) {
            Swal.fire({
              icon: 'warning',
              title: this.translate.instant('AVISO'),
              text: this.translate.instant('ORDEN_CODIGO_NIVEL_YA_EXISTE'),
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
              this.updateNivel(nivelData);
            }
          });
        });
    }
  }

  insertNivel(nivelData: any) {
    this._nivelService.insertNivel(nivelData).subscribe((res: any) => {
      if (res?.error) {
        Swal.fire({
          icon: 'error',
          title: this.translate.instant(res?.title),
          text: this.translate.instant(res?.message),
          showConfirmButton: true
        });
        return;
      }

      Swal.fire({
        icon: 'success',
        title: this.translate.instant(res?.title),
        text: this.translate.instant(res?.message),
        showConfirmButton: false,
        timer: 1200
      });
      this.dialogRef.close(nivelData);
    });
  }

  updateNivel(nivelData: any) {
    this._nivelService.updateNivel(nivelData).subscribe((res: any) => {
      if (res?.error) {
        Swal.fire({
          icon: 'error',
          title: this.translate.instant(res?.title),
          text: this.translate.instant(res?.message),
          showConfirmButton: true
        });
        return;
      }

      Swal.fire({
        icon: 'success',
        title: this.translate.instant(res?.title),
        text: this.translate.instant(res?.message),
        showConfirmButton: false,
        timer: 1200
      });
      this.dialogRef.close(nivelData);
    });
  }
}
