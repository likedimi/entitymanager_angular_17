import {
  ApplicationRef,
  ComponentRef,
  createComponent,
  EnvironmentInjector,
  Injectable,
  Type
} from '@angular/core';
import { TicketPrintComponent } from '../../layouts/reusables/ticket-print/ticket-print.component';

@Injectable({
  providedIn: 'root'
})
export class PrintService {
  // Referencia al componente creado dinámicamente
  private ticketComponentRef: ComponentRef<TicketPrintComponent> | null = null;

  constructor(
    private appRef: ApplicationRef,
    private injector: EnvironmentInjector
  ) {}

  /**
   * Imprime un ticket con los datos proporcionados.
   * Crea dinámicamente el componente de ticket, lo adjunta al DOM, imprime y lo destruye.
   * @param data Datos del ticket (alumno, curso, pago, centro, etc.)
   */
  printTicket(data: any): void {
    // 1. Crear el componente dinámicamente
    this.ticketComponentRef = createComponent(TicketPrintComponent, {
      environmentInjector: this.injector
    });

    // 2. Pasar los datos al componente
    this.ticketComponentRef.instance.data = data;

    // 3. Adjuntar la vista al ApplicationRef para que Angular detecte cambios y renderice
    this.appRef.attachView(this.ticketComponentRef.hostView);

    // 4. Obtener el elemento DOM nativo
    const domElem = (this.ticketComponentRef.hostView as any)
      .rootNodes[0] as HTMLElement;

    // 5. Añadirlo al body del documento (invisible para el usuario normal por CSS, visible para print)
    document.body.appendChild(domElem);

    // 6. Forzar detección de cambios para asegurar que se pintan los datos
    this.ticketComponentRef.changeDetectorRef.detectChanges();

    // 7. Esperar un breve momento para asegurar renderizado (imágenes, fuentes, etc.)
    setTimeout(() => {
      // 8. Lanzar diálogo de impresión (o impresión directa si está en modo Kiosk)
      window.print();

      // 9. Limpiar: Eliminar del DOM y destruir componente
      // Esperamos un poco para no cortar la comunicación con la cola de impresión si fuera muy rápido
      setTimeout(() => {
        if (this.ticketComponentRef) {
          document.body.removeChild(domElem);
          this.appRef.detachView(this.ticketComponentRef.hostView);
          this.ticketComponentRef.destroy();
          this.ticketComponentRef = null;
        }
      }, 100); // 100ms post-print
    }, 200); // 200ms pre-print para renderizado
  }
}
