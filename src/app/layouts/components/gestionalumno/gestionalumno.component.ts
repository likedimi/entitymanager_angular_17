import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  OnDestroy,
  OnInit
} from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { RouterLink } from '@angular/router';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { FileService } from 'src/app/services/api/file.service';
import { PersonaService } from 'src/app/services/api/persona.service';
import { ConfigService } from 'src/app/services/other/config.service';
import { IndexedDBService } from 'src/app/services/other/indexeddb.service';
import { DestroyRef, inject, Input, ViewChild } from '@angular/core';
import { Observable, ReplaySubject, Subscription } from 'rxjs';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatSort, MatSortModule } from '@angular/material/sort';
import {
  MatDialog,
  MatDialogConfig,
  MatDialogModule
} from '@angular/material/dialog';
import { TableColumn } from '@vex/interfaces/table-column.interface';
import { aioTableLabels } from '../../../../static-data/aio-table-data';
import { SelectionModel } from '@angular/cdk/collections';
import { fadeInUp400ms } from '@vex/animations/fade-in-up.animation';
import { stagger40ms } from '@vex/animations/stagger.animation';
import {
  FormsModule,
  ReactiveFormsModule,
  UntypedFormControl
} from '@angular/forms';
import { MatSelectChange } from '@angular/material/select';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatMenuModule } from '@angular/material/menu';
import { CommonModule, NgClass, NgFor, NgIf } from '@angular/common';
import { VexPageLayoutContentDirective } from '@vex/components/vex-page-layout/vex-page-layout-content.directive';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { VexBreadcrumbsComponent } from '@vex/components/vex-breadcrumbs/vex-breadcrumbs.component';
import { VexPageLayoutHeaderDirective } from '@vex/components/vex-page-layout/vex-page-layout-header.directive';
import { VexPageLayoutComponent } from '@vex/components/vex-page-layout/vex-page-layout.component';
import { MatInputModule } from '@angular/material/input';
import { MatSliderModule } from '@angular/material/slider';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { CreateUpdateAlumnoComponent } from './create-update-alumno/create-update-alumno.component';
import { saveAs } from 'file-saver';
import { AlumnoService } from 'src/app/services/api/alumno.service';
import { Alumno } from 'src/app/dbinterfaces/alumno';
import { PersonaSelectorDialogComponent } from '../../dialogs/persona-selector-dialog/persona-selector-dialog.component';
import { ImageDialogComponent } from '../../dialogs/image/image.component';
import { PermissionService } from 'src/app/services/other/permission.service';
import { CentroService } from 'src/app/services/api/centro.service';
import { Centro } from 'src/app/dbinterfaces/centro';
import { SpinnerService } from 'src/app/services/other/spinner.service';
import * as pdfMake from 'pdfmake/build/pdfmake';
import { vfs as customVfs } from 'src/assets/fonts/vfs_fonts.js';
import { VexConfigService } from '@vex/config/vex-config.service';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import * as ExcelJS from 'exceljs';
import * as FileSaver from 'file-saver';
import { faFileExcel, faFilePdf } from '@fortawesome/free-solid-svg-icons';
import { SearchService } from 'src/app/services/other/search.service'; // Added import

pdfMake.vfs = customVfs;

pdfMake.fonts = {
  Amiri: {
    normal: 'Amiri-Regular.ttf',
    bold: 'Amiri-Bold.ttf',
    italics: 'Amiri-Italic.ttf',
    bolditalics: 'Amiri-BoldItalic.ttf'
  },
  Roboto: {
    normal: 'Roboto-Regular.ttf',
    bold: 'Roboto-Medium.ttf',
    italics: 'Roboto-Italic.ttf',
    bolditalics: 'Roboto-MediumItalic.ttf'
  }
};

/**
 * By Likedimi-Team. All rights reserved. [2024]
 * =============================================
 * This component handles the management of students (Alumnos) within the system.
 * It provides functionalities such as displaying a list of students, filtering, and
 * managing individual student data. The component also integrates with external services
 * to perform CRUD operations and download files.
 *
 * Features:
 * - Displays a paginated and sortable list of students.
 * - Supports filtering and column visibility toggling.
 * - Allows creating, updating, and deleting student records.
 * - Integrates with IndexedDB for user-specific settings and preferences.
 * - Provides file download functionality for student documents.
 */
@Component({
  selector: 'vex-gestionalumno',
  standalone: true,
  animations: [fadeInUp400ms, stagger40ms],
  templateUrl: './gestionalumno.component.html',
  styleUrl: './gestionalumno.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatTooltipModule,
    MatIconModule,
    RouterLink,
    TranslateModule,
    VexPageLayoutComponent,
    VexPageLayoutHeaderDirective,
    VexBreadcrumbsComponent,
    VexPageLayoutContentDirective,
    MatButtonToggleModule,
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
    CommonModule,
    FontAwesomeModule
  ],
  providers: [AlumnoService, PersonaService, FileService, CentroService]
})
export class GestionalumnoComponent implements OnInit, OnDestroy {
  @Input() columns: TableColumn<Alumno>[] = [];
  @ViewChild(MatPaginator, { static: true }) paginator?: MatPaginator;
  @ViewChild(MatSort, { static: true }) sort?: MatSort;

  public centro: Centro;
  public id_usr: number;
  public er: boolean;
  public ew: boolean;
  public eu: boolean;
  public ed: boolean;
  public currentPage: number = 0;
  private langChangeSub: Subscription;
  private readonly destroyRef: DestroyRef = inject(DestroyRef);
  dialogRef: any = null;
  mouseOverTimeout: any = null;
  faFilePDF = faFilePdf;
  faFileExcel = faFileExcel;
  onlyActiveAlumnos: boolean;

  crumbs: string[] = [
    this.translate.instant('GESTION_PERSONAS'),
    this.translate.instant('ALUMNOS')
  ];

  layoutCtrl = new UntypedFormControl('boxed');
  subject$: ReplaySubject<Alumno[]> = new ReplaySubject<Alumno[]>(1);
  data$: Observable<Alumno[]> = this.subject$.asObservable();
  alumnos: Alumno[] = [];
  pageSize = 10;
  pageSizeOptions: number[] = [10, 25, 50, 75];
  dataSource!: MatTableDataSource<Alumno>;
  selection = new SelectionModel<Alumno>(true, []);
  searchCtrl = new UntypedFormControl();
  labels = aioTableLabels;

  constructor(
    private _alumnoService: AlumnoService,
    private _indexedDBService: IndexedDBService,
    private cd: ChangeDetectorRef,
    public _fileService: FileService,
    public _configService: ConfigService,
    protected translate: TranslateService,
    private dialog: MatDialog,
    public _permissionService: PermissionService,
    private _centroService: CentroService,
    private _spinnerService: SpinnerService,
    private _vexConfigService: VexConfigService,
    private searchService: SearchService
  ) {
    // Set the current component in IndexedDB
    this._indexedDBService.setCurrentComponent(
      this.constructor.name.toLowerCase().replace('component', '')
    );
    this.setColumns();
    this.onlyActiveAlumnos = false;
  }

  ngOnInit(): void {
    // Subscribe to language changes
    this.langChangeSub = this.translate.onLangChange.subscribe(() => {
      this.setColumns();
    });

    // Initialize component with user privileges and data
    this.getUsrOtherInfo();
    this.getUsrPrivileges();
    this.getAlumnos(this.onlyActiveAlumnos);
    this.getCentroData();

    // Subscribe to search control value changes
    this.searchCtrl.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((value) =>
        this.searchService.applyFilter(this.dataSource, value)
      );
  }

  ngOnDestroy(): void {
    // Unsubscribe from language change subscription
    if (this.langChangeSub) this.langChangeSub.unsubscribe();
    if (this.dialog) this.dialog.closeAll();
    if (this.dialogRef) this.dialogRef.closeAll();
  }

  get visibleColumns() {
    return this.columns
      .filter((column) => column.visible)
      .map((column) => column.property);
  }

  // Retrieves user information from IndexedDB
  getUsrOtherInfo() {
    this._indexedDBService
      .getUsrId()
      .subscribe((value) => (this.id_usr = value));
  }

  // Retrieves user privileges from IndexedDB
  getUsrPrivileges() {
    this._indexedDBService.getER().subscribe((value) => (this.er = value));
    this._indexedDBService.getEW().subscribe((value) => (this.ew = value));
    this._indexedDBService.getEU().subscribe((value) => (this.eu = value));
    this._indexedDBService.getED().subscribe((value) => (this.ed = value));
  }

  getAlumnos(value: any) {
    this.onlyActiveAlumnos = value;
    if (this.onlyActiveAlumnos) this.getAllActiveAlumnos();
    else this.getAllAlumnos();
  }

  getAllActiveAlumnos() {
    this._alumnoService
      .getAllActiveAlumnos()
      .subscribe((requestResponse: any) => {
        this.alumnos = requestResponse.data;
        this.dataSource = new MatTableDataSource(this.alumnos);
        this.dataSource.paginator = this.paginator;
        this.dataSource.sort = this.sort;
        this.dataSource.filterPredicate =
          this.searchService.createFilterPredicate<Alumno>(); // Modified
        this.searchService.applyFilter(this.dataSource, this.searchCtrl.value);
      });
  }

  // Retrieves all students from the API
  getAllAlumnos() {
    this._alumnoService.getAllAlumnos().subscribe((requestResponse: any) => {
      this.alumnos = requestResponse.data;
      this.dataSource = new MatTableDataSource(this.alumnos);
      this.dataSource.paginator = this.paginator;
      this.dataSource.sort = this.sort;
      this.dataSource.filterPredicate =
        this.searchService.createFilterPredicate<Alumno>(); // Modified
      this.searchService.applyFilter(this.dataSource, this.searchCtrl.value);
    });
  }

  getCentroData() {
    this._centroService.getCentroData().subscribe((requestResponse: any) => {
      if (!requestResponse.error) this.centro = requestResponse.data;
    });
  }

  // Toggles column visibility in the table
  toggleColumnVisibility(column: TableColumn<Alumno>, event: Event) {
    event.stopPropagation();
    event.stopImmediatePropagation();
    column.visible = !column.visible;
  }

  // Checks if all rows are selected
  isAllSelected() {
    const numSelected = this.selection.selected.length;
    const numRows = this.dataSource.data.length;
    return numSelected === numRows;
  }

  // Selects or clears all rows based on the current selection state
  masterToggle() {
    this.isAllSelected()
      ? this.selection.clear()
      : this.dataSource.data.forEach((row) => this.selection.select(row));
  }

  // Tracks changes in table column properties
  trackByProperty<T>(index: number, column: TableColumn<T>) {
    return column.property;
  }

  // Handles label change events in the table
  onLabelChange(change: MatSelectChange, row: Alumno) {
    const index = this.alumnos.findIndex((c) => c === row);
    this.subject$.next(this.alumnos);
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

  // Handles slide toggle changes for student attributes
  onSlideToggleChange(status: any, column: string, id_alumno: any) {
    const alumno = this.alumnos.find((a) => a.id_alumno === id_alumno);

    switch (column) {
      case 'activo':
        alumno.activoBool = status.checked;
        alumno.activo = status.checked ? '1' : '0';
        this._alumnoService.activateDisactivateAlumno(alumno).subscribe(
          () => this.getAllAlumnos(),
          (error) => console.log(<any>error)
        );
        break;

      case 'push_notif':
        alumno.push_notifBool = status.checked;
        alumno.push_notif = status.checked ? '1' : '0';
        this._alumnoService.activateOrDisactivatePushNotif(alumno).subscribe(
          () => {},
          (error) => console.log(<any>error)
        );
        break;
    }
  }

  // Configures the table columns
  setColumns() {
    this.columns = [
      { label: '', property: 'espacio', type: 'image', visible: true },
      {
        label: this.translate.instant('IMAGEN'),
        property: 'foto',
        type: 'image',
        visible: true
      },
      {
        label: this.translate.instant('NOMBRE'),
        property: 'nombre',
        type: 'text',
        visible: true,
        cssClasses: ['font-medium']
      },
      {
        label: this.translate.instant('NUM_DOC'),
        property: 'dni',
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
        label: this.translate.instant('FECHA_ALTA'),
        property: 'fecha_alta',
        type: 'text',
        visible: true
      },
      {
        label: this.translate.instant('FECHA_BAJA'),
        property: 'fecha_baja',
        type: 'text',
        visible: true
      },
      {
        label: this.translate.instant('ACTIVO'),
        property: 'activo',
        type: 'text',
        visible: true
      },
      {
        label: this.translate.instant('PUSH_NOTIF'),
        property: 'push_notif',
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

  // Opens the dialog to create a new student
  createAlumno() {
    const dialogConfig = new MatDialogConfig();
    dialogConfig.autoFocus = false;

    this.dialog
      .open(CreateUpdateAlumnoComponent, dialogConfig)
      .afterClosed()
      .subscribe((alumno: Alumno) => {
        if (alumno) {
          this.getAllAlumnos();
          this.subject$.next(this.alumnos);
        }
      });
  }

  // Opens the dialog to create a student from existing data
  createAlumnoFromData() {
    const dialogRef = this.dialog.open(PersonaSelectorDialogComponent, {
      width: '450px',
      autoFocus: false,
      data: { onlyactivepersonas: true }
    });

    const dialogConfig = new MatDialogConfig();

    dialogRef.afterClosed().subscribe((id_persona) => {
      if (id_persona) {
        this.dialog
          .open(CreateUpdateAlumnoComponent, {
            ...dialogConfig,
            data: { id_alumno_create: id_persona }
          })
          .afterClosed()
          .subscribe((alumno: Alumno) => {
            if (alumno) {
              this.getAllAlumnos();
              this.subject$.next(this.alumnos);
            }
          });
      }
    });
  }

  // Opens the dialog to update an existing student
  updateAlumno(id_alumno: number) {
    const dialogConfig = new MatDialogConfig();
    dialogConfig.autoFocus = false;

    this.dialog
      .open(CreateUpdateAlumnoComponent, {
        ...dialogConfig,
        data: { id_alumno: id_alumno }
      })
      .afterClosed()
      .subscribe((alumno: Alumno) => {
        if (alumno) {
          this.getAllAlumnos();
          this.subject$.next(this.alumnos);
        }
      });
  }

  // Initiates the file download process for a student's document
  downloadFile(id_alumno: any) {
    const alumno = this.alumnos.find((a) => a.id_alumno === id_alumno);
    const json = {
      filename: `${this._configService.getConfigProperty('dirDniFile')}\\${alumno.adjunto}`
    };

    this._fileService.downloadFile(json).subscribe(
      (data: any) => {
        const extension = alumno.adjunto.split('.').pop();
        saveAs(new Blob([data], { type: extension }), alumno.adjunto);
      },
      (error) => console.log(error)
    );
  }

  generatePDF() {
    const direction = this._vexConfigService.currentDirection;
    if (direction === 'rtl') this.generateRTLPDF();
    else this.generateLTRPDF();
  }

  generateRTLPDF() {
    this._spinnerService.enableSpinner();

    const alumnosData = this.alumnos.map((alumno) => [
      { text: alumno.fecha_alta, alignment: 'center' },
      { text: alumno.num_alumno, alignment: 'center' },
      { text: alumno.dni, alignment: 'center' },
      { text: alumno.nombre, alignment: 'right', noWrap: true }
    ]);

    const documentDefinition = {
      pageOrientation: 'landscape',
      content: [
        {
          columns: [
            {
              text: this.translate.instant('ALUMNOS'),
              font: 'Amiri',
              alignment: 'left', // Alineación a la izquierda
              style: 'header',
              margin: [0, 0, 0, 0]
            },
            [
              {
                text:
                  this.centro.nombre_centro + ' ' + this.centro.nombre_centro2,
                style: 'header',
                alignment: 'right'
              },
              {
                text: this.centro.direccion,
                style: 'subheader',
                alignment: 'right'
              },
              {
                text: `${this.centro.cod_post}, ${this.centro.poblacion}, ${this.centro.provincia}`,
                style: 'subheader',
                alignment: 'right'
              },
              {
                text: `${this.centro.tel}, ${this.centro.fax}`,
                style: 'subheader',
                alignment: 'right'
              },
              {
                text: `${this.centro.email}`,
                style: 'subheader',
                alignment: 'right'
              }
            ]
          ],
          columnGap: 20
        },
        { text: '', margin: [0, 10] },
        {
          canvas: [
            {
              type: 'line',
              x1: 0,
              y1: 0,
              x2: 763, // Alineación según RTL
              y2: 0,
              lineWidth: 1
            }
          ]
        },
        { text: '', margin: [0, 10] },
        // Tabla de alumnos
        {
          table: {
            headerRows: 1,
            widths: ['auto', '*', '*', '*'],
            body: [
              [
                {
                  text: this.translate.instant('FECHA_ALTA'),
                  style: 'tableHeader',
                  alignment: 'center',
                  font: 'Amiri'
                },
                {
                  text: this.translate.instant('CODIGO'),
                  style: 'tableHeader',
                  alignment: 'center',
                  font: 'Amiri'
                },
                {
                  text: this.translate.instant('NUM_DOC'),
                  style: 'tableHeader',
                  alignment: 'center',
                  font: 'Amiri'
                },
                {
                  text: this.translate.instant('NOMBRE'),
                  style: 'tableHeader',
                  alignment: 'right',
                  font: 'Amiri'
                }
              ],
              ...alumnosData
            ]
          },
          layout: {
            fillColor: (rowIndex) => (rowIndex % 2 === 0 ? '#f3f3f3' : null),
            hLineWidth: () => 0.5,
            vLineWidth: () => 0.5,
            hLineColor: () => '#aaaaaa',
            vLineColor: () => '#aaaaaa'
          }
        }
      ],
      styles: {
        header: {
          fontSize: 16,
          bold: true,
          marginBottom: 5
        },
        centerHeader: {
          fontSize: 14,
          bold: true,
          marginBottom: 5
        },
        subheader: {
          fontSize: 12,
          marginBottom: 2
        },
        tableHeader: {
          bold: true,
          fontSize: 13,
          color: 'black',
          fillColor: '#eeeeee',
          margin: [0, 5, 0, 5]
        }
      },
      footer: (currentPage, pageCount) => {
        const footerText =
          this.translate.instant('PAGINA') +
          ' ' +
          currentPage +
          '/' +
          pageCount;
        const dateTime = new Date().toLocaleString();
        return {
          columns: [
            {
              text: footerText,
              alignment: 'left',
              margin: [40, 5],
              font: 'Amiri'
            }, // Alineación del pie de página en RTL
            {
              text: dateTime,
              alignment: 'right',
              margin: [40, 5],
              font: 'Amiri'
            }
          ]
        };
      }
    };

    pdfMake.createPdf(documentDefinition).getBlob((blob) => {
      const fileURL = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = fileURL;
      a.download = 'alumnos_registrados.pdf';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      this._spinnerService.disableSpinner();
    });
  }

  generateLTRPDF() {
    this._spinnerService.enableSpinner();

    const alumnosData = this.alumnos.map((alumno) => [
      { text: alumno.nombre, alignment: 'left', noWrap: true },
      { text: alumno.dni, alignment: 'center' },
      { text: alumno.num_alumno, alignment: 'center' },
      { text: alumno.fecha_alta, alignment: 'center' }
    ]);

    const documentDefinition = {
      pageOrientation: 'landscape',
      content: [
        {
          columns: [
            [
              {
                text:
                  this.centro.nombre_centro + ' ' + this.centro.nombre_centro2,
                style: 'header'
              },
              { text: this.centro.direccion, style: 'subheader' },
              {
                text: `${this.centro.cod_post}, ${this.centro.poblacion}, ${this.centro.provincia}`,
                style: 'subheader'
              },
              {
                text: `${this.centro.tel}, ${this.centro.fax}`,
                style: 'subheader'
              },
              { text: `${this.centro.email}`, style: 'subheader' }
            ],
            {
              text: this.translate.instant('ALUMNOS'),
              font: 'Roboto',
              alignment: 'right',
              style: 'header',
              margin: [0, 0, 0, 0]
            }
          ],
          columnGap: 20
        },
        { text: '', margin: [0, 10] },
        {
          canvas: [
            {
              type: 'line',
              x1: 0,
              y1: 0,
              x2: 763,
              y2: 0,
              lineWidth: 1
            }
          ]
        },
        { text: '', margin: [0, 10] },
        // Tabla de alumnos
        {
          table: {
            headerRows: 1,
            widths: ['auto', '*', '*', '*'],
            body: [
              [
                {
                  text: this.translate.instant('NOMBRE'),
                  style: 'tableHeader',
                  alignment: 'left'
                },
                {
                  text: this.translate.instant('NUM_DOC'),
                  style: 'tableHeader',
                  alignment: 'center'
                },
                {
                  text: this.translate.instant('CODIGO'),
                  style: 'tableHeader',
                  alignment: 'center'
                },
                {
                  text: this.translate.instant('FECHA_ALTA'),
                  style: 'tableHeader',
                  alignment: 'center'
                }
              ],
              ...alumnosData
            ]
          },
          layout: {
            fillColor: (rowIndex) => (rowIndex % 2 === 0 ? '#f3f3f3' : null),
            hLineWidth: () => 0.5,
            vLineWidth: () => 0.5,
            hLineColor: () => '#aaaaaa',
            vLineColor: () => '#aaaaaa'
          }
        }
      ],
      styles: {
        header: {
          fontSize: 16,
          bold: true,
          marginBottom: 5
        },
        centerHeader: {
          fontSize: 14,
          bold: true,
          marginBottom: 5
        },
        subheader: {
          fontSize: 12,
          marginBottom: 2
        },
        tableHeader: {
          bold: true,
          fontSize: 13,
          color: 'black',
          fillColor: '#eeeeee',
          margin: [0, 5, 0, 5]
        }
      },
      footer: (currentPage, pageCount) => {
        const footerText =
          this.translate.instant('PAGINA') +
          ' ' +
          currentPage +
          '/' +
          pageCount;
        const dateTime = new Date().toLocaleString();
        return {
          columns: [
            { text: dateTime, alignment: 'left', margin: [40, 5] },
            { text: footerText, alignment: 'right', margin: [40, 5] }
          ]
        };
      }
    };

    pdfMake.createPdf(documentDefinition).getBlob((blob) => {
      const fileURL = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = fileURL;
      a.download = 'alumnos_registrados.pdf';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      this._spinnerService.disableSpinner();
    });
  }

  async generateExcel(): Promise<void> {
    // Crear un libro de trabajo
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet(this.translate.instant('ALUMNOS'));

    // Cabeceras traducidas
    const headers = [
      this.translate.instant('NOMBRE'),
      this.translate.instant('NUM_DOC'),
      this.translate.instant('CODIGO'),
      this.translate.instant('FECHA_ALTA')
    ];

    // Aplicar las cabeceras al Excel
    worksheet.columns = [
      { header: headers[0], key: 'nombre', width: 35 },
      { header: headers[1], key: 'documento', width: 20 },
      { header: headers[2], key: 'codigo', width: 10 },
      { header: headers[3], key: 'fechaAlta', width: 15 }
    ];

    // Estilizar las cabeceras
    worksheet.getRow(1).eachCell((cell) => {
      cell.font = { bold: true, color: { argb: '000000' } };
      cell.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'C0C0C0' } // Fondo gris claro
      };
      cell.alignment = { vertical: 'middle', horizontal: 'center' };
      cell.border = {
        top: { style: 'thin' },
        bottom: { style: 'thin' },
        left: { style: 'thin' },
        right: { style: 'thin' }
      };
    });

    // Añadir los datos de los alumnos
    this.alumnos.forEach((alumno, index) => {
      const row = worksheet.addRow({
        nombre: alumno.nombre,
        documento: alumno.dni,
        codigo: alumno.num_alumno,
        fechaAlta: alumno.fecha_alta
      });

      // Estilizar filas alternadas con color
      const fillColor = index % 2 === 0 ? 'F2F2F2' : 'FFFFFF';
      row.eachCell((cell, colNumber) => {
        cell.fill = {
          type: 'pattern',
          pattern: 'solid',
          fgColor: { argb: fillColor } // Color alternado
        };
        // Alineación específica para la columna de "nombre"
        if (colNumber === 1) {
          cell.alignment = { vertical: 'middle', horizontal: 'left' }; // Alineación izquierda para "nombre"
        } else {
          cell.alignment = { vertical: 'middle', horizontal: 'center' }; // Centrado para las otras columnas
        }
        cell.border = {
          top: { style: 'thin' },
          bottom: { style: 'thin' },
          left: { style: 'thin' },
          right: { style: 'thin' }
        };
      });
    });

    // Generar el archivo Excel
    const buffer = await workbook.xlsx.writeBuffer();
    const blob = new Blob([buffer], {
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    });

    // Descargar el archivo
    FileSaver.saveAs(blob, 'alumnos.xlsx');
  }
}
