import { Component, OnInit, Input, Output, EventEmitter, ChangeDetectionStrategy, ChangeDetectorRef, forwardRef } from '@angular/core';
import { FormControl, NG_VALUE_ACCESSOR, ReactiveFormsModule, Validators } from '@angular/forms';
import { Observable } from 'rxjs';
import { map, startWith } from 'rxjs/operators';
import { CommonModule } from '@angular/common';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { MatInputModule } from '@angular/material/input';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'transaction-selector',
  templateUrl: './transactions-selector.component.html',
  styleUrls: ['./transactions-selector.component.scss'],
  standalone: true,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => TransactionsSelectorComponent),
      multi: true
    }
  ],
  imports: [
    CommonModule,
    ReactiveFormsModule,
    TranslateModule,
    MatFormFieldModule,
    MatInputModule,
    MatAutocompleteModule,
    MatIconModule
  ],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class TransactionsSelectorComponent implements OnInit {

  @Input() required: boolean = false; // Determines if the field is required
  @Output() transaccionSeleccionada = new EventEmitter<any>(); // Emits the selected transaccion

  transaccionCtrl = new FormControl({ id_trans: 0, trans: '' });
  filteredTransacciones$: Observable<any[]>;
 
  public trans: any[] = [
    { id_trans: 'todos', trans: this.translate.instant("TODAS") },
    { id_trans: 'insert', trans: this.translate.instant("ALTA") },
    { id_trans: 'update', trans: this.translate.instant("MODIFICACION") }
  ];

  private onChange = (transaccion: any) => {};
  private onTouched = () => {};

  constructor(
    private cd: ChangeDetectorRef,
    private translate: TranslateService
  ) {}

  ngOnInit(): void {
    if (this.required) {
      this.transaccionCtrl.setValidators([Validators.required]);
    }

    this.filteredTransacciones$ = this.transaccionCtrl.valueChanges.pipe(
      startWith(''),
      map((value: any) => typeof value === 'string' ? value : value?.trans),
      map(trans => this.filterTransacciones(trans))
    );

    this.transaccionCtrl.valueChanges.subscribe((value: any) => {
      if (typeof value === 'object' && value?.trans !== undefined) {
        this.transaccionSeleccionada.emit(value);
      } else if (typeof value === 'string' && value.trim() === '') {
        this.transaccionCtrl.setValue(null, { emitEvent: false });
        this.transaccionSeleccionada.emit(null);
      }
    });
  }

  filterTransacciones(trans: string): any[] {
    if (!trans) return this.trans;
    return this.trans.filter(transaccion =>
      transaccion.trans.toLowerCase().includes(trans.toLowerCase())
    );
  }

  displayTransaccion(transaccion?: any): string {
    return transaccion ? transaccion.trans : '';
  }

  writeValue(transaccion: any): void {
    this.transaccionCtrl.setValue(transaccion, { emitEvent: false });
    this.cd.markForCheck();
  }

  registerOnChange(fn: any): void {
    this.onChange = fn;
    this.cd.markForCheck();
  }

  registerOnTouched(fn: any): void {
    this.onTouched = fn;
    this.cd.markForCheck();
  }

  markAsTouched(): void {
    this.transaccionCtrl.markAsTouched();
    this.onTouched();
    this.cd.markForCheck();
  }

  setDisabledState?(isDisabled: boolean): void {
    if (isDisabled) {
      this.transaccionCtrl.disable();
    } else {
      this.transaccionCtrl.enable();
    }
    this.cd.markForCheck();
  }
}
