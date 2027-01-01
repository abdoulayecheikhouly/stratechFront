import { Component, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink, RouterLinkActive } from '@angular/router';
import { filter } from 'rxjs';
import { SiteInfo } from '../../core/services/site-info';
import { Logo } from '../../shared/brand/logo';
import { Icon } from '../../shared/ui/icon';
import { InstallButton } from '../../shared/ui/install-button';

@Component({
  selector: 'app-site-header',
  imports: [RouterLink, RouterLinkActive, Logo, Icon, InstallButton],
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
        <app-install-button class="hidden xl:not-empty:block" />
        <a routerLink="/contact" class="bouton bouton-cuivre">Nous contacter</a>
      </nav>

      <div class="ml-auto lg:hidden">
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
      <nav id="menu-mobile" aria-label="Navigation principale" data-lenis-prevent class="conteneur sur-noir absolute inset-x-0 top-full flex h-[calc(100dvh-5rem)] flex-col overflow-y-auto overscroll-contain bg-noir pt-4 pb-10 lg:hidden">
        @for (link of links(); track link.path) {
          <a class="border-b border-trait-nuit py-5 font-display text-2xl font-semibold" [routerLink]="link.path" routerLinkActive="text-cuivre" [routerLinkActiveOptions]="{ exact: link.path === '/' }">{{ link.title }}</a>
        }
        <a routerLink="/contact" class="bouton bouton-cuivre mt-8">Nous contacter</a>
        <app-install-button class="mt-4 block" />
      </nav>
    }
  `,
})
export class SiteHeader {
  private readonly info = inject(SiteInfo);
  protected readonly open = signal(false);

  protected readonly links = computed(() =>
    this.info.site().menu.map(({ title, slug, builtIn }) => ({ title, path: SiteInfo.path(slug, builtIn) })),
  );


  constructor() {
    inject(Router)
      .events.pipe(filter((event) => event instanceof NavigationEnd), takeUntilDestroyed())
      .subscribe(() => this.open.set(false));
  }
}
