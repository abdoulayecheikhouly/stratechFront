/**
 * API simulée en mémoire, pour travailler sur le frontend sans Java ni PostgreSQL.
 * Elle suit le contrat du backend, sans ses contrôles de sécurité : ne jamais l'exposer en ligne.
 *
 *   npm run mock     puis     npm start
 *   Connexion : admin@exemple.test, avec n'importe quel mot de passe
 */
import { createServer } from 'node:http';

const PORT = Number(process.env.PORT ?? 8080);
let nextId = 100;
let signedIn = false;
let quoteNumber = 2;

const categories = [
  ['Ordinateurs et accessoires', 'ordinateurs-et-accessoires'],
  ['Logiciels', 'logiciels'],
  ['Bureautique et multimédia', 'bureautique-et-multimedia'],
  ['Réseaux et serveurs', 'reseaux-et-serveurs'],
  ['Télésurveillance', 'telesurveillance'],
  ['Contrôle d’accès', 'controle-d-acces'],
  ['Matériel de conférence', 'materiel-de-conference'],
].map(([name, slug], index) => ({ id: index + 1, name, slug, description: '', parentId: null, position: index + 1, published: true }));

const products = [
  ['Ordinateur portable 14 pouces', 1, 'IN_STOCK', 'portable'],
  ['Écran 24 pouces', 1, 'IN_STOCK', 'ecran'],
  ['Imprimante multifonction', 3, 'IN_STOCK', 'imprimante'],
  ['Commutateur réseau 24 ports', 4, 'IN_STOCK', 'commutateur'],
  ['Serveur d’entreprise', 4, 'ON_ORDER', 'serveur'],
  ['Caméra de surveillance extérieure', 5, 'ON_ORDER', 'camera'],
  ['Lecteur de badge', 6, 'ON_ORDER', 'lecteur'],
  ['Vidéoprojecteur', 7, 'IN_STOCK', 'projecteur'],
  ['Microphone de conférence', 7, 'IN_STOCK', 'micro'],
  ['Logiciel de gestion', 2, 'ON_ORDER', 'logiciel', 'DRAFT'],
].map(([name, categoryId, availability, icon, status = 'PUBLISHED'], index) => ({
  id: index + 1,
  name,
  slug: slugOf(name),
  reference: null,
  description: 'Description d’exemple. Nos techniciens configurent et installent ce matériel chez vous.',
  categoryId,
  availability,
  status,
  price: null,
  icon,
  images: [],
  specs: icon === 'commutateur' ? [{ label: 'Ports', value: '24 ports' }, { label: 'Installation', value: 'Proposée sur devis' }] : [],
}));

const pages = [
  ['Accueil', 'accueil', 'MENU', true],
  ['Solutions', 'solutions', 'MENU', true],
  ['Produits', 'produits', 'MENU', true],
  ['Entreprise', 'entreprise', 'MENU', true],
  ['Mentions légales', 'mentions-legales', 'FOOTER', false],
  ['Politique de confidentialité', 'confidentialite', 'FOOTER', false],
].map(([title, slug, placement, builtIn], index) => ({
  id: index + 1, title, slug, content: '', placement, status: builtIn ? 'PUBLISHED' : 'DRAFT', builtIn, position: index + 1,
}));

let settings = {
  siteName: 'STRATECH', tagline: 'Rooted in connectivity', phone: '+221 76 284 72 45', email: 'contact@stratech.com', address: '', openingHours: '',
  accentColor: '#DB9A55', secondaryColor: '#2C4C5D', quoteEmail: '', quoteAcknowledgement: true, showPrices: false,
  seoTitle: 'STRATECH : réseaux, logiciels et équipements',
  seoDescription: 'STRATECH conçoit, installe et maintient les systèmes qui relient votre entreprise.', maintenance: false,
};

let home = {
  title: 'Le matériel, fourni et installé',
  cards: [
    { title: 'Informatique et bureautique', text: 'Ordinateurs, accessoires, logiciels et équipements multimédia.', image: '/accueil/informatique.webp', categoryId: 1 },
    { title: 'Télésurveillance et contrôle d’accès', text: 'Caméras, sécurité réseau et gestion des entrées.', image: '/accueil/telesurveillance.webp', categoryId: 5 },
    { title: 'Matériel de conférence', text: 'Équipement des salles de réunion et de présentation.', image: '/accueil/conference.webp', categoryId: 7 },
  ],
};
const homeView = () => ({ ...home, cards: home.cards.map((card) => ({ ...card, categorySlug: categories.find((item) => item.id === card.categoryId && item.published)?.slug ?? null })) });

const users = [{ id: 1, fullName: 'Administrateur principal', email: 'admin@exemple.test', role: 'ADMIN', enabled: true }];

const quotes = [
  { id: 1, number: 'DEV-00001', customerName: 'Client A', company: 'Entreprise A', email: 'client@exemple.test', phone: '', topic: '', message: 'Installation souhaitée sur deux sites.', status: 'NEW', internalNote: '', createdAt: new Date().toISOString(), items: [{ productName: 'Commutateur réseau 24 ports', quantity: 2 }, { productName: 'Serveur d’entreprise', quantity: 1 }] },
  { id: 2, number: 'DEV-00002', customerName: 'Client B', company: '', email: 'client-b@exemple.test', phone: '', topic: 'Support et maintenance', message: 'Nous cherchons un contrat de maintenance pour 20 postes.', status: 'IN_PROGRESS', internalNote: '', createdAt: new Date(Date.now() - 864e5).toISOString(), items: [] },
];

function slugOf(text) {
  return text.normalize('NFD').replace(/\p{M}+/gu, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

const category = (id) => categories.find((item) => item.id === id);
const withCount = (item) => ({ ...item, productCount: products.filter((product) => product.categoryId === item.id).length });
const summary = (product, prices = true) => {
  const { images, description, specs, categoryId, ...rest } = product;
  const { name: categoryName, slug: categorySlug } = category(categoryId);
  return { ...rest, price: prices ? product.price : null, categoryName, categorySlug, image: images[0] ?? null };
};
const detail = (product, related = [], prices = true) => {
  const { name: categoryName, slug: categorySlug } = category(product.categoryId);
  return { ...product, price: prices ? product.price : null, categoryName, categorySlug, related: related.map((item) => summary(item, prices)) };
};
const paged = (items, params, defaultSize, map = (item) => item) => {
  const size = Number(params.get('size') ?? defaultSize);
  const page = Number(params.get('page') ?? 0);
  return { content: items.slice(page * size, (page + 1) * size).map(map), page, size, totalElements: items.length, totalPages: Math.ceil(items.length / size) };
};
const searchProducts = (params) => {
  const term = (params.get('q') ?? '').toLowerCase();
  return products
    .filter((item) => item.name.toLowerCase().includes(term))
    .filter((item) => !params.get('category') || category(item.categoryId).slug === params.get('category'))
    .filter((item) => !params.get('availability') || item.availability === params.get('availability'))
    .filter((item) => !params.get('status') || item.status === params.get('status'))
    .sort((a, b) => (params.get('sort') === 'NEWEST' ? b.id - a.id : a.name.localeCompare(b.name, 'fr')));
};

class Problem extends Error {
  constructor(status, detail, errors) {
    super(detail);
    Object.assign(this, { status, body: { status, detail, errors } });
  }
}
const found = (item) => {
  if (!item) throw new Problem(404, 'Cet élément n’existe pas.');
  return item;
};

/** Création, modification et suppression d'une liste en mémoire. */
function crud(list, method, id, body, view = (item) => item) {
  if (method === 'POST') {
    const item = { id: nextId++, ...body, slug: body.slug || slugOf(body.name ?? body.title ?? '') };
    list.push(item);
    return view(item);
  }
  const item = found(list.find((entry) => entry.id === id));
  if (method === 'GET') return view(item);
  if (method === 'DELETE') return void list.splice(list.indexOf(item), 1);
  return view(Object.assign(item, body, { slug: body.slug || item.slug }));
}

function route(method, url, body) {
  const path = url.pathname.replace('/api/v1', '');
  const params = url.searchParams;
  const published = (item) => item.status === 'PUBLISHED';
  const links = (placement) => pages.filter((page) => page.placement === placement && published(page)).map(({ title, slug, builtIn }) => ({ title, slug, builtIn }));

  if (path === '/site') {
    const { quoteEmail, quoteAcknowledgement, ...visible } = settings;
    return { ...visible, menu: links('MENU'), footer: links('FOOTER'), home: homeView() };
  }
  if (path === '/categories') return categories.filter((item) => item.published).map(withCount);
  if (path === '/products') return paged(searchProducts(params).filter(published), params, 9, (item) => summary(item, settings.showPrices));
  if (path.startsWith('/products/')) {
    const product = found(products.find((item) => item.slug === decodeURIComponent(path.slice(10)) && published(item)));
    const related = products.filter((item) => item.categoryId === product.categoryId && item.id !== product.id && published(item)).slice(0, 4);
    return detail(product, related, settings.showPrices);
  }
  if (path.startsWith('/pages/')) return found(pages.find((page) => page.slug === path.slice(7) && published(page) && !page.builtIn));
  if (path === '/quotes' && method === 'POST') {
    const errors = {};
    if (!body.customerName?.trim()) errors.customerName = 'Indiquez votre nom.';
    if (!body.email?.includes('@')) errors.email = 'Indiquez votre e-mail.';
    if (Object.keys(errors).length) throw new Problem(400, 'Certains champs sont à corriger.', errors);
    const number = `DEV-${String(++quoteNumber).padStart(5, '0')}`;
    const items = body.items.map(({ productId, quantity }) => ({ productName: found(products.find((item) => item.id === productId)).name, quantity }));
    quotes.unshift({ ...body, id: nextId++, number, status: 'NEW', internalNote: '', createdAt: new Date().toISOString(), items });
    return { number };
  }

  if (path === '/auth/login') {
    if (body.email !== users[0].email) throw new Problem(401, 'E-mail ou mot de passe incorrect.');
    signedIn = true;
    return users[0];
  }
  if (path === '/auth/logout') return void (signedIn = false);
  if (path === '/auth/me') return signedIn ? users[0] : undefined;

  if (!path.startsWith('/admin/')) throw new Problem(404, 'Adresse inconnue.');
  if (!signedIn) throw new Problem(401, 'Connectez-vous.');
  const [, , resource, id] = path.split('/');
  const list = { categories, products, pages, users }[resource];

  if (resource === 'dashboard') return { newQuotes: quotes.filter((quote) => quote.status === 'NEW').length, quotesInProgress: quotes.filter((quote) => quote.status === 'IN_PROGRESS').length, products: products.length, categories: categories.length };
  if (resource === 'settings' && id === 'home') {
    if (method === 'PUT') home = body;
    return homeView();
  }
  if (resource === 'settings') return method === 'PUT' ? (settings = { ...settings, ...body }) : settings;
  if (resource === 'quotes') {
    if (method === 'PUT') return Object.assign(found(quotes.find((quote) => quote.id === Number(id))), body);
    const term = (params.get('q') ?? '').toLowerCase();
    return paged(quotes.filter((quote) => (!params.get('status') || quote.status === params.get('status')) && `${quote.number} ${quote.customerName} ${quote.company}`.toLowerCase().includes(term)), params, 10);
  }
  if (!list) throw new Problem(501, 'L’envoi de photos demande le vrai backend.');
  if (method === 'GET' && !id) {
    if (resource === 'products') return paged(searchProducts(params), params, 10, (item) => summary(item));
    const sorted = [...list].sort((a, b) => (a.position ?? 0) - (b.position ?? 0));
    return resource === 'categories' ? sorted.map(withCount) : sorted;
  }
  if (resource === 'categories' && method === 'DELETE' && products.some((product) => product.categoryId === Number(id))) {
    throw new Problem(409, 'Déplacez d’abord les produits de cette catégorie, puis supprimez-la.');
  }
  return crud(list, method, Number(id), body, resource === 'products' ? (item) => detail(item) : resource === 'categories' ? withCount : undefined);
}

createServer(async (request, response) => {
  const chunks = [];
  for await (const chunk of request) chunks.push(chunk);
  const url = new URL(request.url, 'http://localhost');
  const send = (status, body) => {
    response.writeHead(status, { 'Content-Type': 'application/json' });
    response.end(body === undefined ? undefined : JSON.stringify(body));
  };
  try {
    const isJson = request.headers['content-type']?.includes('json');
    const result = route(request.method, url, isJson && chunks.length ? JSON.parse(Buffer.concat(chunks)) : {});
    send(result === undefined ? 204 : request.method === 'POST' && !url.pathname.includes('/auth/') ? 201 : 200, result);
  } catch (error) {
    send(error.status ?? 500, error.body ?? { status: 500, detail: String(error) });
  }
}).listen(PORT, '127.0.0.1', () => console.log(`API simulée : http://127.0.0.1:${PORT}/api/v1/site`));
