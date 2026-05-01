import {
  Component,
  OnInit,
  Input,
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  forwardRef,
  Output,
  EventEmitter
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
import { NivelService } from 'src/app/services/api/nivel.service';

@Component({
  selector: 'nivel-selector',
  standalone: true,
  templateUrl: './nivel-selector.component.html',
  styleUrl: './nivel-selector.component.scss',
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => NivelSelectorComponent),
      multi: true
    },
    NivelService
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
export class NivelSelectorComponent implements OnInit, ControlValueAccessor {
  private _data: any = null;
  private _optionToExecute: 'onlyactiveniveles' | 'allniveles' | null = null;

  @Input() required = false;
  @Input()
  set data(value: any) {
    this._data = value;
    this.tryExecuteOption();
  }
  get data(): any {
    return this._data;
  }

  @Input()
  set optionToExecute(value: 'onlyactiveniveles' | 'allniveles' | null) {
    this._optionToExecute = value;
    this.tryExecuteOption();
  }

  get optionToExecute(): 'onlyactiveniveles' | 'allniveles' | null {
    return this._optionToExecute!;
  }

  @Input()
  set nivelASeleccionar(value: any) {
    if (this.niveles.length) {
      const match = this.niveles.find((n) => n.id_nivel === value);
      if (match) {
        this.nivelCtrl.setValue(match, { emitEvent: false });
        this.onChange(match);
      }
    } else {
      this.pendingValue = value;
    }
  }

  @Output() loaded = new EventEmitter<void>();
  @Output() selected = new EventEmitter<number>();

  nivelCtrl = new FormControl<any | null>(null);
  public niveles: any[] = [];
  filteredNiveles$!: Observable<any[]>;

  private pendingValue: any = null;
  private onChange: (v: any) => void = () => {};
  private onTouched: () => void = () => {};

  constructor(
    private cd: ChangeDetectorRef,
    private _nivelService: NivelService
  ) {}

  resetData() {
    this._data = null;
    this.niveles = [];
    this.writeValue(null);
    this.loaded.emit();
    this.cd.markForCheck();
  }

  ngOnInit(): void {
    if (this.required) {
      this.nivelCtrl.setValidators([Validators.required]);
    }

    this.filteredNiveles$ = this.nivelCtrl.valueChanges.pipe(
      startWith(''),
      map((v) => (typeof v === 'string' ? v : v?.codigo)),
      map((codigo) => this.filterNiveles(codigo))
    );

    this.nivelCtrl.valueChanges.subscribe((value) => {
      if (typeof value === 'object' && value?.codigo != null) {
        this.onChange(value);
        this.onTouched();
      } else if (typeof value === 'string' && !value.trim()) {
        this.nivelCtrl.setValue(null, { emitEvent: false });
        this.onChange(null);
        this.onTouched();
      }
    });

    this.tryExecuteOption();
  }

  onSelectNivel(id_nivel: number) {
    this.selected.emit(id_nivel);
  }

  private tryExecuteOption(): void {
    if (!this._optionToExecute) return;

    this.niveles = [];

    switch (this.optionToExecute) {
      case 'onlyactiveniveles':
        this._nivelService.getAllActiveNiveles().subscribe((res: any) => {
          this.handleNiveles(res.data);
          this.loaded.emit();
        });
        break;
      case 'allniveles':
        this._nivelService.getAllNiveles().subscribe((res: any) => {
          this.handleNiveles(res.data);
          this.loaded.emit();
        });
        break;
    }
  }

  private handleNiveles(list: any[]): void {
    this.niveles = list;
    this.filteredNiveles$ = this.nivelCtrl.valueChanges.pipe(
      startWith(''),
      map((v) => (typeof v === 'string' ? v : v?.codigo)),
      map((codigo) => this.filterNiveles(codigo))
    );

    if (this.pendingValue !== null) {
      this.applySelection(this.pendingValue);
      this.pendingValue = null;
    }

    this.cd.markForCheck();
  }

  private filterNiveles(codigo: string): any[] {
    if (!codigo) return this.niveles;
    return this.niveles.filter((n) =>
      n.codigo.toLowerCase().includes(codigo.toLowerCase())
    );
  }

  displayNivel(nivel?: any): string {
    return nivel ? nivel.codigo : '';
  }

  writeValue(obj: any): void {
    if (obj === null || obj === undefined) {
      this.applySelection(null);
      return;
    }

    if (this.niveles.length) {
      this.applySelection(obj);
    } else {
      this.pendingValue = obj;
    }

    this.cd.markForCheck();
  }

  private applySelection(value: any) {
    if (value == null) {
      this.nivelCtrl.setValue(null, { emitEvent: false });
      this.onChange(null);
      return;
    }
    const id = typeof value === 'object' ? value.id_nivel : value;
    const match = this.niveles.find((x) => x.id_nivel === id) || null;
    this.nivelCtrl.setValue(match, { emitEvent: false });
    this.onChange(match);
  }

  registerOnChange(fn: any): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: any): void {
    this.onTouched = fn;
  }

  markAsTouched(): void {
    this.nivelCtrl.markAsTouched();
    this.onTouched();
    this.cd.markForCheck();
  }

  setDisabledState?(isDisabled: boolean): void {
    isDisabled ? this.nivelCtrl.disable() : this.nivelCtrl.enable();
    this.cd.markForCheck();
  }
}
