import { Component, inject } from '@angular/core';
import { SiteInfo } from '../../core/services/site-info';
import { Logo } from '../../shared/brand/logo';
import { PhoneLinkPipe } from '../../shared/ui/phone-link.pipe';

@Component({
  selector: 'app-maintenance',
  imports: [Logo, PhoneLinkPipe],
  template: `
    <main class="conteneur flex min-h-dvh flex-col justify-between gap-16 bg-noir py-12 text-white">
      <app-logo />
      <div class="max-w-2xl">
        <h1 class="text-accroche">Le site revient bientôt</h1>
        <p class="mt-6 font-serif text-chapo text-gris-nuit">Nous le mettons à jour. Revenez un peu plus tard.</p>
      </div>
      <p>
        @if (info.site().phone; as phone) {
          Une urgence ? Appelez le <a class="lien" [href]="phone | phoneLink">{{ phone }}</a>.
        }
      </p>
    </main>
  `,
})
export class Maintenance {
  protected readonly info = inject(SiteInfo);
}
