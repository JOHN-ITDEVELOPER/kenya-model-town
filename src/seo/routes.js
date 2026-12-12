export const SITE_URL = 'https://kenyamodeltown.co.ke';
export const SITE_NAME = 'Kenya Model Town Board';
export const OG_IMAGE_URL = `${SITE_URL}/og-image.png`;

export const DISCLAIMER_TEXT =
  'Independent driving study resource. Not affiliated with, endorsed by, or an official service of the National Transport and Safety Authority (NTSA).';

export const LEGAL_LINKS = [
  { path: '/privacy-policy', label: 'Privacy Policy' },
  { path: '/terms', label: 'Terms of Use' }
];

export const GUIDE_LINKS = [
  {
    path: '/model-town-board-basics',
    label: 'Model Town Board Basics',
    shortDesc: 'Lanes, traffic flow, and the 3 core rules'
  },
  {
    path: '/roundabout-rules',
    label: 'Roundabout Rules',
    shortDesc: 'How to use a roundabout in Kenya & 4-quadrant U-turns'
  },
  {
    path: '/road-signs',
    label: 'Road Signs & Markings',
    shortDesc: 'Regulatory, warning, and informatory signs in Kenya'
  },
  {
    path: '/parking-rules',
    label: 'Parking Rules',
    shortDesc: 'Angle vs flush parking and last-resort parking'
  },
  {
    path: '/theory-practice',
    label: 'NTSA Theory Practice',
    shortDesc: 'Practise driving theory by topic or take a timed mock exam'
  }
];

function buildBreadcrumbList(items) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      item: `${SITE_URL}${item.path}`
    }))
  };
}

function buildArticleSchema({ headline, description, path }) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline,
    description,
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': `${SITE_URL}${path}`
    },
    inLanguage: 'en',
    author: {
      '@type': 'Organization',
      name: SITE_NAME,
      url: SITE_URL
    },
    publisher: {
      '@type': 'Organization',
      name: SITE_NAME,
      url: SITE_URL,
      logo: {
        '@type': 'ImageObject',
        url: OG_IMAGE_URL
      }
    },
    image: OG_IMAGE_URL
  };
}

export const ROUTES = {
  '/': {
    path: '/',
    title: 'Kenya Model Town Board Simulator | Interactive Driving Practice',
    description:
      'Practice the model town board Kenya driving school learners use to prepare for road tests. Plot routes, test roundabout rules, and explore closed-lane scenarios.',
    ogType: 'website',
    isGuide: false,
    jsonLd: [
      {
        '@context': 'https://schema.org',
        '@type': 'WebApplication',
        name: SITE_NAME,
        url: SITE_URL,
        applicationCategory: 'EducationalApplication',
        operatingSystem: 'Web',
        inLanguage: 'en',
        description:
          'Interactive Kenya model town board simulator for driving school learners to practice lane discipline, roundabout turns, parking rules, and closed-lane scenarios.',
        image: OG_IMAGE_URL,
        offers: {
          '@type': 'Offer',
          price: '0',
          priceCurrency: 'KES'
        }
      }
    ]
  },
  '/model-town-board-basics': {
    path: '/model-town-board-basics',
    title: 'Model Town Board Basics in Kenya | Lanes & 3 Core Rules',
    description:
      'Learn the driving school model town Kenya layout: major 4-lane roads, minor 3-lane roads, keep-left discipline, and the three core route rules for your test.',
    ogType: 'article',
    isGuide: true,
    jsonLd: [
      buildArticleSchema({
        headline: 'Model Town Board Basics in Kenya: Lanes, Traffic Flow & Core Rules',
        description:
          'A clear guide to the driving school model town board in Kenya, covering major and minor road lanes, keep-left traffic flow, and the three golden routing rules.',
        path: '/model-town-board-basics'
      }),
      buildBreadcrumbList([
        { name: 'Simulator', path: '/' },
        { name: 'Model Town Board Basics', path: '/model-town-board-basics' }
      ])
    ]
  },
  '/roundabout-rules': {
    path: '/roundabout-rules',
    title: 'How to Use a Roundabout in Kenya | Model Town & Lane Guide',
    description:
      'Step-by-step guide on how to use a roundabout in Kenya: clockwise circulation, giving way to the right, lane options on 4-lane and 3-lane roads, and U-turns.',
    ogType: 'article',
    isGuide: true,
    jsonLd: [
      buildArticleSchema({
        headline: 'How to Use a Roundabout in Kenya: Lane Options & Clockwise Rules',
        description:
          'Understand clockwise roundabout circulation, giving way to traffic from the right, and exact lane exit options for Kenyan driving learners.',
        path: '/roundabout-rules'
      }),
      buildBreadcrumbList([
        { name: 'Simulator', path: '/' },
        { name: 'Roundabout Rules', path: '/roundabout-rules' }
      ])
    ]
  },
  '/road-signs': {
    path: '/road-signs',
    title: 'Kenyan Road Signs & Markings Guide | Driving School Revision',
    description:
      'Review key Kenyan road signs and road markings for your driving test: regulatory, warning, and informatory signs, Stop and Give Way rules, and lane lines.',
    ogType: 'article',
    isGuide: true,
    jsonLd: [
      buildArticleSchema({
        headline: 'Kenyan Road Signs & Road Markings for Driving Learners',
        description:
          'Overview of regulatory, warning, and informatory road signs plus solid, broken, and yellow road markings used on Kenyan roads and model town boards.',
        path: '/road-signs'
      }),
      buildBreadcrumbList([
        { name: 'Simulator', path: '/' },
        { name: 'Road Signs & Markings', path: '/road-signs' }
      ])
    ]
  },
  '/parking-rules': {
    path: '/parking-rules',
    title: 'Model Town Board Parking Rules in Kenya | Angle & Flush Parking',
    description:
      'Learn angle parking vs flush (parallel) parking on the model town board Kenya driving test, entry/exit directions, and when Rule 3 allows parking as a last resort.',
    ogType: 'article',
    isGuide: true,
    jsonLd: [
      buildArticleSchema({
        headline: 'Model Town Board Parking Rules in Kenya: Angle, Flush & Rule 3',
        description:
          'How controlled angle parking and flush parking work on the Kenyan model town board, including entry rules and Rule 3 last-resort routing.',
        path: '/parking-rules'
      }),
      buildBreadcrumbList([
        { name: 'Simulator', path: '/' },
        { name: 'Parking Rules', path: '/parking-rules' }
      ])
    ]
  },
  '/theory-practice': {
    path: '/theory-practice',
    title: 'NTSA Theory Practice | Kenya Model Town Board',
    description:
      'Practise original Kenyan driving theory questions by topic or take a timed mock examination with answer explanations and progress tracking.',
    ogType: 'website',
    isGuide: false,
    jsonLd: []
  },
  '/privacy-policy': {
    path: '/privacy-policy',
    title: 'Privacy Policy | Kenya Model Town Board',
    description:
      'Privacy Policy for Kenya Model Town Board explaining what personal data we collect, how M-Pesa and Google Sign-In data are handled, and your rights under Kenya’s Data Protection Act, 2019.',
    ogType: 'website',
    isGuide: true,
    jsonLd: [
      buildBreadcrumbList([
        { name: 'Simulator', path: '/' },
        { name: 'Privacy Policy', path: '/privacy-policy' }
      ])
    ]
  },
  '/terms': {
    path: '/terms',
    title: 'Terms of Use | Kenya Model Town Board',
    description:
      'Terms of Use for Kenya Model Town Board covering educational use, M-Pesa payments, refunds, acceptable use, no NTSA affiliation, and governing Kenyan law.',
    ogType: 'website',
    isGuide: true,
    jsonLd: [
      buildBreadcrumbList([
        { name: 'Simulator', path: '/' },
        { name: 'Terms of Use', path: '/terms' }
      ])
    ]
  }
};

export const NOT_FOUND_ROUTE = {
  path: '/404',
  title: 'Page Not Found | Kenya Model Town Board',
  description: 'The requested page could not be found on Kenya Model Town Board.',
  ogType: 'website',
  isGuide: false,
  jsonLd: []
};

export function normalizePath(pathname) {
  if (!pathname || pathname === '/') return '/';
  const cleaned = pathname.replace(/\/+$/, '');
  return cleaned || '/';
}

export function getRouteMeta(pathname) {
  const normalized = normalizePath(pathname);
  return ROUTES[normalized] || NOT_FOUND_ROUTE;
}
