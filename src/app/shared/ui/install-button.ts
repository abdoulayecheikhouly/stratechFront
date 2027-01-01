import { Component, inject } from '@angular/core';
import { Install } from '../../core/services/install';
import { Icon } from './icon';

/** N'apparaît que si l'appareil permet l'installation et que l'application n'est pas déjà installée. */
@Component({
  selector: 'app-install-button',
  imports: [Icon],
  template: `
    @if (install.available()) {
      <button type="button" class="bouton w-full border border-white text-white hover:bg-white hover:text-noir" (click)="install.start()">
        <app-icon name="installer" />Installer l’application
      </button>
    }
  `,
})
export class InstallButton {
  protected readonly install = inject(Install);
}
