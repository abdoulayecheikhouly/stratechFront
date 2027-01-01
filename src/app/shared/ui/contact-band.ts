import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-contact-band',
  imports: [RouterLink],
  template: `
    <section class="bg-cuivre">
      <div class="conteneur flex flex-wrap items-center justify-between gap-8 py-18 lg:py-22">
        <div>
          <h2 class="text-titre">Parlons de votre infrastructure.</h2>
          <p class="mt-4 max-w-xl font-serif text-chapo font-medium">
            Décrivez votre besoin en quelques lignes : réseau, logiciel, équipement ou maintenance.
          </p>
        </div>
        <a routerLink="/contact" class="bouton bouton-noir">Demander un devis</a>
      </div>
    </section>
  `,
})
export class ContactBand {}
