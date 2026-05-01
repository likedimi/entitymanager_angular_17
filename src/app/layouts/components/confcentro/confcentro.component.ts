import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  OnInit
} from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  UntypedFormControl,
  Validators
} from '@angular/forms';
import { CentroService } from 'src/app/services/api/centro.service';
import { MatFormFieldModule } from '@angular/material/form-field';
import { ReactiveFormsModule } from '@angular/forms';
import { MatInputModule } from '@angular/material/input';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { CommonModule, NgIf } from '@angular/common';
import { VexPageLayoutComponent } from '@vex/components/vex-page-layout/vex-page-layout.component';
import { VexPageLayoutHeaderDirective } from '@vex/components/vex-page-layout/vex-page-layout-header.directive';
import { VexBreadcrumbsComponent } from '@vex/components/vex-breadcrumbs/vex-breadcrumbs.component';
import { VexPageLayoutContentDirective } from '@vex/components/vex-page-layout/vex-page-layout-content.directive';
import Swal from 'sweetalert2';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { MatDividerModule } from '@angular/material/divider';
import { PhoneInputComponent } from 'src/app/layouts/reusables/phone-input/phone-input.component';
import { CurrencySelectorComponent } from 'src/app/layouts/reusables/currency-selector/currency-selector.component';
import { CurrencyService } from 'src/app/services/other/currency.service';
import { IndexedDBService } from 'src/app/services/other/indexeddb.service';

@Component({
  selector: 'app-confcentro',
  templateUrl: './confcentro.component.html',
  styleUrls: ['./confcentro.component.scss'],
  standalone: true,
  imports: [
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatCardModule,
    MatButtonModule,
    TranslateModule,
    CommonModule,
    NgIf,
    VexPageLayoutComponent,
    VexPageLayoutHeaderDirective,
    VexBreadcrumbsComponent,
    VexPageLayoutContentDirective,
    MatButtonToggleModule,
    MatDividerModule,
    PhoneInputComponent,
    CurrencySelectorComponent
  ],
  providers: [CentroService],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ConfcentroComponent implements OnInit {
  public formCentro: FormGroup;
  public logosToUpload: File[] = [];
  public resultUpload: any;
  public logoTarget: string;
  public id_usr: number;
  public centro: any;
  crumbs: string[] = [
    this.translate.instant('CONFIGURACIONES'),
    this.translate.instant('CENTRO')
  ];

  constructor(
    private fb: FormBuilder,
    private _centroService: CentroService,
    private cd: ChangeDetectorRef,
    public translate: TranslateService,
    private _currencyService: CurrencyService,
    private _indexedDBService: IndexedDBService
  ) {}

  ngOnInit(): void {
    this.initForm();
    this.getCentroData();
  }

  initForm() {
    this.formCentro = this.fb.group({
      nombre_centro: ['', Validators.required],
      nombre_centro2: [''],
      email: ['', [Validators.required]],
      direccion: ['', Validators.required],
      poblacion: ['', Validators.required],
      cod_post: ['', Validators.required],
      provincia: ['', Validators.required],
      tel: ['', Validators.required],
      fax: ['', Validators.required],
      observaciones: [''],
      divisa: ['EUR'],
      id_centro: '0'
    });
  }

  getCentroData() {
    this._centroService.getCentroData().subscribe((requestResponse: any) => {
      this.formCentro.patchValue({
        nombre_centro: requestResponse?.data?.nombre_centro,
        nombre_centro2: requestResponse?.data?.nombre_centro2,
        email: requestResponse?.data?.email,
        direccion: requestResponse?.data?.direccion,
        poblacion: requestResponse?.data?.poblacion,
        cod_post: requestResponse?.data?.cod_post,
        provincia: requestResponse?.data?.provincia,
        tel: requestResponse?.data?.tel,
        fax: requestResponse?.data?.fax,
        observaciones: requestResponse?.data?.observaciones,
        divisa: requestResponse?.data?.divisa || 'EUR',
        id_centro: requestResponse?.data?.id_centro
      });

      this.cd.markForCheck();
    });
  }

  insertOrUpdateCentro() {
    if (this.formCentro.invalid) {
      this.formCentro.markAllAsTouched();
      return;
    }

    Swal.fire({
      icon: 'question',
      title: this.translate.instant('DESEA_CONTINUAR'),
      showConfirmButton: true,
      showCancelButton: true
    }).then((data) => {
      if (data.isConfirmed) {
        // Obtener los valores del formulario como un objeto JSON
        const centroData = { ...this.formCentro.value };
        this._centroService
          .insertOrUpdateCentro(centroData)
          .subscribe((requestResponse: any) => {
            if (requestResponse?.error) {
              Swal.fire({
                icon: 'error',
                title: this.translate.instant('ERROR'),
                text: this.translate.instant('ERROR_CONTACT_ADMIN'),
                showConfirmButton: true
              });
              return;
            }

            const savedDivisa = centroData.divisa || 'EUR';
            this._currencyService.setDivisa(savedDivisa);
            this._indexedDBService.setDivisa(savedDivisa);

            Swal.fire({
              icon: 'success',
              title: this.translate.instant('DATOS_GUARDADOS'),
              text: this.translate.instant('DATOS_GUARDADOS_CORRECTAMENTE'),
              timer: 1700,
              showConfirmButton: false
            });
          });
      }
    });
  }
}
