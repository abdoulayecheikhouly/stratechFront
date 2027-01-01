import { HttpClient } from '@angular/common/http';
import { inject, Injectable, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { CurrentUser, Role } from '../models/user.model';

/** La session vit dans un cookie HttpOnly : ici, on ne garde que l'identité affichée. */
@Injectable({ providedIn: 'root' })
export class Session {
  private readonly http = inject(HttpClient);
  private readonly current = signal<CurrentUser | null>(null);

  readonly user = this.current.asReadonly();

  async load(): Promise<CurrentUser | null> {
    if (!this.current()) {
      const user = await firstValueFrom(this.http.get<CurrentUser | null>('/api/v1/auth/me')).catch(() => null);
      this.current.set(user);
    }
    return this.current();
  }

  async login(email: string, password: string, activation?: { activationCode: string; newPassword: string }): Promise<boolean> {
    const response = await firstValueFrom(this.http.post<CurrentUser | { passwordChangeRequired: true }>(
      '/api/v1/auth/login', { email, password, ...activation },
    ));
    if ('passwordChangeRequired' in response) {
      this.clear();
      return false;
    }
    this.current.set(response);
    return true;
  }

  async logout(): Promise<void> {
    await firstValueFrom(this.http.post('/api/v1/auth/logout', null));
    this.clear();
  }

  clear(): void {
    this.current.set(null);
  }

  hasRole(...roles: Role[]): boolean {
    const user = this.current();
    return !!user && roles.includes(user.role);
  }
}
