import { afterNextRender, Component, ElementRef, inject, input, viewChild } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-quote-sent',
  imports: [RouterLink],
  template: `
    <h2 #title tabindex="-1" class="text-titre outline-none">Votre demande est enregistrée</h2>
    <p class="mt-5 font-serif text-chapo">Son numéro est <strong>{{ number() }}</strong>. Gardez-le pour nos échanges.</p>
    <p class="mt-3 text-gris">Nous vous répondons à l’adresse e-mail indiquée.</p>
    <a routerLink="/produits" class="bouton bouton-noir mt-8">Voir les produits</a>
  `,
})
export class QuoteSent {
  readonly number = input.required<string>();
  private readonly title = viewChild.required<ElementRef<HTMLElement>>('title');

  constructor() {
    inject(ElementRef);
    afterNextRender(() => this.title().nativeElement.focus());
  }
}
