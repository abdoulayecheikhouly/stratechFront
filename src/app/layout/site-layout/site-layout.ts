import { afterNextRender, Component, DestroyRef, inject } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';
import { Session } from '../../core/services/session';
import { SiteInfo } from '../../core/services/site-info';
import { SmoothScroll } from '../../shared/motion/smooth-scroll';
import { Maintenance } from './maintenance';
import { SiteFooter } from './site-footer';
import { SiteHeader } from './site-header';

@Component({
  selector: 'app-site-layout',
  imports: [RouterOutlet, RouterLink, SiteHeader, SiteFooter, Maintenance],
  template: `
    @if (info.site().maintenance && !session.user()) {
      <app-maintenance />
    } @else {
      <a href="#contenu" class="sr-only z-50 bg-cuivre px-4 py-3 font-semibold text-noir focus:not-sr-only focus:fixed focus:top-2 focus:left-2">
        Aller au contenu
      </a>
      @if (info.site().maintenance) {
        <p class="bg-cuivre px-5 py-2 text-center text-sm">
          Mode maintenance activé : vous seul voyez le site.
          <a routerLink="/admin/reglages" class="lien">Ouvrir les réglages</a>
        </p>
      }
      <app-site-header />
      <main id="contenu" tabindex="-1" class="outline-none">
        <router-outlet />
      </main>
      <app-site-footer />
    }
  `,
})
export class SiteLayout {
  protected readonly info = inject(SiteInfo);
  protected readonly session = inject(Session);

  constructor() {
    const smoothScroll = inject(SmoothScroll);
    const destroyRef = inject(DestroyRef);

    void this.session.load();
    afterNextRender(async () => {
      let destroyed = false;
      let stop: (() => void) | undefined;
      destroyRef.onDestroy(() => {
        destroyed = true;
        stop?.();
      });
      stop = await smoothScroll.start();
      if (destroyed) {
        stop();
      }
    });
  }
}
