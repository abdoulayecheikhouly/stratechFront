import { Component, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink, RouterLinkActive } from '@angular/router';
import { filter } from 'rxjs';
import { QuoteCart } from '../../core/services/quote-cart';
import { SiteInfo } from '../../core/services/site-info';
import { Logo } from '../../shared/brand/logo';
import { Icon } from '../../shared/ui/icon';

@Component({
  selector: 'app-site-header',
  imports: [RouterLink, RouterLinkActive, Logo, Icon],
  host: { class: 'sticky top-0 z-40 block bg-noir text-white', '(keydown.escape)': 'open.set(false)' },
  template: `
    <div class="conteneur sur-noir flex h-20 items-center gap-6 lg:h-24">
      <a routerLink="/" aria-label="STRATECH, accueil"><app-logo class="block" /></a>

      <nav aria-label="Navigation principale" class="ml-auto hidden items-center gap-9 lg:flex">
        @for (link of links(); track link.path) {
          <a
            class="py-2 hover:text-cuivre"
            [routerLink]="link.path"
            routerLinkActive="text-cuivre"
            ariaCurrentWhenActive="page"
            [routerLinkActiveOptions]="{ exact: link.path === '/' }"
            >{{ link.title }}</a
          >
        }
        <a routerLink="/contact" class="bouton bouton-cuivre">Nous contacter</a>
      </nav>

      <div class="ml-auto flex items-center gap-2 lg:ml-0">
        <a routerLink="/devis" class="relative grid size-11 place-items-center rounded hover:text-cuivre" [attr.aria-label]="cartLabel()">
          <app-icon name="panier" class="size-6" />
          @if (cart.count(); as count) {
            <span class="absolute top-0 right-0 min-w-5 rounded-full bg-cuivre px-1 text-center text-xs leading-5 font-semibold text-noir" aria-hidden="true">{{ count }}</span>
          }
        </a>
        <button
          type="button"
          class="grid size-11 place-items-center lg:hidden"
          [attr.aria-expanded]="open()"
          aria-controls="menu-mobile"
          [attr.aria-label]="open() ? 'Fermer le menu' : 'Ouvrir le menu'"
          (click)="open.set(!open())"
        >
          <app-icon [name]="open() ? 'fermer' : 'menu'" class="size-6" />
        </button>
      </div>
    </div>

    @if (open()) {
      <nav id="menu-mobile" aria-label="Navigation principale" class="conteneur sur-noir absolute inset-x-0 top-full flex h-[calc(100dvh-5rem)] flex-col bg-noir pt-4 pb-10 lg:hidden">
        @for (link of links(); track link.path) {
          <a class="border-b border-trait-nuit py-5 font-display text-2xl font-semibold" [routerLink]="link.path" routerLinkActive="text-cuivre" [routerLinkActiveOptions]="{ exact: link.path === '/' }">{{ link.title }}</a>
        }
        <a routerLink="/contact" class="bouton bouton-cuivre mt-8">Nous contacter</a>
      </nav>
    }
  `,
})
export class SiteHeader {
  private readonly info = inject(SiteInfo);
  protected readonly cart = inject(QuoteCart);
  protected readonly open = signal(false);

  protected readonly links = computed(() =>
    this.info.site().menu.map(({ title, slug, builtIn }) => ({ title, path: SiteInfo.path(slug, builtIn) })),
  );
  protected readonly cartLabel = computed(() => {
    const count = this.cart.count();
    return count ? `Ma demande de devis, ${count} article${count > 1 ? 's' : ''}` : 'Ma demande de devis, vide';
  });

  constructor() {
    inject(Router)
      .events.pipe(filter((event) => event instanceof NavigationEnd), takeUntilDestroyed())
      .subscribe(() => this.open.set(false));
  }
}
