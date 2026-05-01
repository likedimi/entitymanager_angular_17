import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  DestroyRef,
  inject,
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
import { fadeInUp400ms } from '@vex/animations/fade-in-up.animation';
import { stagger40ms } from '@vex/animations/stagger.animation';
import {
  FormBuilder,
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
import { CommonModule } from '@angular/common';
import { TableColumn } from '@vex/interfaces/table-column.interface';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Subscription, debounceTime, distinctUntilChanged } from 'rxjs';
import { CursoSelectorComponent } from '../../reusables/curso-selector/curso-selector.component';
import { EvaluacionSelectorComponent } from '../../reusables/evaluacion-selector/evaluacion-selector.component';
import { AlumnoSelectorComponent } from '../../reusables/alumno-selector/alumno-selector.component';
import { TutorSelectorComponent } from '../../reusables/tutor-selector/tutor-selector.component';
import { ProfesorSelectorComponent } from '../../reusables/profesor-selector/profesor-selector-component';
import { SalaSelectorComponent } from '../../reusables/sala-selector/sala-selector.component';
import { DaySelectorComponent } from '../../reusables/day-selector/day-selector.component';
import { FranjaSelectorComponent } from '../../reusables/franja-selector/franja-selector.component';
import { HorarioCursoService } from 'src/app/services/api/horario-curso.service';
import { SearchService } from 'src/app/services/other/search.service';
import { ConfigService } from 'src/app/services/other/config.service';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { ImageDialogComponent } from '../../dialogs/image/image.component';
import Swal from 'sweetalert2';

@Component({
  selector: 'vex-alumnado',
  standalone: true,
  animations: [fadeInUp400ms, stagger40ms],
  templateUrl: './alumnado.component.html',
  styleUrl: './alumnado.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [HorarioCursoService, SearchService],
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
    MatDialogModule,
    CommonModule,
    CursoSelectorComponent,
    EvaluacionSelectorComponent,
    AlumnoSelectorComponent,
    TutorSelectorComponent,
    ProfesorSelectorComponent,
    SalaSelectorComponent,
    DaySelectorComponent,
    FranjaSelectorComponent
  ]
})
export class AlumnadoComponent implements OnInit, OnDestroy {
  private langChangeSub: Subscription;
  layoutCtrl = new UntypedFormControl('full');
  crumbs: string[] = [
    this.translate.instant('GESTION_CURSOS'),
    this.translate.instant('ALUMNADO')
  ];

  @ViewChild(MatPaginator, { static: true }) paginator?: MatPaginator;
  @ViewChild(MatSort, { static: true }) sort?: MatSort;
  @ViewChild(CursoSelectorComponent)
  CursoSelectorComponent: CursoSelectorComponent;
  @ViewChild(EvaluacionSelectorComponent)
  EvaluacionSelectorComponent: EvaluacionSelectorComponent;

  dataSource!: MatTableDataSource<any>;
  columns: TableColumn<any>[] = [];
  pageSize = 50;
  pageSizeOptions: number[] = [10, 25, 50, 75];
  searchCtrl = new UntypedFormControl();
  private readonly destroyRef: DestroyRef = inject(DestroyRef);
  dialogRef: any = null;
  mouseOverTimeout: any = null;

  // Form definition
  form = this.fb.group({
    curso: [null],
    evaluacion: [null],
    alumno: [null],
    tutor: [null],
    profesor: [null],
    sala: [null],
    dia: [null],
    franja: [null]
  });

  constructor(
    private fb: FormBuilder,
    public translate: TranslateService,
    private cd: ChangeDetectorRef,
    private _horarioCursoService: HorarioCursoService,
    private searchService: SearchService,
    private _configService: ConfigService,
    private dialog: MatDialog
  ) {}

  ngOnInit(): void {
    this.dataSource = new MatTableDataSource([]);
    this.setColumns();

    // Disable evaluacion initially (it will be enabled when curso is selected)
    this.form.get('evaluacion')!.disable({ emitEvent: false });

    // Disable search initially (it will be enabled when there's data)
    this.searchCtrl.disable({ emitEvent: false });

    this.langChangeSub = this.translate.onLangChange.subscribe(() => {
      this.setColumns();
    });

    // Enable evaluacion when curso is selected
    this.form
      .get('curso')!
      .valueChanges.pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((curso) => {
        if (curso) {
          this.form.get('evaluacion')!.enable({ emitEvent: false });
          this.loadEvaluacionesByCurso(curso);
        } else {
          this.form.get('evaluacion')!.reset(null, { emitEvent: false });
          this.form.get('evaluacion')!.disable({ emitEvent: false });
        }
      });

    // Listen to all filter changes and trigger API call automatically
    this.form.valueChanges
      .pipe(
        debounceTime(300), // Wait 300ms after user stops typing to avoid too many calls
        distinctUntilChanged((prev, curr) => {
          // Compare form values to avoid duplicate calls
          return JSON.stringify(prev) === JSON.stringify(curr);
        }),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe(() => {
        this.onAceptar();
      });

    this.searchCtrl.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((value) => this.onFilterChange(value));
  }

  ngOnDestroy(): void {
    if (this.langChangeSub) this.langChangeSub.unsubscribe();
    if (this.dialog) this.dialog.closeAll();
    if (this.dialogRef) this.dialogRef.closeAll();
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
        property: 'alumno', // Custom handling for Image + Name
        type: 'text', // Keeping it text for simplicity in standard handling, but template will override
        visible: true
      },
      {
        label: this.translate.instant('NUM_DOC'),
        property: 'dni_alumno',
        type: 'text',
        visible: true
      },
      {
        label: this.translate.instant('CODIGO'),
        property: 'num_alumno',
        type: 'text',
        visible: true
      },
      {
        label: this.translate.instant('CURSO'),
        property: 'codigo_curso',
        type: 'text',
        visible: true
      },
      {
        label: this.translate.instant('EVALUACION'),
        property: 'codigo_evaluacion',
        type: 'text',
        visible: true
      },
      {
        label: this.translate.instant('CLASE'),
        property: 'codigo_clase',
        type: 'text',
        visible: true
      },
      {
        label: this.translate.instant('MATERIA'),
        property: 'codigo_materia',
        type: 'text',
        visible: true
      },
      {
        label: this.translate.instant('DIA'),
        property: 'dia_semana',
        type: 'text',
        visible: true
      },
      {
        label: this.translate.instant('HORARIO'),
        property: 'franja',
        type: 'text',
        visible: true
      },
      {
        label: this.translate.instant('SALA'),
        property: 'codigo_sala',
        type: 'text',
        visible: true
      },
      {
        label: this.translate.instant('PROFESOR'),
        property: 'profesor',
        type: 'button', // Will be handled in template
        visible: true
      },
      {
        label: this.translate.instant('TUTOR'),
        property: 'tutor',
        type: 'button', // Will be handled in template
        visible: true
      }
    ];
  }

  loadEvaluacionesByCurso(curso: any) {
    if (this.EvaluacionSelectorComponent && curso?.id_curso_matricula) {
      // Load evaluations for specific course
      this.EvaluacionSelectorComponent.data = {
        id_curso_matricula: curso.id_curso_matricula
      };
      this.EvaluacionSelectorComponent.optionToExecute = 'getevalsbycourse';
    }
  }

  onAceptar() {
    // Build JSON with filter IDs
    // If filter is null or has id = 0, it means "todos/todas" (value 0)
    const curso = this.form.get('curso')?.value;
    const evaluacion = this.form.get('evaluacion')?.value;
    const alumno = this.form.get('alumno')?.value;
    const tutor = this.form.get('tutor')?.value;
    const profesor = this.form.get('profesor')?.value;
    const sala = this.form.get('sala')?.value;
    const dia = this.form.get('dia')?.value;
    const franja = this.form.get('franja')?.value;

    // Helper function to get ID or 0 if null/undefined (todos/todas)
    // If filter is null or has id = 0, it means "todos/todas" (value 0)
    const getIdOrZero = (value: any, idProperty: string): number => {
      if (!value) return 0; // null/undefined = todos
      const id = value[idProperty];
      return id === 0 ? 0 : id || 0; // id = 0 means todos, otherwise use id or 0
    };

    const jsonData: any = {
      id_curso_matricula: getIdOrZero(curso, 'id_curso_matricula'),
      id_evaluacion: getIdOrZero(evaluacion, 'id_evaluacion'),
      id_alumno: getIdOrZero(alumno, 'id_alumno'),
      id_tutor: getIdOrZero(tutor, 'id_tutor'),
      id_profesor: getIdOrZero(profesor, 'id_profesor'),
      id_sala: sala
        ? sala.id_sala === 0
          ? 0
          : sala.id_sala || sala.sala || 0
        : 0,
      id_dia_semana: getIdOrZero(dia, 'id_dia_semana'),
      id_franja: getIdOrZero(franja, 'id_franja')
    };

    // Call API
    this._horarioCursoService.getFilteredData(jsonData).subscribe(
      (requestResponse: any) => {
        if (!requestResponse?.error) {
          // Success: populate table with data
          this.dataSource.data = requestResponse?.data || [];
          this.dataSource.paginator = this.paginator || null;
          this.dataSource.sort = this.sort || null;
          this.dataSource.filterPredicate =
            this.searchService.createFilterPredicate<any>();
          this.searchService.applyFilter(
            this.dataSource,
            this.searchCtrl.value
          );

          // Enable/disable search based on data availability
          if (this.dataSource.data.length === 0) {
            this.searchCtrl.disable({ emitEvent: false });
          } else {
            this.searchCtrl.enable({ emitEvent: false });
          }

          this.cd.markForCheck();
        } else {
          // Error: show warning and clear data
          Swal.fire({
            icon: 'warning',
            title: this.translate.instant(requestResponse?.title || 'AVISO'),
            text: this.translate.instant(
              requestResponse?.message || 'NO_ENCONTRADO_DATOS'
            ),
            showConfirmButton: true,
            showCancelButton: false,
            confirmButtonText: this.translate.instant('ACEPTAR')
          });

          this.dataSource.data = [];
          this.searchCtrl.disable({ emitEvent: false });
          this.cd.markForCheck();
        }
      },
      (error) => {
        // Handle error
        Swal.fire({
          icon: 'error',
          title: this.translate.instant('ERROR_MAYUS'),
          text: this.translate.instant('ERROR_CONTACT_ADMIN'),
          showConfirmButton: true
        });

        this.dataSource.data = [];
        this.searchCtrl.disable({ emitEvent: false });
        this.cd.markForCheck();
      }
    );
  }

  // Handles filter changes for the table
  onFilterChange(value: string) {
    if (!this.dataSource) {
      return;
    }

    value = value?.trim().toLowerCase() || '';
    this.dataSource.filter = value;
    this.cd.markForCheck();
  }

  // Toggles column visibility in the table
  toggleColumnVisibility(column: TableColumn<any>, event: Event) {
    event.stopPropagation();
    event.stopImmediatePropagation();
    column.visible = !column.visible;
  }

  trackByProperty<T>(index: number, column: TableColumn<T>) {
    return column.property;
  }

  // Retrieves the image URL for a person
  getImageUrl(foto: string): string {
    return foto
      ? `${this._configService.getConfigProperty('urlImageProfile')}/${foto}`
      : '/assets/img/avatars/profile_alt.png';
  }

  // Handles image loading errors
  setImageOnError(event: any) {
    const target = event.target as HTMLImageElement;
    target.src = '/assets/img/avatars/profile_alt.png';
  }

  // Opens image dialog
  openImageDialog(
    event: MouseEvent,
    imageUrl: string,
    num_persona: string,
    nombre: string
  ): void {
    if (this.dialogRef) {
      return;
    }

    // Create delay to prevent instant open/close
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

  // Methods to open modals for profesor and tutor via click
  openProfesorModal(row: any): void {
    if (!row.nombre_profe && !row.foto_profe) return;

    this.dialog.open(ImageDialogComponent, {
      data: {
        imageUrl: this.getImageUrl(row.foto_profe),
        num_persona: row.num_profesor || '',
        nombre: row.nombre_profe || this.translate.instant('SIN_PROFESOR')
      },
      width: '300px',
      autoFocus: false
    });
  }

  openTutorModal(row: any): void {
    if (!row.nombre_tutor && !row.foto_tutor) return;

    this.dialog.open(ImageDialogComponent, {
      data: {
        imageUrl: this.getImageUrl(row.foto_tutor),
        num_persona: row.num_tutor || '',
        nombre: row.nombre_tutor || this.translate.instant('SIN_TUTOR')
      },
      width: '300px',
      autoFocus: false
    });
  }
}
