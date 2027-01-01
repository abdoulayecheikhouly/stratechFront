import { Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Install } from './core/services/install';
import { UpdateNotifier } from './core/services/update-notifier';
import { OfflineNotice } from './shared/ui/offline-notice';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, OfflineNotice],
  template: '<router-outlet /><app-offline-notice />',
})
export class App {
  constructor() {
    // Créé dès le départ : le navigateur ne propose l'installation qu'une fois, peu après le chargement.
    inject(Install);
    inject(UpdateNotifier).watch();
  }
}
