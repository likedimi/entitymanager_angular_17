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

@Injectable()
export class InterceptorService implements HttpInterceptor {
  constructor(
    private _indexedDBService: IndexedDBService,
    private _spinnerService: SpinnerService
  ) {}

  intercept(
    request: HttpRequest<any>,
    next: HttpHandler
  ): Observable<HttpEvent<any>> {
    this._spinnerService.enableSpinner();

    if (request.url.indexOf('likedimi.com') !== -1) {
      return from(this._indexedDBService.getToken()).pipe(
        switchMap((token) => {
          request = request.clone({
            setHeaders: {
              Authorization: `Bearer ${token}`,
              'Cache-Control':
                'no-cache, no-store, must-revalidate, post-check=0, pre-check=0',
              Pragma: 'no-cache',
              Expires: '0',
              'Content-Encoding': 'gzip'
            }
          });
          return next.handle(request);
        }),
        finalize(() => this._spinnerService.disableSpinner())
      );
    } else {
      //No aplicamos la lógica del token-interceptor para llamadas API externas como Firebase, por ejemplo.
      return next
        .handle(request)
        .pipe(finalize(() => this._spinnerService.disableSpinner()));
    }
  }
}
