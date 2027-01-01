import { Pipe, PipeTransform } from '@angular/core';

/** "+221 76 284 72 45" devient "tel:+221762847245". */
@Pipe({ name: 'phoneLink' })
export class PhoneLinkPipe implements PipeTransform {
  transform(phone: string): string {
    return `tel:${phone.replace(/[^+\d]/g, '')}`;
  }
}
