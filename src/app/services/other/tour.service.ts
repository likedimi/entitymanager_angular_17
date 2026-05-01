
import { Injectable } from '@angular/core';
import { driver, DriveStep } from 'driver.js';
import 'driver.js/dist/driver.css';
import { TranslateService } from '@ngx-translate/core';

@Injectable({
  providedIn: 'root'
})
export class TourService {

  private driver: any;

  constructor(private translate: TranslateService) { }

  private initDriver(steps: DriveStep[]): void {
    this.driver = driver({
      showProgress: true,
      popoverClass: 'driver-corporate-theme',
      steps: steps
    });
  }

  public startSidebarTour(): void {
    const steps: DriveStep[] = [
      {
        element: '.vex-sidenav-subheading',
        popover: {
          title: this.translate.instant('TOUR.SIDEBAR.SECTIONS_TITLE'),
          description: this.translate.instant('TOUR.SIDEBAR.SECTIONS_DESCRIPTION'),
          side: 'right',
          align: 'start'
        }
      }
      // ... more steps can be added here
    ];

    this.initDriver(steps);
    this.driver.drive();
  }
}
