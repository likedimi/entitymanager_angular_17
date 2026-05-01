import { Component, OnInit, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CurrencySymbolPipe } from 'src/app/core/pipes/currency-symbol.pipe';
import {
  FormsModule,
  ReactiveFormsModule,
  UntypedFormControl,
  Validators
} from '@angular/forms';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';

import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatTooltipModule } from '@angular/material/tooltip';

import { VexPageLayoutComponent } from 'src/@vex/components/vex-page-layout/vex-page-layout.component';
import { VexPageLayoutHeaderDirective } from 'src/@vex/components/vex-page-layout/vex-page-layout-header.directive';
import { VexPageLayoutContentDirective } from 'src/@vex/components/vex-page-layout/vex-page-layout-content.directive';
import { VexBreadcrumbsComponent } from 'src/@vex/components/vex-breadcrumbs/vex-breadcrumbs.component';

import { fadeInUp400ms } from '@vex/animations/fade-in-up.animation';
import { stagger40ms } from '@vex/animations/stagger.animation';

import { System } from 'src/app/dbinterfaces/system';
import { SystemService } from 'src/app/services/api/system.service';
import { IndexedDBService } from 'src/app/services/other/indexeddb.service';
import { TipoTarifaSelectorComponent } from '../../reusables/tipo-tarifa-selector/tipo-tarifa-selector.component';
import { DateFormatterPipe } from 'src/app/pipes/date-formatter.pipe';

import Swal from 'sweetalert2';

@Component({
  selector: 'app-confsistema',
  templateUrl: './confsistema.component.html',
  styleUrls: ['./confsistema.component.scss'],
  standalone: true,
  animations: [fadeInUp400ms, stagger40ms],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    TranslateModule,
    MatIconModule,
    MatButtonModule,
    MatSlideToggleModule,
    MatInputModule,
    MatFormFieldModule,
    MatSelectModule,
    MatDatepickerModule,
    MatNativeDateModule,
    MatTooltipModule,
    VexPageLayoutComponent,
    VexPageLayoutHeaderDirective,
    VexPageLayoutContentDirective,
    VexBreadcrumbsComponent,
    TipoTarifaSelectorComponent,
    CurrencySymbolPipe
  ],
  providers: [SystemService, DateFormatterPipe]
})
export class ConfsistemaComponent implements OnInit, OnDestroy {
  sistema: System = new System(0, 0, false, '', '', 0, 0, 0, false, 0);
  id_usr: number = 0;
  protected _onDestroy = new Subject<void>();

  // Form Controls for specific validations if needed, though mostly using ngModel binding to 'sistema'
  // For date pickers, we might want to ensure they handle strings or Date objects correctly.

  constructor(
    private _systemService: SystemService,
    private _indexedDBService: IndexedDBService,
    private translate: TranslateService,
    private cd: ChangeDetectorRef,
    private dateFormatterPipe: DateFormatterPipe
  ) {}

  ngOnInit(): void {
    this._indexedDBService.getUsrId().subscribe((id) => (this.id_usr = id));
    this.getSystemConf();
  }

  ngOnDestroy(): void {
    this._onDestroy.next();
    this._onDestroy.complete();
  }

  getSystemConf() {
    this._systemService.getSystemConf().subscribe({
      next: (requestResponse: any) => {
        if (!requestResponse?.error) {
          this.sistema = requestResponse?.data;
          // Boolean conversions for toggles
          this.sistema.activar_alta_notas_bool =
            String(requestResponse?.data?.activar_alta_notas_bool) === 'true';
          this.sistema.activar_alta_visual_notasBool =
            String(requestResponse?.data?.activar_alta_visual_notasBool) ===
            'true';
          this.sistema.periodo_notas_activo =
            String(requestResponse?.data?.periodo_notas_activo) === 'true';
          this.sistema.enviar_aviso_legal_seguro_bool =
            String(requestResponse?.data?.enviar_aviso_legal_seguro_bool) ===
            'true';
          this.sistema.enable_paypal_studients_bool = String(
            requestResponse?.data?.enable_paypal_studients_bool
          ); // This seems to be used as 'true'/'false' string in other places or boolean? Interface says string.
          // However, existing code used: this.sistema.enable_inscription_due_bool === 'true'

          this.sistema.allow_inscr_same_yearBool =
            String(requestResponse?.data?.allow_inscr_same_yearBool) === 'true';
          this.sistema.external_insuranceBool =
            String(requestResponse?.data?.external_insuranceBool) === 'true';

          // Notification booleans
          this.sistema.insured_expire_notifBool =
            String(requestResponse?.data?.insured_expire_notifBool) === 'true';
          this.sistema.insured_recived_notifBool =
            String(requestResponse?.data?.insured_recived_notifBool) === 'true';
          this.sistema.infringement_notifBool =
            String(requestResponse?.data?.infringement_notifBool) === 'true';
          this.sistema.attendance_notifBool =
            String(requestResponse?.data?.attendance_notifBool) === 'true';
          this.sistema.report_notifBool =
            String(requestResponse?.data?.report_notifBool) === 'true';
          this.sistema.dly_studient_payment_notifBool =
            String(requestResponse?.data?.dly_studient_payment_notifBool) ===
            'true';
          this.sistema.studients_start_course_notifBool =
            String(requestResponse?.data?.studients_start_course_notifBool) ===
            'true';
          this.sistema.partners_payments_notifBool =
            String(requestResponse?.data?.partners_payments_notifBool) ===
            'true';
          this.sistema.partner_debts_notifBool =
            String(requestResponse?.data?.partner_debts_notifBool) === 'true';

          // Date conversions using DateFormatterPipe
          (this.sistema as any).fecha_ini_notas =
            this.dateFormatterPipe.transform(
              requestResponse?.data?.fecha_ini_notas,
              'todate'
            );
          (this.sistema as any).fecha_fin_notas =
            this.dateFormatterPipe.transform(
              requestResponse?.data?.fecha_fin_notas,
              'todate'
            );
          (this.sistema as any).fecha_ini_visual_notas =
            this.dateFormatterPipe.transform(
              requestResponse?.data?.fecha_ini_visual_notas,
              'todate'
            );
          (this.sistema as any).fecha_fin_visual_notas =
            this.dateFormatterPipe.transform(
              requestResponse?.data?.fecha_fin_visual_notas,
              'todate'
            );

          this.cd.markForCheck();
        } else {
          this.showMessage(
            'error',
            this.translate.instant('ERROR'),
            this.translate.instant('ERROR_CONTACT_ADMIN')
          );
        }
      },
      error: (error) => {
        console.error(error);
        this.showMessage(
          'error',
          this.translate.instant('ERROR'),
          this.translate.instant('ERROR_CONTACT_ADMIN')
        );
      }
    });
  }

  // --- Update Methods ---

  updateRatingPeriode() {
    Swal.fire({
      title: this.translate.instant('DESEA_CONTINUAR'),
      showConfirmButton: true,
      showCancelButton: true,
      confirmButtonText: this.translate.instant('ACEPTAR'),
      cancelButtonText: this.translate.instant('VOLVER')
    }).then((result) => {
      if (result.isConfirmed) {
        const sistemaToSend = { ...this.sistema };
        sistemaToSend.id_usr_trans = this.id_usr;
        sistemaToSend.fecha_ini_notas = this.dateFormatterPipe.transform(
          this.sistema.fecha_ini_notas,
          'tostring'
        ) as string;
        sistemaToSend.fecha_fin_notas = this.dateFormatterPipe.transform(
          this.sistema.fecha_fin_notas,
          'tostring'
        ) as string;
        this._systemService.updateRatingPeriode(sistemaToSend).subscribe({
          next: (res: any) => this.handleResponse(res),
          error: (err) => this.handleError(err)
        });
      }
    });
  }

  updateVisualRatingPeriode() {
    Swal.fire({
      title: this.translate.instant('DESEA_CONTINUAR'),
      showConfirmButton: true,
      showCancelButton: true,
      confirmButtonText: this.translate.instant('ACEPTAR'),
      cancelButtonText: this.translate.instant('VOLVER')
    }).then((result) => {
      if (result.isConfirmed) {
        const sistemaToSend = { ...this.sistema };
        sistemaToSend.id_usr_trans = this.id_usr;
        sistemaToSend.fecha_ini_visual_notas = this.dateFormatterPipe.transform(
          this.sistema.fecha_ini_visual_notas,
          'tostring'
        ) as string;
        sistemaToSend.fecha_fin_visual_notas = this.dateFormatterPipe.transform(
          this.sistema.fecha_fin_visual_notas,
          'tostring'
        ) as string;
        this._systemService.updateVisualRatingPeriode(sistemaToSend).subscribe({
          next: (res: any) => this.handleResponse(res),
          error: (err) => this.handleError(err)
        });
      }
    });
  }

  updateStudientInscrYears() {
    Swal.fire({
      title: this.translate.instant('DESEA_CONTINUAR'),
      showConfirmButton: true,
      showCancelButton: true,
      confirmButtonText: this.translate.instant('ACEPTAR'),
      cancelButtonText: this.translate.instant('VOLVER')
    }).then((result) => {
      if (result.isConfirmed) {
        this.sistema.id_usr_trans = this.id_usr;
        this._systemService.updateStudientInscrYears(this.sistema).subscribe({
          next: (res: any) => this.handleResponse(res),
          error: (err) => this.handleError(err)
        });
      }
    });
  }

  activateOrDisactivateMatrDue(event: any) {
    this.sistema.enable_inscription_due_bool = event.checked ? 'true' : 'false';
    this.sistema.enable_inscription_due = event.checked ? 1 : 0;
    this.sistema.id_usr_trans = this.id_usr;

    this._systemService.activateOrDisactivateMatrDue(this.sistema).subscribe({
      next: (res) => {}, // Silent update or toast? Usually silent for toggles unless error
      error: (err) => this.handleError(err)
    });
  }

  updateRenovationDays() {
    Swal.fire({
      title: this.translate.instant('DESEA_CONTINUAR'),
      showConfirmButton: true,
      showCancelButton: true,
      confirmButtonText: this.translate.instant('ACEPTAR'),
      cancelButtonText: this.translate.instant('VOLVER')
    }).then((result) => {
      if (result.isConfirmed) {
        this.sistema.id_usr_trans = this.id_usr;
        this._systemService.updateRenovationDays(this.sistema).subscribe({
          next: (res: any) => this.handleResponse(res),
          error: (err) => this.handleError(err)
        });
      }
    });
  }

  updateTarifaType() {
    Swal.fire({
      title: this.translate.instant('DESEA_CONTINUAR'),
      showConfirmButton: true,
      showCancelButton: true,
      confirmButtonText: this.translate.instant('ACEPTAR'),
      cancelButtonText: this.translate.instant('VOLVER')
    }).then((result) => {
      if (result.isConfirmed) {
        this.sistema.id_usr_trans = this.id_usr;
        this._systemService.updateTarifaType(this.sistema).subscribe({
          next: (res: any) => this.handleResponse(res),
          error: (err) => this.handleError(err)
        });
      }
    });
  }

  onTarifaSelected(id_tipo_tarifa: number) {
    this.sistema.mantener_tarifa_alta = id_tipo_tarifa;
  }

  updateDaysDisablePartners() {
    Swal.fire({
      title: this.translate.instant('DESEA_CONTINUAR'),
      showConfirmButton: true,
      showCancelButton: true,
      confirmButtonText: this.translate.instant('ACEPTAR'),
      cancelButtonText: this.translate.instant('VOLVER')
    }).then((result) => {
      if (result.isConfirmed) {
        this.sistema.id_usr_trans = this.id_usr;
        this._systemService.updateDaysDisablePartners(this.sistema).subscribe({
          next: (res: any) => this.handleResponse(res),
          error: (err) => this.handleError(err)
        });
      }
    });
  }

  updateDaysDisableInsureds() {
    Swal.fire({
      title: this.translate.instant('DESEA_CONTINUAR'),
      showConfirmButton: true,
      showCancelButton: true,
      confirmButtonText: this.translate.instant('ACEPTAR'),
      cancelButtonText: this.translate.instant('VOLVER')
    }).then((result) => {
      if (result.isConfirmed) {
        this.sistema.id_usr_trans = this.id_usr;
        this._systemService.updateDaysDisableInsureds(this.sistema).subscribe({
          next: (res: any) => this.handleResponse(res),
          error: (err) => this.handleError(err)
        });
      }
    });
  }

  updateExternalInsurancePreferences() {
    Swal.fire({
      title: this.translate.instant('DESEA_CONTINUAR'),
      showConfirmButton: true,
      showCancelButton: true,
      confirmButtonText: this.translate.instant('ACEPTAR'),
      cancelButtonText: this.translate.instant('VOLVER')
    }).then((result) => {
      if (result.isConfirmed) {
        this.sistema.id_usr_trans = this.id_usr;
        this._systemService
          .updateExternalInsurancePreferences(this.sistema)
          .subscribe({
            next: (res: any) => this.handleResponse(res),
            error: (err) => this.handleError(err)
          });
      }
    });
  }

  updateOwnInsurancePreferences() {
    Swal.fire({
      title: this.translate.instant('DESEA_CONTINUAR'),
      showConfirmButton: true,
      showCancelButton: true,
      confirmButtonText: this.translate.instant('ACEPTAR'),
      cancelButtonText: this.translate.instant('VOLVER')
    }).then((result) => {
      if (result.isConfirmed) {
        this.sistema.id_usr_trans = this.id_usr;
        this._systemService
          .updateOwnInsurancePreferences(this.sistema)
          .subscribe({
            next: (res: any) => this.handleResponse(res),
            error: (err) => this.handleError(err)
          });
      }
    });
  }

  // Notification Toggles
  activateOrDisactivateNotif(event: any, field: string) {
    this.sistema.id_usr_trans = this.id_usr;

    switch (field) {
      case 'studients_start_course_notif':
        this.sistema.studients_start_course_notifBool = event.checked;
        this.sistema.studients_start_course_notif = event.checked ? 1 : 0;
        break;
      case 'dly_studient_payment_notif':
        this.sistema.dly_studient_payment_notifBool = event.checked;
        this.sistema.dly_studient_payment_notif = event.checked ? 1 : 0;
        break;
      case 'attendance_notif':
        this.sistema.attendance_notifBool = event.checked;
        this.sistema.attendance_notif = event.checked ? 1 : 0;
        break;
      case 'infringement_notif':
        this.sistema.infringement_notifBool = event.checked;
        this.sistema.infringement_notif = event.checked ? 1 : 0;
        break;
      case 'insured_expire_notif':
        this.sistema.insured_expire_notifBool = event.checked;
        this.sistema.insured_expire_notif = event.checked ? 1 : 0;
        break;
      case 'insured_recived_notif':
        this.sistema.insured_recived_notifBool = event.checked;
        this.sistema.insured_recived_notif = event.checked ? 1 : 0;
        break;
      case 'partners_payments_notif':
        this.sistema.partners_payments_notifBool = event.checked;
        this.sistema.partners_payments_notif = event.checked ? 1 : 0;
        break;
      case 'partner_debts_notif':
        this.sistema.partner_debts_notifBool = event.checked;
        this.sistema.partner_debts_notif = event.checked ? 1 : 0;
        break;
    }

    this._systemService.activateOrDisactivateNotif(this.sistema).subscribe({
      next: (res) => {},
      error: (err) => this.handleError(err)
    });
  }

  toggleRatingPeriode(event: any) {
    this.sistema.activar_alta_notas_bool = event.checked;
    this.sistema.activar_alta_notas = event.checked ? 1 : 0;
    // Note: Original code called update service here too? Or just saved state?
    // Original code called activateOrDisactivateRatingPeriode immediately on change
    this.sistema.id_usr_trans = this.id_usr;
    this._systemService
      .activateOrDisactivateRatingPeriode(this.sistema)
      .subscribe({
        next: () => {},
        error: (err) => this.handleError(err)
      });
  }

  toggleVisualRatingPeriode(event: any) {
    this.sistema.activar_alta_visual_notasBool = event.checked;
    this.sistema.activar_alta_visual_notas = event.checked ? 1 : 0;
    this.sistema.id_usr_trans = this.id_usr;
    this._systemService
      .activateOrDisactivateVisualRatingPeriode(this.sistema)
      .subscribe({
        next: () => {},
        error: (err) => this.handleError(err)
      });
  }

  toggleInscrStudientSameYear(event: any) {
    this.sistema.allow_inscr_same_yearBool = event.checked;
    this.sistema.allow_inscr_same_year = event.checked ? 1 : 0;
    this.sistema.id_usr_trans = this.id_usr;
    this._systemService
      .activateOrDisactivaInscrStudientSameYear(this.sistema)
      .subscribe({
        next: () => {},
        error: (err) => this.handleError(err)
      });
  }

  toggleExternalInsurance(event: any) {
    this.sistema.external_insuranceBool = event.checked;
    this.sistema.external_insurance = event.checked ? 1 : 0;
    this.sistema.id_usr_trans = this.id_usr;
    this._systemService
      .activateOrDisactivateExternalInsurance(this.sistema)
      .subscribe({
        next: () => {},
        error: (err) => this.handleError(err)
      });
  }

  // --- Helpers ---

  handleResponse(requestResponse: any) {
    if (!requestResponse?.error) {
      this.showMessage(
        'success',
        this.translate.instant('DATOS_GUARDADOS'),
        this.translate.instant('DATOS_GUARDADOS_CORRECTAMENTE')
      );
    } else {
      this.showMessage(
        'error',
        this.translate.instant('ERROR'),
        this.translate.instant('ERROR_CONTACT_ADMIN')
      );
    }
  }

  handleError(error: any) {
    console.error(error);
    this.showMessage(
      'error',
      this.translate.instant('ERROR'),
      this.translate.instant('ERROR_CONTACT_ADMIN')
    );
  }

  showMessage(
    type: 'success' | 'error' | 'warning',
    title: string,
    text: string
  ) {
    Swal.fire({
      title: title,
      text: text,
      icon: type,
      confirmButtonColor: '#3085d6',
      cancelButtonColor: '#d33'
    });
  }
}
