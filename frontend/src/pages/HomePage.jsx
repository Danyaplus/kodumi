import React, { useEffect, useRef } from 'react';
import './home-motion.css';
import {appearance} from '../lib/cmsAppearance.js';
import {PublicUpdates} from './PublicExtras.jsx';
import { useI18n } from '../lib/i18n.jsx';
import { Button, Link, Icon, SectionHead, ServiceCards, TechStrip, PortfolioBanner, ResponsiveImage } from '../components/Ui.jsx';
import { media, mediaUrl } from '../lib/media.js';
import ProjectCarousel from '../components/ProjectCarousel.jsx';

const showcaseByLang = {
  en: {
    kicker: 'OUR PROJECTS',
    leadTitle: 'Products and development in the', leadEnd: 'ecosystem',
    leadText: 'We build digital products, explore new ideas and choose technologies that help each project grow.',
    productsLabel: count => count === 1 ? 'project' : 'projects',
    technologiesLabel: count => count === 1 ? 'technology' : 'technologies',
    directionsLabel: count => count === 1 ? 'direction' : 'directions',
    techLead: 'Choose the right stack for each product: modern, scalable and tailored to the task.'
  },
  ru: {
    kicker: 'НАШИ ПРОЕКТЫ',
    leadTitle: 'Продукты и разработка экосистемы',
    leadText: 'Создаём цифровые продукты, исследуем новые идеи и подбираем технологии для развития каждого проекта.',
    productsLabel: count => pluralRu(count, ['проект', 'проекта', 'проектов']),
    technologiesLabel: count => pluralRu(count, ['технология', 'технологии', 'технологий']),
    directionsLabel: count => pluralRu(count, ['направление', 'направления', 'направлений']),
    techLead: 'Выбираем оптимальный стек под задачи проекта: современно, надёжно и с запасом на рост.'
  },
  uk: {
    kicker: 'НАШІ ПРОЄКТИ',
    leadTitle: 'Продукти та розробка екосистеми',
    leadText: 'Створюємо цифрові продукти, досліджуємо нові ідеї та добираємо технології для розвитку кожного проєкту.',
    productsLabel: count => pluralUk(count, ['проєкт', 'проєкти', 'проєктів']),
    technologiesLabel: count => pluralUk(count, ['технологія', 'технології', 'технологій']),
    directionsLabel: count => pluralUk(count, ['напрям', 'напрями', 'напрямів']),
    techLead: 'Добираємо оптимальний стек під задачі проєкту: сучасно, надійно й із запасом на розвиток.'
  }
};

function pluralRu(n, forms) {
  const mod10 = n % 10;
  const mod100 = n % 100;
  if (mod10 === 1 && mod100 !== 11) return forms[0];
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return forms[1];
  return forms[2];
}

function pluralUk(n, forms) {
  return pluralRu(n, forms);
}

export default function HomePage() {
  const { lang, messages, projects, technologies, services, site, draftMedia, draftMediaUrl } = useI18n();
  const settings=appearance(site);
  const activeMedia=draftMedia||media,resolveMedia=draftMediaUrl||mediaUrl;
  const layout=id=>({order:settings.order.indexOf(id),display:settings.hidden.includes(id)?'none':undefined});
  const homeRef = useRef(null);
  // Content is visible in SSR and without JavaScript. Animate only on first entry.
  useEffect(() => {
    const root = homeRef.current;
    if (!settings.motion || !root || !('IntersectionObserver' in window)) return;
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const targets = [...root.querySelectorAll('[data-home-reveal], .services-grid > .service')];
    let observer;
    const reset = () => {
      observer?.disconnect();
      targets.forEach(element => element.classList.remove('home-revealed'));
    };
    const setup = () => {
      reset();
      if (preference.matches) return;
      observer = new IntersectionObserver(entries => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          // Do not animate elements already visible on initial load or restored scroll.
          entry.target.classList.add('home-revealed');
          observer.unobserve(entry.target);
        }
      }, { threshold: 0, rootMargin: '0px 0px 0px 0px' });
      targets.forEach(element => {
        const bounds = element.getBoundingClientRect();
        if (bounds.top >= window.innerHeight) observer.observe(element);
      });
    };
    setup();
    preference.addEventListener?.('change', setup);
    return () => {
      reset();
      preference.removeEventListener?.('change', setup);
    };
  }, [lang, services.length, projects.length, technologies.length, settings.motion]);
  const copy = showcaseByLang[lang] || showcaseByLang.en;
  const stats = [
    { icon: 'layers', value: projects.length, label: copy.productsLabel(projects.length) },
    { icon: 'code', value: technologies.length, label: copy.technologiesLabel(technologies.length) },
    { icon: 'spark', value: services.length, label: copy.directionsLabel(services.length) }
  ];

  return (
    <div className={"home-page cms-hero-"+settings.hero+(settings.motion?"":" cms-no-motion")} ref={homeRef} style={{"--cms-accent":settings.accent}}>
      <section className="hero">
        <div className="wrap hero-shell">
          <div className="hero-card">
            <ResponsiveImage
              className="hero-bg"
              name="site/hero.webp"
              alt=""
              priority
              width="2172"
              height="724"
              sizes="(max-width: 640px) 94vw, (max-width: 1650px) 94vw, 1520px"
            />
            <div className="hero-overlay">
              <div className="eyebrow">{messages.home.eyebrow}</div>
              <h1>{messages.home.title}</h1>
              <p>{messages.home.description}</p>
              <div className="actions">
                <Button to="/projects/" primary>{messages.home.primaryCta}</Button>
                <Button to="/about/">{messages.home.secondaryCta}</Button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="wrap cms-home-layout">
        <section style={layout('services')} className="section home-grid home-services" id="home-directions">
          <div>
            <SectionHead title={messages.home.servicesTitle} sub={messages.home.servicesSub} to="/services/" label={messages.home.servicesLink} />
            <div className="services-grid"><ServiceCards /></div>
          </div>
          <aside data-home-reveal className="panel panel-soft home-about-panel" style={activeMedia.about ? {'--about-art': `url("${resolveMedia(activeMedia.about)}")`} : undefined}>
            <div>
              <h2>{messages.home.aboutTitle}</h2>
              <p>{messages.home.aboutText}</p>
            </div>
            <Link to="/about/" className="textlink" icon="arrow">{messages.common.readAbout}</Link>
          </aside>
        </section>

        <section style={layout('projects')} className="section home-showcase">
          <div className="showcase-wave" aria-hidden="true" />
          <div className="showcase-copy" data-home-reveal>
            <span className="showcase-kicker">{copy.kicker}</span>
            <h2>{copy.leadTitle} <span className="showcase-accent">WeCanDoWeb</span>{copy.leadEnd && ` ${copy.leadEnd}`}</h2>
            <p>{copy.leadText}</p>
            <div className="showcase-stats">
              {stats.map(item => (
                <div className="showcase-stat" key={item.label}>
                  <span className="showcase-stat-icon"><Icon name={item.icon} /></span>
                  <div>
                    <strong>{item.value}</strong>
                    <span className="stat-label">{item.label}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="showcase-projects" data-home-reveal>
            <div className="showcase-top"><Link to="/projects/" className="textlink" icon="arrow">{messages.home.projectsLink}</Link></div>
            <ProjectCarousel projects={projects} />
          </div>
          <aside className="panel why-panel" data-home-reveal>
            <h2><Icon name="spark" />{messages.home.approachTitle}</h2>
            <p>{messages.carousel.whyIntro}</p>
            <div className="why-list">
              {messages.carousel.reasons.map(([icon, title, description]) => (
                <div className="why-item" key={title}>
                  <span className="why-icon"><Icon name={icon} /></span>
                  <div><h3>{title}</h3><p>{description}</p></div>
                </div>
              ))}
            </div>
            <Link to="/about/" className="textlink" icon="arrow">{messages.common.readAbout}</Link>
          </aside>
        </section>

        <section style={layout('technologies')} className="section tech-section" data-home-reveal>
          <div className="tech-panel compact-tech-panel">
            <div className="tech-panel-head">
              <div className="tech-panel-title">
                <span className="tech-glow-icon"><Icon name="layers" /></span>
                <div>
                  <h2>{messages.home.technologiesTitle}</h2>
                </div>
              </div>
              <p className="tech-panel-copy">{copy.techLead}</p>
              <Link to="/technologies/" className="textlink" icon="arrow">{messages.common.allTechnologies}</Link>
            </div>
            <TechStrip items={technologies} />
          </div>
        </section>

        <section style={layout('portfolio')} className="section portfolio-section" data-home-reveal><PortfolioBanner /></section>
        <PublicUpdates kind="news" style={layout('news')}/>
        <PublicUpdates kind="reviews" style={layout('reviews')}/>
      </div>
    </div>
  );
}
