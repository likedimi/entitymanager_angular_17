import { ChangeDetectionStrategy, Component, Inject } from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';
import {
  MatDialogRef,
  MAT_DIALOG_DATA,
  MatDialogModule
} from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatIconModule } from '@angular/material/icon';
import { MatDividerModule } from '@angular/material/divider';
import { TranslateModule } from '@ngx-translate/core';
import { CommonModule } from '@angular/common';
import { ClaseSelectorComponent } from '../../../reusables/clase-selector/clase-selector.component';

export interface CambioClaseDialogAlumnoInfo {
  nombre?: string;
  num_alumno?: string;
  dni?: string;
  claseActual?: string;
  foto?: string;
}

export interface CambioClaseDialogData {
  clases: Array<{ id_clase: number; codigo_clase: string }>;
  alumno?: CambioClaseDialogAlumnoInfo;
}

@Component({
  selector: 'vex-cambio-clase-dialog',
  standalone: true,
  templateUrl: './cambio-clase-dialog.component.html',
  styleUrls: ['./cambio-clase-dialog.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatButtonModule,
    MatFormFieldModule,
    MatSelectModule,
    MatIconModule,
    MatDividerModule,
    TranslateModule,
    ClaseSelectorComponent
  ]
})
export class CambioClaseDialogComponent {
  form: FormGroup;
  defaultAvatar = '/assets/img/avatars/profile_alt.png';

  constructor(
    private dialogRef: MatDialogRef<CambioClaseDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: CambioClaseDialogData,
    private fb: FormBuilder
  ) {
    this.form = this.fb.group({
      id_clase: [null, Validators.required]
    });
  }

  onImageError(event: Event): void {
    (event.target as HTMLImageElement).src = this.defaultAvatar;
  }

  close(): void {
    this.dialogRef.close(null);
  }

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const selectedValue = this.form.value.id_clase;
    const normalizedId =
      selectedValue && typeof selectedValue === 'object'
        ? selectedValue.id_clase
        : selectedValue;

    this.dialogRef.close(normalizedId);
  }

  onClaseSelected(id_clase: number | null): void {
    const control = this.form.get('id_clase');
    if (!control) {
      return;
    }

    if (!id_clase) {
      control.setValue(null);
      control.markAsTouched();
      return;
    }

    control.setValue(id_clase);
  }
}
