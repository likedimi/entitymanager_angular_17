import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  DestroyRef,
  inject,
  Input,
  OnDestroy,
  OnInit,
  ViewChild
} from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  FormsModule,
  ReactiveFormsModule,
  UntypedFormControl
} from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatMenuModule } from '@angular/material/menu';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatBadgeModule } from '@angular/material/badge';
import { MatChipsModule } from '@angular/material/chips';
import { MatSelectModule } from '@angular/material/select';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { MatTabsModule } from '@angular/material/tabs';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { Subscription } from 'rxjs';
import { TableColumn } from '@vex/interfaces/table-column.interface';
import { SearchService } from 'src/app/services/other/search.service';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { fadeInUp400ms } from '@vex/animations/fade-in-up.animation';
import { stagger40ms } from '@vex/animations/stagger.animation';
import { VexPageLayoutComponent } from '@vex/components/vex-page-layout/vex-page-layout.component';
import { VexPageLayoutHeaderDirective } from '@vex/components/vex-page-layout/vex-page-layout-header.directive';
import { VexPageLayoutContentDirective } from '@vex/components/vex-page-layout/vex-page-layout-content.directive';
import { VexBreadcrumbsComponent } from '@vex/components/vex-breadcrumbs/vex-breadcrumbs.component';
import { CursoSelectorComponent } from '../../reusables/curso-selector/curso-selector.component';
import { PrematriculaService } from 'src/app/services/api/prematricula.service';
import { PrematriculaConfigService } from 'src/app/services/api/prematriculaconfig.service';
import { PermissionService } from 'src/app/services/other/permission.service';
import { GlobalMethodsService } from 'src/app/services/api/globalmethods.service';
import { ComunicadoService } from 'src/app/services/api/comunicado.service';
import Swal from 'sweetalert2';
import { AlumnoDetalleDialogComponent } from './alumno-detalle-dialog/alumno-detalle-dialog.component';
import { AsignarClaseDialogComponent } from './asignar-clase-dialog/asignar-clase-dialog.component';
import { ImageDialogComponent } from '../../dialogs/image/image.component';
import { ConfigService } from 'src/app/services/other/config.service';

// Interfaces para el componente
interface KpiData {
  totalSolicitudes: number;
  totalAlumnos: number;
  alumnosAsignados: number;
  alumnosEspera: number;
  ocupacionMedia: number;
  totalClases: number;
}

interface ClaseConAlumnos {
  id_clase: number;
  codigo_clase: string;
  id_nivel: number;
  codigo_nivel: string;
  capacidad: number;
  alumnos_asignados: number;
  alumnos_manual: number;
  ocupacion: number;
  horario: string;
  alumnos: AlumnoPrematriculaResumen[];
}

interface AlumnoPrematriculaResumen {
  id_prematricula_alumno: number;
  id_solicitud: number;
  id_alumno: number | null;
  alumno_nombre: string;
  alumno_apellido1: string;
  alumno_apellido2: string;
  alumno_dni: string;
  alumno_foto?: string;
  estado_alumno: 'PENDIENTE' | 'ASIGNADO' | 'LISTA_ESPERA' | 'MATRICULADO';
  puntuacion_alumno: number;
  id_clase_asignada: number | null;
  id_clase_manual: number | null;
  orden_preferencia_asignada: number | null;
  es_asignacion_manual: number;
  tutor_nombre: string;
  tutor_apellido1: string;
  localizador: string;
  es_alumno_existente: number;
}

interface AlumnoListaEspera {
  id_prematricula_alumno: number;
  id_solicitud: number;
  alumno_nombre: string;
  alumno_apellido1: string;
  alumno_apellido2: string;
  alumno_foto?: string;
  puntuacion_alumno: number;
  codigo_nivel: string;
  orden_nivel: number;
  localizador: string;
}

@Component({
  selector: 'vex-gestionprematricula',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    MatButtonModule,
    MatIconModule,
    MatTooltipModule,
    MatMenuModule,
    MatDialogModule,
    MatProgressBarModule,
    MatBadgeModule,
    MatChipsModule,
    MatSelectModule,
    MatFormFieldModule,
    MatInputModule,
    MatTableModule,
    MatSortModule,
    MatPaginatorModule,
    MatButtonToggleModule,
    MatTabsModule,
    TranslateModule,
    VexPageLayoutComponent,
    VexPageLayoutHeaderDirective,
    VexPageLayoutContentDirective,
    VexBreadcrumbsComponent,
    CursoSelectorComponent
  ],
  providers: [GlobalMethodsService, PrematriculaConfigService],
  templateUrl: './gestionprematricula.component.html',
  styleUrls: ['./gestionprematricula.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  animations: [fadeInUp400ms, stagger40ms]
})
export class GestionprematriculaComponent implements OnInit, OnDestroy {
  private destroyRef = inject(DestroyRef);
  private langChangeSub: Subscription;

  // Breadcrumbs
  crumbs: string[] = [this.translate.instant('GESTION_PREMATRICULA.TITULO')];

  // Layout control
  layoutCtrl = new UntypedFormControl('boxed');

  // Table columns and pagination
  @Input() columns: TableColumn<AlumnoPrematriculaResumen>[] = [];
  @ViewChild(MatPaginator, { static: false }) paginator?: MatPaginator;
  @ViewChild(MatSort, { static: false }) sort?: MatSort;
  dataSource!: MatTableDataSource<AlumnoPrematriculaResumen>;
  searchCtrl = new UntypedFormControl();
  pageSize = 10;
  pageSizeOptions: number[] = [10, 25, 50, 75];

  // Curso seleccionado
  cursoSeleccionado: any = null;
  cursosCargados = false;

  // KPIs
  kpis: KpiData = {
    totalSolicitudes: 0,
    totalAlumnos: 0,
    alumnosAsignados: 0,
    alumnosEspera: 0,
    ocupacionMedia: 0,
    totalClases: 0
  };

  // Animación de KPIs
  kpisAnimados: KpiData = {
    totalSolicitudes: 0,
    totalAlumnos: 0,
    alumnosAsignados: 0,
    alumnosEspera: 0,
    ocupacionMedia: 0,
    totalClases: 0
  };

  // Clases con alumnos (carrusel)
  clases: ClaseConAlumnos[] = [];
  claseActualIndex = 0;
  get claseActual(): ClaseConAlumnos | null {
    return this.clases.length > 0 ? this.clases[this.claseActualIndex] : null;
  }

  // Lista de espera
  listaEspera: AlumnoListaEspera[] = [];
  listaEsperaExpandida = false;
  listaEsperaPorNivel: { nivel: string; alumnos: AlumnoListaEspera[] }[] = [];
  listaEsperaPorNivelFiltrada: {
    nivel: string;
    alumnos: AlumnoListaEspera[];
  }[] = [];
  nivelEsperaActualIndex = 0;
  searchListaEsperaCtrl = new UntypedFormControl();

  // Clases disponibles para asignación manual
  clasesDisponibles: {
    id_clase: number;
    codigo_clase: string;
    codigo_nivel: string;
  }[] = [];

  // Para el dialog de imagen
  dialogRef: any = null;
  mouseOverTimeout: any = null;

  constructor(
    private cd: ChangeDetectorRef,
    private dialog: MatDialog,
    private translate: TranslateService,
    private prematriculaService: PrematriculaService,
    private prematriculaConfigService: PrematriculaConfigService,
    public permissionService: PermissionService,
    private searchService: SearchService,
    public configService: ConfigService,
    private globalMethodsService: GlobalMethodsService,
    private comunicadoService: ComunicadoService
  ) {
    this.setColumns();
  }

  /**
   * Indica si el curso seleccionado tiene datos de prematrícula
   * (usado para habilitar/deshabilitar los botones Recalcular y Notificar).
   */
  hayDatosCurso(): boolean {
    return (
      !!this.cursoSeleccionado &&
      (this.kpis.totalSolicitudes > 0 || this.kpis.totalAlumnos > 0)
    );
  }

  ngOnInit(): void {
    this.dataSource = new MatTableDataSource([]);

    this.langChangeSub = this.translate.onLangChange.subscribe(() => {
      this.setColumns();
    });

    this.searchCtrl.valueChanges.subscribe((value) =>
      this.searchService.applyFilter(this.dataSource, value)
    );

    // Filtro para lista de espera
    this.searchListaEsperaCtrl.valueChanges.subscribe((value) => {
      this.filtrarListaEspera(value);
    });
  }

  filtrarListaEspera(searchTerm: string): void {
    if (!searchTerm || searchTerm.trim() === '') {
      this.listaEsperaPorNivelFiltrada = [...this.listaEsperaPorNivel];
    } else {
      const term = searchTerm.toLowerCase().trim();
      this.listaEsperaPorNivelFiltrada = this.listaEsperaPorNivel
        .map((nivel) => ({
          nivel: nivel.nivel,
          alumnos: nivel.alumnos.filter(
            (alumno) =>
              alumno.alumno_nombre?.toLowerCase().includes(term) ||
              alumno.alumno_apellido1?.toLowerCase().includes(term) ||
              alumno.alumno_apellido2?.toLowerCase().includes(term) ||
              alumno.localizador?.toLowerCase().includes(term)
          )
        }))
        .filter((nivel) => nivel.alumnos.length > 0);
    }
    // Reset index si el nivel actual ya no existe
    if (
      this.nivelEsperaActualIndex >= this.listaEsperaPorNivelFiltrada.length
    ) {
      this.nivelEsperaActualIndex = 0;
    }
    this.cd.markForCheck();
  }

  ngOnDestroy(): void {
    if (this.langChangeSub) this.langChangeSub.unsubscribe();
    if (this.dialog) this.dialog.closeAll();
  }

  get visibleColumns() {
    return this.columns
      .filter((column) => column.visible)
      .map((column) => column.property);
  }

  setColumns() {
    this.columns = [
      { label: '', property: 'espacio', type: 'image', visible: true },
      {
        label: this.translate.instant('ALUMNO'),
        property: 'alumno_nombre',
        type: 'text',
        visible: true,
        cssClasses: ['font-medium']
      },
      {
        label: this.translate.instant('DNI'),
        property: 'alumno_dni',
        type: 'text',
        visible: true
      },
      {
        label: this.translate.instant('GESTION_PREMATRICULA.TIPO_ALUMNO'),
        property: 'tipo_alumno',
        type: 'text',
        visible: true
      },
      {
        label: this.translate.instant('GESTION_PREMATRICULA.PUNTOS'),
        property: 'puntuacion_alumno',
        type: 'text',
        visible: true
      },
      {
        label: this.translate.instant('ESTADO'),
        property: 'estado_alumno',
        type: 'text',
        visible: true
      },
      {
        label: this.translate.instant('GESTION_PREMATRICULA.TIPO_ASIGNACION'),
        property: 'es_asignacion_manual',
        type: 'text',
        visible: true
      },
      {
        label: this.translate.instant('ACCIONES'),
        property: 'actions',
        type: 'button',
        visible: true
      }
    ];
  }

  trackByProperty<T>(index: number, column: TableColumn<T>) {
    return column.property;
  }

  // =============================================
  //           SELECTOR DE CURSO
  // =============================================

  onCursoLoaded(): void {
    this.cursosCargados = true;
    this.cd.markForCheck();
  }

  onCursoSelected(idCurso: number): void {
    if (idCurso && idCurso > 0) {
      this.cursoSeleccionado = { id_curso_matricula: idCurso };
      this.cargarDatos();
    } else {
      this.cursoSeleccionado = null;
      this.resetDatos();
    }
  }

  // =============================================
  //           CARGA DE DATOS
  // =============================================

  cargarDatos(): void {
    if (!this.cursoSeleccionado?.id_curso_matricula) return;

    this.cd.markForCheck();

    this.prematriculaService
      .getDashboardPrematricula({
        id_curso_matricula: this.cursoSeleccionado.id_curso_matricula
      })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (response: any) => {
          const data = response?.data || response;

          // Actualizar KPIs
          this.kpis = {
            totalSolicitudes: data.kpis?.total_solicitudes || 0,
            totalAlumnos: data.kpis?.total_alumnos || 0,
            alumnosAsignados: data.kpis?.alumnos_asignados || 0,
            alumnosEspera: data.kpis?.alumnos_espera || 0,
            ocupacionMedia: data.kpis?.ocupacion_media || 0,
            totalClases: data.kpis?.total_clases || 0
          };

          // Animar KPIs
          this.animarKpis();

          // Actualizar clases
          this.clases = data.clases || [];
          this.claseActualIndex = 0;

          // Actualizar lista de espera agrupada por nivel
          this.listaEspera = data.lista_espera || [];
          this.agruparListaEsperaPorNivel();

          // Clases disponibles para asignación manual
          this.clasesDisponibles = data.clases_disponibles || [];

          // Actualizar dataSource de la tabla
          this.actualizarDataSourceTabla();
          this.cd.markForCheck();
        },
        error: (err) => {
          console.error('Error cargando datos:', err);
          this.cd.markForCheck();
          Swal.fire({
            icon: 'error',
            title: this.translate.instant('ERROR'),
            text: this.translate.instant('GESTION_PREMATRICULA.ERROR_CARGAR')
          });
        }
      });
  }

  resetDatos(): void {
    this.kpis = {
      totalSolicitudes: 0,
      totalAlumnos: 0,
      alumnosAsignados: 0,
      alumnosEspera: 0,
      ocupacionMedia: 0,
      totalClases: 0
    };
    this.kpisAnimados = { ...this.kpis };
    this.clases = [];
    this.claseActualIndex = 0;
    this.listaEspera = [];
    this.cd.markForCheck();
  }

  // =============================================
  //           ANIMACIÓN DE KPIs
  // =============================================

  animarKpis(): void {
    const duration = 1500;
    const steps = 60;
    const interval = duration / steps;

    // Resetear a 0 para que la animación sea visible
    const startValues = {
      totalSolicitudes: 0,
      totalAlumnos: 0,
      alumnosAsignados: 0,
      alumnosEspera: 0,
      ocupacionMedia: 0,
      totalClases: 0
    };
    this.kpisAnimados = { ...startValues };
    const endValues = { ...this.kpis };

    let step = 0;
    const timer = setInterval(() => {
      step++;
      const progress = this.easeOutQuad(step / steps);

      this.kpisAnimados = {
        totalSolicitudes: Math.round(
          startValues.totalSolicitudes +
            (endValues.totalSolicitudes - startValues.totalSolicitudes) *
              progress
        ),
        totalAlumnos: Math.round(
          startValues.totalAlumnos +
            (endValues.totalAlumnos - startValues.totalAlumnos) * progress
        ),
        alumnosAsignados: Math.round(
          startValues.alumnosAsignados +
            (endValues.alumnosAsignados - startValues.alumnosAsignados) *
              progress
        ),
        alumnosEspera: Math.round(
          startValues.alumnosEspera +
            (endValues.alumnosEspera - startValues.alumnosEspera) * progress
        ),
        ocupacionMedia: Math.round(
          startValues.ocupacionMedia +
            (endValues.ocupacionMedia - startValues.ocupacionMedia) * progress
        ),
        totalClases: Math.round(
          startValues.totalClases +
            (endValues.totalClases - startValues.totalClases) * progress
        )
      };

      this.cd.markForCheck();

      if (step >= steps) {
        clearInterval(timer);
        this.kpisAnimados = { ...endValues };
        this.cd.markForCheck();
      }
    }, interval);
  }

  private easeOutQuad(t: number): number {
    return t * (2 - t);
  }

  // =============================================
  //           NAVEGACIÓN CARRUSEL
  // =============================================

  navegarClaseAnterior(): void {
    if (this.claseActualIndex > 0) {
      this.claseActualIndex--;
      this.actualizarDataSourceTabla();
      this.cd.markForCheck();
    }
  }

  navegarClaseSiguiente(): void {
    if (this.claseActualIndex < this.clases.length - 1) {
      this.claseActualIndex++;
      this.actualizarDataSourceTabla();
      this.cd.markForCheck();
    }
  }

  irAClase(index: number): void {
    if (index >= 0 && index < this.clases.length) {
      this.claseActualIndex = index;
      this.actualizarDataSourceTabla();
      this.cd.markForCheck();
    }
  }

  // =============================================
  //           TABLA DE ALUMNOS
  // =============================================

  actualizarDataSourceTabla(): void {
    if (this.claseActual) {
      this.dataSource = new MatTableDataSource(this.claseActual.alumnos);
      this.dataSource.filterPredicate =
        this.searchService.createFilterPredicate<AlumnoPrematriculaResumen>();
      this.searchService.applyFilter(this.dataSource, this.searchCtrl.value);

      // Usar setTimeout para asegurar que el paginator esté disponible en el DOM
      setTimeout(() => {
        if (this.paginator) {
          this.dataSource.paginator = this.paginator;
        }
        if (this.sort) {
          this.dataSource.sort = this.sort;
        }
        this.cd.markForCheck();
      });
    } else {
      this.dataSource = new MatTableDataSource([]);
    }
    this.cd.markForCheck();
  }

  // =============================================
  //           LISTA DE ESPERA POR NIVELES
  // =============================================

  agruparListaEsperaPorNivel(): void {
    const niveles = new Map<
      string,
      { orden: number; alumnos: AlumnoListaEspera[] }
    >();

    this.listaEspera.forEach((alumno) => {
      const nivel = alumno.codigo_nivel || 'Sin nivel';
      const orden = alumno.orden_nivel || 999;
      if (!niveles.has(nivel)) {
        niveles.set(nivel, { orden, alumnos: [] });
      }
      niveles.get(nivel)!.alumnos.push(alumno);
    });

    // Ordenar por orden_nivel y luego los alumnos por puntuación descendente
    this.listaEsperaPorNivel = Array.from(niveles.entries())
      .sort((a, b) => a[1].orden - b[1].orden)
      .map(([nivel, data]) => ({
        nivel,
        alumnos: data.alumnos.sort(
          (x, y) => y.puntuacion_alumno - x.puntuacion_alumno
        )
      }));
    // Inicializar lista filtrada con todos los datos
    this.listaEsperaPorNivelFiltrada = [...this.listaEsperaPorNivel];
    this.nivelEsperaActualIndex = 0;
  }

  get nivelEsperaActual(): {
    nivel: string;
    alumnos: AlumnoListaEspera[];
  } | null {
    return this.listaEsperaPorNivelFiltrada.length > 0
      ? this.listaEsperaPorNivelFiltrada[this.nivelEsperaActualIndex]
      : null;
  }

  navegarNivelEsperaAnterior(): void {
    if (this.nivelEsperaActualIndex > 0) {
      this.nivelEsperaActualIndex--;
      this.cd.markForCheck();
    }
  }

  navegarNivelEsperaSiguiente(): void {
    if (
      this.nivelEsperaActualIndex <
      this.listaEsperaPorNivelFiltrada.length - 1
    ) {
      this.nivelEsperaActualIndex++;
      this.cd.markForCheck();
    }
  }

  irANivelEspera(index: number): void {
    if (index >= 0 && index < this.listaEsperaPorNivelFiltrada.length) {
      this.nivelEsperaActualIndex = index;
      this.cd.markForCheck();
    }
  }

  // =============================================
  //           RECALCULAR ASIGNACIONES
  // =============================================

  recalcularAsignaciones(): void {
    if (!this.cursoSeleccionado?.id_curso_matricula) return;

    Swal.fire({
      title: this.translate.instant(
        'GESTION_PREMATRICULA.CONFIRMAR_RECALCULAR'
      ),
      html: `
        <p>${this.translate.instant('GESTION_PREMATRICULA.CONFIRMAR_RECALCULAR_DESC')}</p>
        <p class="mt-3 text-sm" style="color:#b45309;">
          <strong>${this.translate.instant('ATENCION')}:</strong>
          ${this.translate.instant('GESTION_PREMATRICULA.AVISO_CIERRE_PERIODO')}
        </p>
      `,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#3085d6',
      cancelButtonColor: '#d33',
      confirmButtonText: this.translate.instant('CONFIRMAR'),
      cancelButtonText: this.translate.instant('CANCELAR')
    }).then((result) => {
      if (result.isConfirmed) {
        this.cerrarPeriodoYRecalcular();
      }
    });
  }

  /**
   * Cierra el periodo de prematrícula (fecha_fin = GETDATE()-1) si está
   * abierto y luego ejecuta el recálculo de asignaciones.
   */
  private cerrarPeriodoYRecalcular(): void {
    this.prematriculaConfigService
      .cerrarPeriodoPrematricula({
        id_curso_matricula: this.cursoSeleccionado.id_curso_matricula
      })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => this.ejecutarRecalculo(),
        error: (err) => {
          console.error('Error cerrando periodo de prematrícula:', err);
          this.cd.markForCheck();
          Swal.fire({
            icon: 'error',
            title: this.translate.instant('ERROR'),
            text: this.translate.instant(
              'GESTION_PREMATRICULA.ERROR_CERRAR_PERIODO'
            )
          });
        }
      });
  }

  private ejecutarRecalculo(): void {
    this.cd.markForCheck();

    this.prematriculaService
      .ejecutarAsignacionAutomatica({
        id_curso_matricula: this.cursoSeleccionado.id_curso_matricula
      })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (response: any) => {
          this.cd.markForCheck();

          Swal.fire({
            icon: 'success',
            title: this.translate.instant('EXITO'),
            text: this.translate.instant(
              'GESTION_PREMATRICULA.RECALCULO_EXITOSO'
            ),
            timer: 2000,
            showConfirmButton: false
          });

          // Recargar datos
          this.cargarDatos();
        },
        error: (err) => {
          console.error('Error recalculando:', err);
          this.cd.markForCheck();

          Swal.fire({
            icon: 'error',
            title: this.translate.instant('ERROR'),
            text: this.translate.instant(
              'GESTION_PREMATRICULA.ERROR_RECALCULAR'
            )
          });
        }
      });
  }

  // =============================================
  //           ASIGNACIÓN MANUAL
  // =============================================

  asignarManualmente(
    alumno: AlumnoPrematriculaResumen | AlumnoListaEspera
  ): void {
    const apellido2 =
      (alumno as AlumnoPrematriculaResumen).alumno_apellido2 || '';

    const dialogRef = this.dialog.open(AsignarClaseDialogComponent, {
      width: '500px',
      maxWidth: '95vw',
      data: {
        alumno_nombre: `${alumno.alumno_nombre} ${alumno.alumno_apellido1} ${apellido2}`,
        id_prematricula_alumno: alumno.id_prematricula_alumno,
        id_curso_matricula: this.cursoSeleccionado?.id_curso_matricula
      }
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result?.id_clase) {
        this.ejecutarAsignacionManual(
          alumno.id_prematricula_alumno,
          result.id_clase
        );
      }
    });
  }

  private ejecutarAsignacionManual(
    idPrematriculaAlumno: number,
    idClase: number
  ): void {
    this.prematriculaService
      .asignarClaseManual({
        id_prematricula_alumno: idPrematriculaAlumno,
        id_clase_manual: idClase
      })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => {
          Swal.fire({
            icon: 'success',
            title: this.translate.instant('EXITO'),
            text: this.translate.instant(
              'GESTION_PREMATRICULA.ASIGNACION_MANUAL_EXITOSA'
            ),
            timer: 2000,
            showConfirmButton: false
          });
          this.cargarDatos();
        },
        error: (err) => {
          console.error('Error asignando manualmente:', err);
          Swal.fire({
            icon: 'error',
            title: this.translate.instant('ERROR'),
            text: this.translate.instant(
              'GESTION_PREMATRICULA.ERROR_ASIGNACION_MANUAL'
            )
          });
        }
      });
  }

  quitarAsignacionManual(alumno: AlumnoPrematriculaResumen): void {
    Swal.fire({
      title: this.translate.instant(
        'GESTION_PREMATRICULA.CONFIRMAR_QUITAR_MANUAL'
      ),
      text: `${alumno.alumno_nombre} ${alumno.alumno_apellido1}`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#3085d6',
      confirmButtonText: this.translate.instant('QUITAR'),
      cancelButtonText: this.translate.instant('CANCELAR')
    }).then((result) => {
      if (result.isConfirmed) {
        this.prematriculaService
          .quitarClaseManual({
            id_prematricula_alumno: alumno.id_prematricula_alumno
          })
          .pipe(takeUntilDestroyed(this.destroyRef))
          .subscribe({
            next: () => {
              Swal.fire({
                icon: 'success',
                title: this.translate.instant('EXITO'),
                timer: 1500,
                showConfirmButton: false
              });
              this.cargarDatos();
            },
            error: () => {
              Swal.fire({
                icon: 'error',
                title: this.translate.instant('ERROR')
              });
            }
          });
      }
    });
  }

  // =============================================
  //           VER DETALLE ALUMNO
  // =============================================

  verDetalleAlumno(
    alumno: AlumnoPrematriculaResumen | AlumnoListaEspera
  ): void {
    const dialogRef = this.dialog.open(AlumnoDetalleDialogComponent, {
      width: '700px',
      maxWidth: '95vw',
      data: {
        id_prematricula_alumno: alumno.id_prematricula_alumno,
        id_solicitud: alumno.id_solicitud
      }
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result?.reload) {
        this.cargarDatos();
      }
    });
  }

  // =============================================
  //           LISTA DE ESPERA
  // =============================================

  toggleListaEspera(): void {
    this.listaEsperaExpandida = !this.listaEsperaExpandida;
    this.cd.markForCheck();
  }

  // =============================================
  //           UTILIDADES
  // =============================================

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

  getOcupacionClass(ocupacion: number): string {
    if (ocupacion >= 90) {
      return 'bg-red-500';
    } else if (ocupacion >= 70) {
      return 'bg-amber-500';
    } else {
      return 'bg-green-500';
    }
  }

  getOcupacionTextClass(ocupacion: number): string {
    if (ocupacion >= 90) {
      return 'text-red-600 dark:text-red-400';
    } else if (ocupacion >= 70) {
      return 'text-amber-600 dark:text-amber-400';
    } else {
      return 'text-green-600 dark:text-green-400';
    }
  }

  trackByClase(index: number, clase: ClaseConAlumnos): number {
    return clase.id_clase;
  }

  trackByAlumno(
    index: number,
    alumno: AlumnoPrematriculaResumen | AlumnoListaEspera
  ): number {
    return alumno.id_prematricula_alumno;
  }

  // =============================================
  //           IMAGEN DE PERFIL
  // =============================================

  getImageUrl(foto: string): string {
    return foto
      ? `${this.configService.getConfigProperty('urlImageProfile')}/${foto}`
      : '/assets/img/avatars/profile_alt.png';
  }

  setImageOnError(event: any): void {
    const target = event.target as HTMLImageElement;
    target.src = '/assets/img/avatars/profile_alt.png';
  }

  openImageDialog(
    event: MouseEvent,
    imageUrl: string,
    num_persona: string,
    nombre: string
  ): void {
    if (this.dialogRef) {
      return;
    }

    this.mouseOverTimeout = setTimeout(() => {
      const rect = (event.target as HTMLElement).getBoundingClientRect();
      const windowHeight = window.innerHeight;
      const availableSpaceBelow = windowHeight - rect.bottom;
      const dialogHeight = 250;

      let position: { top?: string; bottom?: string; left: string } = {
        left: `${rect.right + 10}px`
      };

      if (availableSpaceBelow < dialogHeight) {
        position.bottom = `${windowHeight - rect.top + 10}px`;
      } else {
        position.top = `${rect.bottom + 10}px`;
      }

      this.dialogRef = this.dialog.open(ImageDialogComponent, {
        data: { imageUrl, num_persona, nombre },
        position,
        hasBackdrop: false
      });

      this.dialogRef.afterClosed().subscribe(() => {
        this.dialogRef = null;
      });
    }, 300);
  }

  closeImageDialog(): void {
    if (this.mouseOverTimeout) {
      clearTimeout(this.mouseOverTimeout);
    }
    if (this.dialogRef) {
      this.dialogRef.close();
    }
  }

  // =============================================
  //           ENVIAR NOTIFICACIONES PLAZA ASIGNADA
  // =============================================

  /**
   * Shows confirmation dialog and sends plaza assignment notifications
   * via all channels (WhatsApp, Push, Email) - Comunicado 2
   */
  enviarNotificacionesPlazaAsignada(): void {
    if (!this.cursoSeleccionado?.id_curso_matricula) {
      Swal.fire({
        icon: 'warning',
        title: this.translate.instant('ATENCION'),
        text: this.translate.instant(
          'GESTION_PREMATRICULA.SELECCIONAR_CURSO_PRIMERO'
        )
      });
      return;
    }

    Swal.fire({
      icon: 'question',
      title: this.translate.instant(
        'GESTION_PREMATRICULA.ENVIAR_NOTIFICACIONES'
      ),
      html: `
        <p>${this.translate.instant('GESTION_PREMATRICULA.CONFIRMAR_ENVIAR_NOTIFICACIONES')}</p>
        <p class="mt-2 text-sm text-gray-500">${this.translate.instant('GESTION_PREMATRICULA.NOTIFICACIONES_CANALES')}</p>
        <ul class="text-left mt-2 text-sm">
          <li>📧 Email</li>
          <li>📱 WhatsApp</li>
          <li>🔔 Push</li>
        </ul>
      `,
      showCancelButton: true,
      confirmButtonText: this.translate.instant('ENVIAR'),
      cancelButtonText: this.translate.instant('CANCELAR'),
      confirmButtonColor: '#3085d6'
    }).then((result) => {
      if (result.isConfirmed) {
        this.ejecutarEnvioNotificacionesPlaza();
      }
    });
  }

  private ejecutarEnvioNotificacionesPlaza(): void {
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
              .sendPlazaAssignmentAllChannels({
                id_curso_matricula: this.cursoSeleccionado.id_curso_matricula,
                id_agrupacion_mensaje: idAgrupacion
              })
              .pipe(takeUntilDestroyed(this.destroyRef))
              .subscribe({
                next: (results: any[]) => {
                  // Count total messages sent
                  let totalEnviados = 0;
                  results.forEach((r: any) => {
                    if (r?.data?.total) {
                      totalEnviados += r.data.total;
                    } else if (!r?.error) {
                      totalEnviados += 1;
                    }
                  });

                  Swal.fire({
                    icon: 'success',
                    title: this.translate.instant('EXITO'),
                    text: this.translate.instant(
                      'GESTION_PREMATRICULA.NOTIFICACIONES_ENVIADAS'
                    ),
                    timer: 3000,
                    showConfirmButton: true
                  });
                  this.cd.markForCheck();
                },
                error: (err) => {
                  console.error(
                    'Error sending plaza assignment notifications:',
                    err
                  );
                  Swal.fire({
                    icon: 'error',
                    title: this.translate.instant('ERROR'),
                    text: this.translate.instant(
                      'GESTION_PREMATRICULA.ERROR_ENVIAR_NOTIFICACIONES'
                    )
                  });
                  this.cd.markForCheck();
                }
              });
          }
        },
        error: (err) => {
          console.error('Error getting id_agrupacion_mensaje:', err);
          Swal.fire({
            icon: 'error',
            title: this.translate.instant('ERROR'),
            text: this.translate.instant(
              'GESTION_PREMATRICULA.ERROR_ENVIAR_NOTIFICACIONES'
            )
          });
          this.cd.markForCheck();
        }
      });
  }
}
