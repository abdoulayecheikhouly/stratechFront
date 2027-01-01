import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-not-found',
  imports: [RouterLink],
  template: `
    <div class="conteneur min-h-[60dvh] py-24 lg:py-32">
      <h1 class="text-titre">Cette page n’existe pas</h1>
      <p class="mt-4 text-gris">L’adresse a peut-être changé. Reprenez depuis l’accueil ou le catalogue.</p>
      <div class="mt-8 flex flex-wrap gap-4">
        <a routerLink="/" class="bouton bouton-noir">Revenir à l’accueil</a>
        <a routerLink="/produits" class="bouton bouton-contour">Voir les produits</a>
      </div>
    </div>
  `,
})
export class NotFound {}
