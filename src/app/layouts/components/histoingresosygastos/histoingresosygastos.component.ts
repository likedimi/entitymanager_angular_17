import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  DestroyRef,
  inject,
  OnInit,
  ViewChild
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { CurrencySymbolPipe } from 'src/app/core/pipes/currency-symbol.pipe';
import {
  FormsModule,
  ReactiveFormsModule,
  UntypedFormControl,
  FormGroup,
  FormBuilder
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
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatDividerModule } from '@angular/material/divider';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatExpansionModule } from '@angular/material/expansion';

import { TranslateModule, TranslateService } from '@ngx-translate/core';

// Reusable Selectors
import { TcgSelectorComponent } from 'src/app/layouts/reusables/tcg-selector/tcg-selector.component';
import { VexPageLayoutComponent } from '@vex/components/vex-page-layout/vex-page-layout.component';
import { VexPageLayoutHeaderDirective } from '@vex/components/vex-page-layout/vex-page-layout-header.directive';
import { VexPageLayoutContentDirective } from '@vex/components/vex-page-layout/vex-page-layout-content.directive';
import { VexBreadcrumbsComponent } from '@vex/components/vex-breadcrumbs/vex-breadcrumbs.component';
import { fadeInUp400ms } from '@vex/animations/fade-in-up.animation';
import { stagger40ms } from '@vex/animations/stagger.animation';

import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import Swal from 'sweetalert2';

// Services
import { HistoGastoService } from 'src/app/services/api/histogasto.service';
import { IndexedDBService } from 'src/app/services/other/indexeddb.service';
import { SearchService } from 'src/app/services/other/search.service';

@Component({
  selector: 'app-histoingresosygastos',
  standalone: true,
  providers: [HistoGastoService],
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
    MatDatepickerModule,
    MatNativeDateModule,
    MatDividerModule,
    MatCheckboxModule,
    MatExpansionModule,
    TranslateModule,
    VexPageLayoutComponent,
    VexPageLayoutHeaderDirective,
    VexPageLayoutContentDirective,
    VexBreadcrumbsComponent,
    TcgSelectorComponent,
    CurrencySymbolPipe
  ],
  animations: [fadeInUp400ms, stagger40ms],
  templateUrl: './histoingresosygastos.component.html',
  styleUrls: ['./histoingresosygastos.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class HistoIngresosYGastosComponent implements OnInit {
  layoutCtrl = new UntypedFormControl('boxed');
  crumbs: string[] = [];
  filterForm: FormGroup;

  // Data Source
  dataSource!: MatTableDataSource<any>;
  @ViewChild(MatPaginator, { static: true }) paginator: MatPaginator;
  @ViewChild(MatSort, { static: true }) sort: MatSort;

  // Data
  histogastos: any[] = [];
  tiposgasto: any[] = [];
  periodos: any[] = [];

  // TCG Selector properties
  tcgOptionToExecute:
    | 'getalltcgingreso'
    | 'getalltcggasto'
    | 'getalltcg'
    | null = null;
  tcgData: any = null;
  conceptoDisabled: boolean = true;

  // Search control
  searchCtrl = new UntypedFormControl();

  // Filters
  tipogastoCtrl = new UntypedFormControl();
  conceptoCtrl = new UntypedFormControl({ value: null, disabled: true });
  periodoCtrl = new UntypedFormControl();

  // Grouping options
  groupTipogasto = false;
  groupConcepto = false;
  groupDesc = false;
  groupReference = false;
  incPrevisiones = false;
  incAlumnos = false;
  incProfesores = false;
  incSocios = false;
  incAsegurados = false;

  // Panel state
  panelOpenState = true;

  // User Info & Permissions
  txtDir: string = 'ltr';
  ir: boolean = false;

  // Displayed columns
  displayedColumns: string[] = [];

  private readonly destroyRef: DestroyRef = inject(DestroyRef);
  private readonly json = { incluir_en_histogasto: 1, incluir_en_prevision: 0 };

  // Mapeo: tipoig-selector usa id 2=Ingreso, 3=Gasto
  private mapTipogastoToOption(
    id_tipogasto: number
  ): 'getalltcgingreso' | 'getalltcggasto' | 'getalltcg' | null {
    if (id_tipogasto === 2) return 'getalltcgingreso';
    if (id_tipogasto === 3) return 'getalltcggasto';
    if (id_tipogasto === 0) return 'getalltcg';
    return null;
  }

  constructor(
    private cd: ChangeDetectorRef,
    public translate: TranslateService,
    private _histoGastoService: HistoGastoService,
    private _indexedDBService: IndexedDBService,
    private searchService: SearchService,
    private fb: FormBuilder
  ) {
    this.crumbs = [
      this.translate.instant('CONTABILIDAD'),
      this.translate.instant('HISTORICO_INGRESOS_GASTOS')
    ];

    this.filterForm = this.fb.group({
      dateRange: this.fb.group({
        start: [null],
        end: [null]
      })
    });
  }

  ngOnInit(): void {
    this.dataSource = new MatTableDataSource([]);
    this.getAppLang();
    this.getUsrPrivileges();
    this.initializeSelectors();
    this.updateDisplayedColumns();

    // Subscribe to search control
    this.searchCtrl.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((value) => {
        if (this.dataSource) {
          this.searchService.applyFilter(this.dataSource, value);
        }
      });
  }

  getAppLang() {
    this._indexedDBService.getAppLang().subscribe((lang) => {
      if (lang) {
        this.translate.use(lang);
        this.txtDir = lang === 'ar' ? 'rtl' : 'ltr';
        this.initializeSelectors();
        this.cd.markForCheck();
      }
    });
  }

  getUsrPrivileges() {
    this._indexedDBService.getIR().subscribe((value) => (this.ir = value));
  }

  initializeSelectors() {
    this.tiposgasto = [
      { id_tipogasto: 0, codigo: this.translate.instant('TODOS') },
      { id_tipogasto: 2, codigo: this.translate.instant('INGRESO') },
      { id_tipogasto: 3, codigo: this.translate.instant('GASTO') }
    ];

    this.periodos = [
      { id_tipo_periodo: 1, codigo: this.translate.instant('LINEA') },
      { id_tipo_periodo: 2, codigo: this.translate.instant('DIA') },
      { id_tipo_periodo: 3, codigo: this.translate.instant('SEMANA') },
      { id_tipo_periodo: 4, codigo: this.translate.instant('MES') },
      { id_tipo_periodo: 5, codigo: this.translate.instant('ANYO') }
    ];
  }

  onTipogastoChange() {
    if (this.tipogastoCtrl.value) {
      const id_tipogasto = this.tipogastoCtrl.value.id_tipogasto;

      // Habilitar el selector de concepto
      this.conceptoDisabled = false;
      this.conceptoCtrl.enable();

      // Actualizar optionToExecute y data del tcg-selector
      this.tcgOptionToExecute = this.mapTipogastoToOption(id_tipogasto);
      this.tcgData = this.json;

      // Resetear el concepto cuando cambia el tipo
      this.conceptoCtrl.setValue(null);
      this.cd.markForCheck();
    } else {
      // Deshabilitar el selector de concepto
      this.conceptoDisabled = true;
      this.conceptoCtrl.disable();
      this.tcgOptionToExecute = null;
      this.tcgData = null;
      this.conceptoCtrl.setValue(null);
      this.cd.markForCheck();
    }
  }

  updateDisplayedColumns() {
    this.displayedColumns = ['fecha'];

    // Mostrar columnas cuando están MARCADAS
    if (this.groupConcepto) {
      this.displayedColumns.push('concepto');
    }
    if (this.groupDesc) {
      this.displayedColumns.push('descripcion');
    }
    if (this.groupTipogasto) {
      this.displayedColumns.push('tipogasto');
    }
    if (this.groupReference) {
      this.displayedColumns.push('referencia');
    }

    this.displayedColumns.push('cantidad');
  }

  getFilteredHistoGasto() {
    const dateRange = this.filterForm.get('dateRange')?.value;

    if (!dateRange?.start || !dateRange?.end) {
      this.showMessage(
        'warning',
        this.translate.instant('AVISO'),
        this.translate.instant('SELECCIONE_PERIODO')
      );
      return;
    }

    if (
      !this.tipogastoCtrl.value ||
      this.tipogastoCtrl.value.id_tipogasto < 0
    ) {
      this.showMessage(
        'warning',
        this.translate.instant('AVISO'),
        this.translate.instant('SELECCIONE_TIPO')
      );
      return;
    }

    if (!this.periodoCtrl.value || this.periodoCtrl.value.id_tipo_periodo < 1) {
      this.showMessage(
        'warning',
        this.translate.instant('AVISO'),
        this.translate.instant('SELECCIONE_AGRUPACION')
      );
      return;
    }

    const param = {
      fecha_ini: this.formatDDMMYYYY(dateRange.start),
      fecha_fin: this.formatDDMMYYYY(dateRange.end),
      id_tipogasto: this.tipogastoCtrl.value?.id_tipogasto ?? 0,
      id_tipo_concepto_gasto:
        this.conceptoCtrl.value?.id_tipo_concepto_gasto ?? 0,
      id_tipo_periodo: this.periodoCtrl.value?.id_tipo_periodo ?? 1,
      group_tipogasto: String(this.groupTipogasto),
      group_concepto: String(this.groupConcepto),
      group_desc: String(this.groupDesc),
      group_reference: String(this.groupReference),
      inc_previsiones: String(this.incPrevisiones),
      include_alumnos: String(this.incAlumnos),
      include_profesores: String(this.incProfesores),
      include_socios: String(this.incSocios),
      include_asegurados: String(this.incAsegurados)
    };

    this._histoGastoService.getFilteredHistogasto(param).subscribe(
      (result: any) => {
        if (!result?.code && !result?.error) {
          this.histogastos = result.data || result || [];
          this.dataSource = new MatTableDataSource(this.histogastos);
          this.dataSource.paginator = this.paginator;
          this.dataSource.sort = this.sort;
          this.dataSource.filterPredicate =
            this.searchService.createFilterPredicate<any>();
          this.searchService.applyFilter(
            this.dataSource,
            this.searchCtrl.value
          );
          this.updateDisplayedColumns();
          this.panelOpenState = false;
        } else {
          this.showMessage(
            'warning',
            this.translate.instant('AVISO'),
            this.translate.instant('NO_ENCONTRADO_DATOS')
          );
          this.histogastos = [];
          this.dataSource = new MatTableDataSource([]);
        }
        this.cd.markForCheck();
      },
      () => this.handleError()
    );
  }

  formatDDMMYYYY(date: any): string {
    if (!date) return '';

    if (date instanceof Date) {
      const day = ('0' + date.getDate()).slice(-2);
      const month = ('0' + (date.getMonth() + 1)).slice(-2);
      const year = date.getFullYear();
      return `${day}/${month}/${year}`;
    }

    const str = date.toString();
    if (str.length > 10) {
      const d = new Date(str);
      const day = ('0' + d.getDate()).slice(-2);
      const month = ('0' + (d.getMonth() + 1)).slice(-2);
      const year = d.getFullYear();
      return `${day}/${month}/${year}`;
    }

    return str;
  }

  isFormValid(): boolean {
    const dateRange = this.filterForm.get('dateRange')?.value;
    return (
      dateRange?.start &&
      dateRange?.end &&
      this.tipogastoCtrl.value?.id_tipogasto >= 0 &&
      this.periodoCtrl.value?.id_tipo_periodo >= 1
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
