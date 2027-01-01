import { Component, input, model } from '@angular/core';
import { Icon } from './icon';

@Component({
  selector: 'app-quantity-input',
  imports: [Icon],
  template: `
    <div class="flex h-13 items-center rounded border border-gris bg-white" role="group" [attr.aria-label]="'Quantité : ' + label()">
      <button type="button" class="grid h-full w-12 place-items-center disabled:opacity-40" aria-label="Diminuer" [disabled]="quantity() <= 1" (click)="change(quantity() - 1)"><app-icon name="moins" /></button>
      <input #field type="number" inputmode="numeric" min="1" max="9999" class="w-12 text-center font-semibold [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none" aria-label="Quantité" [value]="quantity()" (change)="change(field.valueAsNumber); field.value = '' + quantity()" />
      <button type="button" class="grid h-full w-12 place-items-center" aria-label="Augmenter" (click)="change(quantity() + 1)"><app-icon name="plus" /></button>
    </div>
  `,
})
export class QuantityInput {
  readonly label = input.required<string>();
  readonly quantity = model.required<number>();

  protected change(value: number): void {
    this.quantity.set(Math.min(Math.max(Math.round(value) || 1, 1), 9999));
  }
}
