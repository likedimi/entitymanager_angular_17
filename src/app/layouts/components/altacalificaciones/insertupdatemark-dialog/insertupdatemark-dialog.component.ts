import {
  Component,
  Inject,
  OnInit,
  ChangeDetectionStrategy
} from '@angular/core';
import { FormBuilder, Validators, ReactiveFormsModule } from '@angular/forms';
import {
  MAT_DIALOG_DATA,
  MatDialogRef,
  MatDialogModule
} from '@angular/material/dialog';
import { CommonModule } from '@angular/common';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatDividerModule } from '@angular/material/divider';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import Swal from 'sweetalert2';

@Component({
  selector: 'insertupdatemark-dialog',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatDividerModule,
    MatDialogModule,
    MatIconModule,
    MatButtonModule,
    TranslateModule
  ],
  templateUrl: './insertupdatemark-dialog.component.html',
  styleUrls: ['./insertupdatemark-dialog.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class InsertupdatemarkDialogComponent {
  form = this.fb.group({
    valor: [null, Validators.required]
  });

  constructor(
    public dialogRef: MatDialogRef<InsertupdatemarkDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any,
    private fb: FormBuilder,
    private translate: TranslateService
  ) {}

  ngOnInit(): void {
    this.form.get('valor')?.setValue(this.data.valor);
  }

  getImageUrl(foto: string): string {
    return foto
      ? `/assets/img/avatars/${foto}`
      : '/assets/img/avatars/profile_alt.png';
  }

  setImageOnError(event: any): void {
    event.target.src = '/assets/img/avatars/profile_alt.png';
  }

  save(): void {
    if (this.form.valid) {
      Swal.fire({
        icon: 'question',
        showConfirmButton: true,
        showCancelButton: true,
        title: this.translate.instant('DESEA_CONTINUAR'),
        confirmButtonText: this.translate.instant('ACEPTAR'),
        cancelButtonText: this.translate.instant('VOLVER'),
        allowOutsideClick: false
      }).then((result) => {
        if (result.isConfirmed) {
          this.dialogRef.close({
            valor: this.form.get('valor')?.value
          });
        }
      });
    } else {
      this.form.markAllAsTouched();
    }
  }
}
