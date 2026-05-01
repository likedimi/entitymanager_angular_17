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
import { IndexedDBService } from 'src/app/services/other/indexeddb.service';

export interface TipoArchivado {
  id_tipo: number;
  codigo: string;
}

@Component({
  selector: 'tipo-archivado-selector',
  templateUrl: './tipo-archivado-selector.component.html',
  styleUrls: ['./tipo-archivado-selector.component.scss'],
  standalone: true,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => TipoArchivadoSelectorComponent),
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
export class TipoArchivadoSelectorComponent
  implements OnInit, ControlValueAccessor
{
  @Input() required = false;
  @Input() name: string | null = null;

  @Output() loaded = new EventEmitter<void>();
  @Output() selected = new EventEmitter<TipoArchivado | null>();

  tipoCtrl = new FormControl<TipoArchivado | string | null>(null);
  tipos: TipoArchivado[] = [];
  filteredTipos$!: Observable<TipoArchivado[]>;

  private e_licenced = false;
  private a_licenced = false;
  private pendingValue: any = null;
  private onChange: (v: any) => void = () => {};
  private onTouched: () => void = () => {};

  constructor(
    private cd: ChangeDetectorRef,
    private translate: TranslateService,
    private _indexedDBService: IndexedDBService
  ) {}

  ngOnInit(): void {
    if (this.required) {
      this.tipoCtrl.setValidators([Validators.required]);
    }

    this.filteredTipos$ = this.tipoCtrl.valueChanges.pipe(
      startWith(''),
      map((v) =>
        typeof v === 'string' ? v : (v as TipoArchivado)?.codigo || ''
      ),
      map((codigo) => this.filterTipos(codigo))
    );

    this.tipoCtrl.valueChanges.subscribe((value) => {
      if (typeof value === 'object' && value !== null && 'id_tipo' in value) {
        this.onChange(value);
        this.onTouched();
        this.selected.emit(value as TipoArchivado);
      } else if (typeof value === 'string' && !value.trim()) {
        this.tipoCtrl.setValue(null, { emitEvent: false });
        this.onChange(null);
        this.onTouched();
        this.selected.emit(null);
      }
    });

    this.loadTipos();
  }

  private loadTipos(): void {
    this._indexedDBService.getELicenced().subscribe((value) => {
      this.e_licenced = value;
      this._indexedDBService.getALicenced().subscribe((aValue) => {
        this.a_licenced = aValue;
        this.buildTiposList();
      });
    });
  }

  private buildTiposList(): void {
    this.tipos = [];

    if (this.e_licenced && this.a_licenced) {
      this.tipos = [
        { id_tipo: 1, codigo: this.translate.instant('ASISTENCIA') },
        { id_tipo: 2, codigo: this.translate.instant('RENOVACIONES') }
      ];
    } else if (this.e_licenced && !this.a_licenced) {
      this.tipos = [
        { id_tipo: 1, codigo: this.translate.instant('ASISTENCIA') }
      ];
    } else if (!this.e_licenced && this.a_licenced) {
      this.tipos = [
        { id_tipo: 2, codigo: this.translate.instant('RENOVACIONES') }
      ];
    }

    this.filteredTipos$ = this.tipoCtrl.valueChanges.pipe(
      startWith(''),
      map((v) =>
        typeof v === 'string' ? v : (v as TipoArchivado)?.codigo || ''
      ),
      map((codigo) => this.filterTipos(codigo))
    );

    if (this.pendingValue !== null) {
      this.applySelection(this.pendingValue);
      this.pendingValue = null;
    }

    this.loaded.emit();
    this.cd.markForCheck();
  }

  private filterTipos(codigo: string): TipoArchivado[] {
    if (!codigo) return this.tipos;
    return this.tipos.filter((t) =>
      t.codigo.toLowerCase().includes(codigo.toLowerCase())
    );
  }

  displayTipo(tipo?: TipoArchivado): string {
    return tipo ? tipo.codigo : '';
  }

  writeValue(obj: any): void {
    if (obj === null || obj === undefined) {
      this.applySelection(null);
      return;
    }

    if (this.tipos.length) {
      this.applySelection(obj);
    } else {
      this.pendingValue = obj;
    }

    this.cd.markForCheck();
  }

  private applySelection(value: any): void {
    if (value == null) {
      this.tipoCtrl.setValue(null, { emitEvent: false });
      this.onChange(null);
      return;
    }

    const id = typeof value === 'object' ? value.id_tipo : value;
    const match = this.tipos.find((x) => x.id_tipo === id) || null;
    this.tipoCtrl.setValue(match, { emitEvent: false });
    this.onChange(match);
    this.selected.emit(match);
  }

  registerOnChange(fn: any): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: any): void {
    this.onTouched = fn;
  }

  markAsTouched(): void {
    this.tipoCtrl.markAsTouched();
    this.onTouched();
    this.cd.markForCheck();
  }

  setDisabledState?(isDisabled: boolean): void {
    isDisabled ? this.tipoCtrl.disable() : this.tipoCtrl.enable();
    this.cd.markForCheck();
  }
}
