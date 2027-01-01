import { TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it } from 'vitest';
import { ProductSummary } from '../models/catalog.model';
import { QuoteCart } from './quote-cart';

const product = (id: number): ProductSummary => ({
  id,
  name: `Produit ${id}`,
  slug: `produit-${id}`,
  reference: null,
  categoryName: 'Réseaux',
  categorySlug: 'reseaux',
  availability: 'IN_STOCK',
  status: 'PUBLISHED',
  price: null,
  icon: 'colis',
  image: null,
});

describe('QuoteCart', () => {
  let cart: QuoteCart;

  beforeEach(() => {
    localStorage.clear();
    cart = TestBed.inject(QuoteCart);
  });

  it('additionne les quantités d’un même produit', () => {
    cart.add(product(1));
    cart.add(product(1), 2);
    cart.add(product(2));
    expect(cart.items().length).toBe(2);
    expect(cart.count()).toBe(4);
  });

  it('refuse une quantité nulle, négative ou illisible', () => {
    cart.add(product(1));
    for (const value of [0, -3, Number.NaN]) {
      cart.setQuantity(1, value);
      expect(cart.items()[0].quantity).toBe(1);
    }
  });

  it('conserve la sélection dans le navigateur', () => {
    cart.add(product(1));
    TestBed.tick();
    expect(JSON.parse(localStorage.getItem('stratech.devis')!)).toHaveLength(1);
  });
});
