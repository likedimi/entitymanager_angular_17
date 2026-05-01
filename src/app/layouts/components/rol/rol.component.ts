import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  OnDestroy,
  OnInit
} from '@angular/core';
import { Persona } from '../../../dbinterfaces/persona';
import { ActivatedRoute } from '@angular/router';
import { IndexedDBService } from 'src/app/services/other/indexeddb.service';
import { RolsCardComponent } from './rols-card/rolscard.component';
import { fadeInUp400ms } from '@vex/animations/fade-in-up.animation';
import { stagger40ms } from '@vex/animations/stagger.animation';
import { scaleIn400ms } from '@vex/animations/scale-in.animation';
import { fadeInRight400ms } from '@vex/animations/fade-in-right.animation';
import { scaleFadeIn400ms } from '@vex/animations/scale-fade-in.animation';
import { MatDialog } from '@angular/material/dialog';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatButtonModule } from '@angular/material/button';
import { NgFor, NgIf } from '@angular/common';
import { MatTabsModule } from '@angular/material/tabs';
import { MatIconModule } from '@angular/material/icon';
import { VexPageLayoutComponent } from '@vex/components/vex-page-layout/vex-page-layout.component';
import { VexPageLayoutHeaderDirective } from '@vex/components/vex-page-layout/vex-page-layout-header.directive';
import { VexBreadcrumbsComponent } from '@vex/components/vex-breadcrumbs/vex-breadcrumbs.component';
import { VexPageLayoutContentDirective } from '@vex/components/vex-page-layout/vex-page-layout-content.directive';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { TableColumn } from '@vex/interfaces/table-column.interface';
import { ReactiveFormsModule, UntypedFormControl } from '@angular/forms';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { MatFormFieldModule } from '@angular/material/form-field';
import { TipoPersonaService } from 'src/app/services/api/tipopersona.service';

@Component({
  selector: 'vex-rol',
  standalone: true,
  animations: [
    scaleIn400ms,
    fadeInRight400ms,
    stagger40ms,
    fadeInUp400ms,
    scaleFadeIn400ms
  ],
  templateUrl: './rol.component.html',
  styleUrls: ['./rol.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    ReactiveFormsModule,
    MatFormFieldModule,
    RolsCardComponent,
    MatIconModule,
    MatTabsModule,
    NgFor,
    MatButtonModule,
    MatTooltipModule,
    NgIf,
    VexPageLayoutComponent,
    VexPageLayoutHeaderDirective,
    VexBreadcrumbsComponent,
    VexPageLayoutContentDirective,
    TranslateModule,
    MatButtonToggleModule
  ],
  providers: [TipoPersonaService]
})
export class RolComponent implements OnInit, OnDestroy {
  layoutCtrl = new UntypedFormControl('boxed');
  crumbs: string[] = [
    this.translate.instant('GESTION_PERSONAS'),
    this.translate.instant('ROLES')
  ];
  public personas: any[] = [];
  public persona: Persona;
  public is_admin: any;
  public id_usr: number;
  public ew: any;
  public sw: any;
  public aw: any;
  public iw: any;

  constructor(
    private _indexedDBService: IndexedDBService,
    private _route: ActivatedRoute,
    private cd: ChangeDetectorRef,
    private dialog: MatDialog,
    protected translate: TranslateService,
    private _tipoPersonaService: TipoPersonaService
  ) {
    this._indexedDBService.setCurrentComponent(
      this.constructor.name.toLowerCase().replace('component', '')
    );
  }

  ngOnDestroy(): void {
    if (this.dialog) this.dialog.closeAll();
  }

  ngOnInit(): void {
    this.persona = new Persona(
      '0',
      '',
      '',
      '',
      '',
      '',
      '',
      '',
      '',
      '',
      '',
      '',
      '',
      '',
      '',
      '1',
      true,
      '',
      '',
      '',
      '',
      '',
      '0',
      '0',
      null,
      null,
      null
    );
    this.persona.id_persona = this._route.snapshot.paramMap.get('id_persona');
    this.getUsrOtherInfo();
    this.getUsrPrivileges();
    this.getPersonaRolById();
  }

  getUsrOtherInfo() {
    this._indexedDBService
      .getUsrId()
      .subscribe((value) => (this.id_usr = value));
    this._indexedDBService
      .getUsrIsAdmin()
      .subscribe((value) => (this.is_admin = value));
  }

  getUsrPrivileges() {
    this._indexedDBService.getEW().subscribe((value) => (this.ew = value));
    this._indexedDBService.getSW().subscribe((value) => (this.sw = value));
    this._indexedDBService.getAW().subscribe((value) => (this.aw = value));
    this._indexedDBService.getIW().subscribe((value) => (this.iw = value));
  }

  public getPersonaRolById() {
    this._tipoPersonaService
      .getPersonaRolById(this.persona)
      .subscribe((requestResponse: any) => {
        this.personas = requestResponse?.data || [];
        this.cd.markForCheck();
      });
  }

  trackByProperty<T>(index: number, column: TableColumn<T>) {
    return column.property;
  }
}
