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
import { PersonaSelectorComponent } from '../../reusables/persona-selector/persona-selector.component';
import { PersonaService } from 'src/app/services/api/persona.service';

/**
 * By Likedimi-Team. All rights reserved. [2024]
 * =============================================
 * This dialog component facilitates the selection of a person (persona) using an autocomplete dropdown.
 * It leverages the `PersonaSelectorComponent` for the dropdown, which is a reusable component within the project.
 * 
 * Features:
 * - Provides an interface for selecting a person.
 * - Validates the selection before allowing the dialog to close.
 * - Handles active/inactive person filtering based on input data.
 * - Uses various Angular Material components to enhance the UI.
 */
@Component({
  selector: 'persona-selector-dialog',
  templateUrl: './persona-selector-dialog.component.html',
  styleUrls: ['./persona-selector-dialog.component.scss'],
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
    PersonaSelectorComponent
  ],
  providers: [
    PersonaService
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PersonaSelectorDialogComponent implements OnInit {

  onlyactivepersonas = this.data.onlyactivepersonas;

  form = this.fb.group({
    persona: [this.data?.persona || '', Validators.required]
  });

  constructor(
    public dialogRef: MatDialogRef<PersonaSelectorDialogComponent>,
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
   * Handles the selection of a person from the dropdown.
   * Updates the form control value and triggers change detection.
   * 
   * @param persona - The selected person object.
   */
  onPersonaSeleccionada(persona: any) {
    const control = this.form.get('persona');
    if (control?.value !== persona) {
      control?.setValue(persona, { emitEvent: false });
      this.cd.markForCheck();
    }
  }

  /**
   * Saves the selected person and closes the dialog.
   * Validates the form and ensures a person is selected before closing.
   */
  save(): void {
    if (this.form.invalid || !this.form.get('persona')?.value) {
      this.form.markAllAsTouched();
      this.cd.markForCheck();
      return;
    }
  
    const selectedPersona = this.form.get('persona')?.value;
    if (selectedPersona && selectedPersona.id_persona) {
      this.dialogRef.close(selectedPersona.id_persona); 
      this.cd.markForCheck();
    }
  }
}
