import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  Inject,
  OnInit
} from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  MAT_DIALOG_DATA,
  MatDialogModule,
  MatDialogRef
} from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { ClaseSelectorComponent } from '../../../reusables/clase-selector/clase-selector.component';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import Swal from 'sweetalert2';

interface DialogData {
  alumno_nombre: string;
  id_prematricula_alumno: number;
  id_curso_matricula: number;
}

@Component({
  selector: 'vex-asignar-clase-dialog',
  standalone: true,
  imports: [
    CommonModule,
    MatDialogModule,
    MatButtonModule,
    MatIconModule,
    TranslateModule,
    ClaseSelectorComponent,
    FormsModule,
    ReactiveFormsModule
  ],
  templateUrl: './asignar-clase-dialog.component.html',
  styleUrls: ['./asignar-clase-dialog.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class AsignarClaseDialogComponent implements OnInit {
  claseSeleccionada: any = null;
  idClaseSeleccionada: number | null = null;

  constructor(
    private dialogRef: MatDialogRef<AsignarClaseDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: DialogData,
    private cd: ChangeDetectorRef,
    private translate: TranslateService
  ) {}

  ngOnInit(): void {}

  onClaseSelected(claseOrId: any): void {
    console.log('claseOrId');
    console.log(claseOrId);

    this.idClaseSeleccionada = claseOrId;
    this.claseSeleccionada = { id_clase: claseOrId };
    this.cd.markForCheck();
  }

  confirmar(): void {
    if (!this.claseSeleccionada) {
      Swal.fire({
        icon: 'warning',
        title: this.translate.instant('AVISO'),
        text: this.translate.instant(
          'GESTION_PREMATRICULA.DEBE_SELECCIONAR_CLASE'
        ),
        confirmButtonText: this.translate.instant('ACEPTAR')
      });
      return;
    }

    Swal.fire({
      icon: 'question',
      title: this.translate.instant(
        'GESTION_PREMATRICULA.CONFIRMAR_ASIGNACION'
      ),
      text: this.translate.instant(
        'GESTION_PREMATRICULA.CONFIRMAR_ASIGNACION_DESC'
      ),
      showCancelButton: true,
      confirmButtonText: this.translate.instant('CONFIRMAR'),
      cancelButtonText: this.translate.instant('CANCELAR')
    }).then((result) => {
      if (result.isConfirmed) {
        this.dialogRef.close({ id_clase: this.idClaseSeleccionada });
      }
    });
  }

  cancelar(): void {
    this.dialogRef.close();
  }
}
