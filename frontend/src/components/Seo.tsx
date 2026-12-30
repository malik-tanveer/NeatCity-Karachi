import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

const SITE_URL = 'https://neatcity1.web.app';

const routeSeo: Record<string, { title: string; description: string }> = {
  '/': {
    title: 'NeatCity — Smarter Waste Management. Cleaner Communities.',
    description: 'NeatCity is a student-developed smart civic waste management platform for reporting, waste identification, district coordination, and field operations.',
  },
  '/about': {
    title: 'About NeatCity',
    description: 'Learn how NeatCity uses technology, operations workflows and AI-assisted tools to improve civic waste management in Karachi.',
  },
  '/hierarchy': {
    title: 'NeatCity Governance & Roles',
    description: 'Explore NeatCity roles and responsibilities across citizens, staff, team leaders and administrators.',
  },
  '/how-it-works': {
    title: 'How NeatCity Works',
    description: 'See the NeatCity workflow for reporting complaints, assigning cleaning tasks, field execution and verified resolution.',
  },
  '/districts': {
    title: 'Karachi Districts',
    description: 'Explore NeatCity coverage across Karachi districts and civic waste operation areas.',
  },
  '/features': {
    title: 'NeatCity Features',
    description: 'Discover complaint reporting, task management, operations maps, analytics, notifications, AI waste scanning and accountability tools.',
  },
  '/team': {
    title: 'NeatCity Team',
    description: 'Meet the student developers behind the NeatCity academic project.',
  },
  '/help': {
    title: 'Help & FAQs',
    description: 'Find help and frequently asked questions for using NeatCity.',
  },
  '/faqs': {
    title: 'Frequently Asked Questions',
    description: 'Frequently asked questions about NeatCity accounts, complaints, cleaning tasks and reporting.',
  },
  '/privacy': {
    title: 'Privacy Policy',
    description: 'Read NeatCity privacy information for account, complaint and platform data.',
  },
  '/terms': {
    title: 'Terms & Conditions',
    description: 'Read the terms and conditions for using NeatCity.',
  },
  '/contact': {
    title: 'Contact NeatCity',
    description: 'Contact the NeatCity team for questions, support or project feedback.',
  },
  '/login': {
    title: 'Sign In',
    description: 'Sign in to your NeatCity account.',
  },
  '/register': {
    title: 'Create a Citizen Account',
    description: 'Create a verified NeatCity citizen account to report waste complaints.',
  },
};

function setMeta(selector: string, attribute: 'name' | 'property', key: string, content: string) {
  let element = document.head.querySelector<HTMLMetaElement>(`${selector}[${attribute}="${key}"]`);
  if (!element) {
    element = document.createElement('meta');
    element.setAttribute(attribute, key);
    document.head.appendChild(element);
  }
  element.setAttribute('content', content);
}

export function Seo() {
  const location = useLocation();

  useEffect(() => {
    const privateRoutes = ['/login', '/register', '/forgot-password', '/accept-invite'];
    const isPublic = Boolean(routeSeo[location.pathname]) && !privateRoutes.includes(location.pathname);
    const seo = routeSeo[location.pathname] || routeSeo['/'];
    const title = isPublic ? `${seo.title} | NeatCity` : 'NeatCity';
    const canonicalUrl = isPublic ? `${SITE_URL}${location.pathname}` : SITE_URL;

    document.title = title;
    setMeta('meta', 'name', 'description', seo.description);
    setMeta('meta', 'name', 'robots', isPublic ? 'index, follow, max-image-preview:large' : 'noindex, follow');
    setMeta('meta', 'property', 'og:title', title);
    setMeta('meta', 'property', 'og:description', seo.description);
    setMeta('meta', 'property', 'og:url', canonicalUrl);
    setMeta('meta', 'property', 'og:type', 'website');
    setMeta('meta', 'property', 'og:site_name', 'NeatCity');
    setMeta('meta', 'property', 'og:locale', 'en_PK');
    setMeta('meta', 'name', 'twitter:title', title);
    setMeta('meta', 'name', 'twitter:description', seo.description);

    let canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.setAttribute('rel', 'canonical');
      document.head.appendChild(canonical);
    }
    canonical.setAttribute('href', canonicalUrl);
  }, [location.pathname]);

  return null;
}
