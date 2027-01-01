import { DOCUMENT } from '@angular/common';
import { inject, Injectable, signal } from '@angular/core';
import { Notify } from './notify';

interface InstallPromptEvent extends Event {
  prompt(): Promise<unknown>;
}

/** Installation de l'application : fenêtre du navigateur sur Android et ordinateur, marche à suivre sur iPhone et iPad. */
@Injectable({ providedIn: 'root' })
export class Install {
  private readonly window = inject(DOCUMENT).defaultView!;
  private readonly notify = inject(Notify);
  private readonly apple = this.isApple();
  private event?: InstallPromptEvent;

  readonly available = signal(this.apple && !this.isInstalled());

  constructor() {
    this.window.addEventListener('beforeinstallprompt', (event) => {
      event.preventDefault();
      this.event = event as InstallPromptEvent;
      this.available.set(true);
    });
    this.window.addEventListener('appinstalled', () => this.available.set(false));
  }

  async start(): Promise<void> {
    if (this.event) {
      // Le navigateur n'autorise qu'un seul appel par évènement ; il en émet un autre si la personne refuse.
      const event = this.event;
      this.event = undefined;
      this.available.set(false);
      await event.prompt();
    } else if (this.apple) {
      this.notify.stay('Touchez le bouton Partager du navigateur, puis « Sur l’écran d’accueil ».');
    }
  }

  private isInstalled(): boolean {
    return this.window.matchMedia?.('(display-mode: standalone)').matches ?? false;
  }

  /** Un iPad récent se présente comme un Mac ; son écran tactile le distingue. */
  private isApple(): boolean {
    const { userAgent, maxTouchPoints } = this.window.navigator;
    return /iPhone|iPad/.test(userAgent) || (userAgent.includes('Macintosh') && maxTouchPoints > 1);
  }
}
