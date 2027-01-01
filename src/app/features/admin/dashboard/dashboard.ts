import { DatePipe } from '@angular/common';
import { httpResource } from '@angular/common/http';
import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Paged } from '../../../core/models/catalog.model';
import { Quote } from '../../../core/models/quote.model';
import { Session } from '../../../core/services/session';
import { SiteInfo } from '../../../core/services/site-info';
import { AdminHeading } from '../../../shared/ui/admin-heading';
import { LoadError } from '../../../shared/ui/load-error';
import { QuoteStatusBadge } from '../quotes/quote-status-badge';

interface Counts {
  newQuotes: number;
  quotesInProgress: number;
  products: number;
  categories: number;
}

@Component({
  selector: 'app-dashboard',
  imports: [RouterLink, DatePipe, AdminHeading, LoadError, QuoteStatusBadge],
  template: `
    <app-admin-heading title="Tableau de bord">
      @if (canEdit()) {
        <a routerLink="/admin/produits/nouveau" class="bouton bouton-noir">Ajouter un produit</a>
      }
    </app-admin-heading>

    @if (counts.error()) {
      <app-load-error [error]="counts.error()" (retry)="counts.reload()" />
    } @else {
      <dl class="grid grid-cols-2 rounded border border-trait bg-white lg:grid-cols-4">
        @for (figure of figures(); track figure.label) {
          <div class="flex flex-col-reverse justify-end px-6 py-5">
            <dt class="text-sm text-gris">{{ figure.label }}</dt>
            <dd class="min-h-10 font-display text-3xl font-semibold">{{ figure.value }}</dd>
          </div>
        }
      </dl>
    }

    <div class="mt-7 grid items-start gap-6 xl:grid-cols-[1fr_20rem]">
      @if (canSell()) {
        <section class="panneau" aria-labelledby="recentes">
          <h2 id="recentes" class="text-xl">Demandes récentes</h2>
          @if (quotes.error()) {
            <app-load-error class="mt-4 block" [error]="quotes.error()" (retry)="quotes.reload()" />
          } @else if (recent().length) {
            <div class="mt-4 overflow-x-auto">
              <table class="tableau">
                <thead><tr><th>Client</th><th>Besoin</th><th>Reçue le</th><th>Statut</th></tr></thead>
                <tbody>
                  @for (quote of recent(); track quote.id) {
                    <tr>
                      <td data-label="Client" class="titre font-semibold"><a class="hover:underline" routerLink="/admin/devis" [queryParams]="{ q: quote.number }">{{ quote.company || quote.customerName }}</a></td>
                      <td data-label="Besoin">{{ summary(quote) }}</td>
                      <td data-label="Reçue le" class="whitespace-nowrap">{{ quote.createdAt | date: 'd MMM, HH:mm' }}</td>
                      <td data-label="Statut"><app-quote-status-badge [status]="quote.status" /></td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
            <a routerLink="/admin/devis" class="lien mt-5 inline-block text-sm">Voir toutes les demandes</a>
          } @else if (!quotes.isLoading()) {
            <p class="mt-4 text-gris">Aucune demande pour l’instant. Elles apparaîtront ici dès l’envoi d’un formulaire.</p>
          }
        </section>
      }
      @if (todo().length) {
        <section class="panneau" aria-labelledby="a-completer">
          <h2 id="a-completer" class="text-xl">À compléter</h2>
          <ul class="mt-3">
            @for (item of todo(); track item.title) {
              <li class="border-b border-trait py-3 text-sm last:border-0">
                <a [routerLink]="item.link" class="lien">{{ item.title }}</a>
                <p class="mt-1 text-gris">{{ item.text }}</p>
              </li>
            }
          </ul>
        </section>
      }
    </div>
  `,
})
export class Dashboard {
  private readonly session = inject(Session);
  private readonly site = inject(SiteInfo).site;

  protected readonly canEdit = computed(() => this.session.hasRole('ADMIN', 'EDITOR'));
  protected readonly canSell = computed(() => this.session.hasRole('ADMIN', 'SALES'));

  protected readonly counts = httpResource<Counts>(() => '/api/v1/admin/dashboard');
  protected readonly quotes = httpResource<Paged<Quote>>(() =>
    this.canSell() ? { url: '/api/v1/admin/quotes', params: { size: 5 } } : undefined,
  );

  protected readonly recent = computed(() => (this.quotes.hasValue() ? this.quotes.value().content : []));
  protected readonly figures = computed(() => {
    const counts = this.counts.hasValue() ? this.counts.value() : undefined;
    return [
      { label: 'Nouvelles demandes', value: counts?.newQuotes },
      { label: 'Demandes en cours', value: counts?.quotesInProgress },
      { label: 'Produits', value: counts?.products },
      { label: 'Catégories', value: counts?.categories },
    ];
  });
  protected readonly todo = computed(() => {
    const site = this.site();
    const items: { title: string; text: string; link: string }[] = [];
    if (this.session.hasRole('ADMIN') && !(site.phone && site.email && site.address)) {
      items.push({ title: 'Coordonnées de l’entreprise', text: 'Téléphone, e-mail ou adresse manquants.', link: '/admin/reglages' });
    }
    if (this.canEdit() && !site.footer.some((page) => page.slug === 'mentions-legales')) {
      items.push({ title: 'Mentions légales', text: 'La page n’est pas encore publiée.', link: '/admin/pages' });
    }
    return items;
  });

  protected summary(quote: Quote): string {
    return quote.items.length ? quote.items.map((item) => item.productName).join(', ') : quote.topic || 'Message';
  }
}
