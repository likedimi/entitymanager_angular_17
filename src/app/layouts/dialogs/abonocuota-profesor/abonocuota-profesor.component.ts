import {
  Component,
  OnInit,
  Inject,
  ChangeDetectorRef,
  ChangeDetectionStrategy,
  ViewChild
} from '@angular/core';
import {
  FormBuilder,
  FormControl,
  Validators,
  ReactiveFormsModule
} from '@angular/forms';
import {
  MatDialogRef,
  MAT_DIALOG_DATA,
  MatDialogModule
} from '@angular/material/dialog';
import { CommonModule } from '@angular/common';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatDividerModule } from '@angular/material/divider';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { ConfigService } from 'src/app/services/other/config.service';
import { MesSelectorComponent } from '../../reusables/mes-selector/mes-selector.component';
import Swal from 'sweetalert2';

/**
 * Componente dialog para registrar el pago mensual a un profesor.
 * Se muestra la foto y el nombre del profesor, y se permiten seleccionar
 * el mes a pagar y el importe del mismo.
 */
@Component({
  selector: 'abonocuota-profesor',
  templateUrl: './abonocuota-profesor.component.html',
  styleUrls: ['./abonocuota-profesor.component.scss'],
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    TranslateModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatDividerModule,
    MatDialogModule,
    MatIconModule,
    MatButtonModule,
    MesSelectorComponent
  ],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ProfesorPagoDialogComponent implements OnInit {
  @ViewChild(MesSelectorComponent) mesSelector: MesSelectorComponent;

  // Formulario que contiene el mes y el importe a pagar.
  form = this.fb.group({
    mes: [null as any, Validators.required],
    mes_abono_string: [
      { value: null as any, disabled: true },
      Validators.required
    ],
    importe: [null as any, Validators.required]
  });

  constructor(
    public dialogRef: MatDialogRef<ProfesorPagoDialogComponent>,
    private cd: ChangeDetectorRef,
    private _configService: ConfigService,
    private fb: FormBuilder,
    private translate: TranslateService,
    @Inject(MAT_DIALOG_DATA) public data: any
  ) {
    this.form.get('mes_abono_string')?.setValue(this.data.mes_abono_string);
  }

  ngOnInit(): void {
    // Inicialización adicional si es necesario.
  }

  /**
   * Get the URL of the teacher's profile image
   */
  getImageUrl(foto: string) {
    return foto
      ? `${this._configService.getConfigProperty('urlImageProfile')}/${foto}`
      : '/assets/img/avatars/profile_alt.png';
  }

  /**
   * Handle image loading error by setting a default image
   */
  setImageOnError(event: any) {
    const target = event.target as HTMLImageElement;
    target.src = '/assets/img/avatars/profile_alt.png';
    this.cd.markForCheck();
  }

  /**
   * Valida el formulario y, si es correcto, cierra el diálogo retornando los datos del pago.
   */
  save(): void {
    Swal.fire({
      icon: 'question',
      title: this.translate.instant('DESEA_CONTINUAR'),
      showConfirmButton: true,
      showCancelButton: true,
      confirmButtonText: this.translate.instant('ACEPTAR'),
      cancelButtonText: this.translate.instant('CANCELAR')
    }).then((result) => {
      if (result.isConfirmed) {
        if (!this.form.valid && this.data.operation === 'insert') {
          this.mesSelector.markAsTouched();
          this.form.markAllAsTouched();
          return;
        } else if (this.form.get('importe')?.invalid) {
          this.form.markAllAsTouched();
          return;
        }

        const pagoData = {
          profesor: this.data.profesor,
          mes:
            this.data.operation === 'insert'
              ? this.form.get('mes')!.value.mes
              : null,
          importe: this.form.get('importe')!.value
        };

        this.dialogRef.close(pagoData);
        return;
      }
    });
  }
}
