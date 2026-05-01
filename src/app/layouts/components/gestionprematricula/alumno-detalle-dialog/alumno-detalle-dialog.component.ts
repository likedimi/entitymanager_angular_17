import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  DestroyRef,
  Inject,
  inject,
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
import { MatTabsModule } from '@angular/material/tabs';
import { MatChipsModule } from '@angular/material/chips';
import { MatDividerModule } from '@angular/material/divider';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import Swal from 'sweetalert2';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { PrematriculaService } from 'src/app/services/api/prematricula.service';

interface DialogData {
  id_prematricula_alumno: number;
  id_solicitud: number;
}

interface DetalleAlumno {
  // Datos del alumno
  id_prematricula_alumno: number;
  id_alumno: number | null;
  alumno_dni: string;
  alumno_nombre: string;
  alumno_apellido1: string;
  alumno_apellido2: string;
  alumno_fecha_nacimiento: string;
  alumno_direccion: string;
  alumno_poblacion: string;
  alumno_cod_post: string;
  alumno_provincia: string;
  alumno_email: string;
  alumno_tel: string;
  alumno_sexo: string;
  estado_alumno: string;
  puntuacion_alumno: number;
  id_nivel: number;
  codigo_nivel: string;
  es_alumno_existente: boolean;

  // Asignación
  id_clase_asignada: number | null;
  clase_asignada_nombre: string | null;
  id_clase_manual: number | null;
  clase_manual_nombre: string | null;

  // Preferencias
  preferencias: {
    orden_preferencia: number;
    id_clase: number;
    clase_nombre: string;
    horario_descripcion: string;
    modalidad: string;
  }[];

  // Desglose de puntos
  desglose_puntos: {
    concepto: string;
    puntos: number;
  }[];

  // Datos del tutor
  tutor: {
    id_tutor: number | null;
    tutor_dni: string;
    tutor_nombre: string;
    tutor_apellido1: string;
    tutor_apellido2: string;
    tutor_email: string;
    tutor_tel: string;
    tutor_tel2: string;
  };

  // Hermanos en la solicitud
  hermanos: {
    id_prematricula_alumno: number;
    alumno_nombre: string;
    alumno_apellido1: string;
    estado_alumno: string;
    clase_asignada: string | null;
  }[];

  // Solicitud
  solicitud: {
    id_solicitud: number;
    localizador: string;
    estado: string;
    fecha_solicitud: string;
    observaciones_solicitante: string | null;
    observaciones_centro: string | null;
  };
}

@Component({
  selector: 'vex-alumno-detalle-dialog',
  standalone: true,
  imports: [
    CommonModule,
    MatDialogModule,
    MatButtonModule,
    MatIconModule,
    MatTabsModule,
    MatChipsModule,
    MatDividerModule,
    MatFormFieldModule,
    MatInputModule,
    ReactiveFormsModule,
    TranslateModule
  ],
  templateUrl: './alumno-detalle-dialog.component.html',
  styleUrls: ['./alumno-detalle-dialog.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class AlumnoDetalleDialogComponent implements OnInit {
  private destroyRef = inject(DestroyRef);

  detalle: DetalleAlumno | null = null;
  cargando = true;
  error = false;

  // Observaciones del centro
  observacionesCentroCtrl = new FormControl('');
  guardandoObservaciones = false;

  constructor(
    private dialogRef: MatDialogRef<AlumnoDetalleDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: DialogData,
    private cd: ChangeDetectorRef,
    private prematriculaService: PrematriculaService,
    private translate: TranslateService
  ) {}

  ngOnInit(): void {
    this.cargarDetalle();
  }

  cargarDetalle(): void {
    this.cargando = true;
    this.error = false;
    this.cd.markForCheck();

    this.prematriculaService
      .getDetalleAlumnoPrematricula({
        id_prematricula_alumno: this.data.id_prematricula_alumno,
        id_solicitud: this.data.id_solicitud
      })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (response: any) => {
          this.detalle = response?.data || response;
          // Inicializar el control con el valor actual
          this.observacionesCentroCtrl.setValue(
            this.detalle?.solicitud?.observaciones_centro || ''
          );
          this.cargando = false;
          this.cd.markForCheck();
        },
        error: (err) => {
          console.error('Error cargando detalle:', err);
          this.cargando = false;
          this.error = true;
          this.cd.markForCheck();
        }
      });
  }

  cerrar(): void {
    this.dialogRef.close();
  }

  getEstadoClass(estado: string): string {
    switch (estado) {
      case 'ASIGNADO':
        return 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400';
      case 'LISTA_ESPERA':
        return 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400';
      case 'PENDIENTE':
      default:
        return 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400';
    }
  }

  getEstadoSolicitudClass(estado: string): string {
    switch (estado) {
      case 'RESUELTA':
        return 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400';
      case 'PENDIENTE':
      default:
        return 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400';
    }
  }

  guardarObservacionesCentro(): void {
    if (!this.detalle?.solicitud?.id_solicitud) return;
    if (!this.observacionesCentroCtrl.value?.trim()) return;

    // Confirmación Swal antes de guardar
    Swal.fire({
      icon: 'question',
      title: this.translate.instant('CONFIRMACION'),
      text: this.translate.instant(
        'GESTION_PREMATRICULA.CONFIRMAR_GUARDAR_OBSERVACIONES'
      ),
      showCancelButton: true,
      confirmButtonText: this.translate.instant('GUARDAR'),
      cancelButtonText: this.translate.instant('CANCELAR')
    }).then((result) => {
      if (result.isConfirmed) {
        this.ejecutarGuardarObservaciones();
      }
    });
  }

  private ejecutarGuardarObservaciones(): void {
    this.guardandoObservaciones = true;
    this.cd.markForCheck();

    this.prematriculaService
      .actualizarObservacionesCentro({
        id_solicitud: this.detalle!.solicitud.id_solicitud,
        observaciones_centro: this.observacionesCentroCtrl.value || ''
      })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => {
          this.guardandoObservaciones = false;
          // Actualizar el valor local
          if (this.detalle?.solicitud) {
            this.detalle.solicitud.observaciones_centro =
              this.observacionesCentroCtrl.value || '';
          }
          this.cd.markForCheck();

          Swal.fire({
            icon: 'success',
            title: this.translate.instant('EXITO'),
            text: this.translate.instant(
              'GESTION_PREMATRICULA.OBSERVACIONES_GUARDADAS'
            ),
            timer: 2000,
            showConfirmButton: false
          });
        },
        error: (err) => {
          console.error('Error guardando observaciones:', err);
          this.guardandoObservaciones = false;
          this.cd.markForCheck();

          Swal.fire({
            icon: 'error',
            title: this.translate.instant('ERROR'),
            text: this.translate.instant(
              'GESTION_PREMATRICULA.ERROR_GUARDAR_OBSERVACIONES'
            )
          });
        }
      });
  }
}
