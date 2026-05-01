import { Component, OnInit } from '@angular/core';
import { VexPopoverRef } from '@vex/components/vex-popover/vex-popover-ref';
import { MatRippleModule } from '@angular/material/core';
import { RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { IndexedDBService } from 'src/app/services/other/indexeddb.service';
import { RouterService } from 'src/app/services/other/router.service';

@Component({
  selector: 'vex-sidenav-user-menu',
  templateUrl: './sidenav-user-menu.component.html',
  styleUrls: ['./sidenav-user-menu.component.scss'],
  imports: [MatRippleModule, RouterLink, MatIconModule, TranslateModule],
  standalone: true
})
export class SidenavUserMenuComponent implements OnInit {
  constructor(
    private readonly popoverRef: VexPopoverRef,
    private translate: TranslateService,
    private _indexedDBService: IndexedDBService,
    protected _routerService: RouterService
  ) {}

  ngOnInit(): void {}

  closeDialog() {
    setTimeout(() => {
      this.popoverRef.close(), 250;
    });
  }

  cerrarSesion(): void {
    this._indexedDBService.clearLocalForage();
  }
}
