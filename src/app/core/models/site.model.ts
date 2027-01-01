export interface PageLink {
  title: string;
  slug: string;
  builtIn: boolean;
}

export interface HomeCard {
  title: string;
  text: string;
  /** Sans image, le bloc affiche le motif de racines. */
  image: string | null;
  categoryId: number | null;
  categorySlug?: string | null;
}

export interface HomeSection {
  title: string;
  cards: HomeCard[];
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
  home: HomeSection;
}

export interface SiteSettings extends Omit<Site, 'menu' | 'footer' | 'home'> {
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
