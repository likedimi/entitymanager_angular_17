import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  DestroyRef,
  inject,
  OnInit,
  ViewChild
} from '@angular/core';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import Swal from 'sweetalert2';
import {
  FormsModule,
  ReactiveFormsModule,
  UntypedFormControl,
  FormGroup,
  FormBuilder,
  Validators
} from '@angular/forms';
import { CommonModule } from '@angular/common';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatMenuModule } from '@angular/material/menu';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { VexPageLayoutContentDirective } from '@vex/components/vex-page-layout/vex-page-layout-content.directive';
import { VexBreadcrumbsComponent } from '@vex/components/vex-breadcrumbs/vex-breadcrumbs.component';
import { VexPageLayoutHeaderDirective } from '@vex/components/vex-page-layout/vex-page-layout-header.directive';
import { MatIconModule } from '@angular/material/icon';
import { VexPageLayoutComponent } from '@vex/components/vex-page-layout/vex-page-layout.component';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatButtonModule } from '@angular/material/button';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { fadeInUp400ms } from '@vex/animations/fade-in-up.animation';
import { stagger40ms } from '@vex/animations/stagger.animation';
import { IndexedDBService } from 'src/app/services/other/indexeddb.service';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { SearchService } from 'src/app/services/other/search.service';
import { AsistenciaService } from 'src/app/services/api/asistencia.service';
import { RenovacionesIgnoradasService } from 'src/app/services/api/renovacionesignoradas.service';
import { ConfigService } from 'src/app/services/other/config.service';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import {
  TipoArchivadoSelectorComponent,
  TipoArchivado
} from 'src/app/layouts/reusables/tipo-archivado-selector/tipo-archivado-selector.component';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { TableColumn } from '@vex/interfaces/table-column.interface';
import { PermissionService } from 'src/app/services/other/permission.service';

@Component({
  selector: 'vex-elementosarchivados',
  standalone: true,
  templateUrl: './elementosarchivados.component.html',
  styleUrl: './elementosarchivados.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  animations: [fadeInUp400ms, stagger40ms],
  providers: [AsistenciaService, RenovacionesIgnoradasService],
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
    VexBreadcrumbsComponent,
    VexPageLayoutContentDirective,
    MatButtonToggleModule,
    MatMenuModule,
    MatTableModule,
    MatSortModule,
    MatCheckboxModule,
    MatPaginatorModule,
    FormsModule,
    MatSlideToggleModule,
    CommonModule,
    MatDatepickerModule,
    MatNativeDateModule,
    TipoArchivadoSelectorComponent
  ]
})
export class ElementosArchivadosComponent implements OnInit {
  @ViewChild('paginatorAsistencias') paginatorAsistencias?: MatPaginator;
  @ViewChild('paginatorRenovaciones') paginatorRenovaciones?: MatPaginator;
  @ViewChild('sortAsistencias') sortAsistencias?: MatSort;
  @ViewChild('sortRenovaciones') sortRenovaciones?: MatSort;

  form: FormGroup;
  layoutCtrl = new UntypedFormControl('boxed');
  searchCtrlAsistencias = new UntypedFormControl();
  searchCtrlRenovaciones = new UntypedFormControl();

  crumbs: string[] = [
    this.translate.instant('CONFIGURACION'),
    this.translate.instant('ELEMENTOS_ARCHIVADOS')
  ];

  dataSourceAsistencias!: MatTableDataSource<any>;
  dataSourceRenovaciones!: MatTableDataSource<any>;

  columnsAsistencias: TableColumn<any>[] = [];
  columnsRenovaciones: TableColumn<any>[] = [];

  asistencias: any[] = [];
  renovaciones: any[] = [];

  private readonly destroyRef: DestroyRef = inject(DestroyRef);

  constructor(
    private cd: ChangeDetectorRef,
    public translate: TranslateService,
    private _indexedDBService: IndexedDBService,
    private searchService: SearchService,
    private _asistenciaService: AsistenciaService,
    private _renovacionesIgnoradasService: RenovacionesIgnoradasService,
    public _configService: ConfigService,
    private fb: FormBuilder,
    public _permissionService: PermissionService
  ) {
    this._indexedDBService.setCurrentComponent(
      this.constructor.name.toLowerCase().replace('component', '')
    );

    this.form = this.fb.group({
      tipo: [null, Validators.required],
      dateRange: this.fb.group({
        start: [null, Validators.required],
        end: [null, Validators.required]
      })
    });
  }

  ngOnInit(): void {
    this.dataSourceAsistencias = new MatTableDataSource([]);
    this.dataSourceRenovaciones = new MatTableDataSource([]);

    this.setColumnsAsistencias();
    this.setColumnsRenovaciones();

    this.form.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => {
        this.refreshData();
      });

    this.searchCtrlAsistencias.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((value) =>
        this.searchService.applyFilter(this.dataSourceAsistencias, value)
      );

    this.searchCtrlRenovaciones.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((value) =>
        this.searchService.applyFilter(this.dataSourceRenovaciones, value)
      );
  }

  get visibleColumnsAsistencias(): string[] {
    return this.columnsAsistencias
      .filter((column) => column.visible)
      .map((column) => column.property);
  }

  get visibleColumnsRenovaciones(): string[] {
    return this.columnsRenovaciones
      .filter((column) => column.visible)
      .map((column) => column.property);
  }

  get selectedTipo(): TipoArchivado | null {
    return this.form.get('tipo')?.value;
  }

  get showAsistencias(): boolean {
    return this.selectedTipo?.id_tipo === 1 && this.asistencias.length > 0;
  }

  get showRenovaciones(): boolean {
    return this.selectedTipo?.id_tipo === 2 && this.renovaciones.length > 0;
  }

  refreshData(): void {
    const tipo = this.form.get('tipo')?.value;
    const dateRange = this.form.get('dateRange')?.value;

    if (!tipo || !dateRange?.start || !dateRange?.end) {
      return;
    }

    const param = {
      id_tema: tipo.id_tipo,
      fecha_ini: this.formatDDMMYYYY(dateRange.start),
      fecha_fin: this.formatDDMMYYYY(dateRange.end)
    };

    this.asistencias = [];
    this.renovaciones = [];
    this.dataSourceAsistencias.data = [];
    this.dataSourceRenovaciones.data = [];

    if (tipo.id_tipo === 1) {
      this.getArchivedAttendances(param);
    } else if (tipo.id_tipo === 2) {
      this.getArchivedRenovations(param);
    }
  }

  getArchivedAttendances(param: any): void {
    this._asistenciaService
      .getArchivedAttendances(param)
      .subscribe((requestResponse: any) => {
        if (!requestResponse?.error && requestResponse?.data?.length > 0) {
          this.asistencias = requestResponse.data;
          this.dataSourceAsistencias = new MatTableDataSource(this.asistencias);
          this.dataSourceAsistencias.paginator = this.paginatorAsistencias!;
          this.dataSourceAsistencias.sort = this.sortAsistencias!;
          this.dataSourceAsistencias.filterPredicate =
            this.searchService.createFilterPredicate<any>();
          this.searchService.applyFilter(
            this.dataSourceAsistencias,
            this.searchCtrlAsistencias.value
          );
        } else {
          Swal.fire({
            icon: 'warning',
            title: this.translate.instant('AVISO'),
            text: this.translate.instant('NO_ENCONTRADO_DATOS'),
            confirmButtonText: this.translate.instant('ACEPTAR')
          });
        }
        this.cd.markForCheck();
      });
  }

  getArchivedRenovations(param: any): void {
    this._renovacionesIgnoradasService
      .getRenovacionesArchivadas(param)
      .subscribe((requestResponse: any) => {
        if (!requestResponse?.error && requestResponse?.data?.length > 0) {
          this.renovaciones = requestResponse.data;
          this.dataSourceRenovaciones = new MatTableDataSource(
            this.renovaciones
          );
          this.dataSourceRenovaciones.paginator = this.paginatorRenovaciones!;
          this.dataSourceRenovaciones.sort = this.sortRenovaciones!;
          this.dataSourceRenovaciones.filterPredicate =
            this.searchService.createFilterPredicate<any>();
          this.searchService.applyFilter(
            this.dataSourceRenovaciones,
            this.searchCtrlRenovaciones.value
          );
        } else {
          Swal.fire({
            icon: 'warning',
            title: this.translate.instant('AVISO'),
            text: this.translate.instant('NO_ENCONTRADO_DATOS'),
            confirmButtonText: this.translate.instant('ACEPTAR')
          });
        }
        this.cd.markForCheck();
      });
  }

  disarchiveAttendance(row: any): void {
    Swal.fire({
      icon: 'question',
      title: this.translate.instant('CONFIRMACION'),
      text: this.translate.instant('CONFIRMAR_DESARCHIVAR_ASISTENCIA'),
      showCancelButton: true,
      confirmButtonText: this.translate.instant('ACEPTAR'),
      cancelButtonText: this.translate.instant('CANCELAR')
    }).then((result) => {
      if (result.isConfirmed) {
        this._asistenciaService
          .disarchiveAttendance(row)
          .subscribe((requestResponse: any) => {
            if (!requestResponse?.error) {
              Swal.fire({
                icon: 'success',
                title: this.translate.instant('EXITO'),
                text: this.translate.instant('ELEMENTO_DESARCHIVADO'),
                confirmButtonText: this.translate.instant('ACEPTAR')
              });
              this.refreshData();
            } else {
              Swal.fire({
                icon: 'error',
                title: this.translate.instant('ERROR'),
                text: this.translate.instant(
                  requestResponse?.message || 'ERROR_CONTACT_ADMIN'
                ),
                confirmButtonText: this.translate.instant('ACEPTAR')
              });
            }
          });
      }
    });
  }

  disarchiveRenovacion(row: any): void {
    console.log('row');
    console.log(row);
    Swal.fire({
      icon: 'question',
      title: this.translate.instant('CONFIRMACION'),
      text: this.translate.instant('CONFIRMAR_DESARCHIVAR_RENOVACION'),
      showCancelButton: true,
      confirmButtonText: this.translate.instant('ACEPTAR'),
      cancelButtonText: this.translate.instant('CANCELAR')
    }).then((result) => {
      if (result.isConfirmed) {
        this._renovacionesIgnoradasService
          .disarchiveRenovacion(row)
          .subscribe((requestResponse: any) => {
            if (!requestResponse?.error) {
              Swal.fire({
                icon: 'success',
                title: this.translate.instant('EXITO'),
                text: this.translate.instant('ELEMENTO_DESARCHIVADO'),
                confirmButtonText: this.translate.instant('ACEPTAR')
              });
              this.refreshData();
            } else {
              Swal.fire({
                icon: 'error',
                title: this.translate.instant('ERROR'),
                text: this.translate.instant(
                  requestResponse?.message || 'ERROR_CONTACT_ADMIN'
                ),
                confirmButtonText: this.translate.instant('ACEPTAR')
              });
            }
          });
      }
    });
  }

  formatDDMMYYYY(date: Date | string): string {
    if (!date) return '';

    const d = date instanceof Date ? date : new Date(date);
    const day = ('0' + d.getDate()).slice(-2);
    const month = ('0' + (d.getMonth() + 1)).slice(-2);
    const year = d.getFullYear();

    return `${day}/${month}/${year}`;
  }

  setColumnsAsistencias(): void {
    this.columnsAsistencias = [
      {
        label: this.translate.instant('CURSO'),
        property: 'codigo_curso',
        type: 'text',
        visible: true
      },
      {
        label: this.translate.instant('EVALUACION'),
        property: 'codigo_eval',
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
        label: this.translate.instant('FECHA'),
        property: 'fecha',
        type: 'text',
        visible: true
      },
      {
        label: this.translate.instant('DESARCHIVAR'),
        property: 'actions',
        type: 'button',
        visible: true
      }
    ];
  }

  setColumnsRenovaciones(): void {
    this.columnsRenovaciones = [
      {
        label: this.translate.instant('IMAGEN'),
        property: 'foto',
        type: 'image',
        visible: true
      },
      {
        label: this.translate.instant('NUM_DOC'),
        property: 'dni',
        type: 'text',
        visible: true
      },
      {
        label: this.translate.instant('CODIGO'),
        property: 'num_asegurado',
        type: 'text',
        visible: true
      },
      {
        label: this.translate.instant('NOMBRE_COMPLETO'),
        property: 'nombre',
        type: 'text',
        visible: true
      },
      {
        label: this.translate.instant('TEL'),
        property: 'tel',
        type: 'text',
        visible: true
      },
      {
        label: this.translate.instant('TEL') + ' 2',
        property: 'tel2',
        type: 'text',
        visible: true
      },
      {
        label: this.translate.instant('CADUCIDAD'),
        property: 'caducidad',
        type: 'text',
        visible: true
      },
      {
        label: this.translate.instant('DESARCHIVAR'),
        property: 'actions',
        type: 'button',
        visible: true
      }
    ];
  }

  getImageUrl(foto: string): string {
    return foto
      ? `${this._configService.getConfigProperty('urlImageProfile')}/${foto}`
      : '/assets/img/avatars/profile_alt.png';
  }

  setImageOnError(event: any): void {
    const target = event.target as HTMLImageElement;
    target.src = '/assets/img/avatars/profile_alt.png';
  }
}
