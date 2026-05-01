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
import { SalaService } from 'src/app/services/api/sala.service';

@Component({
  selector: 'create-update-sala',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [SalaService],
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
  templateUrl: './create-update-sala.component.html',
  styleUrls: ['./create-update-sala.component.scss']
})
export class CreateUpdateSalaComponent implements OnInit {
  form: FormGroup;
  mode: 'create' | 'update' = 'create';

  constructor(
    @Inject(MAT_DIALOG_DATA) public data: any,
    private dialogRef: MatDialogRef<CreateUpdateSalaComponent>,
    private fb: FormBuilder,
    private _salaService: SalaService,
    public translate: TranslateService
  ) {
    this.mode = data?.mode || 'create';
    this.form = this.fb.group({
      id_sala: '',
      codigo: [this.data.codigo, Validators.required],
      capacidad: [
        this.data.capacidad,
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

    const salaData = this.form.value;

    if (this.mode === 'create') {
      this._salaService
        .existsCodigoSala(salaData)
        .subscribe((requestResponse: any) => {
          if (requestResponse?.data?.exists) {
            Swal.fire({
              icon: 'warning',
              title: this.translate.instant('AVISO'),
              text: this.translate.instant('SALA_YA_EXISTE'),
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
              this.insertSala(salaData);
            }
          });
        });
    } else if (this.mode === 'update') {
      this._salaService
        .existsSala(salaData)
        .subscribe((requestResponse: any) => {
          if (requestResponse?.data?.exists) {
            Swal.fire({
              icon: 'warning',
              title: this.translate.instant('AVISO'),
              text: this.translate.instant('CODIGO_SALA_YA_EXISTE'),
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
              this.updateSala(salaData);
            }
          });
        });
    }
  }

  insertSala(salaData: any) {
    this._salaService.insertSala(salaData).subscribe((res: any) => {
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
      this.dialogRef.close(salaData);
    });
  }

  updateSala(salaData: any) {
    this._salaService.updateSala(salaData).subscribe((res: any) => {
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
      this.dialogRef.close(salaData);
    });
  }
}
