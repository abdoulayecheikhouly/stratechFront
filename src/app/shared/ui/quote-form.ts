import { HttpClient } from '@angular/common/http';
import { Component, computed, ElementRef, inject, input, output, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { finalize } from 'rxjs';
import { fieldErrors, problemMessage } from '../../core/http/problem';
import { QuoteCreate } from '../../core/models/quote.model';
import { CartItem } from '../../core/services/quote-cart';
import { Field, FieldInput } from './field';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** Formulaire partagé par la page Contact (message libre) et la page Devis (produits choisis). */
@Component({
  selector: 'app-quote-form',
  imports: [ReactiveFormsModule, Field, FieldInput],
  template: `
    <form [formGroup]="form" (ngSubmit)="submit()" novalidate class="grid gap-6 sm:grid-cols-2">
      <app-field label="Nom" [control]="form.controls.customerName" requiredMessage="Indiquez votre nom." [serverError]="errors()['customerName']">
        <input appFieldInput formControlName="customerName" autocomplete="name" maxlength="120" />
      </app-field>
      <app-field label="Entreprise" [optional]="true" [control]="form.controls.company">
        <input appFieldInput formControlName="company" autocomplete="organization" maxlength="160" />
      </app-field>
      <app-field label="E-mail" [control]="form.controls.email" requiredMessage="Indiquez votre e-mail pour recevoir la réponse." [serverError]="errors()['email']">
        <input appFieldInput formControlName="email" type="email" autocomplete="email" maxlength="180" />
      </app-field>
      <app-field label="Téléphone" [optional]="true" [control]="form.controls.phone">
        <input appFieldInput formControlName="phone" type="tel" autocomplete="tel" maxlength="40" />
      </app-field>
      @if (!items().length) {
        <app-field class="sm:col-span-2" label="Domaine concerné" [optional]="true" [control]="form.controls.topic">
          <select appFieldInput formControlName="topic">
            <option value="">Choisir un domaine</option>
            @for (topic of topics; track topic) {
              <option>{{ topic }}</option>
            }
          </select>
        </app-field>
      }
      <app-field class="sm:col-span-2" [label]="items().length ? 'Précisions' : 'Votre besoin'" [optional]="!!items().length" [control]="form.controls.message" requiredMessage="Décrivez votre besoin en quelques mots." [serverError]="messageError()">
        <textarea appFieldInput formControlName="message" rows="5" maxlength="4000" placeholder="Le contexte, le nombre de postes ou de sites, vos délais…"></textarea>
      </app-field>
      <div class="sm:col-span-2">
        @if (failure()) {
          <p class="mb-5 border-l-4 border-erreur pl-4" role="alert">{{ failure() }}</p>
        }
        <button class="bouton bouton-cuivre" [disabled]="sending()">{{ sending() ? 'Envoi en cours…' : 'Envoyer la demande' }}</button>
        <p class="mt-4 text-sm text-gris">Vos informations servent uniquement à traiter votre demande.</p>
      </div>
    </form>
  `,
})
export class QuoteForm {
  readonly items = input<CartItem[]>([]);
  readonly sent = output<string>();

  private readonly http = inject(HttpClient);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  protected readonly form = inject(NonNullableFormBuilder).group({
    customerName: ['', Validators.required],
    company: [''],
    email: ['', [Validators.required, Validators.pattern(EMAIL)]],
    phone: [''],
    topic: [''],
    message: [''],
  });

  protected readonly topics = ['Infrastructure et réseau', 'Logiciels et développement', 'Équipements', 'Support et maintenance', 'Conseil et formation', 'Autre'];
  protected readonly sending = signal(false);
  protected readonly failure = signal('');
  protected readonly errors = signal<Record<string, string>>({});
  private readonly messageMissing = signal(false);
  protected readonly messageError = computed(() =>
    this.messageMissing() && !this.items().length ? 'Décrivez votre besoin en quelques mots.' : this.errors()['message'],
  );

  constructor() {
    this.form.controls.message.valueChanges.subscribe(() => this.messageMissing.set(false));
  }

  protected submit(): void {
    if (this.sending()) {
      return;
    }
    this.errors.set({});
    this.failure.set('');
    this.form.markAllAsTouched();
    const value = this.form.getRawValue();
    this.messageMissing.set(!this.items().length && !value.message.trim());

    if (this.form.invalid || this.messageMissing()) {
      setTimeout(() => this.host.nativeElement.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus());
      return;
    }

    const body: QuoteCreate = {
      ...value,
      items: this.items().map(({ productId, quantity }) => ({ productId, quantity })),
    };
    this.sending.set(true);
    this.http
      .post<{ number: string }>('/api/v1/quotes', body)
      .pipe(finalize(() => this.sending.set(false)))
      .subscribe({
        next: ({ number }) => {
          this.form.reset();
          this.sent.emit(number);
        },
        error: (error) => {
          this.errors.set(fieldErrors(error));
          this.failure.set(problemMessage(error));
        },
      });
  }
}
