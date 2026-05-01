import { Injectable, OnDestroy } from '@angular/core';
import { IndexedDBService } from './indexeddb.service';
import { Subject, takeUntil } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class RouterService implements OnDestroy {
  private destroy$ = new Subject<void>();

  private isAdmin: boolean = false;
  private isUsr: boolean = false;
  private isTeacher: boolean = false;
  private isInsured: boolean = false;
  private isPartner: boolean = false;
  private isTutor: boolean = false;
  private isStudient: boolean = false;

  constructor(private _indexedDBService: IndexedDBService) {
    this.initializeUserInfo();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private initializeUserInfo(): void {
    this._indexedDBService
      .getUsrIsAdmin()
      .pipe(takeUntil(this.destroy$))
      .subscribe((value) => (this.isAdmin = value));

    this._indexedDBService
      .getUsrIsUsr()
      .pipe(takeUntil(this.destroy$))
      .subscribe((value) => (this.isUsr = value));

    this._indexedDBService
      .getUsrIsTeacher()
      .pipe(takeUntil(this.destroy$))
      .subscribe((value) => (this.isTeacher = value));

    this._indexedDBService
      .getUsrIsInsured()
      .pipe(takeUntil(this.destroy$))
      .subscribe((value) => (this.isInsured = value));

    this._indexedDBService
      .getUsrIsPartner()
      .pipe(takeUntil(this.destroy$))
      .subscribe((value) => (this.isPartner = value));

    this._indexedDBService
      .getUsrIsTutor()
      .pipe(takeUntil(this.destroy$))
      .subscribe((value) => (this.isTutor = value));

    this._indexedDBService
      .getUsrIsStudient()
      .pipe(takeUntil(this.destroy$))
      .subscribe((value) => (this.isStudient = value));
  }

  /**
   * Returns the home route based on user type.
   * Priority: admin/usr > teacher > insured
   */
  goHome(): string {
    if (this.isAdmin || this.isUsr) {
      return '/layoutapp/dashboards/dashboardprincipal';
    }
    if (this.isTeacher) {
      return '/layoutapp/educacion/reportarasistencia';
    }
    if (this.isPartner) {
      return '/layoutapp/pagos/socios';
    }
    if (this.isInsured) {
      return '/layoutapp/pagos/asegurados';
    }

    // Default fallback
    return '/';
  }

  /**
   * Returns the profile route based on user type.
   * Admin users get admin profile, others get standard profile.
   */
  goProfile(): string {
    if (this.isAdmin) {
      return '/layoutapp/usuarios/perfilusuarioadmin';
    }
    return '/layoutapp/usuarios/perfilusuario';
  }
}
