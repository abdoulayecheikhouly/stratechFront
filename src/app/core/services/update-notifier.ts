import { DOCUMENT } from '@angular/common';
import { inject, Injectable } from '@angular/core';
import { SwUpdate } from '@angular/service-worker';
import { Notify } from './notify';

/** Propose de recharger quand une nouvelle version de l'application est prête. */
@Injectable({ providedIn: 'root' })
export class UpdateNotifier {
  private readonly updates = inject(SwUpdate);
  private readonly notify = inject(Notify);
  private readonly document = inject(DOCUMENT);

  watch(): void {
    if (!this.updates.isEnabled) {
      return;
    }
    this.updates.versionUpdates.subscribe(async (event) => {
      if (event.type === 'VERSION_READY' && (await this.notify.offer('Une nouvelle version est prête.', 'Recharger', 0))) {
        this.document.location.reload();
      }
    });
    this.updates.unrecoverable.subscribe(() => this.document.location.reload());
    // Une application installée reste souvent ouverte des jours : on vérifie à chaque retour dessus.
    this.document.addEventListener('visibilitychange', () => {
      if (this.document.visibilityState === 'visible') {
        this.updates.checkForUpdate().catch(() => undefined);
      }
    });
  }
}
