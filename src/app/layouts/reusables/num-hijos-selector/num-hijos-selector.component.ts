import {
  Component,
  OnInit,
  Input,
  Output,
  EventEmitter,
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  forwardRef
} from '@angular/core';
import {
  FormControl,
  NG_VALUE_ACCESSOR,
  ControlValueAccessor,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';
import { Observable } from 'rxjs';
import { map, startWith } from 'rxjs/operators';
import { CommonModule } from '@angular/common';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { MatInputModule } from '@angular/material/input';
import { MatIconModule } from '@angular/material/icon';

/**
 * By Likedimi-Team. All rights reserved. [2024]
 * =============================================
 * This component allows users to select a number of children from a predefined list.
 * It features an input field with autocomplete functionality for filtering options based on user input.
 *
 * Features:
 * - Required validation.
 * - Emits selected number via EventEmitter.
 * - Uses a predefined list of numbers (1-10).
 * - Filters options based on user input.
 *
 * The component supports Angular forms and two-way data binding.
 */
@Component({
  selector: 'num-hijos-selector',
  templateUrl: './num-hijos-selector.component.html',
  styleUrls: ['./num-hijos-selector.component.scss'],
  standalone: true,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => NumHijosSelectorComponent),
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
export class NumHijosSelectorComponent implements OnInit, ControlValueAccessor {
  @Input() required = false;
  @Input() name: string | null = null;

  @Input()
  set numHijosASeleccionar(value: any) {
    if (this.numHijos.length) {
      const match = this.numHijos.find((h) => h.codigo === value);
      if (match) {
        this.numHijosCtrl.setValue(match, { emitEvent: false });
        this.onChange(match);
      }
    } else {
      this.pendingValue = value;
    }
  }

  @Output() loaded = new EventEmitter<void>();
  @Output() selected = new EventEmitter<number>();

  numHijosCtrl = new FormControl<any | null>(null);
  numHijos: any[] = [
    { id: 1, codigo: 1 },
    { id: 2, codigo: 2 },
    { id: 3, codigo: 3 },
    { id: 4, codigo: 4 },
    { id: 5, codigo: 5 },
    { id: 6, codigo: 6 },
    { id: 7, codigo: 7 },
    { id: 8, codigo: 8 },
    { id: 9, codigo: 9 },
    { id: 10, codigo: 10 }
  ];
  filteredNumHijos$!: Observable<any[]>;

  private pendingValue: any = null;
  private onChange: (v: any) => void = () => {};
  private onTouched: () => void = () => {};

  constructor(
    private cd: ChangeDetectorRef,
    private translate: TranslateService
  ) {}

  ngOnInit(): void {
    if (this.required) {
      this.numHijosCtrl.setValidators([Validators.required]);
    }

    this.filteredNumHijos$ = this.numHijosCtrl.valueChanges.pipe(
      startWith(''),
      map((v) => (typeof v === 'string' ? v : v?.codigo?.toString())),
      map((codigo) => this.filterNumHijos(codigo))
    );

    this.numHijosCtrl.valueChanges.subscribe((value) => {
      if (typeof value === 'object' && value?.codigo != null) {
        this.onChange(value);
        this.onTouched();
        this.selected.emit(value.codigo);
      } else if (typeof value === 'string' && !value.trim()) {
        this.numHijosCtrl.setValue(null, { emitEvent: false });
        this.onChange(null);
        this.onTouched();
        this.selected.emit(null);
      }
    });

    this.loaded.emit();
  }

  private filterNumHijos(codigo: string): any[] {
    if (!codigo) return this.numHijos;
    return this.numHijos.filter((h) => h.codigo.toString().includes(codigo));
  }

  displayNumHijos(numHijo?: any): string {
    return numHijo ? numHijo.codigo.toString() : '';
  }

  writeValue(obj: any): void {
    if (obj === null || obj === undefined) {
      this.applySelection(null);
      return;
    }

    this.applySelection(obj);
    this.cd.markForCheck();
  }

  private applySelection(value: any) {
    if (value == null) {
      this.numHijosCtrl.setValue(null, { emitEvent: false });
      this.onChange(null);
      return;
    }

    const codigo = typeof value === 'object' ? value.codigo : value;
    const match = this.numHijos.find((x) => x.codigo === codigo) || null;
    this.numHijosCtrl.setValue(match, { emitEvent: false });
    this.onChange(match);
    this.selected.emit(match?.codigo ?? null);
  }

  registerOnChange(fn: any): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: any): void {
    this.onTouched = fn;
  }

  markAsTouched(): void {
    this.numHijosCtrl.markAsTouched();
    this.onTouched();
    this.cd.markForCheck();
  }

  setDisabledState?(isDisabled: boolean): void {
    isDisabled ? this.numHijosCtrl.disable() : this.numHijosCtrl.enable();
    this.cd.markForCheck();
  }
}
