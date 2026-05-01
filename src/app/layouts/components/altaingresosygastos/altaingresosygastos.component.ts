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
import { MatDialogConfig } from '@angular/material/dialog';
import { CommonModule } from '@angular/common';
import { CurrencySymbolPipe } from 'src/app/core/pipes/currency-symbol.pipe';
import {
  FormsModule,
  ReactiveFormsModule,
  UntypedFormControl
} from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatSelectModule } from '@angular/material/select';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatDividerModule } from '@angular/material/divider';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatTabsModule } from '@angular/material/tabs';

import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { VexPageLayoutComponent } from '@vex/components/vex-page-layout/vex-page-layout.component';
import { VexPageLayoutHeaderDirective } from '@vex/components/vex-page-layout/vex-page-layout-header.directive';
import { VexPageLayoutContentDirective } from '@vex/components/vex-page-layout/vex-page-layout-content.directive';
import { VexBreadcrumbsComponent } from '@vex/components/vex-breadcrumbs/vex-breadcrumbs.component';
import { fadeInUp400ms } from '@vex/animations/fade-in-up.animation';
import { stagger40ms } from '@vex/animations/stagger.animation';

import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import Swal from 'sweetalert2';
import { saveAs } from 'file-saver';
import { DateFormatterPipe } from 'src/app/pipes/date-formatter.pipe';

// Services
import { HistoGastoService } from 'src/app/services/api/histogasto.service';
import { IndexedDBService } from 'src/app/services/other/indexeddb.service';
import { FileService } from 'src/app/services/api/file.service';
import { ConfigService } from 'src/app/services/other/config.service';
import { SearchService } from 'src/app/services/other/search.service';
import { PermissionService } from 'src/app/services/other/permission.service';

// Selectors
import { AnyoSelectorComponent } from 'src/app/layouts/reusables/anyo-selector/anyo-selector.component';

// Dialog
import { CreateUpdateIgComponent } from './create-update-ig/create-update-ig.component';

@Component({
  selector: 'app-altaingresogasto',
  standalone: true,
  providers: [HistoGastoService, FileService, DateFormatterPipe],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    MatButtonModule,
    MatButtonToggleModule,
    MatFormFieldModule,
    MatInputModule,
    MatIconModule,
    MatTooltipModule,
    MatSelectModule,
    MatTableModule,
    MatPaginatorModule,
    MatSortModule,
    MatDialogModule,
    MatDatepickerModule,
    MatNativeDateModule,
    MatDividerModule,
    MatSlideToggleModule,
    MatTabsModule,
    TranslateModule,
    VexPageLayoutComponent,
    VexPageLayoutHeaderDirective,
    VexPageLayoutContentDirective,
    VexBreadcrumbsComponent,
    AnyoSelectorComponent,
    CurrencySymbolPipe
  ],
  animations: [fadeInUp400ms, stagger40ms],
  templateUrl: './altaingresosygastos.component.html',
  styleUrls: ['./altaingresosygastos.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class AltaIngresoGastoComponent implements OnInit, OnDestroy {
  layoutCtrl = new UntypedFormControl('boxed');
  crumbs: string[] = [];

  // Data Sources
  dataSourceIngresos!: MatTableDataSource<any>;
  dataSourceGastos!: MatTableDataSource<any>;
  @ViewChild('paginatorIngresos', { static: true })
  paginatorIngresos: MatPaginator;
  @ViewChild('sortIngresos', { static: true }) sortIngresos: MatSort;
  @ViewChild('paginatorGastos', { static: true }) paginatorGastos: MatPaginator;
  @ViewChild('sortGastos', { static: true }) sortGastos: MatSort;
  @ViewChild(AnyoSelectorComponent)
  anyoSelectorComponent: AnyoSelectorComponent;

  // Data
  ingresos: any[] = [];
  gastos: any[] = [];
  selectedYear: any = null;

  // Anyo Selector properties
  anyoOptionToExecute: 'getyears' = 'getyears';
  anyoASeleccionar: number = new Date().getFullYear();

  // Search controls
  searchCtrlIngresos = new UntypedFormControl();
  searchCtrlGastos = new UntypedFormControl();

  // Delete Data
  selectedIndex: number = -1;
  selectedType: string = '';

  // User Info & Permissions
  id_usr: number = 0;
  ir: boolean = false;
  iu: boolean = false;
  iw: boolean = false;
  id: boolean = false;
  txtDir: string = 'ltr';

  private readonly destroyRef: DestroyRef = inject(DestroyRef);
  constructor(
    private cd: ChangeDetectorRef,
    public translate: TranslateService,
    private dialog: MatDialog,
    private _histoGastoService: HistoGastoService,
    private _indexedDBService: IndexedDBService,
    private _fileService: FileService,
    public _configService: ConfigService,
    protected dateFormatterPipe: DateFormatterPipe,
    private searchService: SearchService,
    public _permissionService: PermissionService
  ) {
    this.crumbs = [
      this.translate.instant('CONTABILIDAD'),
      this.translate.instant('ALTA_INGRESOS_GASTOS')
    ];
  }

  ngOnInit(): void {
    // Initialize data sources
    this.dataSourceIngresos = new MatTableDataSource([]);
    this.dataSourceGastos = new MatTableDataSource([]);

    this.getUsrOtherInfo();
    this.getUsrPrivileges();

    // Subscribe to search control value changes for ingresos
    this.searchCtrlIngresos.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((value) => {
        if (this.dataSourceIngresos) {
          this.searchService.applyFilter(this.dataSourceIngresos, value);
        }
      });

    // Subscribe to search control value changes for gastos
    this.searchCtrlGastos.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((value) => {
        if (this.dataSourceGastos) {
          this.searchService.applyFilter(this.dataSourceGastos, value);
        }
      });
  }

  ngOnDestroy(): void {
    if (this.dialog) this.dialog.closeAll();
  }

  onAnyoSelected(anyo: any) {
    if (anyo) {
      this.selectedYear = anyo;
      this.getIngresosByYear();
      this.getGastosByYear();
    }
  }

  getUsrOtherInfo() {
    this._indexedDBService
      .getUsrId()
      .subscribe((value) => (this.id_usr = value));
  }

  getUsrPrivileges() {
    this._indexedDBService.getIR().subscribe((value) => (this.ir = value));
    this._indexedDBService.getIW().subscribe((value) => (this.iw = value));
    this._indexedDBService.getIU().subscribe((value) => (this.iu = value));
    this._indexedDBService.getID().subscribe((value) => (this.id = value));
  }

  getIngresosByYear() {
    if (!this.selectedYear) return;

    const anyo = {
      id_anyo: this.selectedYear.id_anyo,
      anyo: this.selectedYear.anyo
    };

    this._histoGastoService.getIngresosByYear(anyo).subscribe(
      (result: any) => {
        if (!result?.error) {
          this.ingresos = result.data || [];
          this.dataSourceIngresos = new MatTableDataSource(this.ingresos);
          this.dataSourceIngresos.paginator = this.paginatorIngresos;
          this.dataSourceIngresos.sort = this.sortIngresos;
          this.dataSourceIngresos.filterPredicate =
            this.searchService.createFilterPredicate<any>();
          this.searchService.applyFilter(
            this.dataSourceIngresos,
            this.searchCtrlIngresos.value
          );
        } else {
          this.ingresos = [];
          this.dataSourceIngresos = new MatTableDataSource([]);
          this.dataSourceIngresos.paginator = this.paginatorIngresos;
        }
        this.cd.markForCheck();
      },
      () => this.handleError()
    );
  }

  getGastosByYear() {
    if (!this.selectedYear) return;

    const anyo = {
      id_anyo: this.selectedYear.id_anyo,
      anyo: this.selectedYear.anyo
    };

    this._histoGastoService.getGastosByYear(anyo).subscribe(
      (result: any) => {
        if (!result?.error) {
          this.gastos = result.data || [];
          this.dataSourceGastos = new MatTableDataSource(this.gastos);
          this.dataSourceGastos.paginator = this.paginatorGastos;
          this.dataSourceGastos.sort = this.sortGastos;
          this.dataSourceGastos.filterPredicate =
            this.searchService.createFilterPredicate<any>();
          this.searchService.applyFilter(
            this.dataSourceGastos,
            this.searchCtrlGastos.value
          );
        } else {
          this.gastos = [];
          this.dataSourceGastos = new MatTableDataSource([]);
          this.dataSourceGastos.paginator = this.paginatorGastos;
        }
        this.cd.markForCheck();
      },
      () => this.handleError()
    );
  }

  // Dialog Operations
  openCreateDialog() {
    const dialogConfig = new MatDialogConfig();
    dialogConfig.autoFocus = false;
    dialogConfig.width = '600px';
    dialogConfig.maxWidth = '95vw';

    this.dialog
      .open(CreateUpdateIgComponent, {
        ...dialogConfig,
        data: { mode: 'insert' }
      })
      .afterClosed()
      .subscribe((result: any) => {
        if (result?.success) {
          this.getIngresosByYear();
          this.getGastosByYear();
        }
      });
  }

  openUpdateDialog(index: number, type: string) {
    const data =
      type === 'ingresos' ? this.ingresos[index] : this.gastos[index];

    const dialogConfig = new MatDialogConfig();
    dialogConfig.autoFocus = false;
    dialogConfig.width = '600px';
    dialogConfig.maxWidth = '95vw';

    this.dialog
      .open(CreateUpdateIgComponent, {
        ...dialogConfig,
        data: { mode: 'update', histoGasto: data }
      })
      .afterClosed()
      .subscribe((result: any) => {
        if (result?.success) {
          this.getIngresosByYear();
          this.getGastosByYear();
        }
      });
  }

  openDeleteDialog(templateRef: any, index: number, type: string) {
    this.selectedIndex = index;
    this.selectedType = type;
    this.dialog.open(templateRef, { width: '400px' });
  }

  deleteIngresoGastoLine() {
    Swal.fire({
      icon: 'question',
      title: this.translate.instant('DESEA_CONTINUAR'),
      showConfirmButton: true,
      showCancelButton: true,
      confirmButtonText: this.translate.instant('ACEPTAR'),
      cancelButtonText: this.translate.instant('VOLVER')
    }).then((result) => {
      if (result.isConfirmed) {
        const data =
          this.selectedType === 'ingresos'
            ? this.ingresos[this.selectedIndex]
            : this.gastos[this.selectedIndex];

        const json = { id_histo_gasto: data.id_histo_gasto };

        this._histoGastoService.deleteIngresoGastoLine(json).subscribe(
          () => {
            this.showMessage(
              'success',
              this.translate.instant('ELIMINADO'),
              this.translate.instant('REGISTRO_ELIMINADO_CORRECTAMENTE')
            );
            this.getIngresosByYear();
            this.getGastosByYear();
            this.dialog.closeAll();
          },
          () => this.handleError()
        );
      }
    });
  }

  activateDisactivate(index: number, event: any, type: string) {
    const data =
      type === 'ingresos' ? this.ingresos[index] : this.gastos[index];
    data.activoBool = event.checked;
    data.activo = event.checked ? '1' : '0';
    data.id_usr_trans = this.id_usr;

    this._histoGastoService.activateDisactivateHistoGasto(data).subscribe(
      () => {},
      () => this.handleError()
    );
  }

  downloadFile(index: number, type: string) {
    const data =
      type === 'ingresos' ? this.ingresos[index] : this.gastos[index];
    if (!data.adjunto) return;

    const json = {
      filename:
        this._configService.getConfigProperty('dirFilesIngresosYGastos') +
        '\\' +
        data.adjunto
    };

    this._fileService.downloadFile(json).subscribe(
      (fileData: any) => {
        const extension = data.adjunto.split('.').pop();
        saveAs(new Blob([fileData], { type: extension }), data.adjunto);
      },
      () => this.handleError()
    );
  }

  // Helpers
  showMessage(type: string, title: string, message: string) {
    Swal.fire({
      icon:
        type === 'success'
          ? 'success'
          : type === 'warning'
            ? 'warning'
            : 'error',
      title: title,
      text: message,
      timer: type === 'success' ? 1200 : 3500,
      showConfirmButton: type !== 'success'
    });
  }

  handleError() {
    this.showMessage(
      'error',
      this.translate.instant('ERROR'),
      this.translate.instant('ERROR_CONTACT_ADMIN')
    );
  }
}
