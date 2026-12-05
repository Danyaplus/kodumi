import { site, siteUrl, siteBase, projects, technologies, categories } from './site.js';

const route = (path, title, description, kind, params = {}, index = true) => ({
  path,
  title: site.cms?.seo?.[path]?.title || (path === '/' ? title : `${title} | WeCanDoWeb`),
  description: site.cms?.seo?.[path]?.description || description,
  kind,
  params,
  index,
  canonical: new URL(path.replace(/^\//, ''), siteUrl).href
});

export const routes = [
  route('/', 'WeCanDoWeb — digital products and development', 'WeCanDoWeb: web development, games, software automation, Telegram bots, AI integration and custom digital products.', 'home'),
  route('/projects/', 'Projects', 'Catalog of WeCanDoWeb projects and products.', 'projects'),
  ...Object.entries(categories).map(([slug, name]) => route(`/projects/category/${slug}/`, name, `WeCanDoWeb projects: ${name}.`, 'projects', { category: slug })),
  ...projects.map(project => route(`/projects/${project.slug}/`, project.name, project.summary, 'project', { slug: project.slug }, !project.demo)),
  route('/technologies/', 'Technologies', 'Technologies and related WeCanDoWeb projects.', 'technologies'),
  ...technologies.map(tech => route(`/technologies/${tech.slug}/`, `${tech.name} — projects`, tech.description, 'technology', { slug: tech.slug })),
  route('/services/', 'Services', 'Web development, games, Telegram bots, AI integration, software automation, backend, databases, UI/UX and custom projects.', 'services'),
  route('/about/', 'About WeCanDoWeb', 'About the WeCanDoWeb brand and its development approach.', 'about'),
  route('/contacts/', 'Contacts', 'WeCanDoWeb contact information.', 'contacts'),
  route('/portfolio/', 'Developer portfolio', 'Personal portfolio of the WeCanDoWeb developer.', 'portfolio'),
  route('/privacy/', 'Privacy policy', 'Privacy information for WeCanDoWeb.', 'privacy', {}, false),
  route('/terms/', 'Terms of use', 'Terms of use for WeCanDoWeb.', 'terms', {}, false),
  route('/admin/', 'Administration', 'Private website media management.', 'admin', {}, false),
  route('/404.html', 'Page not found', 'The requested page could not be found.', 'notfound', {}, false)
];

export function getRoute(path) {
  return routes.find(route => route.path === path) || routes.at(-1);
}

export function pathFromLocation(path) {
  if (!path.startsWith(siteBase)) return '/404.html';
  let normalized = '/' + path.slice(siteBase.length).replace(/index\.html$/, '');
  if (!normalized.endsWith('/') && !normalized.endsWith('.html')) normalized += '/';
  return normalized;
}
