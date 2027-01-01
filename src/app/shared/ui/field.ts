import { Component, computed, Directive, inject, input } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { AbstractControl } from '@angular/forms';
import { map, startWith, switchMap } from 'rxjs';

let nextId = 0;

const MESSAGES: Record<string, string> = {
  required: 'Ce champ est nécessaire.',
  email: 'Indiquez une adresse complète, comme nom@entreprise.com.',
};

/** Libellé, champ et message d'erreur reliés entre eux pour les lecteurs d'écran. */
@Component({
  selector: 'app-field',
  host: { class: 'block' },
  template: `
    <label class="mb-2 block font-semibold" [attr.for]="id">
      {{ label() }}
      @if (optional()) {
        <span class="font-normal text-gris">(facultatif)</span>
      }
    </label>
    <ng-content />
    <p class="mt-1 text-sm text-erreur empty:hidden" [id]="errorId" aria-live="polite">{{ error() }}</p>
  `,
})
export class Field {
  readonly label = input.required<string>();
  readonly control = input.required<AbstractControl>();
  readonly requiredMessage = input<string>();
  readonly serverError = input<string>();
  readonly optional = input(false);

  readonly id = `champ-${nextId++}`;
  readonly errorId = `${this.id}-erreur`;

  private readonly state = toSignal(
    toObservable(this.control).pipe(
      switchMap((control) =>
        control.events.pipe(
          startWith(null),
          map(() => ({ shown: control.touched, errors: control.errors })),
        ),
      ),
    ),
  );

  readonly error = computed(() => {
    const state = this.state();
    if (!state?.shown || !state.errors) {
      return this.serverError() ?? '';
    }
    const key = Object.keys(state.errors)[0];
    return (key === 'required' && this.requiredMessage()) || MESSAGES[key] || 'Vérifiez ce champ.';
  });
}

@Directive({
  selector: '[appFieldInput]',
  host: {
    class: 'saisie',
    '[id]': 'field.id',
    '[attr.aria-invalid]': 'field.error() ? true : null',
    '[attr.aria-describedby]': 'field.error() ? field.errorId : null',
  },
})
export class FieldInput {
  protected readonly field = inject(Field);
}
