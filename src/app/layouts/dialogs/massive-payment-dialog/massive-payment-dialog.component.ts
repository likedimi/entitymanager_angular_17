import { Component, Inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  FormBuilder,
  ReactiveFormsModule,
  Validators,
  UntypedFormGroup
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
import { MatCheckboxModule } from '@angular/material/checkbox';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'vex-massive-payment-dialog',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatIconModule,
    MatCheckboxModule,
    TranslateModule
  ],
  template: `
    <h2 mat-dialog-title>{{ 'PAGO_MASIVO' | translate }}</h2>
    <mat-dialog-content>
      <form [formGroup]="form">
        <h3 class="mt-0">{{ 'MENSUALIDAD_A_PAGAR' | translate }}</h3>
        <div class="grid grid-cols-3 gap-4 mb-4">
          <div *ngFor="let mes of meses; let i = index">
            <mat-checkbox
              [formControlName]="getMesControlName(i)"
              [disabled]="
                data.pagos[i].pagado == 'true' || data.pagos[i].qtt_pagada > 0
              ">
              {{ mes | translate }}
            </mat-checkbox>
          </div>
        </div>

        <mat-form-field class="w-full" appearance="outline">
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
export class MassivePaymentDialogComponent implements OnInit {
  form: UntypedFormGroup = this.fb.group({
    cantidad: [null, [Validators.required, Validators.min(0.01)]],
    observaciones: ['']
  });

  meses = [
    'ENERO',
    'FEBRERO',
    'MARZO',
    'ABRIL',
    'MAYO',
    'JUNIO',
    'JULIO',
    'AGOSTO',
    'SEPTIEMBRE',
    'OCTUBRE',
    'NOVIEMBRE',
    'DICIEMBRE'
  ];

  constructor(
    private fb: FormBuilder,
    private dialogRef: MatDialogRef<MassivePaymentDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any
  ) {}

  ngOnInit() {
    // Add checkboxes dynamically
    this.meses.forEach((_, i) => {
      const isPaid =
        this.data.pagos[i].pagado == 'true' ||
        this.data.pagos[i].qtt_pagada > 0;
      this.form.addControl(
        'mes' + i,
        this.fb.control({
          value: isPaid,
          disabled: isPaid
        })
      );
    });

    // No establecer valor por defecto, dejar el input vacío
  }

  getMesControlName(index: number) {
    return 'mes' + index;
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
