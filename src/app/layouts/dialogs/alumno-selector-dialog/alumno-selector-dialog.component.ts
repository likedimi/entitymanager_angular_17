import { Component, OnInit, Inject, ChangeDetectorRef, ChangeDetectionStrategy } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { ConfigService } from 'src/app/services/other/config.service';
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatDividerModule } from '@angular/material/divider';
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { AlumnoSelectorComponent } from '../../reusables/alumno-selector/alumno-selector.component';
import { AlumnoService } from 'src/app/services/api/alumno.service';

/**
 * By Likedimi-Team. All rights reserved. [2024]
 * =============================================
 * This dialog component facilitates the selection of a student (alumno) using an autocomplete dropdown.
 * It leverages the `AlumnoSelectorComponent` for the dropdown, which is a reusable component within the project.
 * 
 * Features:
 * - Provides an interface for selecting a student.
 * - Validates the selection before allowing the dialog to close.
 * - Handles active/inactive student filtering based on input data.
 * - Uses various Angular Material components to enhance the UI.
 */
@Component({
  selector: 'alumno-selector-dialog',
  templateUrl: './alumno-selector-dialog.component.html',
  styleUrls: ['./alumno-selector-dialog.component.scss'],
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    TranslateModule,
    MatFormFieldModule,
    MatInputModule,
    MatDividerModule,
    MatAutocompleteModule,
    MatDialogModule,
    MatIconModule,
    MatButtonModule,
    AlumnoSelectorComponent
  ],
  providers: [
    AlumnoService
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AlumnoSelectorDialogComponent implements OnInit {

  onlyactivealumnos = this.data.onlyactivealumnos;

  form = this.fb.group({
    alumno: [this.data?.alumno || '', Validators.required]
  });

  constructor(
    public dialogRef: MatDialogRef<AlumnoSelectorDialogComponent>,
    protected _configService: ConfigService,
    private cd: ChangeDetectorRef,
    private fb: FormBuilder,
    @Inject(MAT_DIALOG_DATA) public data: any, 
  ) { }

  ngOnInit(): void {
    // This method is called upon component initialization.
    // It currently does not perform any operations.
  }

  /**
   * Handles the selection of a student from the dropdown.
   * Updates the form control value and triggers change detection.
   * 
   * @param alumno - The selected student object.
   */
  onAlumnoSeleccionado(alumno: any) {
    const control = this.form.get('alumno');
    if (control?.value !== alumno) {
      control?.setValue(alumno, { emitEvent: false });
      this.cd.markForCheck();
    }
  }

  /**
   * Saves the selected student and closes the dialog.
   * Validates the form and ensures a student is selected before closing.
   */
  save(): void {
    if (this.form.invalid || !this.form.get('alumno')?.value) {
      this.form.markAllAsTouched();
      this.cd.markForCheck();
      return;
    }
  
    const selectedAlumno = this.form.get('alumno')?.value;
    if (selectedAlumno && selectedAlumno.id_alumno) {
      this.dialogRef.close(selectedAlumno.id_alumno); 
      this.cd.markForCheck();
    }
  }
}
