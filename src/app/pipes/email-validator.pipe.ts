import { Pipe, PipeTransform } from '@angular/core';

/**
 * By Likedimi-Team. All rights reserved. [2024]
 * =============================================
 * EmailValidatorPipe is a pipe that validates email addresses
 * using a regular expression pattern. It returns `true` if the email
 * is valid and `false` otherwise. This pipe can be used to validate
 * email inputs in Angular forms and other components.
 */
@Pipe({
  name: 'emailValidator'
})
export class EmailValidatorPipe implements PipeTransform {

  /**
   * Transforms the input string by validating it as an email address.
   *
   * @param value - The string to be validated as an email.
   * @returns `true` if the input is a valid email address, otherwise `false`.
   */
  transform(value: string): boolean {
    // Regular expression pattern for validating email addresses
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(value);
  }
}
