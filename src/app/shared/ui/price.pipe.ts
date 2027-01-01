import { formatNumber } from '@angular/common';
import { inject, LOCALE_ID, Pipe, PipeTransform } from '@angular/core';

@Pipe({ name: 'price' })
export class PricePipe implements PipeTransform {
  private readonly locale = inject(LOCALE_ID);

  transform(price: number | null): string {
    return price === null ? 'Prix sur devis' : `${formatNumber(price, this.locale, '1.0-2')} FCFA (indicatif)`;
  }
}
