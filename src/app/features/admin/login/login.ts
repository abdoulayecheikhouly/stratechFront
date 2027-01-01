import { Component, inject, input, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { problemMessage } from '../../../core/http/problem';
import { Session } from '../../../core/services/session';
import { Logo } from '../../../shared/brand/logo';
import { Roots } from '../../../shared/brand/roots';
import { Field, FieldInput } from '../../../shared/ui/field';

@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule, RouterLink, Logo, Roots, Field, FieldInput],
  template: `
    <div class="grid min-h-dvh lg:grid-cols-2">
      <div class="relative overflow-hidden bg-noir px-5 py-8 sm:px-8 lg:p-16">
        <a routerLink="/" aria-label="STRATECH, accueil"><app-logo /></a>
        <app-roots grow="load" class="absolute inset-y-0 right-0 hidden text-gris lg:block" />
      </div>
      <main class="flex flex-col justify-center px-5 py-16 sm:px-8 lg:px-24">
        <form class="w-full max-w-md space-y-6" [formGroup]="form" (ngSubmit)="submit()" novalidate>
          @if (activation()) {
            <h1 class="text-titre">Première connexion</h1>
            <p>Pour accéder à l’administration, entrez votre code d’activation et choisissez un mot de passe personnel de 12 caractères minimum.</p>
            <app-field label="Code d’activation" [control]="form.controls.code">
              <input appFieldInput formControlName="code" autocomplete="one-time-code" required />
            </app-field>
            <app-field label="Nouveau mot de passe" [control]="form.controls.next">
              <input appFieldInput [type]="visible() ? 'text' : 'password'" formControlName="next" autocomplete="new-password" required />
            </app-field>
            <app-field label="Confirmer le mot de passe" [control]="form.controls.confirm">
              <input appFieldInput [type]="visible() ? 'text' : 'password'" formControlName="confirm" autocomplete="new-password" required />
            </app-field>
            <button type="button" class="lien" (click)="reset()">Retour à la connexion</button>
          } @else {
          <div>
            <h1 class="text-titre">Administration</h1>
            <p class="mt-3 text-gris">Connectez-vous pour gérer le site.</p>
          </div>
          <app-field label="E-mail" [control]="form.controls.email" requiredMessage="Indiquez votre e-mail.">
            <input appFieldInput type="email" formControlName="email" autocomplete="username" />
          </app-field>
          <app-field label="Mot de passe" [control]="form.controls.password" requiredMessage="Indiquez votre mot de passe.">
            <input appFieldInput [type]="visible() ? 'text' : 'password'" formControlName="password" autocomplete="current-password" />
          </app-field>
          }
          <label class="flex min-h-11 items-center gap-3">
            <input type="checkbox" class="size-5 accent-acier" [checked]="visible()" (change)="visible.set(!visible())" />
            Afficher le mot de passe
          </label>
          @if (failure()) {
            <p class="border-l-4 border-erreur pl-4" role="alert">{{ failure() }}</p>
          }
          <button class="bouton bouton-cuivre w-full" [disabled]="sending()">{{ sending() ? 'Connexion…' : activation() ? 'Changer le mot de passe' : 'Se connecter' }}</button>
          <p class="text-sm text-gris">Mot de passe oublié ? Un administrateur peut vous en attribuer un nouveau dans les réglages.</p>
        </form>
      </main>
    </div>
  `,
})
export class Login {
  /** Page demandée avant la connexion (?retour=...). */
  readonly retour = input<string>();

  private readonly session = inject(Session);
  private readonly router = inject(Router);

  protected readonly form = inject(NonNullableFormBuilder).group({
    code: '', next: '', confirm: '',
    email: ['', Validators.required],
    password: ['', Validators.required],
  });
  protected readonly activation = signal(false);

  protected reset(): void {
    this.form.reset();
    this.activation.set(false);
    this.visible.set(false);
    this.failure.set('');
  }

  protected readonly visible = signal(false);
  protected readonly sending = signal(false);
  protected readonly failure = signal('');

  protected async submit(): Promise<void> {
    const { email, password, code, next, confirm } = this.form.getRawValue();
    if (this.activation() && (!code.trim() || next.length < 12 || next !== confirm)) {
      this.failure.set('Vérifiez le code, les 12 caractères minimum et la confirmation du mot de passe.');
      return;
    }
    this.form.markAllAsTouched();
    if (this.form.invalid || this.sending()) {
      return;
    }
    this.sending.set(true);
    this.failure.set('');
    try {
      const activated = await this.session.login(email, password,
        this.activation() ? { activationCode: code.trim(), newPassword: next } : undefined);
      if (!activated) {
        this.activation.set(true);
        this.visible.set(false);
        return;
      }
      this.form.reset();
      const target = this.retour();
      await this.router.navigateByUrl(target?.startsWith('/admin') ? target : '/admin');
    } catch (error) {
      this.failure.set(problemMessage(error));
    } finally {
      this.sending.set(false);
    }
  }
}
