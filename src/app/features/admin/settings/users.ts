import { HttpClient, httpResource } from '@angular/common/http';
import { Component, computed, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { firstValueFrom } from 'rxjs';
import { AdminUser, Role, ROLE_LABELS } from '../../../core/models/user.model';
import { Notify } from '../../../core/services/notify';
import { Badge } from '../../../shared/ui/badge';
import { LoadError } from '../../../shared/ui/load-error';

const RIGHTS: Record<Role, string> = { ADMIN: 'Tout le site', EDITOR: 'Produits, catégories et pages', SALES: 'Demandes de devis' };

@Component({
  selector: 'app-users',
  imports: [ReactiveFormsModule, MatFormFieldModule, MatInputModule, MatSelectModule, MatSlideToggleModule, Badge, LoadError],
  template: `
    <section class="panneau" aria-labelledby="comptes">
      <h2 id="comptes" class="text-xl">Accès administrateur</h2>
      @if (users.error()) {
        <app-load-error class="mt-4 block" [error]="users.error()" (retry)="users.reload()" />
      }
      <div class="mt-4 overflow-x-auto">
        <table class="tableau">
          <thead><tr><th>Utilisateur</th><th>Rôle</th><th>Droits</th><th>Accès</th><th><span class="sr-only">Actions</span></th></tr></thead>
          <tbody>
            @for (user of list(); track user.id) {
              <tr>
                <td data-label="Utilisateur" class="titre"><div><span class="font-semibold">{{ user.fullName }}</span><br /><span class="text-gris">{{ user.email }}</span></div></td>
                <td data-label="Rôle">{{ roles[user.role] }}</td>
                <td data-label="Droits">{{ rights[user.role] }}</td>
                <td data-label="Accès"><app-badge [tone]="user.enabled ? 'acier' : 'gris'">{{ user.enabled ? 'Actif' : 'Désactivé' }}</app-badge></td>
                <td class="text-right"><button type="button" class="lien" [attr.aria-label]="'Modifier ' + user.fullName" (click)="edit(user)">Modifier</button></td>
              </tr>
            }
          </tbody>
        </table>
      </div>

      @if (editing()) {
        <form class="mt-6 grid gap-5 border-t border-trait pt-6 sm:grid-cols-2" [formGroup]="form" (ngSubmit)="save()" novalidate>
          <h3 class="text-lg sm:col-span-2">{{ selected() ? 'Modifier le compte' : 'Nouveau compte' }}</h3>
          <mat-form-field><mat-label>Nom</mat-label><input matInput formControlName="fullName" autocomplete="off" required /><mat-error>Indiquez le nom.</mat-error></mat-form-field>
          <mat-form-field><mat-label>E-mail</mat-label><input matInput type="email" formControlName="email" autocomplete="off" required /><mat-error>Indiquez un e-mail complet.</mat-error></mat-form-field>
          <mat-form-field>
            <mat-label>Rôle</mat-label>
            <mat-select formControlName="role">
              @for (role of roleList; track role[0]) {
                <mat-option [value]="role[0]">{{ role[1] }}</mat-option>
              }
            </mat-select>
          </mat-form-field>
          <mat-form-field>
            <mat-label>{{ selected() ? 'Nouveau mot de passe' : 'Mot de passe' }}</mat-label>
            <input matInput type="password" formControlName="password" autocomplete="new-password" />
            <mat-hint>{{ selected() ? 'Vide : inchangé' : '12 caractères au minimum' }}</mat-hint>
            <mat-error>Choisissez un mot de passe de 12 à 72 caractères.</mat-error>
          </mat-form-field>
          <mat-slide-toggle class="sm:col-span-2" formControlName="enabled">Autoriser la connexion</mat-slide-toggle>
          <div class="flex items-center gap-5 sm:col-span-2">
            <button class="bouton bouton-cuivre" [disabled]="saving()">Enregistrer le compte</button>
            <button type="button" class="lien" (click)="editing.set(false)">Fermer</button>
          </div>
        </form>
      } @else {
        <button type="button" class="lien mt-4 min-h-11 text-sm" (click)="edit(null)">Ajouter un compte</button>
      }
    </section>
  `,
})
export class Users {
  private readonly http = inject(HttpClient);
  private readonly notify = inject(Notify);

  protected readonly users = httpResource<AdminUser[]>(() => '/api/v1/admin/users');
  protected readonly list = computed(() => (this.users.hasValue() ? this.users.value() : []));
  protected readonly selected = signal<AdminUser | null>(null);
  protected readonly editing = signal(false);
  protected readonly saving = signal(false);
  protected readonly roles = ROLE_LABELS;
  protected readonly rights = RIGHTS;
  protected readonly roleList = Object.entries(ROLE_LABELS);

  protected readonly form = inject(NonNullableFormBuilder).group({
    fullName: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    role: ['EDITOR' as Role],
    enabled: [true],
    password: ['', [Validators.minLength(12), Validators.maxLength(72)]],
  });

  protected edit(user: AdminUser | null): void {
    this.selected.set(user);
    this.form.reset(user ? { fullName: user.fullName, email: user.email, role: user.role, enabled: user.enabled } : {});
    this.editing.set(true);
  }

  protected async save(): Promise<void> {
    const user = this.selected();
    const { password } = this.form.controls;
    if (!user && !password.value) {
      password.setErrors({ required: true });
    }
    this.form.markAllAsTouched();
    if (this.form.invalid) {
      return;
    }
    const body = { ...this.form.getRawValue(), password: password.value || null };
    this.saving.set(true);
    try {
      await firstValueFrom(
        user ? this.http.put(`/api/v1/admin/users/${user.id}`, body) : this.http.post('/api/v1/admin/users', body),
      );
      this.notify.done('Compte enregistré.');
      this.editing.set(false);
      this.users.reload();
    } catch (error) {
      this.notify.error(error);
    } finally {
      this.saving.set(false);
    }
  }
}
