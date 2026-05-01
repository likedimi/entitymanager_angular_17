import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { Observable, fromEvent, merge, of } from 'rxjs';
import { mapTo, switchMap, timer } from 'rxjs';
import { IndexedDBService } from './indexeddb.service';
import Swal from 'sweetalert2';

@Injectable({
  providedIn: 'root'
})
export class InactivityService {
  private readonly inactivityTime = 5 * 60 * 1000; // 5 minutos en milisegundos
  private userActivity$: Observable<Event>;

  constructor(
    private router: Router,
    private _indexedDBService: IndexedDBService
  ) {
    this.userActivity$ = merge(
      fromEvent(window, 'mousemove'),
      fromEvent(window, 'keydown'),
      fromEvent(window, 'scroll'),
      fromEvent(window, 'mousedown')
    );
  }

  public monitorInactivity() {
    this.userActivity$
      .pipe(
        switchMap(() => {
          return timer(this.inactivityTime).pipe(switchMap(() => of(true)));
        })
      )
      .subscribe(() => {
        this._indexedDBService.removeToken();
        Swal.close(); //Cerramos posibles dialogos de SWAL abiertos.
        this.router.navigate(['auth/lockscreen']);
      });

    // Monitorea cuando la pestaña del navegador está oculta o visible
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') {
        this._indexedDBService.getDateOut().subscribe((value) => {
          const lastActivity = value;
          const now = new Date().getTime();
          if (
            lastActivity &&
            now - Number(lastActivity) > this.inactivityTime
          ) {
            this._indexedDBService.removeToken();
            Swal.close(); //Cerramos posibles dialogos de SWAL abiertos.
            this.router.navigate(['auth/lockscreen']);
          }
        });
      }
    });
  }

  public resetActivityTimer() {
    this._indexedDBService.setDateOut(new Date().getTime());
  }
}
