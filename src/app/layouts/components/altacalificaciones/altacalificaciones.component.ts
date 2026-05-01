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
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { fadeInUp400ms } from '@vex/animations/fade-in-up.animation';
import { stagger40ms } from '@vex/animations/stagger.animation';
import {
  FormBuilder,
  FormsModule,
  ReactiveFormsModule,
  UntypedFormControl,
  Validators
} from '@angular/forms';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatMenuModule } from '@angular/material/menu';
import { NgClass, NgFor, NgIf } from '@angular/common';
import { VexPageLayoutContentDirective } from '@vex/components/vex-page-layout/vex-page-layout-content.directive';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { VexBreadcrumbsComponent } from '@vex/components/vex-breadcrumbs/vex-breadcrumbs.component';
import { VexPageLayoutHeaderDirective } from '@vex/components/vex-page-layout/vex-page-layout-header.directive';
import { VexPageLayoutComponent } from '@vex/components/vex-page-layout/vex-page-layout.component';
import { MatInputModule } from '@angular/material/input';
import { MatSliderModule } from '@angular/material/slider';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MateriaSelectorComponent } from 'src/app/layouts/reusables/materia-selector/materia-selector.component';
import { Profesor } from 'src/app/dbinterfaces/profesor';
import { MatDividerModule } from '@angular/material/divider';
import { PermissionService } from 'src/app/services/other/permission.service';
import { CommonModule } from '@angular/common';
import { TableColumn } from '@vex/interfaces/table-column.interface';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import Swal from 'sweetalert2';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { ClaseSelectorComponent } from '../../reusables/clase-selector/clase-selector.component';
import { ConfigService } from 'src/app/services/other/config.service';
import { ImageDialogComponent } from '../../dialogs/image/image.component';
import { CursoMatriculaService } from 'src/app/services/api/cursomatricula.service';
import { EvaluacionService } from 'src/app/services/api/evaluacion.service';
import { DateFormatterPipe } from 'src/app/pipes/date-formatter.pipe';
import { IndexedDBService } from 'src/app/services/other/indexeddb.service';
import { TemaService } from 'src/app/services/api/tema.service';
import { HistoNotasService } from 'src/app/services/api/histonotas.service';
import { InsertupdatemarkDialogComponent } from './insertupdatemark-dialog/insertupdatemark-dialog.component';
import { SearchService } from 'src/app/services/other/search.service';

@Component({
  selector: 'vex-altacalificaciones',
  standalone: true,
  animations: [fadeInUp400ms, stagger40ms],
  templateUrl: './altacalificaciones.component.html',
  styleUrl: './altacalificaciones.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    CursoMatriculaService,
    EvaluacionService,
    DateFormatterPipe,
    TemaService,
    HistoNotasService
  ],
  imports: [
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatTooltipModule,
    MatIconModule,
    TranslateModule,
    VexPageLayoutComponent,
    VexPageLayoutHeaderDirective,
    VexPageLayoutContentDirective,
    MatButtonToggleModule,
    VexBreadcrumbsComponent,
    NgIf,
    MatMenuModule,
    MatTableModule,
    MatSortModule,
    MatCheckboxModule,
    NgFor,
    NgClass,
    MatPaginatorModule,
    FormsModule,
    MatDialogModule,
    MatSliderModule,
    MatSlideToggleModule,
    MateriaSelectorComponent,
    ClaseSelectorComponent,
    MatDatepickerModule,
    MatDividerModule,
    CommonModule,
    FontAwesomeModule
  ]
})
export class AltacalificacionesComponent implements OnInit, OnDestroy {
  layoutCtrl = new UntypedFormControl('boxed');
  crumbs: string[] = [
    this.translate.instant('GESTION_CURSOS'),
    this.translate.instant('CALIFICACIONES')
  ];
  @ViewChild(MateriaSelectorComponent)
  MateriaSelectorComponent: MateriaSelectorComponent;
  @ViewChild(ClaseSelectorComponent)
  ClaseSelectorComponent: ClaseSelectorComponent;
  dataSource!: MatTableDataSource<any>;
  pivoted_temas: any[] = [];

  mouseOverTimeout: any = null;
  dialogRef: any = null;
  pageSize = 50;
  pageSizeOptions: number[] = [10, 25, 50, 75];
  searchCtrl = new UntypedFormControl();
  private readonly destroyRef: DestroyRef = inject(DestroyRef);
  public id_curso_matricula: number = 0;
  public id_evaluacion: number = 0;
  public id_usr: number = 0;
  public is_usr: boolean = false;
  public is_teacher: boolean = false;

  @Input() columns: TableColumn<any>[] = [];
  @ViewChild(MatPaginator, { static: true }) paginator?: MatPaginator;
  @ViewChild(MatSort, { static: true }) sort?: MatSort;

  form = this.fb.group({
    fecha: [null as any, Validators.required],
    clase: [{ value: null, disabled: true }, Validators.required],
    materia: [{ value: null, disabled: true }, Validators.required]
  });

  constructor(
    private fb: FormBuilder,
    public translate: TranslateService,
    private cd: ChangeDetectorRef,
    public _permissionService: PermissionService,
    private dialog: MatDialog,
    public _configService: ConfigService,
    private _cursoMatriculaService: CursoMatriculaService,
    private _evaluacionService: EvaluacionService,
    private dateFormatterPipe: DateFormatterPipe,
    private _indexedDBService: IndexedDBService,
    private _temaService: TemaService,
    private _histoNotasService: HistoNotasService,
    private searchService: SearchService
  ) {
    this.dataSource = new MatTableDataSource([]);
  }

  ngOnInit(): void {
    this.form
      .get('fecha')!
      .valueChanges.pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => this.refreshDataFromDate());

    this.form
      .get('clase')!
      .valueChanges.pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => this.getMateriasByTeacherAndClass());

    this.form
      .get('materia')!
      .valueChanges.pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => {
        this.getMarksByIdclaseIdmateria();
        this.getPivotedTemasOfMateria();
      });

    this.searchCtrl.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((value) =>
        this.searchService.applyFilter(this.dataSource, value)
      );

    this.getUsrOtherInfo();
  }

  ngOnDestroy(): void {
    if (this.dialog) this.dialog.closeAll();
    if (this.dialogRef) this.dialogRef.close();
  }

  getUsrOtherInfo() {
    this._indexedDBService
      .getUsrId()
      .subscribe((value) => (this.id_usr = value));
    this._indexedDBService
      .getUsrIsUsr()
      .subscribe((value) => (this.is_usr = value));
    this._indexedDBService
      .getUsrIsTeacher()
      .subscribe((value) => (this.is_teacher = value));
  }

  get visibleColumns() {
    return this.columns
      .filter((column) => column.visible)
      .map((column) => column.property);
  }

  refreshDataFromDate() {
    if (this.form?.get('fecha')?.value) {
      this.dataSource.data = [];
      this.form.get('clase')!.reset(null, { emitEvent: false });
      this.form.get('clase')!.disable({ emitEvent: false });
      this.getCursoMatriculaOfDate();
    }
  }

  public getCursoMatriculaOfDate() {
    let jsonData = {
      fecha: this.dateFormatterPipe.transform(
        this.form?.get('fecha')?.value,
        'tostring'
      )
    };

    this._cursoMatriculaService
      .getCursoMatriculaOfDate(jsonData)
      .subscribe((requestResponse: any) => {
        if (!requestResponse?.error) {
          this.id_curso_matricula = requestResponse?.data?.id_curso_matricula;
          this.getEvaluacionOfDate();
        }
      });
  }

  public getEvaluacionOfDate() {
    let jsonData = {
      fecha: this.dateFormatterPipe.transform(
        this.form?.get('fecha')?.value,
        'tostring'
      )
    };

    this._evaluacionService
      .getEvaluacionOfDate(jsonData)
      .subscribe((requestResponse: any) => {
        if (!requestResponse.error) {
          this.id_evaluacion = requestResponse?.data?.id_evaluacion;
          this.ClaseSelectorComponent.resetData();

          if (this.ClaseSelectorComponent) {
            this.ClaseSelectorComponent.data = {
              id_curso_matricula: this.id_curso_matricula,
              id_evaluacion: this.id_evaluacion,
              id_profesor: this.id_usr,
              is_usr: this.is_usr,
              activo: 1
            };

            this.ClaseSelectorComponent.loaded
              .pipe(takeUntilDestroyed(this.destroyRef))
              .subscribe(() => {
                this.form.get('clase')!.enable({ emitEvent: false });
              });
          }
        }
      });
  }

  public getMateriasByTeacherAndClass() {
    this.dataSource.data = [];
    this.form.get('materia')!.reset(null, { emitEvent: false });
    this.form.get('materia')!.disable({ emitEvent: false });
    this.MateriaSelectorComponent.resetData();

    if (this.form.get('clase')!.value?.id_clase) {
      if (this.MateriaSelectorComponent) {
        this.MateriaSelectorComponent.data = {
          id_curso_matricula: this.id_curso_matricula,
          id_evaluacion: this.id_evaluacion,
          id_profesor: this.id_usr,
          is_usr: this.is_usr,
          activo: 1,
          no_aplica: 1,
          id_clase: this.form.get('clase')!.value?.id_clase,
          fecha: this.dateFormatterPipe.transform(
            this.form?.get('fecha')?.value,
            'tostring'
          )
        };

        this.MateriaSelectorComponent.loaded
          .pipe(takeUntilDestroyed(this.destroyRef))
          .subscribe(() => {
            this.form.get('materia')!.enable({ emitEvent: false });
            this.dataSource.filterPredicate =
              this.searchService.createFilterPredicate<any>();
            this.searchService.applyFilter(
              this.dataSource,
              this.searchCtrl.value
            );
          });
      }
    }
  }

  getMarksByIdclaseIdmateria() {
    let jsonData = {
      id_curso_matricula: this.id_curso_matricula,
      id_evaluacion: this.id_evaluacion,
      id_clase: this.form.get('clase')!.value?.id_clase,
      id_materia: this.form.get('materia')!.value?.id_materia,
      fecha: this.dateFormatterPipe.transform(
        this.form?.get('fecha')?.value,
        'tostring'
      )
    };

    this._histoNotasService
      .getMarksByIdclaseIdmateria(jsonData)
      .subscribe((requestResponse: any) => {
        if (!requestResponse.error) {
          const alumnosMap = new Map<string, any>();

          for (const nota of requestResponse?.data) {
            if (!alumnosMap.has(nota.id_alumno)) {
              alumnosMap.set(nota.id_alumno, {
                id_alumno: nota.id_alumno,
                nombre_completo: nota.nombre_completo,
                num_alumno: nota.num_alumno,
                foto: nota.foto
              });
            }

            const alumno = alumnosMap.get(nota.id_alumno);
            alumno[nota.id_tema.toString()] = alumno[nota.id_tema.toString()] =
              {
                nota_numerica: nota.nota_numerica ?? '',
                id_histo_notas: nota.id_histo_notas ?? null
              };
          }

          this.dataSource.data = Array.from(alumnosMap.values()); // 🔥 aquí ya va el pivot hecho
          this.dataSource.paginator = this.paginator!;
          this.dataSource.sort = this.sort!;
          this.trySetColumns(); // columnas dinámicas con this.temas ya cargadas antes
        }
      });
  }

  getPivotedTemasOfMateria() {
    let jsonData = {
      id_curso_matricula: this.id_curso_matricula,
      id_evaluacion: this.id_evaluacion,
      id_clase: this.form.get('clase')!.value?.id_clase,
      id_materia: this.form.get('materia')!.value?.id_materia
    };

    this._temaService
      .getTemasOfMateria(jsonData)
      .subscribe((requestResponse: any) => {
        if (!requestResponse.error) {
          this.pivoted_temas = requestResponse?.data;
          this.trySetColumns();
        }
      });
  }

  trySetColumns() {
    if (
      this.dataSource?.data?.length > 0 &&
      this.pivoted_temas?.length > 0 &&
      !this.dataSource?.data[0].code &&
      !this.pivoted_temas[0].code
    ) {
      this.columns = [
        { label: '', property: 'espacio', type: 'image', visible: true },
        {
          label: 'IMAGEN',
          property: 'foto',
          type: 'image',
          visible: true
        },
        {
          label: 'NOMBRE',
          property: 'nombre_completo',
          type: 'text',
          visible: true,
          cssClasses: ['font-medium']
        },
        {
          label: 'Código',
          property: 'num_alumno',
          type: 'text',
          visible: true,
          cssClasses: ['font-medium']
        }
      ];

      for (const tema of this.pivoted_temas) {
        this.columns.push({
          label: tema.codigo,
          property: tema.id_tema.toString(), // coincide con las claves en dataSource
          type: 'text',
          visible: true,
          cssClasses: ['text-center']
        });
      }

      this.cd.markForCheck();
    }
  }

  isTemaColumn(property: string): boolean {
    return !isNaN(Number(property));
  }

  insertUpdateMark(
    row: any,
    id_tema: number,
    id_histo_notas: number | null = null,
    operationType: 'insert' | 'update'
  ) {
    const dialogRef = this.dialog.open(InsertupdatemarkDialogComponent, {
      width: '400px',
      data: {
        foto: row.foto,
        nombre: row.nombre_completo,
        codigo: this.pivoted_temas.find((t) => +t.id_tema == id_tema)?.codigo,
        valor: row[id_tema]?.nota_numerica ?? null
      }
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        const jsonData = {
          id_curso_matricula: this.id_curso_matricula,
          id_evaluacion: this.id_evaluacion,
          id_clase: this.form.get('clase')!.value?.id_clase,
          id_materia: this.form.get('materia')!.value?.id_materia,
          id_tema: id_tema,
          id_alumno: row.id_alumno,
          descripcion: '',
          fecha: this.dateFormatterPipe.transform(
            this.form?.get('fecha')?.value,
            'tostring'
          ),
          nota_numerica: result.valor,
          adjunto: null,
          activo: 1,
          id_histo_notas: id_histo_notas ?? null
        };

        if (operationType === 'insert') {
          this._histoNotasService
            .insertMark(jsonData)
            .subscribe((requestResponse: any) => {
              if (requestResponse?.error) {
                Swal.fire({
                  icon: 'error',
                  showConfirmButton: true,
                  showCancelButton: false,
                  title: this.translate.instant(requestResponse?.title),
                  text: this.translate.instant(requestResponse?.message),
                  confirmButtonText: this.translate.instant('ACEPTAR')
                });

                return;
              }

              Swal.fire({
                icon: 'success',
                showConfirmButton: false,
                showCancelButton: false,
                title: this.translate.instant(requestResponse?.title),
                text: this.translate.instant(requestResponse?.message),
                timer: 1200
              }).then(() => {
                this.getMarksByIdclaseIdmateria();
              });
            });
        } else if (operationType === 'update') {
          this._histoNotasService
            .updateMark(jsonData)
            .subscribe((requestResponse: any) => {
              if (requestResponse?.error) {
                Swal.fire({
                  icon: 'error',
                  showConfirmButton: true,
                  showCancelButton: false,
                  title: this.translate.instant(requestResponse?.title),
                  text: this.translate.instant(requestResponse?.message),
                  confirmButtonText: this.translate.instant('ACEPTAR')
                });

                return;
              }

              Swal.fire({
                icon: 'success',
                showConfirmButton: false,
                showCancelButton: false,
                title: this.translate.instant(requestResponse?.title),
                text: this.translate.instant(requestResponse?.message),
                timer: 1200
              }).then(() => {
                this.getMarksByIdclaseIdmateria();
              });
            });
        }
      }
    });
  }

  deleteMark(id_histo_notas: any) {
    Swal.fire({
      icon: 'question',
      title: this.translate.instant('DESEA_CONTINUAR'),
      showConfirmButton: true,
      showCancelButton: true,
      confirmButtonText: this.translate.instant('ACEPTAR'),
      cancelButtonText: this.translate.instant('VOLVER')
    }).then((result) => {
      if (result.isConfirmed) {
        const jsonData = {
          id_histo_notas: id_histo_notas
        };

        this._histoNotasService
          .deleteMark(jsonData)
          .subscribe((requestResponse: any) => {
            if (requestResponse?.error) {
              Swal.fire({
                icon: 'error',
                showConfirmButton: true,
                showCancelButton: true,
                title: this.translate.instant(requestResponse?.title),
                text: this.translate.instant(requestResponse?.message),
                confirmButtonText: this.translate.instant('ACEPTAR'),
                cancelButtonText: this.translate.instant('VOLVER')
              });

              return;
            }

            Swal.fire({
              icon: 'success',
              showConfirmButton: false,
              showCancelButton: false,
              title: this.translate.instant(requestResponse?.title),
              text: this.translate.instant(requestResponse?.message),
              timer: 1200
            }).then(() => {
              this.getMarksByIdclaseIdmateria();
            });
          });
      }
    });
  }

  // Retrieves the image URL for a student
  getImageUrl(foto: string) {
    return foto
      ? `${this._configService.getConfigProperty('urlImageProfile')}/${foto}`
      : '/assets/img/avatars/profile_alt.png';
  }

  // Handles image loading errors
  setImageOnError(event: any) {
    const target = event.target as HTMLImageElement;
    target.src = '/assets/img/avatars/profile_alt.png';
  }

  openImageDialog(
    event: MouseEvent,
    imageUrl: string,
    num_persona: string,
    nombre: string
  ): void {
    // Si ya hay un diálogo abierto, no hacemos nada
    if (this.dialogRef) {
      return;
    }

    // Crear un retardo para que no se abra/cierre instantáneamente
    this.mouseOverTimeout = setTimeout(() => {
      const rect = (event.target as HTMLElement).getBoundingClientRect();

      // Calcular el espacio disponible hacia abajo y hacia arriba
      const windowHeight = window.innerHeight;
      const availableSpaceBelow = windowHeight - rect.bottom;
      const dialogHeight = 250; // Estimación del alto del diálogo

      // Verificar si hay suficiente espacio debajo para abrir el diálogo
      let position: { top?: string; bottom?: string; left: string } = {
        left: `${rect.right + 10}px`
      };

      if (availableSpaceBelow < dialogHeight) {
        // Si no hay suficiente espacio, abrir hacia arriba
        position.bottom = `${windowHeight - rect.top + 10}px`;
      } else {
        // Si hay espacio, abrir hacia abajo (por defecto)
        position.top = `${rect.bottom + 10}px`;
      }

      // Abrir el diálogo y guardar la referencia
      this.dialogRef = this.dialog.open(ImageDialogComponent, {
        data: { imageUrl, num_persona, nombre },
        position,
        hasBackdrop: false // Sin fondo oscuro
      });

      // Cerrar el diálogo si el mouse sale
      this.dialogRef.afterClosed().subscribe(() => {
        this.dialogRef = null; // Restablecer la referencia cuando se cierre
      });
    }, 300); // Retardo de 300ms para evitar que se abra/cierre rápidamente
  }

  closeImageDialog(): void {
    // Limpiar el retardo si el ratón sale antes de que se abra el diálogo
    if (this.mouseOverTimeout) {
      clearTimeout(this.mouseOverTimeout);
    }

    // Cerrar el diálogo si está abierto
    if (this.dialogRef) {
      this.dialogRef.close();
    }
  }

  // Toggles column visibility in the table
  toggleColumnVisibility(column: TableColumn<Profesor>, event: Event) {
    event.stopPropagation();
    event.stopImmediatePropagation();
    column.visible = !column.visible;
  }

  trackByProperty<T>(index: number, column: TableColumn<T>) {
    return column.property;
  }
}
