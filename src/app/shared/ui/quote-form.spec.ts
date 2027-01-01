import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it } from 'vitest';
import { QuoteForm } from './quote-form';

describe('QuoteForm', () => {
  let fixture: ComponentFixture<QuoteForm>;
  let element: HTMLElement;
  let http: HttpTestingController;

  const fill = (name: string, value: string) => {
    const field = element.querySelector<HTMLInputElement>(`[formControlName="${name}"]`)!;
    field.value = value;
    field.dispatchEvent(new Event('input'));
  };
  const send = async () => {
    element.querySelector('form')!.dispatchEvent(new Event('submit'));
    await fixture.whenStable();
  };

  beforeEach(async () => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    fixture = TestBed.createComponent(QuoteForm);
    element = fixture.nativeElement;
    http = TestBed.inject(HttpTestingController);
    await fixture.whenStable();
  });

  it('explique ce qui manque sans rien envoyer', async () => {
    await send();
    expect(element.textContent).toContain('Indiquez votre nom.');
    expect(element.textContent).toContain('Décrivez votre besoin en quelques mots.');
    http.expectNone('/api/v1/quotes');
  });

  it('garde la saisie et affiche la raison quand le serveur refuse', async () => {
    fill('customerName', 'Client A');
    fill('email', 'client@exemple.test');
    fill('message', 'Deux sites à relier');
    await send();
    http
      .expectOne('/api/v1/quotes')
      .flush({ detail: 'Certains champs sont à corriger.' }, { status: 400, statusText: 'Bad Request' });
    await fixture.whenStable();
    expect(element.textContent).toContain('Certains champs sont à corriger.');
    expect(element.querySelector<HTMLInputElement>('[formControlName="customerName"]')!.value).toBe('Client A');
  });
});
