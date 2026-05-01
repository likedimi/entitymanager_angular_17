import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  DestroyRef,
  ElementRef,
  inject,
  OnInit,
  ViewChild
} from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  FormBuilder,
  FormGroup,
  FormArray,
  Validators,
  ReactiveFormsModule,
  FormsModule,
  AbstractControl
} from '@angular/forms';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import Swal from 'sweetalert2';
import { parsePhoneNumberFromString } from 'libphonenumber-js';

import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatStepperModule } from '@angular/material/stepper';
import { MatRadioModule } from '@angular/material/radio';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatSelectModule } from '@angular/material/select';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatCardModule } from '@angular/material/card';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatDividerModule } from '@angular/material/divider';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatChipsModule } from '@angular/material/chips';

import { fadeInUp400ms } from '@vex/animations/fade-in-up.animation';
import { stagger40ms } from '@vex/animations/stagger.animation';

import { PhoneInputComponent } from 'src/app/layouts/reusables/phone-input/phone-input.component';
import { PrematriculaService } from 'src/app/services/api/prematricula.service';
import { ConfigService } from 'src/app/services/other/config.service';
import { GlobalMethodsService } from 'src/app/services/api/globalmethods.service';
import { ComunicadoService } from 'src/app/services/api/comunicado.service';
import {
  PrematriculaSolicitud,
  PrematriculaAlumno,
  DatosTutor,
  DatosAlumnoPrematricula,
  ClaseDisponible,
  PrematriculaPreferenciaHorario,
  PasoPrematricula,
  SolicitudPrematriculaCompleta,
  Sexo
} from 'src/app/dbinterfaces/prematricula';
import { DateFormatterPipe } from 'src/app/pipes/date-formatter.pipe';

type ModoAcceso = 'nuevo' | 'localizador' | 'identificacion';

interface IdiomaOption {
  codigo: string;
  nombre: string;
  bandera: string;
}

interface AlumnoFormData {
  datos: FormGroup;
  preferencias: PrematriculaPreferenciaHorario[];
  clasesDisponibles: ClaseDisponible[];
  esExistente: boolean;
  idNivel?: number;
  // esNuevo indica si el alumno fue dado de alta como nuevo en la prematricula
  // Si es true, sus datos personales son editables; si es false, solo preferencias
  esNuevo: boolean;
  // Campos para mostrar estado en solicitudes resueltas
  estadoAlumno?: 'PENDIENTE' | 'ASIGNADO' | 'LISTA_ESPERA' | 'MATRICULADO';
  codigoClaseAsignada?: string;
  codigoNivel?: string;
  horarioAsignado?: string;
}

@Component({
  selector: 'vex-prematricula',
  standalone: true,
  templateUrl: './prematricula.component.html',
  styleUrl: './prematricula.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  animations: [fadeInUp400ms, stagger40ms],
  providers: [DateFormatterPipe, GlobalMethodsService],
  imports: [
    CommonModule,
    ReactiveFormsModule,
    FormsModule,
    TranslateModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatStepperModule,
    MatRadioModule,
    MatCheckboxModule,
    MatSelectModule,
    MatDatepickerModule,
    MatNativeDateModule,
    MatProgressBarModule,
    MatCardModule,
    MatTooltipModule,
    MatDividerModule,
    MatExpansionModule,
    MatChipsModule,
    DateFormatterPipe,
    PhoneInputComponent
  ]
})
export class PrematriculaComponent implements OnInit {
  private readonly destroyRef: DestroyRef = inject(DestroyRef);

  @ViewChild('scrollContainer') scrollContainer!: ElementRef;

  // Estado del wizard
  pasoActual: PasoPrematricula = 'seleccion_idioma';
  idiomaSeleccionado: string = '';
  pasoAnterior: PasoPrematricula | null = null;
  pasoNumero: number = 0;
  periodoAbierto: boolean = false;
  idCursoMatricula: number | null = null;
  codigoCurso: string | null = null;
  fechaIniCurso: Date | null = null;
  fechaFinCurso: Date | null = null;
  fechaIniPrematricula: Date | null = null;
  fechaFinPrematricula: Date | null = null;

  // Modo de acceso
  modoAcceso: ModoAcceso = 'nuevo';
  localizadorBuscado: string = '';
  localizadorExistente: string | null = null;
  modoConsulta: boolean = false; // true cuando se accede en modo consulta (periodo cerrado)

  // Datos del tutor
  tutorEncontrado: boolean = false;
  tutorExistente: DatosTutor | null = null;
  alumnosExistentes: DatosAlumnoPrematricula[] = [];
  editandoTutorExistente: boolean = false;

  // Prematrícula existente (si el tutor ya tiene una solicitud)
  tienePrematriculaExistente: boolean = false;
  prematriculaExistenteInfo: {
    id_solicitud: number;
    localizador: string;
    estado: string;
    fecha_solicitud: string;
    observaciones_centro?: string | null;
  } | null = null;

  // Formularios
  localizadorForm!: FormGroup;
  identificacionForm!: FormGroup;
  tutorForm!: FormGroup;
  alumnoActualForm!: FormGroup;

  // Lista de alumnos a prematricular
  alumnosPrematricula: AlumnoFormData[] = [];
  alumnoEditandoIndex: number = -1;
  alumnoActualIdNivel: number | null = null;
  alumnoActualEsExistente: boolean = false;
  alumnoActualNivelMaximoSuperado: boolean = false;
  alumnoActualUltimoNivelCursado: string | null = null;

  // Clases disponibles
  clasesDisponiblesActual: ClaseDisponible[] = [];

  // Términos y condiciones
  aceptaTerminos: boolean = false;
  aceptaPrivacidad: boolean = false;

  // Observaciones del solicitante
  observacionesSolicitante: string = '';

  // Opciones de sexo
  opcionesSexo: { value: Sexo; label: string }[] = [
    { value: 'M', label: 'MASCULINO' },
    { value: 'F', label: 'FEMENINO' }
  ];

  // Idiomas disponibles
  idiomasDisponibles: IdiomaOption[] = [
    { codigo: 'es', nombre: 'Español', bandera: 'flag:es' },
    { codigo: 'en', nombre: 'English', bandera: 'flag:gb' },
    { codigo: 'fr', nombre: 'Français', bandera: 'flag:fr' },
    { codigo: 'de', nombre: 'Deutsch', bandera: 'flag:de' },
    { codigo: 'it', nombre: 'Italiano', bandera: 'flag:it' },
    { codigo: 'ca', nombre: 'Català', bandera: 'flag:es-ct' },
    { codigo: 'nl', nombre: 'Nederlands', bandera: 'flag:nl' },
    { codigo: 'ar', nombre: 'العربية', bandera: 'flag:sa' }
  ];

  constructor(
    private fb: FormBuilder,
    private cd: ChangeDetectorRef,
    public translate: TranslateService,
    private prematriculaService: PrematriculaService,
    private dateFormatterPipe: DateFormatterPipe,
    private configService: ConfigService,
    private globalMethodsService: GlobalMethodsService,
    private comunicadoService: ComunicadoService
  ) {
    this.initForms();
  }

  private parseFechaToDate(
    value: Date | string | null | undefined
  ): Date | null {
    if (!value) return null;
    if (value instanceof Date) {
      return value;
    }
    if (typeof value === 'string') {
      if (value.includes('/')) {
        const parsed = this.dateFormatterPipe.transform(value, 'todate');
        if (parsed instanceof Date) {
          return parsed;
        }
      }
      const parsedDate = new Date(value);
      return isNaN(parsedDate.getTime()) ? null : parsedDate;
    }
    const parsedDate = new Date(value);
    return isNaN(parsedDate.getTime()) ? null : parsedDate;
  }

  private formatFechaToString(
    value: Date | string | null | undefined
  ): string | null {
    if (!value) return null;
    const input = value instanceof Date ? value.toISOString() : String(value);
    const formatted = this.dateFormatterPipe.transform(input, 'tostring');
    return typeof formatted === 'string' ? formatted : null;
  }

  ngOnInit(): void {
    this.detectarIdiomaNavegador();
    this.cargarCursoActivo();
  }

  /**
   * Detecta el idioma del navegador y lo establece como idioma por defecto
   */
  private detectarIdiomaNavegador(): void {
    const browserLang = navigator.language?.split('-')[0] || 'es';
    const idiomaValido = this.idiomasDisponibles.find(
      (i) => i.codigo === browserLang
    );
    this.idiomaSeleccionado = idiomaValido ? browserLang : 'es';
    this.translate.use(this.idiomaSeleccionado);
  }

  /**
   * Selecciona un idioma y avanza a la pantalla de inicio
   */
  seleccionarIdioma(codigo: string): void {
    this.idiomaSeleccionado = codigo;
    this.translate.use(codigo);
    this.pasoActual = 'inicio';
    this.pasoNumero = 1;
    this.cd.markForCheck();
  }

  /**
   * Vuelve a la pantalla de selección de idioma
   */
  volverASeleccionIdioma(): void {
    this.pasoActual = 'seleccion_idioma';
    this.pasoNumero = 0;
    this.cd.markForCheck();
  }

  /**
   * Carga el próximo curso académico activo y verifica el período de prematrícula
   */
  private cargarCursoActivo(): void {
    this.prematriculaService
      .getNextCourse()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (requestResponse: any) => {
          const data = requestResponse?.data;
          this.idCursoMatricula = data?.id_curso_matricula || null;
          this.codigoCurso = data?.codigo_curso || null;
          this.fechaIniCurso = this.parseFechaToDate(data?.fecha_ini);
          this.fechaFinCurso = this.parseFechaToDate(data?.fecha_fin);
          this.periodoAbierto = data?.periodo_abierto || false;
          this.fechaIniPrematricula = this.parseFechaToDate(
            data?.fecha_ini_prematricula
          );
          this.fechaFinPrematricula = this.parseFechaToDate(
            data?.fecha_fin_prematricula
          );
          this.cd.markForCheck();

          if (!this.periodoAbierto) {
            Swal.fire({
              icon: 'info',
              title: this.translate.instant('PREMATRICULA.PERIODO_CERRADO'),
              text: this.translate.instant(
                'PREMATRICULA.PERIODO_NO_DISPONIBLE'
              ),
              confirmButtonText: this.translate.instant('ACEPTAR')
            });
          }
        },
        error: (err) => {
          this.cd.markForCheck();
          Swal.fire({
            icon: 'error',
            title: this.translate.instant('ERROR'),
            text: this.translate.instant('PREMATRICULA.ERROR_CARGAR_CURSO'),
            confirmButtonText: this.translate.instant('ACEPTAR')
          });
        }
      });
  }

  private initForms(): void {
    this.localizadorForm = this.fb.group({
      localizador: ['', [Validators.required, Validators.minLength(6)]]
    });

    this.identificacionForm = this.fb.group({
      dni: [''],
      telefono: [''],
      email: ['', [Validators.email]],
      fecha_nacimiento: [null]
    });

    this.tutorForm = this.fb.group({
      dni: ['', [Validators.required]],
      nombre: ['', [Validators.required, Validators.minLength(2)]],
      apellido1: ['', [Validators.required, Validators.minLength(2)]],
      apellido2: [''],
      direccion: ['', [Validators.required]],
      poblacion: ['', [Validators.required]],
      cod_post: ['', [Validators.required]],
      provincia: ['', [Validators.required]],
      email: ['', [Validators.required, Validators.email]],
      tel: [''],
      tel2: [''],
      fecha_nacimiento: [null, [Validators.required]],
      sexo: ['', [Validators.required]]
    });

    this.initAlumnoForm();
  }

  private initAlumnoForm(): void {
    this.alumnoActualForm = this.fb.group({
      id_alumno: [null],
      dni: ['', [Validators.required]],
      nombre: ['', [Validators.required, Validators.minLength(2)]],
      apellido1: ['', [Validators.required, Validators.minLength(2)]],
      apellido2: [''],
      direccion: ['', [Validators.required]],
      poblacion: ['', [Validators.required]],
      cod_post: ['', [Validators.required]],
      provincia: ['', [Validators.required]],
      email: ['', [Validators.email]],
      tel: [''],
      tel2: [''],
      fecha_nacimiento: [null, [Validators.required]],
      sexo: ['', [Validators.required]]
    });
  }

  // =============================================
  //           NAVEGACIÓN DEL WIZARD
  // ==============================================

  seleccionarModo(modo: ModoAcceso): void {
    // Limpiar datos anteriores antes de iniciar cualquier flujo
    this.limpiarDatosAnteriores();
    this.initForms();

    this.modoAcceso = modo;

    // Si el periodo está cerrado y se accede por localizador o identificación, activar modo consulta
    if (
      !this.periodoAbierto &&
      (modo === 'localizador' || modo === 'identificacion')
    ) {
      this.modoConsulta = true;
    } else {
      this.modoConsulta = false;
    }

    switch (modo) {
      case 'localizador':
        this.pasoActual = 'busqueda_localizador';
        this.pasoNumero = 1;
        break;
      case 'identificacion':
        this.pasoActual = 'identificacion_tutor';
        this.pasoNumero = 1;
        break;
      case 'nuevo':
        this.pasoActual = 'datos_tutor';
        this.pasoNumero = 1;
        break;
    }
    this.cd.markForCheck();
  }

  volver(): void {
    switch (this.pasoActual) {
      case 'busqueda_localizador':
      case 'identificacion_tutor':
      case 'estado_solicitud':
        this.pasoActual = 'inicio';
        this.pasoNumero = 0;
        this.modoConsulta = false;
        break;
      case 'datos_tutor':
        // Si hay un paso anterior guardado (ej: venimos de editar tutor desde lista_alumnos)
        if (this.pasoAnterior) {
          this.pasoActual = this.pasoAnterior;
          this.pasoNumero = this.pasoAnterior === 'lista_alumnos' ? 3 : 1;
          this.pasoAnterior = null;
        } else if (this.modoAcceso === 'identificacion') {
          this.pasoActual = 'identificacion_tutor';
          this.pasoNumero = 1;
        } else {
          this.pasoActual = 'inicio';
          this.pasoNumero = 0;
        }
        break;
      case 'lista_alumnos':
        // Si viene de una solicitud existente (localizador o identificación con prematrícula),
        // volver al inicio en vez de datos_tutor
        if (
          this.tienePrematriculaExistente ||
          this.modoAcceso === 'localizador'
        ) {
          this.pasoActual = 'inicio';
          this.pasoNumero = 0;
        } else {
          this.pasoActual = 'datos_tutor';
          this.pasoNumero = 2;
        }
        break;
      case 'datos_alumno':
        this.pasoActual = 'lista_alumnos';
        this.pasoNumero = 3;
        this.alumnoEditandoIndex = -1;
        break;
      case 'preferencias_horario':
        // Si estamos editando un alumno existente en la lista, volver a lista_alumnos
        // Si es un alumno nuevo que estamos añadiendo, volver a datos_alumno
        if (this.alumnoEditandoIndex >= 0 || this.alumnoActualEsExistente) {
          this.pasoActual = 'lista_alumnos';
          this.pasoNumero = 3;
        } else {
          this.pasoActual = 'datos_alumno';
          this.pasoNumero = 4;
        }
        this.preferenciasSeleccionadas = [];
        break;
      case 'resumen':
        this.pasoActual = 'lista_alumnos';
        this.pasoNumero = 3;
        break;
    }
    this.cd.markForCheck();
  }

  irAInicio(): void {
    Swal.fire({
      icon: 'warning',
      title: this.translate.instant('CONFIRMACION'),
      text: this.translate.instant('PREMATRICULA.CONFIRMAR_REINICIAR'),
      showCancelButton: true,
      confirmButtonText: this.translate.instant('ACEPTAR'),
      cancelButtonText: this.translate.instant('CANCELAR')
    }).then((result) => {
      if (result.isConfirmed) {
        this.reiniciarProceso();
      }
    });
  }

  reiniciarProceso(): void {
    this.pasoActual = 'inicio';
    this.pasoNumero = 0;
    this.modoAcceso = 'nuevo';
    this.limpiarDatosAnteriores();
    this.initForms();
    this.cd.markForCheck();
  }

  /**
   * Limpia todos los datos de búsquedas/solicitudes anteriores.
   * Se debe llamar antes de iniciar cualquier nueva búsqueda o alta.
   */
  private limpiarDatosAnteriores(): void {
    this.localizadorExistente = null;
    this.localizadorBuscado = '';
    this.tutorEncontrado = false;
    this.tutorExistente = null;
    this.editandoTutorExistente = false;
    this.alumnosExistentes = [];
    this.alumnosPrematricula = [];
    this.alumnoEditandoIndex = -1;
    this.alumnoActualIdNivel = null;
    this.alumnoActualEsExistente = false;
    this.alumnoActualNivelMaximoSuperado = false;
    this.alumnoActualUltimoNivelCursado = null;
    this.clasesDisponiblesActual = [];
    this.preferenciasSeleccionadas = [];
    this.aceptaTerminos = false;
    this.aceptaPrivacidad = false;
    this.observacionesSolicitante = '';
    this.tienePrematriculaExistente = false;
    this.prematriculaExistenteInfo = null;
  }

  alumnoYaAgregado(alumno: DatosAlumnoPrematricula): boolean {
    return this.alumnosPrematricula.some(
      (a) => a.datos.get('dni')?.value === alumno.dni
    );
  }

  // =============================================
  //           BÚSQUEDA POR LOCALIZADOR
  // =============================================

  buscarPorLocalizador(): void {
    if (this.localizadorForm.invalid) return;

    const localizador = this.localizadorForm.get('localizador')?.value;

    // Limpiar datos anteriores antes de cargar nuevos
    this.limpiarDatosAnteriores();

    this.prematriculaService
      .buscarPorLocalizador({ localizador })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (requestResponse: any) => {
          if (requestResponse?.data?.solicitud?.exists) {
            this.localizadorExistente =
              requestResponse?.data?.solicitud?.localizador || null;
            this.cargarSolicitudExistente(requestResponse?.data?.solicitud);
            this.cd.markForCheck();
          } else {
            Swal.fire({
              icon: 'warning',
              title: this.translate.instant(
                'PREMATRICULA.LOCALIZADOR_NO_ENCONTRADO'
              ),
              text: this.translate.instant(
                'PREMATRICULA.LOCALIZADOR_NO_ENCONTRADO_MSG'
              ),
              confirmButtonText: this.translate.instant('ACEPTAR')
            });
          }
        },
        error: (err) => {}
      });
  }

  private cargarSolicitudExistente(solicitud: PrematriculaSolicitud): void {
    // Cargar datos del tutor
    this.tutorForm.patchValue({
      dni: solicitud.tutor_dni,
      nombre: solicitud.tutor_nombre,
      apellido1: solicitud.tutor_apellido1,
      apellido2: solicitud.tutor_apellido2,
      direccion: solicitud.tutor_direccion,
      poblacion: solicitud.tutor_poblacion,
      cod_post: solicitud.tutor_cod_post,
      provincia: solicitud.tutor_provincia,
      email: solicitud.tutor_email,
      tel: solicitud.tutor_tel,
      tel2: solicitud.tutor_tel2,
      fecha_nacimiento: this.parseFechaToDate(solicitud.tutor_fecha_nacimiento),
      sexo: solicitud.tutor_sexo
    });

    this.tutorExistente = {
      id_tutor: solicitud.id_tutor,
      dni: solicitud.tutor_dni,
      nombre: solicitud.tutor_nombre,
      apellido1: solicitud.tutor_apellido1,
      apellido2: solicitud.tutor_apellido2,
      direccion: solicitud.tutor_direccion,
      poblacion: solicitud.tutor_poblacion,
      cod_post: solicitud.tutor_cod_post,
      provincia: solicitud.tutor_provincia,
      email: solicitud.tutor_email,
      tel: solicitud.tutor_tel,
      tel2: solicitud.tutor_tel2,
      fecha_nacimiento: solicitud.tutor_fecha_nacimiento,
      sexo: solicitud.tutor_sexo as Sexo,
      es_tutor_existente: !!solicitud.id_tutor
    };

    // Cargar alumnos
    this.alumnosPrematricula = [];
    this.alumnosExistentes = [];
    if (solicitud.alumnos) {
      for (const alumno of solicitud.alumnos) {
        const alumnoForm = this.crearAlumnoForm();
        alumnoForm.patchValue({
          id_alumno: alumno.id_alumno,
          dni: alumno.alumno_dni,
          nombre: alumno.alumno_nombre,
          apellido1: alumno.alumno_apellido1,
          apellido2: alumno.alumno_apellido2,
          direccion: alumno.alumno_direccion,
          poblacion: alumno.alumno_poblacion,
          cod_post: alumno.alumno_cod_post,
          provincia: alumno.alumno_provincia,
          email: alumno.alumno_email,
          tel: alumno.alumno_tel,
          tel2: alumno.alumno_tel2,
          fecha_nacimiento: this.parseFechaToDate(
            alumno.alumno_fecha_nacimiento
          ),
          sexo: alumno.alumno_sexo
        });

        // es_alumno_existente: 1 = existente (no editable), 0 = nuevo (editable)
        const esExistente =
          (alumno.es_alumno_existente as any) == 1 || !!alumno.id_alumno;

        this.alumnosPrematricula.push({
          datos: alumnoForm,
          preferencias: alumno.preferencias_horario || [],
          clasesDisponibles: [],
          esExistente: esExistente,
          esNuevo: !esExistente,
          // Campos para solicitudes resueltas
          estadoAlumno: alumno.estado_alumno as any,
          codigoClaseAsignada: alumno.codigo_clase_asignada,
          codigoNivel: alumno.codigo_nivel,
          horarioAsignado: alumno.horario_asignado
        });

        // Poblar alumnosExistentes para mostrar en cards expandibles
        if (esExistente) {
          this.alumnosExistentes.push({
            id_alumno: alumno.id_alumno,
            dni: alumno.alumno_dni,
            nombre: alumno.alumno_nombre,
            apellido1: alumno.alumno_apellido1,
            apellido2: alumno.alumno_apellido2,
            direccion: alumno.alumno_direccion,
            poblacion: alumno.alumno_poblacion,
            cod_post: alumno.alumno_cod_post,
            provincia: alumno.alumno_provincia,
            email: alumno.alumno_email,
            tel: alumno.alumno_tel,
            tel2: alumno.alumno_tel2,
            fecha_nacimiento: alumno.alumno_fecha_nacimiento,
            sexo: alumno.alumno_sexo as any
          });
        }
      }
    }

    this.tutorEncontrado = true;
    this.tienePrematriculaExistente = true;

    // Cargar observaciones del solicitante si existen
    this.observacionesSolicitante = solicitud.observaciones_solicitante || '';

    // Asignar información de la solicitud existente para poder revocarla
    this.prematriculaExistenteInfo = {
      id_solicitud: solicitud.id_solicitud,
      localizador: solicitud.localizador,
      estado: solicitud.estado,
      fecha_solicitud: solicitud.fecha_solicitud as string,
      observaciones_centro: solicitud.observaciones_centro || null
    };

    // Ir a la pantalla de estado de solicitud para mostrar el estado actual
    this.pasoActual = 'estado_solicitud';
    this.pasoNumero = 2;
    this.cd.markForCheck();
  }

  // =============================================
  //           IDENTIFICACIÓN DE TUTOR
  // =============================================

  identificarTutor(): void {
    const datos = this.identificacionForm.value;
    const camposRellenos = [
      datos.dni,
      datos.telefono,
      datos.email,
      datos.fecha_nacimiento
    ].filter((v) => v && v !== '').length;

    if (camposRellenos < 3) {
      Swal.fire({
        icon: 'warning',
        title: this.translate.instant('PREMATRICULA.DATOS_INSUFICIENTES'),
        text: this.translate.instant('PREMATRICULA.RELLENAR_TRES_CAMPOS'),
        confirmButtonText: this.translate.instant('ACEPTAR')
      });
      return;
    }

    const payload: any = {
      telefono: datos.telefono,
      email: datos.email
    };
    const dni =
      typeof datos.dni === 'string' ? datos.dni.toUpperCase().trim() : '';
    if (dni) {
      payload.dni = dni;
    }
    const fechaIdentificacion = this.formatFechaToString(
      datos.fecha_nacimiento
    );
    if (fechaIdentificacion) {
      payload.fecha_nacimiento = fechaIdentificacion;
    }
    // Limpiar datos anteriores antes de cargar nuevos
    this.limpiarDatosAnteriores();

    this.prematriculaService
      .identificarTutor(payload)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (requestResponse: any) => {
          const responseData = requestResponse?.data;
          if (responseData?.encontrado && responseData?.datos?.length > 0) {
            // Nuevo formato: datos es un array [tutor, alumno1, alumno2, ...]
            const datosArray = responseData.datos;
            const tutorData = datosArray[0]; // Posición 0 es el tutor
            const alumnosData = datosArray.slice(1); // Resto son alumnos

            this.tutorEncontrado = true;
            this.tutorExistente = tutorData;
            this.alumnosExistentes = this.mapAlumnosAsociados(alumnosData);
            this.cargarDatosTutorExistente(tutorData);

            // Verificar si ya tiene prematrícula existente
            const prematriculaExistente = responseData?.prematricula_existente;
            if (prematriculaExistente) {
              this.tienePrematriculaExistente = true;
              this.prematriculaExistenteInfo = {
                id_solicitud: prematriculaExistente.id_solicitud,
                localizador: prematriculaExistente.localizador,
                estado: prematriculaExistente.estado,
                fecha_solicitud: prematriculaExistente.fecha_solicitud,
                observaciones_centro:
                  prematriculaExistente.observaciones_centro || null
              };
              this.localizadorExistente = prematriculaExistente.localizador;

              // Ir directamente al resumen de la solicitud existente
              this.cargarPrematriculaExistente(
                prematriculaExistente.localizador
              );
            } else {
              if (this.modoConsulta) {
                // Periodo cerrado: no permitir nueva solicitud
                Swal.fire({
                  icon: 'info',
                  title: this.translate.instant(
                    'PREMATRICULA.PREMATRICULA_NO_ENCONTRADA'
                  ),
                  text: this.translate.instant(
                    'PREMATRICULA.PREMATRICULA_NO_ENCONTRADA_DESC'
                  ),
                  confirmButtonText: this.translate.instant('ACEPTAR')
                });
              } else {
                // Tutor existe pero NO tiene prematrícula previa: ir a crear nueva solicitud
                this.tienePrematriculaExistente = false;
                this.prematriculaExistenteInfo = null;
                this.pasoActual = 'datos_tutor';
                this.pasoNumero = 2;
              }
            }
          } else {
            if (this.modoConsulta) {
              // Periodo cerrado: no permitir registro de nuevo tutor
              Swal.fire({
                icon: 'info',
                title: this.translate.instant(
                  'PREMATRICULA.PREMATRICULA_NO_ENCONTRADA'
                ),
                text: this.translate.instant(
                  'PREMATRICULA.TUTOR_NO_ENCONTRADO_CONSULTA'
                ),
                confirmButtonText: this.translate.instant('ACEPTAR')
              });
            } else {
              Swal.fire({
                icon: 'info',
                title: this.translate.instant(
                  'PREMATRICULA.TUTOR_NO_ENCONTRADO'
                ),
                text: this.translate.instant(
                  'PREMATRICULA.REGISTRAR_COMO_NUEVO'
                ),
                showCancelButton: true,
                confirmButtonText: this.translate.instant('CONTINUAR'),
                cancelButtonText: this.translate.instant('CANCELAR')
              }).then((res) => {
                if (res.isConfirmed) {
                  this.modoAcceso = 'nuevo';
                  this.pasoActual = 'datos_tutor';
                  this.pasoNumero = 2;
                  this.cd.markForCheck();
                }
              });
            }
          }
          this.cd.markForCheck();
        },
        error: (err) => {
          this.cd.markForCheck();
          Swal.fire({
            icon: 'error',
            title: this.translate.instant('ERROR'),
            text: this.translate.instant('PREMATRICULA.ERROR_IDENTIFICAR'),
            confirmButtonText: this.translate.instant('ACEPTAR')
          });
        }
      });
  }

  /**
   * Carga una prematrícula existente por su localizador
   */
  private cargarPrematriculaExistente(localizador: string): void {
    this.prematriculaService
      .getPrematriculaExistente({ localizador })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (response: any) => {
          if (response?.data?.encontrado && response?.data?.solicitud) {
            this.cargarSolicitudExistente(response.data.solicitud);
          } else {
            Swal.fire({
              icon: 'error',
              title: this.translate.instant('ERROR'),
              text: this.translate.instant(
                'PREMATRICULA.ERROR_CARGAR_PREMATRICULA'
              ),
              confirmButtonText: this.translate.instant('ACEPTAR')
            });
          }
          this.cd.markForCheck();
        },
        error: () => {
          this.cd.markForCheck();
        }
      });
  }

  private cargarDatosTutorExistente(tutor: DatosTutor): void {
    this.tutorForm.patchValue({
      dni: tutor.dni,
      nombre: tutor.nombre,
      apellido1: tutor.apellido1,
      apellido2: tutor.apellido2,
      direccion: tutor.direccion,
      poblacion: tutor.poblacion,
      cod_post: tutor.cod_post,
      provincia: tutor.provincia,
      email: tutor.email,
      tel: tutor.tel,
      tel2: tutor.tel2,
      fecha_nacimiento: this.parseFechaToDate(tutor.fecha_nacimiento),
      sexo: tutor.sexo
    });

    if (tutor.es_tutor_existente) {
      this.tutorForm.get('dni')?.disable();
    }
  }

  /**
   * Permite editar los datos del tutor
   * Si el tutor es nuevo, va al formulario editable
   * Si el tutor es existente, también va al formulario pero con datos precargados
   */
  editarTutor(): void {
    // Guardar el paso anterior para volver correctamente
    this.pasoAnterior = this.pasoActual;
    // Marcar que estamos editando un tutor existente
    this.editandoTutorExistente = true;
    // Cargar datos del tutor en el formulario si existe
    if (this.tutorExistente) {
      this.cargarDatosTutorExistente(this.tutorExistente);
    }
    // Habilitar todos los campos del formulario para edición (excepto DNI si es existente)
    this.tutorForm.enable();
    if (this.tutorExistente?.es_tutor_existente) {
      this.tutorForm.get('dni')?.disable();
    }
    // Ir al paso de datos del tutor
    this.pasoActual = 'datos_tutor';
    this.pasoNumero = 2;
    this.cd.markForCheck();
  }

  // =============================================
  //           ESTADO DE SOLICITUD
  // =============================================

  /**
   * Obtiene el estado normalizado de la solicitud
   */
  getEstadoSolicitud(): string {
    return this.prematriculaExistenteInfo?.estado?.toLowerCase() || '';
  }

  /**
   * Obtiene el icono según el estado de la solicitud
   */
  getIconoEstado(): string {
    switch (this.getEstadoSolicitud()) {
      case 'resuelta':
        return 'mat:check_circle';
      case 'pendiente':
        return 'mat:schedule';
      default:
        return 'mat:schedule';
    }
  }

  /**
   * Obtiene el título según el estado de la solicitud
   */
  getTituloEstado(): string {
    switch (this.getEstadoSolicitud()) {
      case 'resuelta':
        return 'PREMATRICULA.ESTADO_RESUELTA';
      case 'pendiente':
        return 'PREMATRICULA.ESTADO_PENDIENTE';
      default:
        return 'PREMATRICULA.ESTADO_PENDIENTE';
    }
  }

  /**
   * Obtiene la descripción según el estado de la solicitud
   */
  getDescripcionEstado(): string {
    switch (this.getEstadoSolicitud()) {
      case 'resuelta':
        return 'PREMATRICULA.ESTADO_RESUELTA_DESC';
      case 'pendiente':
        return 'PREMATRICULA.ESTADO_PENDIENTE_DESC';
      default:
        return 'PREMATRICULA.ESTADO_PENDIENTE_DESC';
    }
  }

  /**
   * Continúa desde la pantalla de estado de solicitud a la lista de alumnos
   */
  continuarDesdeEstadoSolicitud(): void {
    this.pasoActual = 'lista_alumnos';
    this.pasoNumero = 3;
    this.cd.markForCheck();
  }

  /**
   * Revoca/elimina la solicitud de prematrícula actual
   */
  revocarSolicitud(): void {
    Swal.fire({
      icon: 'warning',
      title: this.translate.instant('PREMATRICULA.CONFIRMAR_REVOCAR'),
      html: this.translate.instant('PREMATRICULA.CONFIRMAR_REVOCAR_DESC'),
      showCancelButton: true,
      confirmButtonColor: '#dc2626',
      confirmButtonText: this.translate.instant(
        'PREMATRICULA.REVOCAR_SOLICITUD'
      ),
      cancelButtonText: this.translate.instant('CANCELAR')
    }).then((result) => {
      if (result.isConfirmed) {
        const idSolicitud = this.prematriculaExistenteInfo?.id_solicitud;
        if (!idSolicitud) {
          Swal.fire({
            icon: 'error',
            title: this.translate.instant('ERROR'),
            text: this.translate.instant('PREMATRICULA.ERROR_REVOCAR'),
            confirmButtonText: this.translate.instant('ACEPTAR')
          });
          return;
        }

        this.prematriculaService
          .revocarSolicitud(idSolicitud)
          .pipe(takeUntilDestroyed(this.destroyRef))
          .subscribe({
            next: () => {
              Swal.fire({
                icon: 'success',
                title: this.translate.instant(
                  'PREMATRICULA.SOLICITUD_REVOCADA'
                ),
                text: this.translate.instant(
                  'PREMATRICULA.SOLICITUD_REVOCADA_DESC'
                ),
                confirmButtonText: this.translate.instant('ACEPTAR')
              }).then(() => {
                this.reiniciarProceso();
              });
            },
            error: () => {
              Swal.fire({
                icon: 'error',
                title: this.translate.instant('ERROR'),
                text: this.translate.instant('PREMATRICULA.ERROR_REVOCAR'),
                confirmButtonText: this.translate.instant('ACEPTAR')
              });
            }
          });
      }
    });
  }

  private mapAlumnosAsociados(
    alumnos: any[] | undefined | null
  ): DatosAlumnoPrematricula[] {
    if (!alumnos) return [];
    return alumnos.map((alumno: any) => ({
      id_alumno: alumno?.id_alumno ?? alumno?.alumno_id ?? null,
      dni: alumno?.alumno_dni ?? alumno?.dni ?? '',
      nombre: alumno?.alumno_nombre ?? alumno?.nombre ?? '',
      apellido1: alumno?.alumno_apellido1 ?? alumno?.apellido1 ?? '',
      apellido2: alumno?.alumno_apellido2 ?? alumno?.apellido2 ?? '',
      direccion: alumno?.alumno_direccion ?? alumno?.direccion ?? '',
      poblacion: alumno?.alumno_poblacion ?? alumno?.poblacion ?? '',
      cod_post: alumno?.alumno_cod_post ?? alumno?.cod_post ?? '',
      provincia: alumno?.alumno_provincia ?? alumno?.provincia ?? '',
      email: alumno?.alumno_email ?? alumno?.email ?? '',
      tel: alumno?.alumno_tel ?? alumno?.tel ?? '',
      tel2: alumno?.alumno_tel2 ?? alumno?.tel2 ?? '',
      fecha_nacimiento:
        this.parseFechaToDate(
          alumno?.alumno_fecha_nacimiento ?? alumno?.fecha_nacimiento
        ) ??
        alumno?.alumno_fecha_nacimiento ??
        alumno?.fecha_nacimiento ??
        '',
      sexo: alumno?.alumno_sexo ?? alumno?.sexo ?? 'M',
      es_alumno_existente: true,
      id_nivel: alumno?.id_nivel ?? alumno?.alumno_id_nivel,
      nivel_maximo_superado: alumno?.nivel_maximo_superado ?? false,
      ultimo_nivel_cursado: alumno?.ultimo_nivel_cursado ?? null
    }));
  }

  // =============================================
  //           DATOS DEL TUTOR
  // =============================================

  continuarDesdeTutor(): void {
    const debeValidarFormulario = !this.tutorEncontrado;

    if (debeValidarFormulario && this.tutorForm.invalid) {
      this.marcarCamposComoTocados(this.tutorForm);
      Swal.fire({
        icon: 'warning',
        title: this.translate.instant('PREMATRICULA.DATOS_INCOMPLETOS'),
        text: this.translate.instant('PREMATRICULA.REVISAR_CAMPOS'),
        confirmButtonText: this.translate.instant('ACEPTAR')
      });
      return;
    }

    // Si es un tutor nuevo (Opción 3), verificar que el DNI y email no existan
    if (this.modoAcceso === 'nuevo' && !this.tutorEncontrado) {
      const dni = this.tutorForm.get('dni')?.value;
      const email = this.tutorForm.get('email')?.value;

      // Verificar DNI y email en paralelo
      this.validarDniYEmailTutor(dni, email);
      return;
    }

    this.pasoActual = 'lista_alumnos';
    this.pasoNumero = 3;
    this.cd.markForCheck();
  }

  /**
   * Valida que el DNI y email del tutor no existan en el sistema.
   * Si el DNI ya existe, ofrece al usuario cargar los datos encontrados
   * en lugar de obligarle a ir a la pantalla de identificación.
   */
  private validarDniYEmailTutor(dni: string, email: string): void {
    const dniUpper = dni?.toUpperCase().trim();

    // Verificar DNI primero
    if (dniUpper) {
      this.prematriculaService
        .existsDni({ dni: dniUpper, id_persona: 0 })
        .pipe(takeUntilDestroyed(this.destroyRef))
        .subscribe({
          next: (response: any) => {
            const data = response?.data || response;
            if (data?.exists) {
              // El DNI ya existe: ofrecer cargar los datos encontrados
              Swal.fire({
                icon: 'info',
                title: this.translate.instant(
                  'PREMATRICULA.DATOS_ENCONTRADOS_TITULO'
                ),
                html: `
                  <p>${this.translate.instant('PREMATRICULA.DATOS_ENCONTRADOS_MSG')}</p>
                  <p class="mt-2 text-sm" style="color:#6b7280;">
                    ${this.translate.instant('PREMATRICULA.DATOS_ENCONTRADOS_DETALLE')}
                  </p>
                `,
                showCancelButton: true,
                confirmButtonText: this.translate.instant(
                  'PREMATRICULA.CARGAR_DATOS'
                ),
                cancelButtonText: this.translate.instant('CANCELAR'),
                confirmButtonColor: '#3085d6'
              }).then((result) => {
                if (result.isConfirmed) {
                  this.cargarDatosTutorPorDni(dniUpper);
                }
                this.cd.markForCheck();
              });
              return;
            }

            // DNI no existe, verificar email
            this.validarEmailTutor(email);
          },
          error: () => {
            // En caso de error, continuar con validación de email
            this.validarEmailTutor(email);
          }
        });
    } else {
      this.validarEmailTutor(email);
    }
  }

  /**
   * Busca el tutor por DNI y precarga sus datos en el formulario,
   * continuando con el proceso de prematrícula.
   */
  private cargarDatosTutorPorDni(dni: string): void {
    this.prematriculaService
      .buscarTutorPorDni({ dni })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (response: any) => {
          const data = response?.data || response;
          if (data?.encontrado && data?.tutor) {
            const tutorData = {
              ...data.tutor,
              es_tutor_existente: true
            };
            this.tutorEncontrado = true;
            this.tutorExistente = tutorData;
            this.alumnosExistentes = this.mapAlumnosAsociados(
              data.alumnos_asociados || []
            );
            this.cargarDatosTutorExistente(tutorData);
            // Continuar al listado de alumnos
            this.pasoActual = 'lista_alumnos';
            this.pasoNumero = 3;
            this.cd.markForCheck();
          } else {
            Swal.fire({
              icon: 'error',
              title: this.translate.instant('ERROR'),
              text: this.translate.instant(
                'PREMATRICULA.ERROR_CARGAR_DATOS_TUTOR'
              ),
              confirmButtonText: this.translate.instant('ACEPTAR')
            });
          }
        },
        error: () => {
          Swal.fire({
            icon: 'error',
            title: this.translate.instant('ERROR'),
            text: this.translate.instant(
              'PREMATRICULA.ERROR_CARGAR_DATOS_TUTOR'
            ),
            confirmButtonText: this.translate.instant('ACEPTAR')
          });
        }
      });
  }

  /**
   * Valida que el email del tutor no exista en el sistema
   */
  private validarEmailTutor(email: string): void {
    if (email?.trim()) {
      this.prematriculaService
        .existsEmail({ email: email.trim(), id_persona: 0 })
        .pipe(takeUntilDestroyed(this.destroyRef))
        .subscribe({
          next: (response: any) => {
            const data = response?.data || response;
            if (data?.exists) {
              Swal.fire({
                icon: 'warning',
                title: this.translate.instant(
                  'PREMATRICULA.EMAIL_YA_REGISTRADO'
                ),
                text: this.translate.instant(
                  'PREMATRICULA.EMAIL_TUTOR_EXISTE_MSG'
                ),
                confirmButtonText: this.translate.instant('ACEPTAR')
              });
              return;
            }

            // Email no existe, continuar
            this.pasoActual = 'lista_alumnos';
            this.pasoNumero = 3;
            this.cd.markForCheck();
          },
          error: () => {
            // En caso de error, permitir continuar
            this.pasoActual = 'lista_alumnos';
            this.pasoNumero = 3;
            this.cd.markForCheck();
          }
        });
    } else {
      // Sin email, continuar
      this.pasoActual = 'lista_alumnos';
      this.pasoNumero = 3;
      this.cd.markForCheck();
    }
  }

  /**
   * Verifica si el DNI del tutor ya existe en el sistema
   */
  private verificarDniTutorNuevo(dni: string): void {
    this.prematriculaService
      .verificarDniTutor({ dni: dni.toUpperCase().trim() })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (response: any) => {
          const data = response?.data || response;

          if (data?.existe) {
            // El DNI ya existe, sugerir usar Opción 1 o 2
            Swal.fire({
              icon: 'warning',
              title: this.translate.instant('PREMATRICULA.DNI_YA_REGISTRADO'),
              html: `
                <p>${this.translate.instant(
                  'PREMATRICULA.DNI_TUTOR_EXISTE_MSG'
                )}</p>
                <p class="mt-2">${this.translate.instant(
                  'PREMATRICULA.USAR_OPCION_1_O_2'
                )}</p>
              `,
              showCancelButton: true,
              confirmButtonText: this.translate.instant(
                'PREMATRICULA.IR_A_IDENTIFICACION'
              ),
              cancelButtonText: this.translate.instant('CANCELAR')
            }).then((result) => {
              if (result.isConfirmed) {
                // Redirigir a identificación de tutor
                this.modoAcceso = 'identificacion';
                this.pasoActual = 'identificacion_tutor';
                this.pasoNumero = 1;
                // Pre-rellenar el DNI en el formulario de identificación
                this.identificacionForm.patchValue({ dni: dni });
              }
              this.cd.markForCheck();
            });
          } else {
            // DNI no existe, continuar normalmente
            this.pasoActual = 'lista_alumnos';
            this.pasoNumero = 3;
          }
          this.cd.markForCheck();
        },
        error: () => {
          // En caso de error, permitir continuar
          this.pasoActual = 'lista_alumnos';
          this.pasoNumero = 3;
          this.cd.markForCheck();
        }
      });
  }

  private marcarCamposComoTocados(form: FormGroup): void {
    Object.keys(form.controls).forEach((key) => {
      const control = form.get(key);
      control?.markAsTouched();
    });
  }

  // =============================================
  //           GESTIÓN DE ALUMNOS
  // =============================================

  agregarNuevoAlumno(): void {
    this.initAlumnoForm();
    this.alumnoEditandoIndex = -1;
    this.alumnoActualIdNivel = null;
    this.alumnoActualEsExistente = false;
    this.alumnoActualNivelMaximoSuperado = false;
    this.alumnoActualUltimoNivelCursado = null;
    this.clasesDisponiblesActual = [];
    this.pasoActual = 'datos_alumno';
    this.pasoNumero = 4;
    this.cd.markForCheck();
  }

  agregarAlumnoExistente(alumno: DatosAlumnoPrematricula): void {
    // Verificar que no esté ya añadido
    const yaExiste = this.alumnosPrematricula.some(
      (a) => a.datos.get('dni')?.value === alumno.dni
    );

    if (yaExiste) {
      Swal.fire({
        icon: 'warning',
        title: this.translate.instant('PREMATRICULA.ALUMNO_YA_AGREGADO'),
        text: this.translate.instant('PREMATRICULA.ALUMNO_EN_LISTA'),
        confirmButtonText: this.translate.instant('ACEPTAR')
      });
      return;
    }

    this.initAlumnoForm();
    this.alumnoActualForm.patchValue({
      id_alumno: alumno.id_alumno,
      dni: alumno.dni,
      nombre: alumno.nombre,
      apellido1: alumno.apellido1,
      apellido2: alumno.apellido2,
      direccion: alumno.direccion,
      poblacion: alumno.poblacion,
      cod_post: alumno.cod_post,
      provincia: alumno.provincia,
      email: alumno.email,
      tel: alumno.tel,
      tel2: alumno.tel2,
      fecha_nacimiento: this.parseFechaToDate(alumno.fecha_nacimiento),
      sexo: alumno.sexo
    });

    this.alumnoActualForm.get('dni')?.disable();
    this.alumnoEditandoIndex = -1;
    this.alumnoActualIdNivel = alumno.id_nivel || null;
    this.alumnoActualEsExistente = true;
    this.preferenciasSeleccionadas = [];

    // Para alumnos existentes, ir directo a preferencias de horario
    this.pasoActual = 'preferencias_horario';
    this.pasoNumero = 4;

    // Cargar horarios disponibles usando id_alumno
    this.cargarClasesDisponibles(alumno.id_alumno || 0);
    this.cd.markForCheck();
  }

  /**
   * Edita los datos personales de un alumno (solo disponible si esNuevo = true)
   */
  editarDatosAlumno(index: number): void {
    const alumno = this.alumnosPrematricula[index];

    // Solo permitir editar datos si el alumno es nuevo (dado de alta en prematrícula)
    if (!alumno.esNuevo) {
      Swal.fire({
        icon: 'warning',
        title: this.translate.instant('PREMATRICULA.NO_EDITABLE'),
        text: this.translate.instant(
          'PREMATRICULA.ALUMNO_EXISTENTE_NO_EDITABLE'
        ),
        confirmButtonText: this.translate.instant('ACEPTAR')
      });
      return;
    }

    this.alumnoActualForm = this.crearAlumnoForm();
    this.alumnoActualForm.patchValue(alumno.datos.value);
    this.clasesDisponiblesActual = alumno.clasesDisponibles;
    this.alumnoEditandoIndex = index;
    this.alumnoActualIdNivel = alumno.idNivel || null;
    this.alumnoActualEsExistente = alumno.esExistente;
    this.preferenciasSeleccionadas = [...alumno.preferencias];

    this.pasoActual = 'datos_alumno';
    this.pasoNumero = 4;
    this.cd.markForCheck();
  }

  /**
   * Edita las preferencias de horario de un alumno (siempre disponible)
   */
  editarPreferenciasAlumno(index: number): void {
    const alumno = this.alumnosPrematricula[index];

    this.alumnoActualForm = this.crearAlumnoForm();
    this.alumnoActualForm.patchValue(alumno.datos.value);
    this.clasesDisponiblesActual = alumno.clasesDisponibles;
    this.alumnoEditandoIndex = index;
    this.alumnoActualIdNivel = alumno.idNivel || null;
    this.alumnoActualEsExistente = alumno.esExistente;
    this.preferenciasSeleccionadas = [...alumno.preferencias];

    // Cargar clases disponibles si no las tiene
    if (this.clasesDisponiblesActual.length === 0) {
      this.cargarClasesDisponibles(alumno.esExistente ? 0 : 0);
    }

    this.pasoActual = 'preferencias_horario';
    this.pasoNumero = 4;
    this.cd.markForCheck();
  }

  /**
   * @deprecated Usar editarDatosAlumno o editarPreferenciasAlumno
   */
  editarAlumno(index: number): void {
    const alumno = this.alumnosPrematricula[index];
    // Si es nuevo, ir a datos; si es existente, ir a preferencias
    if (alumno.esNuevo) {
      this.editarDatosAlumno(index);
    } else {
      this.editarPreferenciasAlumno(index);
    }
  }

  /**
   * Devuelve los alumnos existentes que aún no están en alumnosPrematricula
   */
  getAlumnosExistentesSinPreferencias(): DatosAlumnoPrematricula[] {
    return this.alumnosExistentes.filter(
      (alumno) => !this.alumnoYaAgregado(alumno)
    );
  }

  eliminarAlumno(index: number): void {
    Swal.fire({
      icon: 'warning',
      title: this.translate.instant('CONFIRMACION'),
      text: this.translate.instant('PREMATRICULA.CONFIRMAR_ELIMINAR_ALUMNO'),
      showCancelButton: true,
      confirmButtonText: this.translate.instant('ELIMINAR'),
      cancelButtonText: this.translate.instant('CANCELAR')
    }).then((result) => {
      if (result.isConfirmed) {
        this.alumnosPrematricula.splice(index, 1);
        this.cd.markForCheck();
      }
    });
  }

  private crearAlumnoForm(): FormGroup {
    return this.fb.group({
      id_alumno: [null],
      dni: ['', [Validators.required]],
      nombre: ['', [Validators.required, Validators.minLength(2)]],
      apellido1: ['', [Validators.required, Validators.minLength(2)]],
      apellido2: [''],
      direccion: ['', [Validators.required]],
      poblacion: ['', [Validators.required]],
      cod_post: ['', [Validators.required]],
      provincia: ['', [Validators.required]],
      email: ['', [Validators.email]],
      tel: [''],
      tel2: [''],
      fecha_nacimiento: ['', [Validators.required]],
      sexo: ['', [Validators.required]]
    });
  }

  // =============================================
  //           DATOS DEL ALUMNO
  // =============================================

  onFechaNacimientoAlumnoChange(): void {
    const fechaNacimiento =
      this.alumnoActualForm.get('fecha_nacimiento')?.value;
    if (!fechaNacimiento) return;

    // Verificar si el alumno puede matricularse por edad
    const fechaStr = this.formatFechaToString(fechaNacimiento);
    if (fechaStr) {
      this.prematriculaService
        .allowStudientInscription({ fecha_nacimiento: fechaStr })
        .pipe(takeUntilDestroyed(this.destroyRef))
        .subscribe({
          next: (response: any) => {
            const data = response?.data || response;
            if (data?.allow_studient_inscription == 'false') {
              Swal.fire({
                icon: 'warning',
                title: this.translate.instant('PREMATRICULA.EDAD_NO_PERMITIDA'),
                text:
                  data?.message ||
                  this.translate.instant('PREMATRICULA.EDAD_NO_PERMITIDA_DESC'),
                confirmButtonText: this.translate.instant('ACEPTAR')
              });
              // Marcar el campo como inválido para bloquear la continuación
              this.alumnoActualForm
                .get('fecha_nacimiento')
                ?.setErrors({ edadNoPermitida: true });
              this.alumnoActualForm.get('fecha_nacimiento')?.markAsTouched();
            } else {
              // Limpiar el error si la edad es válida
              const fechaControl =
                this.alumnoActualForm.get('fecha_nacimiento');
              if (fechaControl?.errors?.['edadNoPermitida']) {
                fechaControl.setErrors(null);
              }
              // Cargar horarios disponibles solo si la edad es válida
              this.cargarClasesDisponibles(0);
            }
            this.cd.markForCheck();
          },
          error: () => {
            // En caso de error, continuar con la carga de horarios
            this.cargarClasesDisponibles(0);
          }
        });
    } else {
      // Para alumnos nuevos, cargar horarios con id_alumno = 0
      this.cargarClasesDisponibles(0);
    }
  }

  /**
   * Carga los horarios disponibles para un alumno.
   * @param idAlumno - ID del alumno (0 para alumno nuevo)
   */
  cargarClasesDisponibles(idAlumno: number = 0): void {
    if (!this.idCursoMatricula) return;

    const params = {
      id_curso_matricula: this.idCursoMatricula,
      id_alumno: idAlumno
    };

    this.prematriculaService
      .getClasesDisponibles(params)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (response: any) => {
          // La respuesta ahora incluye horarios, id_nivel, nivel_nombre, aprueba y nivel_maximo_superado
          const data = response?.data || response;
          this.clasesDisponiblesActual = data?.horarios || [];

          // Verificar si el alumno ha superado el nivel máximo
          if (data?.nivel_maximo_superado) {
            this.alumnoActualNivelMaximoSuperado = true;
            this.alumnoActualUltimoNivelCursado =
              data?.ultimo_nivel_cursado || data?.nivel_nombre || null;
          } else {
            this.alumnoActualNivelMaximoSuperado = false;
            this.alumnoActualUltimoNivelCursado = null;
            // Actualizar el nivel del alumno actual si viene en la respuesta
            if (data?.id_nivel) {
              this.alumnoActualIdNivel = data.id_nivel;
            }
          }
          this.cd.markForCheck();
        },
        error: (err) => {
          this.cd.markForCheck();
        }
      });
  }

  continuarAPreferencias(): void {
    // Solo validar formulario si es un alumno nuevo (no existente)
    if (!this.alumnoActualEsExistente && this.alumnoActualForm.invalid) {
      this.marcarCamposComoTocados(this.alumnoActualForm);
      Swal.fire({
        icon: 'warning',
        title: this.translate.instant('PREMATRICULA.DATOS_INCOMPLETOS'),
        text: this.translate.instant('PREMATRICULA.REVISAR_CAMPOS'),
        confirmButtonText: this.translate.instant('ACEPTAR')
      });
      return;
    }

    // Si es un alumno nuevo, validar DNI y email
    if (!this.alumnoActualEsExistente) {
      const dni = this.alumnoActualForm.get('dni')?.value;
      const email = this.alumnoActualForm.get('email')?.value;
      this.validarDniYEmailAlumno(dni, email);
      return;
    }

    this.irAPreferenciasHorario();
  }

  /**
   * Valida que el DNI y email del alumno no existan en el sistema
   */
  private validarDniYEmailAlumno(dni: string, email: string): void {
    const dniUpper = dni?.toUpperCase().trim();
    const idAlumno = this.alumnoActualForm.get('id_alumno')?.value || 0;

    // Verificar DNI primero
    if (dniUpper) {
      this.prematriculaService
        .existsDni({ dni: dniUpper, id_persona: idAlumno })
        .pipe(takeUntilDestroyed(this.destroyRef))
        .subscribe({
          next: (response: any) => {
            const data = response?.data || response;
            if (data?.exists) {
              Swal.fire({
                icon: 'warning',
                title: this.translate.instant('PREMATRICULA.DNI_YA_REGISTRADO'),
                text: this.translate.instant(
                  'PREMATRICULA.DNI_ALUMNO_EXISTE_MSG'
                ),
                confirmButtonText: this.translate.instant('ACEPTAR')
              });
              return;
            }

            // DNI no existe, verificar email
            this.validarEmailAlumno(email, idAlumno);
          },
          error: () => {
            // En caso de error, continuar con validación de email
            this.validarEmailAlumno(email, idAlumno);
          }
        });
    } else {
      this.validarEmailAlumno(email, idAlumno);
    }
  }

  /**
   * Valida que el email del alumno no exista en el sistema
   */
  private validarEmailAlumno(email: string, idAlumno: number): void {
    if (email?.trim()) {
      this.prematriculaService
        .existsEmail({ email: email.trim(), id_persona: idAlumno })
        .pipe(takeUntilDestroyed(this.destroyRef))
        .subscribe({
          next: (response: any) => {
            const data = response?.data || response;
            if (data?.exists) {
              Swal.fire({
                icon: 'warning',
                title: this.translate.instant(
                  'PREMATRICULA.EMAIL_YA_REGISTRADO'
                ),
                text: this.translate.instant(
                  'PREMATRICULA.EMAIL_ALUMNO_EXISTE_MSG'
                ),
                confirmButtonText: this.translate.instant('ACEPTAR')
              });
              return;
            }

            // Email no existe, continuar
            this.irAPreferenciasHorario();
          },
          error: () => {
            // En caso de error, permitir continuar
            this.irAPreferenciasHorario();
          }
        });
    } else {
      // Sin email, continuar
      this.irAPreferenciasHorario();
    }
  }

  /**
   * Navega a la pantalla de preferencias de horario
   */
  private irAPreferenciasHorario(): void {
    if (this.clasesDisponiblesActual.length === 0) {
      this.cargarClasesDisponibles(this.alumnoActualIdNivel);
    }

    this.pasoActual = 'preferencias_horario';
    this.pasoNumero = 5;
    this.cd.markForCheck();
  }

  // =============================================
  //           PREFERENCIAS DE HORARIO
  // =============================================

  preferenciasSeleccionadas: PrematriculaPreferenciaHorario[] = [];

  togglePreferenciaHorario(clase: ClaseDisponible): void {
    const index = this.preferenciasSeleccionadas.findIndex(
      (p) => p.id_clase === clase.id_clase
    );

    if (index > -1) {
      this.preferenciasSeleccionadas.splice(index, 1);
      // Reordenar
      this.preferenciasSeleccionadas.forEach((p, i) => {
        p.orden_preferencia = i + 1;
      });
    } else {
      this.preferenciasSeleccionadas.push({
        id_clase: clase.id_clase,
        orden_preferencia: this.preferenciasSeleccionadas.length + 1,
        clase_nombre: clase.codigo_clase,
        horario_descripcion: clase.horario,
        modalidad: clase.modalidad
      });
    }
    this.cd.markForCheck();
  }

  getOrdenPreferencia(idClase: number): number | null {
    const pref = this.preferenciasSeleccionadas.find(
      (p) => p.id_clase === idClase
    );
    return pref ? pref.orden_preferencia : null;
  }

  moverPreferencia(index: number, direccion: 'arriba' | 'abajo'): void {
    const newIndex = direccion === 'arriba' ? index - 1 : index + 1;
    if (newIndex < 0 || newIndex >= this.preferenciasSeleccionadas.length)
      return;

    const temp = this.preferenciasSeleccionadas[index];
    this.preferenciasSeleccionadas[index] =
      this.preferenciasSeleccionadas[newIndex];
    this.preferenciasSeleccionadas[newIndex] = temp;

    // Actualizar órdenes
    this.preferenciasSeleccionadas.forEach((p, i) => {
      p.orden_preferencia = i + 1;
    });
    this.cd.markForCheck();
  }

  guardarAlumnoConPreferencias(): void {
    if (
      this.preferenciasSeleccionadas.length <
      this.clasesDisponiblesActual.length
    ) {
      Swal.fire({
        icon: 'warning',
        title: this.translate.instant('PREMATRICULA.PREFERENCIAS_INCOMPLETAS'),
        text: this.translate.instant(
          'PREMATRICULA.SELECCIONAR_TODAS_PREFERENCIAS',
          {
            total: this.clasesDisponiblesActual.length
          }
        ),
        confirmButtonText: this.translate.instant('ACEPTAR')
      });
      return;
    }

    // Si estamos editando, preservar el valor original de esNuevo
    // Si es nuevo alumno, esNuevo = true (no existía en el sistema)
    let esNuevoValue: boolean;
    if (this.alumnoEditandoIndex >= 0) {
      // Preservar el valor original al editar
      esNuevoValue = this.alumnosPrematricula[this.alumnoEditandoIndex].esNuevo;
    } else {
      // Nuevo alumno: si no es existente en el sistema, es nuevo (editable)
      esNuevoValue = !this.alumnoActualEsExistente;
    }

    const alumnoData: AlumnoFormData = {
      datos: this.crearAlumnoForm(),
      preferencias: [...this.preferenciasSeleccionadas],
      clasesDisponibles: [...this.clasesDisponiblesActual],
      esExistente: this.alumnoActualEsExistente,
      idNivel: this.alumnoActualIdNivel || undefined,
      esNuevo: esNuevoValue
    };
    alumnoData.datos.patchValue(this.alumnoActualForm.getRawValue());

    if (this.alumnoEditandoIndex >= 0) {
      this.alumnosPrematricula[this.alumnoEditandoIndex] = alumnoData;
    } else {
      this.alumnosPrematricula.push(alumnoData);
    }

    // Limpiar y volver a lista
    this.preferenciasSeleccionadas = [];
    this.alumnoEditandoIndex = -1;
    this.initAlumnoForm();
    this.pasoActual = 'lista_alumnos';
    this.pasoNumero = 3;
    this.cd.markForCheck();

    Swal.fire({
      icon: 'success',
      title: this.translate.instant('PREMATRICULA.ALUMNO_GUARDADO'),
      showConfirmButton: false,
      timer: 1500
    });
  }

  // =============================================
  //           RESUMEN Y ENVÍO
  // =============================================

  irAResumen(): void {
    if (this.alumnosPrematricula.length === 0) {
      Swal.fire({
        icon: 'warning',
        title: this.translate.instant('PREMATRICULA.SIN_ALUMNOS'),
        text: this.translate.instant('PREMATRICULA.AGREGAR_AL_MENOS_UN_ALUMNO'),
        confirmButtonText: this.translate.instant('ACEPTAR')
      });
      return;
    }

    this.pasoActual = 'resumen';
    this.pasoNumero = 6;
    this.cd.markForCheck();
  }

  getTutorNombreCompleto(): string {
    const form = this.tutorForm.getRawValue();
    return `${form.nombre} ${form.apellido1} ${form.apellido2 || ''}`.trim();
  }

  getAlumnoNombreCompleto(alumno: AlumnoFormData): string {
    const datos = alumno.datos.getRawValue();
    return `${datos.nombre} ${datos.apellido1} ${datos.apellido2 || ''}`.trim();
  }

  /**
   * Obtiene el nombre del nivel asignado al alumno.
   * Prioriza: clasesDisponibles > preferencias > '-'
   */
  getNivelAlumno(alumno: AlumnoFormData): string {
    // Primero intentar desde clasesDisponibles (cuando se acaba de cargar horarios)
    if (alumno.clasesDisponibles?.length > 0) {
      return alumno.clasesDisponibles[0]?.codigo_nivel || '-';
    }
    // Si no hay clasesDisponibles, intentar desde preferencias (cuando se carga de solicitud)
    if (alumno.preferencias?.length > 0) {
      const pref = alumno.preferencias[0] as any;
      return pref?.nivel_nombre || pref?.codigo_nivel || '-';
    }
    return '-';
  }

  enviarSolicitud(): void {
    if (!this.aceptaTerminos || !this.aceptaPrivacidad) {
      Swal.fire({
        icon: 'warning',
        title: this.translate.instant('PREMATRICULA.ACEPTAR_CONDICIONES'),
        text: this.translate.instant('PREMATRICULA.DEBE_ACEPTAR_TERMINOS'),
        confirmButtonText: this.translate.instant('ACEPTAR')
      });
      return;
    }

    Swal.fire({
      icon: 'question',
      title: this.translate.instant('CONFIRMACION'),
      text: this.translate.instant('PREMATRICULA.CONFIRMAR_ENVIO'),
      showCancelButton: true,
      confirmButtonText: this.translate.instant('ENVIAR'),
      cancelButtonText: this.translate.instant('CANCELAR')
    }).then((result) => {
      if (result.isConfirmed) {
        this.procesarEnvio();
      }
    });
  }

  private procesarEnvio(): void {
    const tutorDatos = this.tutorForm.getRawValue();
    const tutorPayload: DatosTutor = {
      ...tutorDatos,
      fecha_nacimiento:
        this.formatFechaToString(tutorDatos.fecha_nacimiento) ||
        tutorDatos.fecha_nacimiento,
      es_tutor_existente: this.tutorEncontrado
    };

    const solicitud: SolicitudPrematriculaCompleta & {
      localizador: string;
      observaciones_solicitante?: string;
    } = {
      id_curso_matricula: this.idCursoMatricula!,
      localizador: this.localizadorExistente,
      tutor: {
        ...tutorPayload,
        id_tutor: this.tutorExistente?.id_tutor
      },
      alumnos: this.alumnosPrematricula.map((a) => {
        const datos = a.datos.getRawValue();
        return {
          datos: {
            id_alumno: datos.id_alumno,
            dni: datos.dni,
            nombre: datos.nombre,
            apellido1: datos.apellido1,
            apellido2: datos.apellido2,
            direccion: datos.direccion,
            poblacion: datos.poblacion,
            cod_post: datos.cod_post,
            provincia: datos.provincia,
            email: datos.email,
            tel: datos.tel,
            tel2: datos.tel2,
            fecha_nacimiento:
              this.formatFechaToString(datos.fecha_nacimiento) ||
              datos.fecha_nacimiento,
            sexo: datos.sexo,
            es_alumno_existente: a.esExistente,
            id_nivel: a.idNivel
          },
          preferencias_horario: a.preferencias
        };
      }),
      aceptacion_terminos: this.aceptaTerminos,
      aceptacion_privacidad: this.aceptaPrivacidad,
      observaciones_solicitante: this.observacionesSolicitante || undefined
    };

    const observable = this.localizadorExistente
      ? this.prematriculaService.actualizarSolicitud({
          localizador: this.localizadorExistente,
          solicitud
        })
      : this.prematriculaService.registrarSolicitud(solicitud);

    observable.pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: (requestResponse: any) => {
        if (!requestResponse?.error) {
          this.localizadorExistente =
            requestResponse?.data?.localizador || null;
          this.pasoActual = 'confirmacion';
          this.pasoNumero = 7;
          this.cd.markForCheck();

          // Send notifications via all channels (Comunicado 1)
          const idSolicitud = requestResponse?.data?.id_solicitud;
          if (idSolicitud) {
            this.enviarNotificacionesPrematricula(idSolicitud);
          }

          Swal.fire({
            icon: 'success',
            title: this.translate.instant('PREMATRICULA.SOLICITUD_ENVIADA'),
            html: `
                <p>${this.translate.instant('PREMATRICULA.LOCALIZADOR_GENERADO')}</p>
                <h2 class="text-2xl font-bold text-primary mt-4">${requestResponse?.data?.localizador}</h2>
                <p class="text-sm mt-2">${this.translate.instant('PREMATRICULA.GUARDAR_LOCALIZADOR')}</p>
              `,
            confirmButtonText: this.translate.instant('ACEPTAR')
          });
        } else {
          Swal.fire({
            icon: 'error',
            title: this.translate.instant('ERROR'),
            text:
              requestResponse?.mensaje ||
              this.translate.instant('PREMATRICULA.ERROR_ENVIO'),
            confirmButtonText: this.translate.instant('ACEPTAR')
          });
        }
      },
      error: (err) => {
        this.cd.markForCheck();
        Swal.fire({
          icon: 'error',
          title: this.translate.instant('ERROR'),
          text: this.translate.instant('PREMATRICULA.ERROR_ENVIO'),
          confirmButtonText: this.translate.instant('ACEPTAR')
        });
      }
    });
  }

  /**
   * Sends pre-enrollment confirmation notifications via all channels (WhatsApp, Push, Email)
   * Uses id_agrupacion_mensaje to group all messages for the same event
   */
  private enviarNotificacionesPrematricula(idSolicitud: number): void {
    // First, get a new id_agrupacion_mensaje to group all notifications
    this.globalMethodsService
      .getNewIdAgrupacionMensaje()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (response: any) => {
          const idAgrupacion = response?.data?.id_agrupacion_mensaje;
          if (idAgrupacion) {
            // Send notifications via all channels
            this.comunicadoService
              .sendPreEnrollmentConfirmationAllChannels({
                id_solicitud: idSolicitud,
                id_agrupacion_mensaje: idAgrupacion
              })
              .pipe(takeUntilDestroyed(this.destroyRef))
              .subscribe({
                next: () => {
                  // Notifications sent silently - no need to notify user
                },
                error: (err) => {
                  console.error(
                    'Error sending pre-enrollment notifications:',
                    err
                  );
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

  copiarLocalizador(): void {
    if (this.localizadorExistente) {
      navigator.clipboard.writeText(this.localizadorExistente);
      Swal.fire({
        icon: 'success',
        title: this.translate.instant('PREMATRICULA.LOCALIZADOR_COPIADO'),
        showConfirmButton: false,
        timer: 1500
      });
    }
  }

  copiarDatosTutor(): void {
    const tutorData = this.tutorForm.getRawValue();
    this.alumnoActualForm.patchValue({
      direccion: tutorData.direccion,
      poblacion: tutorData.poblacion,
      cod_post: tutorData.cod_post,
      provincia: tutorData.provincia,
      tel: tutorData.tel
    });
    this.cd.markForCheck();
  }

  getProgresoWizard(): number {
    // Si estamos en confirmación, siempre 100%
    if (this.pasoActual === 'confirmacion') {
      return 100;
    }
    // Mapeo de pasos a porcentaje de progreso
    const progresosPorPaso: Record<PasoPrematricula, number> = {
      seleccion_idioma: 0,
      inicio: 14,
      busqueda_localizador: 14,
      identificacion_tutor: 14,
      estado_solicitud: 28,
      datos_tutor: 28,
      lista_alumnos: 42,
      datos_alumno: 56,
      preferencias_horario: 70,
      resumen: 85,
      confirmacion: 100
    };
    return progresosPorPaso[this.pasoActual] ?? 0;
  }

  getErrorMessage(control: AbstractControl | null, fieldName: string): string {
    if (!control || !control.errors) return '';

    if (control.errors['required']) {
      return this.translate.instant('CAMPO_REQUERIDO');
    }
    if (control.errors['email']) {
      return this.translate.instant('EMAIL_INVALIDO');
    }
    if (control.errors['pattern']) {
      if (fieldName === 'tel' || fieldName === 'tel2') {
        return this.translate.instant('TELEFONO_INVALIDO');
      }
      if (fieldName === 'cod_post') {
        return this.translate.instant('CODIGO_POSTAL_INVALIDO');
      }
    }
    if (control.errors['minlength']) {
      return this.translate.instant('MINIMO_CARACTERES', {
        min: control.errors['minlength'].requiredLength
      });
    }
    if (control.errors['invalidDni']) {
      return this.translate.instant('DNI_INVALIDO');
    }

    return '';
  }

  /**
   * Formatea un numero de telefono guardado (ej. "34612345678") a formato
   * internacional legible (ej. "+34 612 34 56 78"). Si no se puede parsear,
   * devuelve el valor original.
   */
  formatPhone(value: string | null | undefined): string {
    if (value === null || value === undefined || value === '') return '';
    const digits = String(value).replace(/\D/g, '').replace(/^00/, '');
    if (!digits) return '';
    try {
      const parsed = parsePhoneNumberFromString('+' + digits);
      if (parsed) {
        return parsed.formatInternational();
      }
    } catch {
      // fallback abajo
    }
    return String(value);
  }

  // =============================================
  //           FOTOS DE PERFIL
  // =============================================

  getImageUrl(foto: string | null | undefined): string {
    return foto
      ? `${this.configService.getConfigProperty('urlImageProfile')}/${foto}`
      : '/assets/img/avatars/profile_alt.png';
  }

  setImageOnError(event: Event): void {
    const target = event.target as HTMLImageElement;
    target.src = '/assets/img/avatars/profile_alt.png';
  }
}
