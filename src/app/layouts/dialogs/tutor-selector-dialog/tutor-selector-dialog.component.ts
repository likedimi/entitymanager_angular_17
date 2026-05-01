import { Component, OnInit, Inject, ChangeDetectorRef, ChangeDetectionStrategy } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { ConfigService } from 'src/app/services/other/config.service';
import { TutorService } from 'src/app/services/api/tutor.service';
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatDividerModule } from '@angular/material/divider';
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { TutorSelectorComponent } from 'src/app/layouts/reusables/tutor-selector/tutor-selector.component';
import { MatButtonModule } from '@angular/material/button';

/**
 * By Likedimi-Team. All rights reserved. [2024]
 * =============================================
 * This dialog component facilitates the selection of a tutor using an autocomplete dropdown.
 * It leverages the `TutorSelectorComponent` for the dropdown, which is a reusable component within the project.
 * 
 * Features:
 * - Provides an interface for selecting a tutor.
 * - Validates the selection before allowing the dialog to close.
 * - Handles active/inactive tutor filtering based on input data.
 * - Uses various Angular Material components to enhance the UI.
 */
@Component({
  selector: 'app-tutor-selector-dialog',
  templateUrl: './tutor-selector-dialog.component.html',
  styleUrls: ['./tutor-selector-dialog.component.scss'],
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
    TutorSelectorComponent
  ],
  providers: [
    TutorService
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TutorSelectorDialogComponent implements OnInit {

  onlyactivetutors = this.data.onlyactivetutors;

  form = this.fb.group({
    tutor: [this.data?.tutor || '', Validators.required]
  });

  constructor(
    public dialogRef: MatDialogRef<TutorSelectorDialogComponent>,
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
   * Handles the selection of a tutor from the dropdown.
   * Updates the form control value and triggers change detection.
   * 
   * @param tutor - The selected tutor object.
   */
  onTutorSeleccionado(tutor: any) {
    const control = this.form.get('tutor');
    if (control?.value !== tutor) {
      control?.setValue(tutor, { emitEvent: false });
      this.cd.markForCheck();
    }
  }

  /**
   * Saves the selected tutor and closes the dialog.
   * Validates the form and ensures a tutor is selected before closing.
   */
  save(): void {
    if (this.form.invalid || !this.form.get('tutor')?.value) {
      this.form.markAllAsTouched();
      this.cd.markForCheck();
      return;
    }
  
    const selectedTutor = this.form.get('tutor')?.value;
    if (selectedTutor && selectedTutor.id_tutor) {
      this.dialogRef.close(selectedTutor.id_tutor); 
      this.cd.markForCheck();
    }
  }
}
