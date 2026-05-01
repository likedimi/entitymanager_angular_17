import { IndexedDBService } from './indexeddb.service';
import { Injectable } from '@angular/core';
import {
  HttpEvent,
  HttpHandler,
  HttpInterceptor,
  HttpRequest
} from '@angular/common/http';
import { from, Observable } from 'rxjs';
import { finalize, switchMap } from 'rxjs/operators';
import { SpinnerService } from './spinner.service';
import { ConfigService } from './config.service';

/**
 * By Likedimi-Team. All rights reserved. [2024]
 * =============================================
 * OutboundInterceptorService intercepts outgoing HTTP requests to add authentication tokens,
 * manage user session identifiers, and handle request headers. Additionally, it controls
 * a spinner UI component to indicate loading status during the HTTP request lifecycle.
 *
 * Supports two authentication modes:
 * 1. Session Token (Bearer): For authenticated users
 * 2. Public Token (X-Public-Token): For public endpoints like prematrícula
 */
@Injectable()
export class OutboundInterceptorService implements HttpInterceptor {
  // Endpoints that can use X-Public-Token instead of session token
  private readonly PUBLIC_ENDPOINTS = [
    'prematricula/getnextcourse',
    'prematricula/verificarperiodoabierto',
    'prematricula/getconfiguracion',
    'prematricula/buscarporlocalizador',
    'prematricula/identificartutor',
    'prematricula/getprematriculaexistente',
    'prematricula/buscartutorpordni',
    'prematricula/verificardnitutor',
    'prematricula/buscaralumnopordni',
    'prematricula/verificardnialumno',
    'prematricula/getclasesdisponibles',
    'prematricula/registrarsolicitud',
    'prematricula/actualizarsolicitud',
    'prematricula/cancelarsolicitud',
    'prematricula/verificar-tutor'
  ];

  constructor(
    private _indexedDBService: IndexedDBService,
    private _spinnerService: SpinnerService,
    private _configService: ConfigService
  ) {}

  /**
   * Checks if the request URL matches a public endpoint
   */
  private isPublicEndpoint(url: string): boolean {
    return this.PUBLIC_ENDPOINTS.some((endpoint) => url.includes(endpoint));
  }

  /**
   * Intercepts outgoing HTTP requests to modify headers, add authentication tokens, and manage a loading spinner.
   * @param request The outgoing HTTP request.
   * @param next The HTTP handler to pass the request to the next interceptor or the server.
   * @returns An Observable that emits the HTTP event.
   */
  intercept(
    request: HttpRequest<any>,
    next: HttpHandler
  ): Observable<HttpEvent<any>> {
    // Enable the spinner before processing the request
    this._spinnerService.enableSpinner();

    // Check if the request URL is related to the likedimi.com domain
    if (request.url.indexOf('likedimi.com') !== -1) {
      return from(
        Promise.all([
          this._indexedDBService.getToken(),
          this._indexedDBService.getIdUsr()
        ])
      ).pipe(
        switchMap(([token, id_usr_trans]) => {
          const isPublic = this.isPublicEndpoint(request.url);
          const hasValidToken = token && token.trim() !== '' && id_usr_trans;

          // If it's a public endpoint and there's no valid session token, use X-Public-Token
          if (isPublic && !hasValidToken) {
            const publicToken =
              this._configService.getConfigProperty('publicToken');

            request = request.clone({
              setHeaders: {
                'X-Public-Token': publicToken || '',
                'Cache-Control':
                  'no-cache, no-store, must-revalidate, post-check=0, pre-check=0',
                Pragma: 'no-cache',
                Expires: '0'
              }
            });

            return next.handle(request);
          }

          // Standard flow: Add user ID and authentication token to the request
          const params = request.params.set('id_usr_trans', id_usr_trans);

          request = request.clone({
            setHeaders: {
              Authorization: `Bearer ${token}`,
              'Cache-Control':
                'no-cache, no-store, must-revalidate, post-check=0, pre-check=0',
              Pragma: 'no-cache',
              Expires: '0',
              'Content-Encoding': 'gzip'
            },
            params: params
          });

          // Handle the request and disable the spinner when done
          return next.handle(request);
        }),
        finalize(() => this._spinnerService.disableSpinner())
      );
    } else {
      // Handle requests not related to the likedimi.com domain and disable the spinner when done
      return next
        .handle(request)
        .pipe(finalize(() => this._spinnerService.disableSpinner()));
    }
  }
}
