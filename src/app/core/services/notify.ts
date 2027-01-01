import { inject, Injectable } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';
import { firstValueFrom } from 'rxjs';
import { problemMessage } from '../http/problem';

@Injectable({ providedIn: 'root' })
export class Notify {
  private readonly snackBar = inject(MatSnackBar);

  done(message: string): void {
    this.snackBar.open(message, undefined, { duration: 4000 });
  }

  /** Renvoie true si la personne a choisi l'action proposée. */
  async offer(message: string, action: string): Promise<boolean> {
    const result = await firstValueFrom(this.snackBar.open(message, action, { duration: 7000 }).afterDismissed());
    return result.dismissedByAction;
  }

  /** Une erreur reste affichée jusqu'à ce qu'on la ferme. */
  error(error: unknown): void {
    this.snackBar.open(problemMessage(error), 'Fermer', { politeness: 'assertive' });
  }
}
