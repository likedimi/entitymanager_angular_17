import { Component, Input, OnInit } from '@angular/core';
import { NavigationService } from '../../../core/navigation/navigation.service';
import { VexLayoutService } from '@vex/services/vex-layout.service';
import { VexConfigService } from '@vex/config/vex-config.service';
import { map, startWith, switchMap } from 'rxjs/operators';
import { NavigationItem } from '../../../core/navigation/navigation-item.interface';
import { VexPopoverService } from '@vex/components/vex-popover/vex-popover.service';
import { Observable, of } from 'rxjs';
import { SidenavUserMenuComponent } from './sidenav-user-menu/sidenav-user-menu.component';
import { MatDialog } from '@angular/material/dialog';
import { SearchModalComponent } from './search-modal/search-modal.component';
import { SidenavItemComponent } from './sidenav-item/sidenav-item.component';
import { VexScrollbarComponent } from '@vex/components/vex-scrollbar/vex-scrollbar.component';
import { MatRippleModule } from '@angular/material/core';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { AsyncPipe, CommonModule, NgFor, NgIf } from '@angular/common';
import { IndexedDBService } from 'src/app/services/other/indexeddb.service';
import { ConfigService } from 'src/app/services/other/config.service';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { RouterModule } from '@angular/router';
import { RouterService } from 'src/app/services/other/router.service';

@Component({
  selector: 'vex-sidenav',
  templateUrl: './sidenav.component.html',
  styleUrls: ['./sidenav.component.scss'],
  standalone: true,
  imports: [
    NgIf,
    MatButtonModule,
    MatIconModule,
    MatRippleModule,
    VexScrollbarComponent,
    NgFor,
    SidenavItemComponent,
    AsyncPipe,
    CommonModule,
    FontAwesomeModule,
    RouterModule
  ]
})
export class SidenavComponent implements OnInit {
  @Input() collapsed: boolean = false;
  collapsedOpen$ = this.layoutService.sidenavCollapsedOpen$;
  showCollapsePin$ = this.configService.config$.pipe(
    map((config) => config.sidenav.showCollapsePin)
  );
  userVisible$ = this.configService.config$.pipe(
    map((config) => config.sidenav.user.visible)
  );
  searchVisible$ = this.configService.config$.pipe(
    map((config) => config.sidenav.search.visible)
  );

  public id_user: number;
  public nombre: string;
  public email: string;
  public foto: string;
  public is_admin: boolean;
  public is_usr: boolean;
  public is_studient: boolean;
  public is_tutor: boolean;
  public is_teacher: boolean;
  public is_partner: boolean;
  public is_insured: boolean;
  public e_licenced: boolean;
  public s_licenced: boolean;
  public a_licenced: boolean;
  public i_licenced: boolean;
  public er: any;
  public ew: any;
  public eu: any;
  public ed: any;
  public sr: any;
  public sw: any;
  public su: any;
  public sd: any;
  public ar: any;
  public aw: any;
  public au: any;
  public ad: any;
  public ir: any;
  public iw: any;
  public iu: any;
  public id: any;

  userMenuOpen$: Observable<boolean> = of(false);

  items$: Observable<NavigationItem[]> = this.navigationService.items$;

  constructor(
    private navigationService: NavigationService,
    private layoutService: VexLayoutService,
    private configService: VexConfigService,
    protected _configService: ConfigService,
    private readonly popoverService: VexPopoverService,
    private readonly dialog: MatDialog,
    private _indexedDBService: IndexedDBService,
    protected _routerService: RouterService
  ) {}

  ngOnInit() {
    this.getUsrInfo();
    this.getUsrPrivileges();
  }

  getUsrInfo() {
    this._indexedDBService
      .getELicenced()
      .subscribe((value) => (this.e_licenced = value));
    this._indexedDBService
      .getSLicenced()
      .subscribe((value) => (this.s_licenced = value));
    this._indexedDBService
      .getALicenced()
      .subscribe((value) => (this.a_licenced = value));
    this._indexedDBService
      .getILicenced()
      .subscribe((value) => (this.i_licenced = value));
    this._indexedDBService
      .getUsrId()
      .subscribe((value) => (this.id_user = value));
    this._indexedDBService
      .getUsrName()
      .subscribe((value) => (this.nombre = value));
    this._indexedDBService
      .getUsrFoto()
      .subscribe((value) => (this.foto = value));
    this._indexedDBService
      .getUsrEmail()
      .subscribe((value) => (this.email = value));
    this._indexedDBService
      .getUsrIsAdmin()
      .subscribe((value) => (this.is_admin = value));
    this._indexedDBService
      .getUsrIsUsr()
      .subscribe((value) => (this.is_usr = value));
    this._indexedDBService
      .getUsrIsStudient()
      .subscribe((value) => (this.is_studient = value));
    this._indexedDBService
      .getUsrIsTutor()
      .subscribe((value) => (this.is_tutor = value));
    this._indexedDBService
      .getUsrIsTeacher()
      .subscribe((value) => (this.is_teacher = value));
    this._indexedDBService
      .getUsrIsPartner()
      .subscribe((value) => (this.is_partner = value));
    this._indexedDBService
      .getUsrIsInsured()
      .subscribe((value) => (this.is_insured = value));
  }

  getUsrPrivileges() {
    this._indexedDBService.getER().subscribe((value) => (this.er = value));
    this._indexedDBService.getEW().subscribe((value) => (this.ew = value));
    this._indexedDBService.getEU().subscribe((value) => (this.eu = value));
    this._indexedDBService.getED().subscribe((value) => (this.ed = value));
    this._indexedDBService.getSR().subscribe((value) => (this.sr = value));
    this._indexedDBService.getSW().subscribe((value) => (this.sw = value));
    this._indexedDBService.getSU().subscribe((value) => (this.su = value));
    this._indexedDBService.getSD().subscribe((value) => (this.sd = value));
    this._indexedDBService.getAR().subscribe((value) => (this.ar = value));
    this._indexedDBService.getAW().subscribe((value) => (this.aw = value));
    this._indexedDBService.getAU().subscribe((value) => (this.au = value));
    this._indexedDBService.getAD().subscribe((value) => (this.ad = value));
    this._indexedDBService.getIR().subscribe((value) => (this.ir = value));
    this._indexedDBService.getIW().subscribe((value) => (this.iw = value));
    this._indexedDBService.getIU().subscribe((value) => (this.iu = value));
    this._indexedDBService.getID().subscribe((value) => (this.id = value));
  }

  collapseOpenSidenav() {
    this.layoutService.collapseOpenSidenav();
  }

  collapseCloseSidenav() {
    this.layoutService.collapseCloseSidenav();
  }

  toggleCollapse() {
    this.collapsed
      ? this.layoutService.expandSidenav()
      : this.layoutService.collapseSidenav();
  }

  trackByRoute(index: number, item: NavigationItem): string {
    if (item.type === 'link') {
      return item.route;
    }

    return item.label;
  }

  openProfileMenu(origin: HTMLDivElement): void {
    this.userMenuOpen$ = of(
      this.popoverService.open({
        content: SidenavUserMenuComponent,
        origin,
        offsetY: -8,
        width: origin.clientWidth,
        position: [
          {
            originX: 'center',
            originY: 'top',
            overlayX: 'center',
            overlayY: 'bottom'
          }
        ]
      })
    ).pipe(
      switchMap((popoverRef) => popoverRef.afterClosed$.pipe(map(() => false))),
      startWith(true)
    );
  }

  openSearch(): void {
    this.dialog.open(SearchModalComponent, {
      panelClass: 'vex-dialog-glossy',
      width: '100%',
      maxWidth: '600px'
    });
  }
}
