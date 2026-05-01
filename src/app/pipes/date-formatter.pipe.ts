import { Pipe, PipeTransform } from '@angular/core';

/**
 * By Likedimi-Team. All rights reserved. [2024]
 * =============================================
 * DateFormatterPipe is a pipe that transforms a date
 * from string format (dd/mm/yyyy) to a Date object and vice versa.
 * This pipe is useful for handling dates in different formats
 * within an Angular application.
 */
@Pipe({
  name: 'dateFormatter',
  standalone: true
})
export class DateFormatterPipe implements PipeTransform {
  /**
   * Transforms a date from string to Date or from Date to string
   * depending on the specified format.
   *
   * @param fecha - The date in string or Date format.
   * @param format - The format to transform to, either 'todate' or 'tostring'.
   * @returns A date in Date or string format, or null if the input is invalid.
   */
  transform(
    fecha: string | Date | null | undefined,
    format: 'todate' | 'tostring' = 'todate'
  ): Date | string | null {
    if (!fecha) return null;
    return format === 'todate' ? this.toDate(fecha) : this.toString(fecha);
  }

  /**
   * Converts a date from string format (dd/mm/yyyy) to a Date object.
   *
   * @param fecha - The date in string format.
   * @returns A Date object representing the date, or null if the input is invalid.
   */
  private toDate(fecha: string | Date): Date | null {
    if (!fecha) return null;
    if (fecha instanceof Date) return fecha;

    const [day, month, year] = fecha.split('/').map(Number);

    // Create the date in UTC format to avoid timezone adjustments
    const utcDate = new Date(Date.UTC(year, month - 1, day));

    // Convert the UTC Date to a local Date without automatically adjusting the day
    return this.adjustToLocalDate(utcDate);
  }

  /**
   * Adjusts the date so that it does not adjust to the local timezone.
   *
   * @param utcDate - The date in UTC format.
   * @returns A Date object adjusted to the local time.
   */
  private adjustToLocalDate(utcDate: Date): Date {
    const localDate = new Date(
      utcDate.getTime() + utcDate.getTimezoneOffset() * 60000
    );
    return localDate;
  }

  /**
   * Converts a Date object or a date string in ISO format to a string (dd/mm/yyyy).
   *
   * @param str - The date in string format or a Date object.
   * @returns A string representing the date in dd/mm/yyyy format, or null if the input is invalid.
   */
  private toString(value: string | Date): string | null {
    if (!value) return null;

    // Si ya es un Date, formatearlo directamente
    if (value instanceof Date) {
      const mnth = ('0' + (value.getMonth() + 1)).slice(-2);
      const day = ('0' + value.getDate()).slice(-2);
      return [day, mnth, value.getFullYear()].join('/');
    }

    // Si es string, verificar si necesita conversión
    const str = value.toString();
    if (str.length > 10) {
      const date = new Date(str);
      const mnth = ('0' + (date.getMonth() + 1)).slice(-2);
      const day = ('0' + date.getDate()).slice(-2);
      return [day, mnth, date.getFullYear()].join('/');
    }
    return str;
  }
}
