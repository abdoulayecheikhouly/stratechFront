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
      if (event.type === 'VERSION_READY' && (await this.notify.offer('Une nouvelle version est prête.', 'Recharger'))) {
        this.document.location.reload();
      }
    });
  }
}
