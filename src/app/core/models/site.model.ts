export interface PageLink {
  title: string;
  slug: string;
  builtIn: boolean;
}

export interface Site {
  siteName: string;
  tagline: string;
  phone: string;
  email: string;
  address: string;
  openingHours: string;
  accentColor: string;
  secondaryColor: string;
  showPrices: boolean;
  seoTitle: string;
  seoDescription: string;
  maintenance: boolean;
  menu: PageLink[];
  footer: PageLink[];
}

export interface SiteSettings extends Omit<Site, 'menu' | 'footer'> {
  quoteEmail: string;
  quoteAcknowledgement: boolean;
}

export type PublicationStatus = 'DRAFT' | 'PUBLISHED';
export type PagePlacement = 'MENU' | 'FOOTER' | 'HIDDEN';

export interface SitePage {
  id: number;
  title: string;
  slug: string;
  content: string;
  placement: PagePlacement;
  status: PublicationStatus;
  builtIn: boolean;
  position: number;
}
