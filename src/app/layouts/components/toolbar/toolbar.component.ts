import {
  Component,
  DestroyRef,
  ElementRef,
  HostBinding,
  inject,
  OnInit
} from '@angular/core';
import { VexLayoutService } from '@vex/services/vex-layout.service';
import { VexConfigService } from '@vex/config/vex-config.service';
import { filter, map, startWith, switchMap } from 'rxjs/operators';
import { NavigationService } from '../../../core/navigation/navigation.service';
import { VexPopoverService } from '@vex/components/vex-popover/vex-popover.service';
import { MegaMenuComponent } from './mega-menu/mega-menu.component';
import { Observable, of } from 'rxjs';
import { NavigationComponent } from '../navigation/navigation.component';
import { ToolbarUserComponent } from './toolbar-user/toolbar-user.component';
import { ToolbarNotificationsComponent } from './toolbar-notifications/toolbar-notifications.component';
import { NavigationItemComponent } from '../navigation/navigation-item/navigation-item.component';
import { MatMenuModule } from '@angular/material/menu';
import { NavigationEnd, Router, RouterLink } from '@angular/router';
import { AsyncPipe, NgClass, NgFor, NgIf } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { NavigationItem } from '../../../core/navigation/navigation-item.interface';
import { checkRouterChildsData } from '@vex/utils/check-router-childs-data';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { IndexedDBService } from 'src/app/services/other/indexeddb.service';
import { TranslateService } from '@ngx-translate/core';
import { PersonaService } from 'src/app/services/api/persona.service';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { faGear, faEarthAsia } from '@fortawesome/free-solid-svg-icons';
import { RouterService } from 'src/app/services/other/router.service';

@Component({
  selector: 'vex-toolbar',
  templateUrl: './toolbar.component.html',
  styleUrls: ['./toolbar.component.scss'],
  standalone: true,
  providers: [PersonaService],
  imports: [
    MatButtonModule,
    MatIconModule,
    NgIf,
    RouterLink,
    MatMenuModule,
    NgClass,
    NgFor,
    NavigationItemComponent,
    ToolbarNotificationsComponent,
    ToolbarUserComponent,
    NavigationComponent,
    AsyncPipe,
    FontAwesomeModule
  ]
})
export class ToolbarComponent implements OnInit {
  @HostBinding('class.shadow-b')
  showShadow: boolean = false;

  faEarthAsia = faEarthAsia;
  faGear = faGear;

  navigationItems$: Observable<NavigationItem[]> =
    this.navigationService.items$;

  isHorizontalLayout$: Observable<boolean> = this.configService.config$.pipe(
    map((config) => config.layout === 'horizontal')
  );
  isVerticalLayout$: Observable<boolean> = this.configService.config$.pipe(
    map((config) => config.layout === 'vertical')
  );
  isNavbarInToolbar$: Observable<boolean> = this.configService.config$.pipe(
    map((config) => config.navbar.position === 'in-toolbar')
  );
  isNavbarBelowToolbar$: Observable<boolean> = this.configService.config$.pipe(
    map((config) => config.navbar.position === 'below-toolbar')
  );
  userVisible$: Observable<boolean> = this.configService.config$.pipe(
    map((config) => config.toolbar.user.visible)
  );
  title$: Observable<string> = this.configService.select(
    (config) => config.sidenav.title
  );

  isDesktop$: Observable<boolean> = this.layoutService.isDesktop$;
  megaMenuOpen$: Observable<boolean> = of(false);
  private readonly destroyRef: DestroyRef = inject(DestroyRef);

  public user_id: number;

  constructor(
    private readonly layoutService: VexLayoutService,
    private readonly configService: VexConfigService,
    private readonly navigationService: NavigationService,
    private readonly popoverService: VexPopoverService,
    private readonly router: Router,
    public translate: TranslateService,
    private _indexedDBService: IndexedDBService,
    private _personaService: PersonaService,
    protected _routerService: RouterService
  ) {
    this.translate.addLangs(['en', 'es', 'ca', 'ar', 'fr', 'de', 'it', 'nl']);
    this.translate.setDefaultLang('es');
  }

  ngOnInit() {
    this.router.events
      .pipe(
        filter((event) => event instanceof NavigationEnd),
        startWith(null),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe(() => {
        this.showShadow = checkRouterChildsData(
          this.router.routerState.root.snapshot,
          (data) => data.toolbarShadowEnabled ?? false
        );
      });

    this.getUsrInfo();
  }

  getUsrInfo() {
    this._indexedDBService
      .getUsrId()
      .subscribe((value) => (this.user_id = value));
  }

  openQuickpanel(): void {
    this.layoutService.openQuickpanel();
  }

  openSidenav(): void {
    this.layoutService.openSidenav();
  }

  openMegaMenu(origin: ElementRef | HTMLElement): void {
    this.megaMenuOpen$ = of(
      this.popoverService.open({
        content: MegaMenuComponent,
        origin,
        offsetY: 12,
        position: [
          {
            originX: 'start',
            originY: 'bottom',
            overlayX: 'start',
            overlayY: 'top'
          },
          {
            originX: 'end',
            originY: 'bottom',
            overlayX: 'end',
            overlayY: 'top'
          }
        ]
      })
    ).pipe(
      switchMap((popoverRef) => popoverRef.afterClosed$.pipe(map(() => false))),
      startWith(true)
    );
  }

  openSearch(): void {
    this.layoutService.openSearch();
  }

  changeLanguageTo(lang: string) {
    this.translate.use(lang);
    this._indexedDBService.setAppLang(lang);
    this._personaService
      .updateLang({ id_persona: this.user_id, lang: lang })
      .subscribe();

    // Automatically set RTL for Arabic, LTR for other languages
    const direction: 'rtl' | 'ltr' = lang === 'ar' ? 'rtl' : 'ltr';
    this.configService.updateConfig({ direction });
    this._indexedDBService.setVexDirection(direction);
    this.updateStyle('direction', direction);
  }

  private updateStyle(keyName: string, value: any): void {
    const options = { [keyName]: value, id_persona: this.user_id };
    this._personaService.updateUserStyles(options).subscribe({
      error: (err) => console.error('Error al actualizar el estilo', err)
    });
  }

  openConfigPanel() {
    if (!this.layoutService.isConfigPanelOpen()) {
      this.layoutService.toggleConfigPanel();
    } else {
      this.layoutService.toggleConfigPanel();
      setTimeout(() => {
        this.layoutService.toggleConfigPanel();
      }, 50);
    }
  }
}
