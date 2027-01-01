import { Component, signal } from '@angular/core';
import { Roots } from '../../shared/brand/roots';
import { ContactBand } from '../../shared/ui/contact-band';
import { PageBanner } from '../../shared/ui/page-banner';
import { canRender3d } from '../../shared/three/can-render-3d';
import { ServiceList } from '../../shared/ui/service-list';
import { LayersStage } from './layers-stage';

@Component({
  selector: 'app-solutions',
  imports: [PageBanner, ServiceList, ContactBand, Roots, LayersStage],
  templateUrl: './solutions.html',
})
export class Solutions {
  /** La pile en 3D demande la place d'un grand écran ; sinon, les panneaux colorés restent affichés. */
  protected readonly in3d = signal(matchMedia('(min-width: 1024px)').matches && canRender3d());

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
