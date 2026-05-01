import { Component, Inject, OnInit, ChangeDetectorRef } from '@angular/core';
import { FormBuilder, Validators, ReactiveFormsModule } from '@angular/forms';
import {
  MatDialogRef,
  MAT_DIALOG_DATA,
  MatDialogModule
} from '@angular/material/dialog';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatDividerModule } from '@angular/material/divider';
import { MatIconModule } from '@angular/material/icon';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import Swal from 'sweetalert2';
import { InfraccionService } from 'src/app/services/api/infraccion.service';
import { request } from 'http';

@Component({
  selector: 'text-filler',
  standalone: true,
  providers: [InfraccionService],
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatDividerModule,
    MatIconModule,
    TranslateModule
  ],
  templateUrl: './text-filler-dialog.component.html'
})
export class TextFillerDialogComponent implements OnInit {
  form = this.fb.group({
    texto: [null, Validators.required]
  });

  constructor(
    public dialogRef: MatDialogRef<TextFillerDialogComponent>,
    private fb: FormBuilder,
    private cd: ChangeDetectorRef,
    private translate: TranslateService,
    private _infraccionService: InfraccionService,
    @Inject(MAT_DIALOG_DATA) public data: any
  ) {}

  ngOnInit(): void {
    this.form.get('texto')?.setValue(this.data?.observaciones || '');
  }

  getImageUrl(): string {
    return this.data?.foto
      ? `/assets/img/avatars/${this.data.foto}`
      : '/assets/img/avatars/profile_alt.png';
  }

  setImageOnError(event: any): void {
    event.target.src = '/assets/img/avatars/profile_alt.png';
    this.cd.markForCheck();
  }

  saveData(): Promise<void> {
    if (!this.form.valid) {
      this.form.markAllAsTouched();
      return;
    }

    Swal.fire({
      icon: 'question',
      title: this.translate.instant('DESEA_CONTINUAR'),
      showConfirmButton: true,
      showCancelButton: true
    }).then((result) => {
      if (result.isConfirmed) {
        switch (this.data.optionToExecute) {
          case 'reportarobservacionalumno':
            const jsonData = {
              ...this.data,
              observaciones: this.form.get('texto')!.value
            };

            this._infraccionService
              .insertOrUpdateInfringement(jsonData)
              .subscribe((requestResponse: any) => {
                if (requestResponse.error) {
                  Swal.fire({
                    icon: 'error',
                    title: this.translate.instant(requestResponse?.title),
                    text: this.translate.instant(requestResponse?.message),
                    showConfirmButton: true
                  });
                  this.dialogRef.close(jsonData);
                  return;
                }

                Swal.fire({
                  icon: 'success',
                  title: this.translate.instant(requestResponse?.title),
                  text: this.translate.instant(requestResponse?.message),
                  timer: 1200
                });

                this.dialogRef.close(jsonData);
              });

            break;

          default:
            this.dialogRef.close(null);
            break;
        }
      }
    });
  }
}
