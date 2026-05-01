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
import { FranjaService } from 'src/app/services/api/franja.service';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';

@Component({
  selector: 'create-update-franja',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [FranjaService],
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
    MatSlideToggleModule
  ],
  templateUrl: './create-update-franja.component.html',
  styleUrls: ['./create-update-franja.component.scss']
})
export class CreateUpdateFranjaComponent implements OnInit {
  form: FormGroup;
  mode: 'create' | 'update' = 'create';

  constructor(
    @Inject(MAT_DIALOG_DATA) public data: any,
    private dialogRef: MatDialogRef<CreateUpdateFranjaComponent>,
    private fb: FormBuilder,
    private _franjaService: FranjaService,
    public translate: TranslateService
  ) {
    this.mode = data?.mode || 'create';
    this.form = this.fb.group({
      id_horario: null,
      desde: [this.data.desde, Validators.required],
      hasta: [this.data.hasta, Validators.required],
      horario_verano: [this.data.horario_verano || false],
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

    const franjaData = this.form.value;

    if (this.mode === 'create') {
      this._franjaService
        .existsCodigoFranja(franjaData)
        .subscribe((requestResponse: any) => {
          if (requestResponse?.data?.exists) {
            Swal.fire({
              icon: 'warning',
              title: this.translate.instant('AVISO'),
              text: this.translate.instant('FRANJA_YA_EXISTE'),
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
              this.insertFranja(franjaData);
            }
          });
        });
    } else if (this.mode === 'update') {
      this._franjaService
        .existsFranja(franjaData)
        .subscribe((requestResponse: any) => {
          if (requestResponse?.data?.exists) {
            Swal.fire({
              icon: 'warning',
              title: this.translate.instant('AVISO'),
              text: this.translate.instant('FRANJA_YA_EXISTE'),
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
              this.updateFranja(franjaData);
            }
          });
        });
    }
  }

  insertFranja(franjaData: any) {
    this._franjaService.insertFranja(franjaData).subscribe((res: any) => {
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
      this.dialogRef.close(franjaData);
    });
  }

  updateFranja(franjaData: any) {
    this._franjaService.updateFranja(franjaData).subscribe((res: any) => {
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
      this.dialogRef.close(franjaData);
    });
  }
}
