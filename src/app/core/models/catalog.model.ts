import { PublicationStatus } from './site.model';

export type Availability = 'IN_STOCK' | 'ON_ORDER';

export interface Category {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  parentId: number | null;
  position: number;
  published: boolean;
  productCount: number;
}

export interface ProductSummary {
  id: number;
  name: string;
  slug: string;
  reference: string | null;
  categoryName: string;
  categorySlug: string;
  availability: Availability;
  status: PublicationStatus;
  price: number | null;
  icon: string;
  image: string | null;
}

export interface ProductSpec {
  label: string;
  value: string;
}

export interface ProductDetail extends Omit<ProductSummary, 'image'> {
  description: string;
  categoryId: number;
  images: string[];
  specs: ProductSpec[];
  related: ProductSummary[];
}

export interface Paged<T> {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
}

export const AVAILABILITY_LABELS: Record<Availability, string> = {
  IN_STOCK: 'En stock',
  ON_ORDER: 'Sur commande',
};
