import { inject } from '@angular/core';
import { ActivatedRouteSnapshot, CanActivateFn, Router, RouterStateSnapshot } from '@angular/router';
import { PermissionService } from '../services/other/permission.service';
import { IndexedDBService } from '../services/other/indexeddb.service';
import { map, of } from 'rxjs';

export const permissionGuard: CanActivateFn = (route: ActivatedRouteSnapshot, state: RouterStateSnapshot) => {

  const permissionService = inject(PermissionService);
  const router = inject(Router);
  const _indexedDBService = inject(IndexedDBService);

  const module = route.data['module'];
  const action = route.data['action'];
  const componentName = route.data['componentName'];

  const targetUrl = state.url;
  const currentUrl = router.url;

  switch (componentName) {

    case 'lockscreen':
      return of(!(targetUrl === '/auth/lockscreen' && currentUrl === '/'));

    case 'rol':
      return _indexedDBService.getUsrIsUsr().pipe(
        map((isUsr: boolean) => {
          if (isUsr) {
            return true;
          } else {
            router.navigate(['/layoutapp/accessguard/unauthorized']);
            return false;
          }
        })
      );

    case 'confcentro':
      return _indexedDBService.getUsrIsAdmin().pipe(
        map((isAdmin: boolean) => {
          if (isAdmin) {
            return true;
          } else {
            router.navigate(['/layoutapp/accessguard/unauthorized']);
            return false;
          }
        })
      );

    default:
      // Si hasPermission es síncrono, envuélvelo en of() para manejarlo correctamente en observables
      return permissionService.hasPermission(module, action).pipe(
        map((hasPermission: boolean) => {
          if (hasPermission) {
            return true;
          } else {
            router.navigate(['/layoutapp/accessguard/unauthorized']);
            return false;
          }
        }) 
      );
  }
};
