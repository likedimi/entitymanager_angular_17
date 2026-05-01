import { Injectable } from '@angular/core';
import { NgxSpinnerService } from "ngx-spinner";

/**
 * By Likedimi-Team. All rights reserved. [2024]
 * =============================================
 * SpinnerService manages the display of a loading spinner during HTTP requests. 
 * It ensures that the spinner remains visible as long as there are active requests, 
 * preventing premature hiding of the spinner if multiple requests are in progress.
 */
@Injectable({
  providedIn: 'root',
})
export class SpinnerService {
  private requestCounter = 0;

  constructor(
    private spinner: NgxSpinnerService
  ) {}

  /**
   * Enables the spinner when an HTTP request starts. 
   * The requestCounter is incremented with each request to track ongoing requests.
   * The spinner is only shown when the first request starts.
   */
  public enableSpinner() {
    this.requestCounter++;
    if (this.requestCounter === 1) {
      this.spinner.show();
    }
  }

  /**
   * Disables the spinner when an HTTP request ends. 
   * The requestCounter is decremented to reflect the completion of a request.
   * The spinner is only hidden when all ongoing requests have completed (i.e., when requestCounter is zero).
   */
  public disableSpinner() {
    if (this.requestCounter > 0) {
      this.requestCounter--;
      if (this.requestCounter === 0) {
        this.spinner.hide();
      }
    }
  }
}
