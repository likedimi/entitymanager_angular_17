import { Injectable, Injector } from '@angular/core';
import {
  HttpEvent,
  HttpHandler,
  HttpInterceptor,
  HttpRequest,
  HttpResponse
} from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { tap } from 'rxjs/operators';
import Swal from 'sweetalert2';
import { IndexedDBService } from './indexeddb.service';
import { TranslateService } from '@ngx-translate/core';
import { Router } from '@angular/router';
import { SpinnerService } from './spinner.service';

/**
 * By Likedimi-Team. All rights reserved. [2024]
 * =============================================
 * InboundInterceptorService intercepts HTTP requests and responses to handle specific client-side behaviors
 * such as session management, error handling, and displaying notifications.
 *
 * Features:
 * - Intercepts HTTP responses to manage session timeouts and display notifications.
 * - Clears local storage if a session conflict is detected.
 * - Redirects the user to the login page if necessary.
 */
@Injectable()
export class InboundInterceptorService implements HttpInterceptor {
  constructor(private injector: Injector) {}

  /**
   * Intercepts the HTTP request and handles specific client-side logic upon receiving a response.
   * @param request The outgoing HTTP request.
   * @param next The HTTP handler to pass the request to the next interceptor or the server.
   * @returns An Observable of the HTTP event.
   */
  intercept(
    request: HttpRequest<any>,
    next: HttpHandler
  ): Observable<HttpEvent<any>> {
    const _indexedDBService = this.injector.get(IndexedDBService);
    const _router = this.injector.get(Router);

    return next.handle(request).pipe(
      tap((event: HttpEvent<any>) => {
        if (event instanceof HttpResponse) {
          try {
            const requestResponse = JSON.parse(JSON.stringify(event.body));
            if (
              requestResponse?.error &&
              requestResponse?.status === 401 &&
              requestResponse?.message === 'accesstoken'
            ) {
              _indexedDBService.clearLocalForage();
              _router.navigate(['/']);

              // No circular dependency error: Inject TranslateService here
              const translate = this.injector.get(TranslateService);

              Swal.fire({
                icon: 'error',
                title: translate.instant('SESION_CADUCADA'),
                text: translate.instant('INICIO_SESION_OTRO_EQUIPO'),
                showConfirmButton: true,
                showCancelButton: false
              });
            }
          } catch (error) {
            return;
          }
        }
      })
    );
  }
}
