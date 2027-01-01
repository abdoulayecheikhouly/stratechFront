import { Component, computed, input, output } from '@angular/core';
import { problemMessage } from '../../core/http/problem';

@Component({
  selector: 'app-load-error',
  template: `
    <div class="border-l-4 border-erreur bg-white p-5" role="alert">
      <p>{{ message() }}</p>
      <button type="button" class="lien mt-1 min-h-11" (click)="retry.emit()">Réessayer</button>
    </div>
  `,
})
export class LoadError {
  readonly error = input.required<unknown>();
  readonly retry = output<void>();
  protected readonly message = computed(() => problemMessage(this.error()));
}
