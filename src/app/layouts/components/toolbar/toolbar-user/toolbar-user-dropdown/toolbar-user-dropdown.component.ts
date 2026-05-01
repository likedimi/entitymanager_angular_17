import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  OnInit
} from '@angular/core';
import { MenuItem } from '../interfaces/menu-item.interface';
import { trackById } from '@vex/utils/track-by';
import { VexPopoverRef } from '@vex/components/vex-popover/vex-popover-ref';
import { RouterLink } from '@angular/router';
import { MatRippleModule } from '@angular/material/core';
import { NgClass, NgFor, NgIf } from '@angular/common';
import { MatMenuModule } from '@angular/material/menu';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { IndexedDBService } from 'src/app/services/other/indexeddb.service';
import { ConfigService } from 'src/app/services/other/config.service';
import { RouterService } from 'src/app/services/other/router.service';

export interface OnlineStatus {
  id: 'online' | 'away' | 'dnd' | 'offline';
  label: string;
  icon: string;
  colorClass: string;
}

@Component({
  selector: 'vex-toolbar-user-dropdown',
  templateUrl: './toolbar-user-dropdown.component.html',
  styleUrls: ['./toolbar-user-dropdown.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: true,
  imports: [
    MatIconModule,
    MatButtonModule,
    MatTooltipModule,
    MatMenuModule,
    NgFor,
    MatRippleModule,
    RouterLink,
    NgClass,
    NgIf,
    TranslateModule
  ]
})
export class ToolbarUserDropdownComponent implements OnInit {
  nombre: string;
  foto: string;
  email: string;

  items: MenuItem[] = [
    {
      id: '1',
      icon: 'mat:account_circle',
      label: this.translate.instant('PERFIL'),
      description: this.translate.instant('ACCEDE_A_TU_PERFIL'),
      colorClass: 'text-teal-600',
      route: this._routerService.goProfile()
    }
  ];

  trackById = trackById;

  constructor(
    private popoverRef: VexPopoverRef<ToolbarUserDropdownComponent>,
    private cd: ChangeDetectorRef,
    public translate: TranslateService,
    public _indexedDBService: IndexedDBService,
    public _configService: ConfigService,
    protected _routerService: RouterService
  ) {}

  ngOnInit() {
    this.getUsrInfo();
  }

  getUsrInfo() {
    this._indexedDBService
      .getUsrName()
      .subscribe((value) => (this.nombre = value));
    this._indexedDBService
      .getUsrFoto()
      .subscribe((value) => (this.foto = value));
    this._indexedDBService
      .getUsrEmail()
      .subscribe((value) => (this.email = value));
  }

  closeDialog() {
    this.popoverRef.close();
  }

  cerrarSesion(): void {
    setTimeout(() => {
      this._indexedDBService.clearLocalForage();
      this.popoverRef.close(), 250;
    });
  }
}
