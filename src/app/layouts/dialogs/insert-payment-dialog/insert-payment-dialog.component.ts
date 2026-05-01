import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import {
  MAT_DIALOG_DATA,
  MatDialogModule,
  MatDialogRef
} from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatIconModule } from '@angular/material/icon';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'vex-insert-payment-dialog',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatIconModule,
    TranslateModule
  ],
  template: `
    <h2 mat-dialog-title>{{ 'NUEVO_PAGO' | translate }}</h2>
    <mat-dialog-content>
      <form [formGroup]="form">
        <mat-form-field class="w-full mt-4" appearance="outline">
          <mat-label>{{ 'CANTIDAD' | translate }}</mat-label>
          <input matInput type="number" formControlName="cantidad" />
        </mat-form-field>

        <mat-form-field class="w-full" appearance="outline">
          <mat-label>{{ 'OBSERVACIONES' | translate }}</mat-label>
          <textarea
            matInput
            formControlName="observaciones"
            rows="4"></textarea>
        </mat-form-field>
      </form>
    </mat-dialog-content>
    <mat-dialog-actions class="flex justify-between">
      <button mat-flat-button mat-dialog-close color="warn" type="button">
        {{ 'VOLVER' | translate }}
      </button>
      <div class="flex gap-2">
        <button
          mat-raised-button
          color="primary"
          (click)="save(2)"
          [disabled]="
            form.invalid || !form.value.cantidad || form.value.cantidad <= 0
          ">
          {{ 'EFECTIVO' | translate }}
        </button>
        <button
          mat-raised-button
          color="accent"
          (click)="save(1)"
          [disabled]="
            form.invalid || !form.value.cantidad || form.value.cantidad <= 0
          ">
          {{ 'PAYPAL' | translate }}
        </button>
      </div>
    </mat-dialog-actions>
  `
})
export class InsertPaymentDialogComponent {
  form = this.fb.group({
    cantidad: [null, [Validators.required, Validators.min(0.01)]],
    observaciones: ['']
  });

  constructor(
    private fb: FormBuilder,
    private dialogRef: MatDialogRef<InsertPaymentDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any
  ) {
    if (data && data.cantidad) {
      this.form.patchValue({ cantidad: data.cantidad });
    }
  }

  save(tipopago: number) {
    if (this.form.valid) {
      const result = {
        ...this.form.value,
        tipopago: tipopago
      };
      this.dialogRef.close(result);
    }
  }
}
