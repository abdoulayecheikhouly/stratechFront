import { DOCUMENT } from '@angular/common';
import { Component, inject, signal } from '@angular/core';

@Component({
  selector: 'app-offline-notice',
  host: { role: 'status' },
  template: `
    @if (offline()) {
      <p class="fixed inset-x-0 bottom-0 z-50 bg-cuivre px-5 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] text-center text-sm font-semibold text-noir">
        Vous êtes hors connexion. Les pages déjà consultées restent disponibles.
      </p>
    }
  `,
})
export class OfflineNotice {
  protected readonly offline = signal(false);

  constructor() {
    const window = inject(DOCUMENT).defaultView!;
    const update = () => this.offline.set(!window.navigator.onLine);
    update();
    window.addEventListener('online', update);
    window.addEventListener('offline', update);
  }
}
