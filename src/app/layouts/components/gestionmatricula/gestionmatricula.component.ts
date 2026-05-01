import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  OnInit,
  OnDestroy
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { CurrencySymbolPipe } from 'src/app/core/pipes/currency-symbol.pipe';
import {
  FormsModule,
  ReactiveFormsModule,
  UntypedFormControl
} from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { MatTabsModule } from '@angular/material/tabs';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatCardModule } from '@angular/material/card';
import { MatDividerModule } from '@angular/material/divider';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { Subject, takeUntil } from 'rxjs';
import Swal from 'sweetalert2';

import { VexPageLayoutComponent } from '@vex/components/vex-page-layout/vex-page-layout.component';
import { VexPageLayoutHeaderDirective } from '@vex/components/vex-page-layout/vex-page-layout-header.directive';
import { VexPageLayoutContentDirective } from '@vex/components/vex-page-layout/vex-page-layout-content.directive';
import { fadeInUp400ms } from '@vex/animations/fade-in-up.animation';
import { stagger40ms } from '@vex/animations/stagger.animation';

import { CursoSelectorComponent } from '../../reusables/curso-selector/curso-selector.component';
import { AlumnoSelectorComponent } from '../../reusables/alumno-selector/alumno-selector.component';
import { ClaseSelectorComponent } from '../../reusables/clase-selector/clase-selector.component';
import { NivelSelectorComponent } from '../../reusables/nivel-selector/nivel-selector.component';

import { MatriculaService } from '../../../services/api/matricula.service';
import { SystemService } from '../../../services/api/system.service';
import { IndexedDBService } from '../../../services/other/indexeddb.service';
import { ConfigService } from '../../../services/other/config.service';
import { PermissionService } from 'src/app/services/other/permission.service';
import { GlobalMethodsService } from '../../../services/api/globalmethods.service';
import { ComunicadoService } from '../../../services/api/comunicado.service';

// Interfaces
interface DatosMatriculaAlumno {
  // Datos básicos del alumno
  id_alumno: number | null;
  es_alumno_nuevo: number;
  nombre: string;
  apellido1: string;
  apellido2: string;
  dni: string;
  foto: string;
  fecha_nacimiento: string;

  // Estado de matrícula actual
  esta_matriculado: boolean;
  id_alumno_clase?: number;
  id_clase_actual?: number;
  codigo_clase_actual?: string;
  horario_actual?: string;
  sala_actual?: string;
  capacidad_clase_actual?: number;

  // Datos del tutor
  id_tutor: number;
  tutor_nombre: string;
  tutor_dni: string;

  // Prematrícula (si existe)
  tiene_prematricula: boolean;
  prematricula?: {
    id_prematricula_alumno: number;
    id_solicitud: number;
    localizador: string;
    id_clase_asignada: number;
    codigo_clase_asignada: string;
    horario_asignado: string;
    puntuacion: number;
    estado: string;
  };

  // Curso anterior (datos de f_getAlumnosFinalMarks)
  curso_anterior?: {
    id_curso_matricula: number;
    codigo_curso: string;
    id_clase: number;
    codigo_clase: string;
    codigo_clase_horario: string;
    nota_final_curso_peso: number;
    aprueba: number;
    forzar_curso: number;
    no_nota_minima: number;
  };

  // Deudas pendientes
  tiene_deudas: boolean;
  deudas?: {
    total: number;
    detalle: Array<{
      codigo_curso: string;
      qtt_pendiente: number;
    }>;
  };
}

interface OcupacionClase {
  id_clase: number;
  codigo_clase: string;
  total_alumnos: number;
  total_capacidad: number;
  ocupacion_porcentaje: number;
}

interface PeriodoMatricula {
  en_periodo_prematricula: boolean;
  fecha_ini_prematricula?: string;
  fecha_fin_prematricula?: string;
  fecha_ini_matricula?: string;
  fecha_fin_matricula?: string;
}

@Component({
  selector: 'vex-gestionmatricula',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    MatButtonModule,
    MatButtonToggleModule,
    MatTabsModule,
    MatIconModule,
    MatTooltipModule,
    MatProgressSpinnerModule,
    MatCardModule,
    MatDividerModule,
    TranslateModule,
    VexPageLayoutComponent,
    VexPageLayoutHeaderDirective,
    VexPageLayoutContentDirective,
    CursoSelectorComponent,
    AlumnoSelectorComponent,
    ClaseSelectorComponent,
    NivelSelectorComponent,
    CurrencySymbolPipe
  ],
  providers: [MatriculaService, SystemService, GlobalMethodsService],
  templateUrl: './gestionmatricula.component.html',
  styleUrls: ['./gestionmatricula.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  animations: [fadeInUp400ms, stagger40ms]
})
export class GestionmatriculaComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();

  // Layout control
  layoutCtrl = new UntypedFormControl('boxed');

  // Tab activo
  tabActivo = 0;

  // Usuario
  idUsr: number = 0;

  // Selectores
  idCursoSeleccionado: number | null = null;
  idAlumnoSeleccionado: number | null = null;
  idPrematriculaAlumnoSeleccionado: number | null = null;
  idClaseSeleccionada: number | null = null;
  idNivelSeleccionado: number | null = null;

  // Estados de carga
  procesandoMatricula = false;

  // Modo de matrícula: 'confirmar' (prematrícula) o 'manual'
  modoMatricula: 'confirmar' | 'manual' | null = null;

  // Datos del alumno
  datosAlumno: DatosMatriculaAlumno | null = null;

  // Ocupación de clase
  ocupacionClase: OcupacionClase | null = null;

  // Período de matrícula
  periodoMatricula: PeriodoMatricula | null = null;

  // Configuración del sistema
  permitirMatriculaConDeuda = false;

  // URL de imágenes
  urlImageProfile: string = '';

  constructor(
    private cd: ChangeDetectorRef,
    private translate: TranslateService,
    private matriculaService: MatriculaService,
    private systemService: SystemService,
    private indexedDBService: IndexedDBService,
    private configService: ConfigService,
    protected _permissionService: PermissionService,
    private globalMethodsService: GlobalMethodsService,
    private comunicadoService: ComunicadoService
  ) {
    this.urlImageProfile =
      this.configService.getConfigProperty('urlImageProfile');
  }

  ngOnInit(): void {
    this.indexedDBService
      .getUsrId()
      .pipe(takeUntil(this.destroy$))
      .subscribe((id) => {
        this.idUsr = id;
        this.cd.markForCheck();
      });

    this.cargarConfiguracionSistema();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  // =============================================
  //           CARGA DE CONFIGURACIÓN
  // =============================================

  private cargarConfiguracionSistema(): void {
    this.systemService
      .getSystemConf()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (requestResponse: any) => {
          if (!requestResponse?.error) {
            this.permitirMatriculaConDeuda =
              requestResponse?.data?.enable_inscription_due == 1;
            this.periodoMatricula = {
              en_periodo_prematricula: this.estaEnPeriodoPrematricula(
                requestResponse?.data
              ),
              fecha_ini_prematricula:
                requestResponse?.data?.fecha_ini_prematricula,
              fecha_fin_prematricula:
                requestResponse?.data?.fecha_fin_prematricula,
              fecha_ini_matricula: requestResponse?.data?.fecha_ini_matricula,
              fecha_fin_matricula: requestResponse?.data?.fecha_fin_matricula
            };
          }
          this.cd.markForCheck();
        },
        error: () => {
          this.cd.markForCheck();
        }
      });
  }

  private estaEnPeriodoPrematricula(config: any): boolean {
    if (!config.fecha_ini_prematricula || !config.fecha_fin_prematricula) {
      return false;
    }
    const hoy = new Date();
    const inicio = new Date(config.fecha_ini_prematricula);
    const fin = new Date(config.fecha_fin_prematricula);
    return hoy >= inicio && hoy <= fin;
  }

  // =============================================
  //           EVENTOS DE SELECTORES
  // =============================================

  onCursoSeleccionado(idCurso: number): void {
    this.idCursoSeleccionado = idCurso;
    this.limpiarDatosAlumno();
    this.cd.markForCheck();
  }

  onAlumnoSeleccionado(alumno: any): void {
    // El selector emite un objeto con { id_alumno, id_prematricula_alumno, es_alumno_existente }
    if (alumno && typeof alumno === 'object') {
      this.idAlumnoSeleccionado = alumno.id_alumno || null;
      this.idPrematriculaAlumnoSeleccionado =
        alumno.id_prematricula_alumno || null;
    } else {
      // Si es null o undefined, limpiar
      this.idAlumnoSeleccionado = null;
      this.idPrematriculaAlumnoSeleccionado = null;
    }

    // Cargar datos si hay alumno existente O alumno de prematrícula
    if (
      (this.idAlumnoSeleccionado || this.idPrematriculaAlumnoSeleccionado) &&
      this.idCursoSeleccionado
    ) {
      this.cargarDatosAlumno();
    } else {
      this.limpiarDatosAlumno();
    }
  }

  seleccionarModoMatricula(modo: 'confirmar' | 'manual'): void {
    this.modoMatricula = modo;

    if (modo === 'confirmar' && this.datosAlumno?.prematricula) {
      // Preseleccionar clase de prematrícula
      this.idClaseSeleccionada =
        this.datosAlumno.prematricula.id_clase_asignada;
      this.cargarOcupacionClase(this.idClaseSeleccionada);
    } else if (modo === 'manual') {
      // Limpiar selección de clase
      this.idClaseSeleccionada = null;
      this.ocupacionClase = null;
    }
    this.cd.markForCheck();
  }

  onClaseSeleccionada(idClase: number): void {
    this.idClaseSeleccionada = idClase;
    if (idClase && this.idCursoSeleccionado) {
      this.cargarOcupacionClase(idClase);
    } else {
      this.ocupacionClase = null;
    }
    this.cd.markForCheck();
  }

  private limpiarDatosAlumno(): void {
    this.idAlumnoSeleccionado = null;
    this.idPrematriculaAlumnoSeleccionado = null;
    this.datosAlumno = null;
    this.ocupacionClase = null;
    this.idClaseSeleccionada = null;
    this.idNivelSeleccionado = null;
    this.modoMatricula = null;
    this.cd.markForCheck();
  }

  // =============================================
  //           CARGA DE DATOS DEL ALUMNO
  // =============================================

  private cargarDatosAlumno(): void {
    if (
      !this.idCursoSeleccionado ||
      (!this.idAlumnoSeleccionado && !this.idPrematriculaAlumnoSeleccionado)
    )
      return;

    this.datosAlumno = null;
    this.cd.markForCheck();

    const params: any = {
      id_curso_matricula: this.idCursoSeleccionado
    };
    if (this.idAlumnoSeleccionado) {
      params.id_alumno = this.idAlumnoSeleccionado;
    } else if (this.idPrematriculaAlumnoSeleccionado) {
      params.id_prematricula_alumno = this.idPrematriculaAlumnoSeleccionado;
    }

    this.matriculaService
      .getDatosMatricula(params)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (requestResponse: any) => {
          if (!requestResponse?.error) {
            this.datosAlumno = requestResponse?.data;

            // Si ya está matriculado, cargar ocupación de su clase actual
            if (
              this.datosAlumno?.esta_matriculado &&
              this.datosAlumno.id_clase_actual
            ) {
              this.idClaseSeleccionada = this.datosAlumno.id_clase_actual;
              this.cargarOcupacionClase(this.idClaseSeleccionada);
            } else if (
              // Si tiene prematrícula, preseleccionar la clase asignada
              this.datosAlumno?.tiene_prematricula &&
              this.datosAlumno.prematricula
            ) {
              this.idClaseSeleccionada =
                this.datosAlumno.prematricula.id_clase_asignada;
              this.cargarOcupacionClase(this.idClaseSeleccionada);
            }
          }
          this.cd.markForCheck();
        },
        error: () => {
          this.mostrarError('ERROR_CARGAR_DATOS');
          this.cd.markForCheck();
        }
      });
  }

  // =============================================
  //           CARGA DE OCUPACIÓN DE CLASE
  // =============================================

  private cargarOcupacionClase(idClase: number): void {
    if (!this.idCursoSeleccionado || !idClase) return;

    this.cd.markForCheck();

    this.matriculaService
      .getOcupacionClase({
        id_curso_matricula: this.idCursoSeleccionado,
        id_clase: idClase
      })
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (requestResponse: any) => {
          if (!requestResponse?.error) {
            this.ocupacionClase = requestResponse?.data;
          }
          this.cd.markForCheck();
        },
        error: () => {
          this.cd.markForCheck();
        }
      });
  }

  // =============================================
  //           VALIDACIONES
  // =============================================

  puedeMatricular(): boolean {
    if (!this.datosAlumno) return false;

    // Si tiene deudas y no se permite matricular con deuda
    if (this.datosAlumno.tiene_deudas && !this.permitirMatriculaConDeuda) {
      return false;
    }

    // CASO A: Ya matriculado - no se puede matricular de nuevo desde aquí
    if (this.datosAlumno.esta_matriculado) {
      return false;
    }

    // CASO B: Tiene prematrícula
    if (this.datosAlumno.tiene_prematricula) {
      if (this.modoMatricula === 'confirmar') {
        return true; // Clase ya está preseleccionada
      }
      if (this.modoMatricula === 'manual') {
        return this.idClaseSeleccionada !== null;
      }
      return false; // No ha seleccionado modo
    }

    // CASO C: Sin prematrícula - necesita clase seleccionada
    return this.idClaseSeleccionada !== null;
  }

  esClasePrematricula(): boolean {
    if (
      !this.datosAlumno?.tiene_prematricula ||
      !this.datosAlumno.prematricula
    ) {
      return false;
    }
    return (
      this.idClaseSeleccionada ===
      this.datosAlumno.prematricula.id_clase_asignada
    );
  }

  // Indica si se deben bloquear los selectores y botón por deudas
  bloqueadoPorDeudas(): boolean {
    return (
      this.datosAlumno?.tiene_deudas === true && !this.permitirMatriculaConDeuda
    );
  }

  // =============================================
  //           ACCIONES DE MATRÍCULA
  // =============================================

  confirmarMatricula(): void {
    if (!this.puedeMatricular()) return;

    // Determinar clase a matricular
    let claseAMatricular = this.idClaseSeleccionada;
    if (this.modoMatricula === 'confirmar' && this.datosAlumno?.prematricula) {
      claseAMatricular = this.datosAlumno.prematricula.id_clase_asignada;
    }

    // Advertencia si es matrícula manual saltándose prematrícula
    if (
      this.modoMatricula === 'manual' &&
      this.datosAlumno?.tiene_prematricula
    ) {
      Swal.fire({
        icon: 'warning',
        title: this.translate.instant('GESTION_MATRICULA.ADVERTENCIA'),
        html: `<p>${this.translate.instant('GESTION_MATRICULA.ADVERTENCIA_SALTARSE_PREMATRICULA')}</p>
               <p class="mt-2 font-semibold">${this.translate.instant('GESTION_MATRICULA.CONFIRMAR_MATRICULA_MANUAL')}</p>`,
        showCancelButton: true,
        confirmButtonText: this.translate.instant('CONTINUAR'),
        cancelButtonText: this.translate.instant('CANCELAR'),
        confirmButtonColor: '#f59e0b'
      }).then((result) => {
        if (result.isConfirmed) {
          this.ejecutarMatricula(false, claseAMatricular!);
        }
      });
      return;
    }

    // Confirmación normal
    Swal.fire({
      icon: 'question',
      title: this.translate.instant('GESTION_MATRICULA.CONFIRMAR_MATRICULA'),
      text: this.translate.instant(
        'GESTION_MATRICULA.CONFIRMAR_MATRICULA_DESC'
      ),
      showCancelButton: true,
      confirmButtonText: this.translate.instant('CONFIRMAR'),
      cancelButtonText: this.translate.instant('CANCELAR')
    }).then((result) => {
      if (result.isConfirmed) {
        this.ejecutarMatricula(false, claseAMatricular!);
      }
    });
  }

  onNivelSeleccionado(idNivel: number): void {
    this.idNivelSeleccionado = idNivel;
    this.idClaseSeleccionada = null;
    this.ocupacionClase = null;
    this.cd.markForCheck();
  }

  private ejecutarMatricula(esCambioClase: boolean, idClase: number): void {
    // Validar que hay curso y clase, y que hay alumno existente o de prematrícula
    if (!this.idCursoSeleccionado || !idClase) {
      return;
    }
    if (!this.idAlumnoSeleccionado && !this.idPrematriculaAlumnoSeleccionado) {
      return;
    }

    this.procesandoMatricula = true;
    this.cd.markForCheck();

    const confirmaPrematricula =
      this.modoMatricula === 'confirmar' &&
      this.datosAlumno?.tiene_prematricula;

    // Determinar id_prematricula_alumno: usar el del selector o el de los datos
    const idPrematriculaAlumno =
      this.idPrematriculaAlumnoSeleccionado ||
      this.datosAlumno?.prematricula?.id_prematricula_alumno ||
      null;

    const datos: any = {
      id_curso_matricula: this.idCursoSeleccionado,
      id_clase: idClase,
      id_alumno_clase: this.datosAlumno?.id_alumno_clase || null,
      es_cambio_clase: esCambioClase,
      confirma_prematricula: confirmaPrematricula,
      id_prematricula_alumno: idPrematriculaAlumno,
      id_usr_trans: this.idUsr
    };

    // Solo añadir id_alumno si existe (para alumnos nuevos será null)
    if (this.idAlumnoSeleccionado) {
      datos.id_alumno = this.idAlumnoSeleccionado;
    }

    this.matriculaService
      .formalizarMatricula(datos)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (requestResponse: any) => {
          this.procesandoMatricula = false;
          if (!requestResponse?.error) {
            // Send enrollment confirmation notifications (Comunicado 3)
            const idAlumnoClase = requestResponse?.data?.id_alumno_clase;
            if (idAlumnoClase && !esCambioClase) {
              this.enviarNotificacionesMatricula(idAlumnoClase);
            }

            Swal.fire({
              icon: 'success',
              title: this.translate.instant('EXITO'),
              text: esCambioClase
                ? this.translate.instant(
                    'GESTION_MATRICULA.CAMBIO_CLASE_EXITOSO'
                  )
                : this.translate.instant('GESTION_MATRICULA.MATRICULA_EXITOSA'),
              timer: 2500,
              showConfirmButton: false
            });

            // Recargar datos del alumno
            this.cargarDatosAlumno();
          } else {
            this.mostrarError(requestResponse?.message || 'ERROR_MATRICULA');
          }
          this.cd.markForCheck();
        },
        error: () => {
          this.procesandoMatricula = false;
          this.mostrarError('ERROR_MATRICULA');
          this.cd.markForCheck();
        }
      });
  }

  /**
   * Sends enrollment confirmation notifications via all channels (WhatsApp, Push, Email)
   * Uses id_agrupacion_mensaje to group all messages for the same event - Comunicado 3
   */
  private enviarNotificacionesMatricula(idAlumnoClase: number): void {
    // First, get a new id_agrupacion_mensaje to group all notifications
    this.globalMethodsService
      .getNewIdAgrupacionMensaje()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response: any) => {
          const idAgrupacion = response?.data?.id_agrupacion_mensaje;
          if (idAgrupacion) {
            // Send notifications via all channels
            this.comunicadoService
              .sendEnrollmentConfirmationAllChannels({
                id_alumno_clase: idAlumnoClase,
                id_agrupacion_mensaje: idAgrupacion
              })
              .pipe(takeUntil(this.destroy$))
              .subscribe({
                next: () => {
                  // Notifications sent silently - no need to notify user
                },
                error: (err) => {
                  console.error('Error sending enrollment notifications:', err);
                }
              });
          }
        },
        error: (err) => {
          console.error('Error getting id_agrupacion_mensaje:', err);
        }
      });
  }

  // =============================================
  //           UTILIDADES
  // =============================================

  getImageUrl(foto: string | null | undefined): string {
    if (!foto) {
      return '/assets/img/avatars/profile_alt.png';
    }
    return `${this.urlImageProfile}/${foto}`;
  }

  setImageOnError(event: Event): void {
    const img = event.target as HTMLImageElement;
    img.src = '/assets/img/avatars/profile_alt.png';
  }

  getOcupacionColor(): string {
    if (!this.ocupacionClase) return 'bg-gray-200';
    const porcentaje = this.ocupacionClase.ocupacion_porcentaje;
    if (porcentaje < 70) return 'bg-green-500';
    if (porcentaje < 85) return 'bg-amber-500';
    return 'bg-red-500';
  }

  getOcupacionTextColor(): string {
    if (!this.ocupacionClase) return 'text-gray-600';
    const porcentaje = this.ocupacionClase.ocupacion_porcentaje;
    if (porcentaje < 70) return 'text-green-600';
    if (porcentaje < 85) return 'text-amber-600';
    return 'text-red-600';
  }

  getResultadoColor(): string {
    if (!this.datosAlumno?.curso_anterior) return '';
    return this.datosAlumno.curso_anterior.aprueba == 1
      ? 'text-green-600'
      : 'text-red-600';
  }

  getResultadoBgColor(): string {
    if (!this.datosAlumno?.curso_anterior) return '';
    return this.datosAlumno.curso_anterior.aprueba == 1
      ? 'bg-green-100 dark:bg-green-900/30'
      : 'bg-red-100 dark:bg-red-900/30';
  }

  private mostrarError(mensaje: string): void {
    Swal.fire({
      icon: 'error',
      title: this.translate.instant('ERROR'),
      text: this.translate.instant(mensaje),
      confirmButtonText: this.translate.instant('ACEPTAR')
    });
  }
}
