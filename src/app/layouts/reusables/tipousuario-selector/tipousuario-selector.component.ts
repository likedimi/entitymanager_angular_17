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
  selector: 'tipousuario-selector',
  templateUrl: './tipousuario-selector.component.html',
  styleUrls: ['./tipousuario-selector.component.scss'],
  standalone: true,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => TipoUsuarioSelectorComponent),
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
export class TipoUsuarioSelectorComponent implements OnInit {

  @Input() required: boolean = false; // Determines if the field is required
  @Output() tipoUsuarioSeleccionado = new EventEmitter<any>(); // Emits the selected tipo de usuario

  tipoUsrCtrl = new FormControl({ id_tipousr: 0, tipousr: '' });
  filteredTiposUsr$: Observable<any[]>;

  public tipousr: any[] = [
    { id_tipousr: 0, tipousr: this.translate.instant('TODOS') },
    { id_tipousr: 6, tipousr: this.translate.instant('USUARIOS') },
    { id_tipousr: 1, tipousr: this.translate.instant('ALUMNOS') },
    { id_tipousr: 2, tipousr: this.translate.instant('TUTORES') },
    { id_tipousr: 3, tipousr: this.translate.instant('PROFESORES')},
    { id_tipousr: 4, tipousr: this.translate.instant('SOCIOS') },
    { id_tipousr: 5, tipousr: this.translate.instant('ASEGURADOS') }
  ];

  private onChange = (tipoUsuario: any) => {};
  private onTouched = () => {};

  constructor(
    private cd: ChangeDetectorRef,
    private translate: TranslateService
  ) {}

  ngOnInit(): void {
    if (this.required) {
      this.tipoUsrCtrl.setValidators([Validators.required]);
    }

    this.filteredTiposUsr$ = this.tipoUsrCtrl.valueChanges.pipe(
      startWith(''),
      map((value: any) => typeof value === 'string' ? value : value?.tipousr),
      map(tipousr => this.filterTiposUsr(tipousr))
    );

    this.tipoUsrCtrl.valueChanges.subscribe((value: any) => {
      if (typeof value === 'object' && value?.tipousr !== undefined) {
        this.tipoUsuarioSeleccionado.emit(value);
      } else if (typeof value === 'string' && value.trim() === '') {
        this.tipoUsrCtrl.setValue(null, { emitEvent: false });
        this.tipoUsuarioSeleccionado.emit(null);
      }
    });
  }

  filterTiposUsr(tipousr: string): any[] {
    if (!tipousr) return this.tipousr;
    return this.tipousr.filter(tipo =>
      tipo.tipousr.toLowerCase().includes(tipousr.toLowerCase())
    );
  }

  displayTipoUsr(tipo?: any): string {
    return tipo ? tipo.tipousr : '';
  }

  writeValue(tipo: any): void {
    this.tipoUsrCtrl.setValue(tipo, { emitEvent: false });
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
    this.tipoUsrCtrl.markAsTouched();
    this.onTouched();
    this.cd.markForCheck();
  }

  setDisabledState?(isDisabled: boolean): void {
    if (isDisabled) {
      this.tipoUsrCtrl.disable();
    } else {
      this.tipoUsrCtrl.enable();
    }
    this.cd.markForCheck();
  }
}
