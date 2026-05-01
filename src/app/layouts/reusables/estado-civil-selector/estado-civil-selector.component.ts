import {
  Component,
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

@Component({
  selector: 'estado-civil-selector',
  templateUrl: './estado-civil-selector.component.html',
  styleUrls: ['./estado-civil-selector.component.scss'],
  standalone: true,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => EstadoCivilSelectorComponent),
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
export class EstadoCivilSelectorComponent {
  @Input() required: boolean = false;

  @Input() set estadoASeleccionar(value: any) {
    if (this.estados.length) {
      const match = this.estados.find((e) => e.id === value);
      if (match) {
        this.estadoCtrl.setValue(match);
        this.cd.markForCheck();
      } else {
        this.pendingValue = value;
      }
    } else {
      this.pendingValue = value;
    }
  }

  @Output() selected = new EventEmitter<any>();
  @Output() loaded = new EventEmitter<void>();

  estadoCtrl = new FormControl({ id: 0, codigo: '' });
  estados: any[] = [];
  filteredEstados$: Observable<any[]>;

  private onChange = (estado: any) => {};
  private onTouched = () => {};
  private pendingValue: any = null;

  constructor(
    private cd: ChangeDetectorRef,
    private translate: TranslateService
  ) {
    this.estados = [
      { id: 0, codigo: this.translate.instant('CASADO_A') },
      { id: 1, codigo: this.translate.instant('SOLTERO_A') }
    ];

    this.filteredEstados$ = this.estadoCtrl.valueChanges.pipe(
      startWith(''),
      map((value: any) => (typeof value === 'string' ? value : value?.codigo)),
      map((codigo) => this.filterEstados(codigo))
    );

    this.estadoCtrl.valueChanges.subscribe((value: any) => {
      if (typeof value === 'object' && value?.codigo !== null) {
        this.onChange(value);
        this.onTouched();
      } else if (typeof value === 'string' && !value.trim()) {
        this.estadoCtrl.setValue(null, { emitEvent: false });
        this.onChange(null);
        this.onTouched();
      }
    });

    setTimeout(() => {
      if (this.pendingValue !== null) {
        const match = this.estados.find((e) => e.id === this.pendingValue);
        if (match) {
          this.estadoCtrl.setValue(match);
        }
      }
      this.loaded.emit();
      this.cd.markForCheck();
    });
  }

  onEstadoSelected(value: number) {
    this.selected.emit(value);
  }

  filterEstados(codigo: string): any[] {
    if (!codigo) return this.estados;
    return this.estados.filter((estado) =>
      estado.codigo.toLowerCase().includes(codigo.toLowerCase())
    );
  }

  displayEstado(estado?: any): string {
    return estado ? estado.codigo : '';
  }

  writeValue(estado: any): void {
    this.estadoCtrl.setValue(estado, { emitEvent: false });
    this.cd.markForCheck();
  }

  registerOnChange(fn: any): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: any): void {
    this.onTouched = fn;
  }

  setDisabledState?(isDisabled: boolean): void {
    if (isDisabled) {
      this.estadoCtrl.disable();
    } else {
      this.estadoCtrl.enable();
    }
    this.cd.markForCheck();
  }

  markAsTouched(): void {
    this.estadoCtrl.markAsTouched();
    this.onTouched();
    this.cd.markForCheck();
  }
}
