import { WhatsAppPipe } from '../../shared/ui/whatsapp.pipe';
import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SiteInfo } from '../../core/services/site-info';
import { Logo } from '../../shared/brand/logo';
import { InstallButton } from '../../shared/ui/install-button';
import { PhoneLinkPipe } from '../../shared/ui/phone-link.pipe';

@Component({
  selector: 'app-site-footer',
  imports: [WhatsAppPipe, RouterLink, Logo, InstallButton, PhoneLinkPipe],
  template: `
    <footer class="bg-noir text-white">
      <div class="conteneur grid gap-12 pt-18 pb-14 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1.4fr_1.2fr]">
        <div>
          <app-logo />
          <p class="mt-6 max-w-sm text-gris-nuit">Solutions technologiques, infrastructures numériques et transformation digitale.</p>
          <app-install-button class="mt-7 block max-w-64" />
        </div>
        <nav aria-label="Pages du site">
          <h2 class="text-base">Site</h2>
          <ul class="mt-3 text-gris-nuit">
            @for (link of links(); track link.path) {
              <li><a class="inline-block py-2.5 lg:py-1.5 hover:text-white" [routerLink]="link.path">{{ link.title }}</a></li>
            }
            <li><a class="inline-block py-2.5 lg:py-1.5 hover:text-white" routerLink="/contact">Contact</a></li>
          </ul>
        </nav>
        <nav aria-label="Solutions">
          <h2 class="text-base">Solutions</h2>
          <ul class="mt-3 text-gris-nuit">
            @for (item of solutions; track item.fragment) {
              <li><a class="inline-block py-2.5 lg:py-1.5 hover:text-white" routerLink="/solutions" [fragment]="item.fragment">{{ item.title }}</a></li>
            }
          </ul>
        </nav>
        <div>
          <h2 class="text-base">Contact</h2>
          <ul class="mt-3 text-gris-nuit">
            @if (site().phone; as phone) {
              <li><a class="inline-block py-2.5 lg:py-1.5 hover:text-white" [href]="phone | phoneLink">{{ phone }}</a></li>
              <li><a target="_blank" rel="noopener noreferrer" class="inline-block py-2.5 lg:py-1.5 hover:text-white" [href]="phone | whatsapp">WhatsApp</a></li>
            }
            @if (site().email; as email) {
              <li><a class="inline-block py-2.5 lg:py-1.5 break-all hover:text-white" [href]="'mailto:' + email">{{ email }}</a></li>
            }
            @if (site().address; as address) {
              <li class="py-1.5">{{ address }}</li>
            }
            <li><a class="inline-block py-2.5 lg:py-1.5 hover:text-white" routerLink="/contact">Écrire un message</a></li>
          </ul>
        </div>
      </div>
      <div class="conteneur flex flex-wrap items-center gap-x-8 border-t border-trait-nuit py-4 text-sm text-gris-nuit">
        <p class="mr-auto py-3">© {{ year }} {{ site().siteName }}</p>
        @for (link of site().footer; track link.slug) {
          <a class="py-3 hover:text-white" [routerLink]="['/pages', link.slug]">{{ link.title }}</a>
        }
        <a class="py-3 hover:text-white" routerLink="/admin">Espace administrateur</a>
      </div>
    </footer>
  `,
})
export class SiteFooter {
  protected readonly site = inject(SiteInfo).site;
  protected readonly year = new Date().getFullYear();
  protected readonly links = computed(() =>
    this.site().menu.map(({ title, slug, builtIn }) => ({ title, path: SiteInfo.path(slug, builtIn) })),
  );
  protected readonly solutions = [
    { title: 'Infrastructure', fragment: 'infrastructure' },
    { title: 'Logiciels', fragment: 'logiciels' },
    { title: 'Équipements', fragment: 'equipements' },
    { title: 'Conseil et formation', fragment: 'conseil' },
  ];
}
