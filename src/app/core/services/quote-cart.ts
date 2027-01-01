import { computed, effect, Injectable, signal } from '@angular/core';
import { ProductDetail, ProductSummary } from '../models/catalog.model';

export interface CartItem {
  productId: number;
  name: string;
  slug: string;
  categoryName: string;
  icon: string;
  image: string | null;
  quantity: number;
}

const STORAGE_KEY = 'stratech.devis';
const MAX_QUANTITY = 9999;

/** Sélection de produits, conservée dans le navigateur jusqu'à l'envoi de la demande. */
@Injectable({ providedIn: 'root' })
export class QuoteCart {
  private readonly lines = signal<CartItem[]>(read());

  readonly items = this.lines.asReadonly();
  readonly count = computed(() => this.lines().reduce((total, item) => total + item.quantity, 0));

  constructor() {
    effect(() => write(this.lines()));
  }

  add(product: ProductSummary | ProductDetail, quantity = 1): void {
    const existing = this.lines().find((item) => item.productId === product.id);
    if (existing) {
      this.setQuantity(product.id, existing.quantity + quantity);
      return;
    }
    const image = 'images' in product ? (product.images[0] ?? null) : product.image;
    this.lines.update((items) => [
      ...items,
      {
        productId: product.id,
        name: product.name,
        slug: product.slug,
        categoryName: product.categoryName,
        icon: product.icon,
        image,
        quantity,
      },
    ]);
  }

  setQuantity(productId: number, quantity: number): void {
    const value = Math.min(Math.max(Math.round(quantity) || 1, 1), MAX_QUANTITY);
    this.lines.update((items) =>
      items.map((item) => (item.productId === productId ? { ...item, quantity: value } : item)),
    );
  }

  remove(productId: number): void {
    this.lines.update((items) => items.filter((item) => item.productId !== productId));
  }

  restore(items: CartItem[]): void {
    this.lines.set(items);
  }

  clear(): void {
    this.lines.set([]);
  }
}

function read(): CartItem[] {
  try {
    const stored: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]');
    return Array.isArray(stored) ? stored : [];
  } catch {
    return [];
  }
}

function write(items: CartItem[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch {
    // Stockage indisponible (navigation privée) : la sélection reste en mémoire.
  }
}
