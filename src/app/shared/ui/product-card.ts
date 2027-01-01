import { Component, inject, input } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { ProductSummary } from '../../core/models/catalog.model';
import { Notify } from '../../core/services/notify';
import { QuoteCart } from '../../core/services/quote-cart';
import { ProductIcon } from '../brand/product-icon';
import { Spotlight } from '../motion/spotlight.directive';
import { Tilt } from '../motion/tilt.directive';
import { PricePipe } from './price.pipe';

/** Fond alterné, calculé sur l'identifiant : un produit garde toujours la même couleur. */
export const productTone = (id: number): string =>
  ['bg-noir text-white', 'bg-acier text-white', 'bg-cuivre text-noir'][id % 3];

@Component({
  selector: 'app-product-card',
  imports: [RouterLink, ProductIcon, Spotlight, Tilt, PricePipe],
  host: { class: 'block' },
  template: `
    <article class="flex h-full flex-col">
      <a [routerLink]="['/produits', product().slug]" appTilt class="block" tabindex="-1" aria-hidden="true">
        <div appSpotlight class="tilt-card relative grid aspect-[7/5] place-items-center overflow-hidden" [class]="product().image ? 'bg-gris-clair' : tone()">
          @if (product().image; as image) {
            <img [src]="image" alt="" class="tilt-zoom size-full object-contain mix-blend-multiply" loading="lazy" />
          } @else {
            <app-product-icon [name]="product().icon" class="tilt-front size-26" />
          }
        </div>
      </a>
      <p class="mt-4 text-sm text-gris">{{ product().categoryName }}</p>
      <h3 class="mt-1 text-lg leading-snug">
        <a [routerLink]="['/produits', product().slug]" class="hover:underline">{{ product().name }}</a>
      </h3>
      <div class="mt-auto flex flex-wrap items-center justify-between gap-x-4 pt-2 text-sm">
        <span class="text-gris">{{ product().price | price }}</span>
        <button type="button" class="lien min-h-11" (click)="add()" [attr.aria-label]="'Ajouter au devis : ' + product().name">
          Ajouter au devis
        </button>
      </div>
    </article>
  `,
})
export class ProductCard {
  readonly product = input.required<ProductSummary>();

  private readonly cart = inject(QuoteCart);
  private readonly notify = inject(Notify);
  private readonly router = inject(Router);

  protected tone(): string {
    return productTone(this.product().id);
  }

  protected async add(): Promise<void> {
    this.cart.add(this.product());
    if (await this.notify.offer(`${this.product().name} ajouté au devis.`, 'Voir ma demande')) {
      void this.router.navigate(['/devis']);
    }
  }
}
