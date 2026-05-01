import { Component, Input, ViewEncapsulation } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'app-ticket-print',
  standalone: true,
  imports: [CommonModule, TranslateModule],
  templateUrl: './ticket-print.component.html',
  styleUrls: ['./ticket-print.component.scss'],
  encapsulation: ViewEncapsulation.None // Importante para que @media print afecte al body global
})
export class TicketPrintComponent {
  @Input() data: any;

  constructor() {}
}

