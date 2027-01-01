import { Component } from '@angular/core';
import { Roots } from '../../shared/brand/roots';
import { ContactBand } from '../../shared/ui/contact-band';
import { PageBanner } from '../../shared/ui/page-banner';
import { ServiceList } from '../../shared/ui/service-list';

@Component({
  selector: 'app-solutions',
  imports: [PageBanner, ServiceList, ContactBand, Roots],
  template: `
    <app-page-banner title="Des solutions qui couvrent tout votre système" intro="De l’infrastructure au poste de travail, chaque service s’appuie sur les autres." />

    @for (group of groups; track group.id) {
      <section [id]="group.id" class="grid lg:grid-cols-[minmax(0,36%)_1fr]">
        <div class="relative min-h-64 overflow-hidden px-5 py-14 sm:px-8 lg:py-18 lg:pl-20" [class]="group.tone">
          <app-roots class="absolute top-[32%] -right-16 h-[36rem] opacity-80 lg:right-[-7rem]" [class]="group.rootsTone" />
          <h2 class="relative text-titre">{{ group.title }}</h2>
          <p class="relative mt-4 max-w-64">{{ group.text }}</p>
        </div>
        <app-service-list class="px-5 pt-2 pb-8 sm:px-8 lg:py-14 lg:pr-20 lg:pl-15" [items]="group.items" />
      </section>
    }

    <section class="bg-gris-clair">
      <div class="conteneur grid gap-4 py-16 lg:grid-cols-[1fr_2fr]">
        <h2 class="text-xl">Autres activités</h2>
        <p class="max-w-3xl">
          STRATECH intervient aussi dans l’import-export, le négoce et la distribution, la location de véhicules et le
          transport de conteneurs.
        </p>
      </div>
    </section>

    <app-contact-band />
  `,
})
export class Solutions {
  protected readonly groups = [
    {
      id: 'infrastructure',
      title: 'Infrastructure',
      text: 'La base qui relie et protège vos équipes.',
      tone: 'bg-acier text-white',
      rootsTone: 'text-cuivre',
      items: [
        { name: 'Ingénierie informatique', text: 'Étude, analyse, équipement et installation de vos systèmes.' },
        { name: 'Sécurité et réseaux', text: 'Conception du réseau, contrôle des accès et protection des données.' },
        { name: 'Support et maintenance', text: 'Assistance, entretien du parc et amélioration des systèmes en place.' },
      ],
    },
    {
      id: 'logiciels',
      title: 'Logiciels',
      text: 'Les outils qui font circuler l’information.',
      tone: 'bg-noir text-white',
      rootsTone: 'text-gris',
      items: [
        { name: 'Développement web et applicatif', text: 'Sites, mini-sites mobiles, applications et jeux en ligne.' },
        { name: 'Intégration d’ERP', text: 'Déploiement et gestion de votre outil de gestion intégré.' },
        { name: 'Gestion électronique de documents', text: 'Numérisation, classement et accès simplifié à vos dossiers.' },
      ],
    },
    {
      id: 'equipements',
      title: 'Équipements',
      text: 'Le matériel choisi, livré et mis en service.',
      tone: 'bg-cuivre text-noir',
      rootsTone: 'text-noir',
      items: [
        { name: 'Informatique et bureautique', text: 'Ordinateurs, accessoires, logiciels et matériel multimédia.' },
        { name: 'Télésurveillance et accès', text: 'Vidéosurveillance, sécurité réseau et contrôle des entrées.' },
        { name: 'Matériel de conférence', text: 'Équipement des salles de réunion et de présentation.' },
      ],
    },
    {
      id: 'conseil',
      title: 'Conseil et formation',
      text: 'Une direction claire avant chaque projet.',
      tone: 'bg-acier text-white',
      rootsTone: 'text-gris',
      items: [
        { name: 'Organisation et système d’information', text: 'Conseil, stratégie et management de vos projets numériques.' },
        { name: 'Formation', text: 'Montée en compétence en informatique, bureautique et multimédia.' },
        { name: 'Communication et marketing', text: 'Supports pour les médias, promotion et publicité.' },
      ],
    },
  ];
}
