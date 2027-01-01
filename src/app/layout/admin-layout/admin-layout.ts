import { BreakpointObserver } from '@angular/cdk/layout';
import { Component, computed, inject, viewChild } from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { MatSidenav, MatSidenavModule } from '@angular/material/sidenav';
import { NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { filter, map } from 'rxjs';
import { Role } from '../../core/models/user.model';
import { Notify } from '../../core/services/notify';
import { Session } from '../../core/services/session';
import { Logo } from '../../shared/brand/logo';
import { Icon, IconName } from '../../shared/ui/icon';

interface Entry {
  label: string;
  path: string;
  icon: IconName;
  roles: Role[];
}

const ENTRIES: Entry[] = [
  { label: 'Tableau de bord', path: '/admin', icon: 'tableau', roles: ['ADMIN', 'EDITOR', 'SALES'] },
  { label: 'Produits', path: '/admin/produits', icon: 'colis', roles: ['ADMIN', 'EDITOR'] },
  { label: 'Catégories', path: '/admin/categories', icon: 'dossier', roles: ['ADMIN', 'EDITOR'] },
  { label: 'Demandes de devis', path: '/admin/devis', icon: 'demande', roles: ['ADMIN', 'SALES'] },
  { label: 'Pages du site', path: '/admin/pages', icon: 'page', roles: ['ADMIN', 'EDITOR'] },
  { label: 'Réglages', path: '/admin/reglages', icon: 'reglages', roles: ['ADMIN'] },
];

@Component({
  selector: 'app-admin-layout',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, MatSidenavModule, Logo, Icon],
  template: `
    <mat-sidenav-container class="h-dvh">
      <mat-sidenav #nav [mode]="wide() ? 'side' : 'over'" [opened]="wide()" class="w-64">
        <div class="flex min-h-full flex-col bg-noir px-4 py-7 text-white">
          <div class="px-3 pb-7">
            <a routerLink="/admin" aria-label="Administration STRATECH"><app-logo /></a>
            <p class="mt-3 text-sm text-gris-nuit">Administration</p>
          </div>
          <nav aria-label="Administration" class="flex flex-col gap-1">
            @for (entry of entries(); track entry.path) {
              <a
                class="flex min-h-11 items-center gap-3 rounded px-3 text-sm font-semibold hover:bg-noir-2"
                [routerLink]="entry.path"
                routerLinkActive="!bg-cuivre text-noir"
                ariaCurrentWhenActive="page"
                [routerLinkActiveOptions]="{ exact: entry.path === '/admin' }"
              >
                <app-icon [name]="entry.icon" />{{ entry.label }}
              </a>
            }
          </nav>
          <div class="mt-auto px-3 pt-10 text-sm text-gris-nuit">
            <p class="text-white">{{ session.user()?.fullName }}</p>
            <a class="block py-2 hover:text-white" routerLink="/">Voir le site</a>
            <button type="button" class="py-2 hover:text-white" (click)="logout()">Se déconnecter</button>
          </div>
        </div>
      </mat-sidenav>
      <mat-sidenav-content class="!bg-gris-clair">
        @if (!wide()) {
          <div class="sticky top-0 z-10 flex h-14 items-center bg-noir px-2 text-white">
            <button type="button" class="flex min-h-11 items-center gap-3 px-3 font-semibold" (click)="nav.toggle()"><app-icon name="menu" />Menu</button>
          </div>
        }
        <main class="mx-auto max-w-6xl px-5 py-8 lg:px-10 lg:py-10">
          <router-outlet />
        </main>
      </mat-sidenav-content>
    </mat-sidenav-container>
  `,
})
export class AdminLayout {
  protected readonly session = inject(Session);
  private readonly router = inject(Router);
  private readonly notify = inject(Notify);
  private readonly sidenav = viewChild.required(MatSidenav);

  protected readonly wide = toSignal(
    inject(BreakpointObserver)
      .observe('(min-width: 1024px)')
      .pipe(map((state) => state.matches)),
    { requireSync: true },
  );
  protected readonly entries = computed(() => {
    const role = this.session.user()?.role;
    return ENTRIES.filter((entry) => role && entry.roles.includes(role));
  });

  constructor() {
    this.router.events
      .pipe(filter((event) => event instanceof NavigationEnd), takeUntilDestroyed())
      .subscribe(() => {
        if (!this.wide()) {
          void this.sidenav().close();
        }
      });
  }

  protected async logout(): Promise<void> {
    try {
      await this.session.logout();
      await this.router.navigate(['/admin/connexion']);
    } catch (error) {
      this.notify.error(error);
    }
  }
}
