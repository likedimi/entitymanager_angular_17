import {
  Component,
  HostListener,
  NgZone,
  OnDestroy,
  OnInit
} from '@angular/core';
import { Router, RouterOutlet } from '@angular/router';
import { ConfigService } from './services/other/config.service';
import { NgxSpinnerModule } from 'ngx-spinner';
import { InactivityService } from './services/other/autolockscreen.service';

@Component({
  selector: 'vex-root',
  templateUrl: './app.component.html',
  standalone: true,
  imports: [RouterOutlet, NgxSpinnerModule]
})
export class AppComponent implements OnInit, OnDestroy {
  private swMessageHandler = (event: MessageEvent) => {
    const url = event.data?.url || event.data?.URL;
    if (!url || event.data?.type !== 'OPEN_URL') return;

    this.ngZone.run(() => {
      if (!url.startsWith(location.origin)) {
        // Enlace externo
        window.location.href = url;
        return;
      }
      // Misma origin → navega dentro de la SPA
      const rel = url.replace(location.origin, '') || '/';
      this.router.navigateByUrl(rel);
    });
  };

  constructor(
    private _configService: ConfigService,
    private _inactivityService: InactivityService,
    private router: Router,
    private ngZone: NgZone
  ) {
    this._configService.loadConfig();
    this._inactivityService.monitorInactivity();
  }

  ngOnInit(): void {
    this.registerServiceWorker();
    this.listenToServiceWorkerMessages();
  }

  ngOnDestroy(): void {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.removeEventListener(
        'message',
        this.swMessageHandler
      );
    }
  }

  // Escuchar eventos de movimiento o interacción para resetear el temporizador
  @HostListener('window:mousemove')
  @HostListener('window:keydown')
  resetTimer() {
    this._inactivityService.resetActivityTimer();
  }

  registerServiceWorker() {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker
        .register('/service-worker.js')
        .catch((err) =>
          console.log('Error al registrar el Service Worker:', err)
        );
    }
  }

  listenToServiceWorkerMessages() {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.addEventListener(
        'message',
        this.swMessageHandler
      );
    }
  }
}
