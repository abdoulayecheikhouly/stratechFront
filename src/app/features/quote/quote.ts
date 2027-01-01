import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Notify } from '../../core/services/notify';
import { CartItem, QuoteCart } from '../../core/services/quote-cart';
import { ProductIcon } from '../../shared/brand/product-icon';
import { productTone } from '../../shared/ui/product-card';
import { QuantityInput } from '../../shared/ui/quantity-input';
import { QuoteForm } from '../../shared/ui/quote-form';
import { QuoteSent } from '../../shared/ui/quote-sent';

@Component({
  selector: 'app-quote',
  imports: [RouterLink, ProductIcon, QuantityInput, QuoteForm, QuoteSent],
  template: `
    <div class="conteneur min-h-[70dvh] py-16 lg:py-22">
      @if (sentNumber(); as number) {
        <app-quote-sent [number]="number" />
      } @else {
        <h1 class="text-titre">Ma demande de devis</h1>
        @if (cart.items().length) {
          <div class="mt-10 grid gap-14 lg:grid-cols-2 lg:gap-20">
            <section aria-label="Produits choisis">
              <ul>
                @for (item of cart.items(); track item.productId) {
                  <li class="grid grid-cols-[5rem_1fr] gap-x-5 gap-y-4 border-t border-trait py-6">
                    <span class="grid size-20 place-items-center overflow-hidden" [class]="tone(item.productId)">
                      @if (item.image; as image) {
                        <img [src]="image" alt="" class="size-full object-cover" />
                      } @else {
                        <app-product-icon [name]="item.icon" class="size-10" />
                      }
                    </span>
                    <div>
                      <h2 class="text-lg leading-snug"><a class="hover:underline" [routerLink]="['/produits', item.slug]">{{ item.name }}</a></h2>
                      <p class="text-sm text-gris">{{ item.categoryName }}</p>
                    </div>
                    <div class="col-start-2 flex flex-wrap items-center gap-x-6">
                      <app-quantity-input [label]="item.name" [quantity]="item.quantity" (quantityChange)="cart.setQuantity(item.productId, $event)" />
                      <button type="button" class="lien min-h-11" [attr.aria-label]="'Retirer ' + item.name" (click)="remove(item)">Retirer</button>
                    </div>
                  </li>
                }
              </ul>
              <a routerLink="/produits" class="lien mt-4 inline-block py-2">Ajouter d’autres produits</a>
            </section>
            <section aria-labelledby="titre-coordonnees">
              <h2 id="titre-coordonnees" class="mb-6 text-xl">Vos coordonnées</h2>
              <app-quote-form [items]="cart.items()" (sent)="confirm($event)" />
            </section>
          </div>
        } @else {
          <p class="mt-6 font-serif text-chapo">Votre demande est vide pour l’instant.</p>
          <p class="mt-2 text-gris">Ajoutez des produits du catalogue, ou décrivez directement votre besoin.</p>
          <div class="mt-8 flex flex-wrap gap-4">
            <a routerLink="/produits" class="bouton bouton-noir">Voir les produits</a>
            <a routerLink="/contact" class="bouton bouton-contour">Décrire mon besoin</a>
          </div>
        }
      }
    </div>
  `,
})
export class Quote {
  protected readonly cart = inject(QuoteCart);
  private readonly notify = inject(Notify);

  protected readonly sentNumber = signal('');
  protected readonly tone = productTone;

  protected confirm(number: string): void {
    this.sentNumber.set(number);
    this.cart.clear();
  }

  protected async remove(item: CartItem): Promise<void> {
    const before = this.cart.items();
    this.cart.remove(item.productId);
    if (await this.notify.offer(`${item.name} retiré de la demande.`, 'Annuler')) {
      this.cart.restore(before);
    }
  }
}
