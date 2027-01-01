import { effect, inject, Injectable, signal } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { RouterStateSnapshot, TitleStrategy } from '@angular/router';
import { SiteInfo } from './site-info';

@Injectable({ providedIn: 'root' })
export class SiteTitleStrategy extends TitleStrategy {
  private readonly title = inject(Title);
  private readonly info = inject(SiteInfo);
  private readonly pageTitle = signal<string | undefined>(undefined);

  constructor() {
    super();
    effect(() => {
      const { siteName, seoTitle } = this.info.site();
      const page = this.pageTitle();
      this.title.setTitle(page ? `${page} | ${siteName}` : seoTitle);
    });
  }

  override updateTitle(snapshot: RouterStateSnapshot): void {
    this.pageTitle.set(this.buildTitle(snapshot));
  }

  /** Pour les pages dont le titre dépend des données chargées. */
  set(title: string): void {
    this.pageTitle.set(title);
  }
}
