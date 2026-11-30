import React, { useEffect, useMemo, useState } from 'react';
import { visuals } from '../lib/site.js';
import { useI18n } from '../lib/i18n.jsx';
import { Icon, Link, ResponsiveImage, hasImage, Tags, TechSymbol } from './Ui.jsx';

const fallbackCover = 'site/project-placeholder.webp';

function CoverImage({ name, alt, sizes = '(max-width: 600px) 92vw, (max-width: 1000px) 48vw, 550px' }) {
  const [failed, setFailed] = useState(false);
  return <ResponsiveImage name={failed ? fallbackCover : name} alt={alt} width="640" height="360"
    sizes={sizes}
    onError={() => { if (name !== fallbackCover) setFailed(true); }} />;
}

function getProjectCoverName(project) {
  const image = project.image || `projects/${project.slug}/cover.webp`;
  return hasImage(image) ? image : fallbackCover;
}

export function ProjectCover({ project }) {
  const [, color] = visuals[project.category];
  const name = getProjectCoverName(project);
  return (
    <div className="project-cover" style={{ '--cover': color }}>
      <CoverImage key={name} name={name} alt={project.name} />
    </div>
  );
}

export default function ProjectCard({ project }) {
  const { categories, t } = useI18n();
  const to = `/projects/${project.slug}/`;

  return (
    <article className="project">
      <Link to={to} className="cover-link" aria-label={project.name + ' — details'}>
        <ProjectCover project={project} />
      </Link>
      <div className="project-body">
        <div className="project-meta">
          <span className="status">{project.status}</span>
          <span className="category-label">{categories[project.category]}</span>
        </div>
        <h3><Link to={to}>{project.name}</Link></h3>
        <p>{project.summary}</p>
        <div className="stack-mini">
          <div className="stack-label"><Icon name="code" /><span>{t('projectPage.stackTitle')}</span></div>
          <Tags project={project} />
        </div>
        <Link to={to} className="textlink" icon="arrow">{t('common.details')}</Link>
      </div>
    </article>
  );
}

export function ProjectGrid({ items, className = 'catalog' }) {
  return <div className={'project-grid ' + className}>{items.map(project => <ProjectCard key={project.slug} project={project} />)}</div>;
}

export function ProjectStack({ project }) {
  const { techBySlug } = useI18n();
  return (
    <div className="stack-list">
      {project.technologies.map(slug => {
        const tech = techBySlug[slug];
        return (
          <Link key={slug} to={`/technologies/${slug}/`} className="stack-item" style={{ '--tech': tech.color }}>
            <TechSymbol tech={tech} />
            <div>
              <strong>{tech.name}</strong>
              <small>{project.technologyNotes?.[slug] || tech.description}</small>
            </div>
            <Icon name="arrow" />
          </Link>
        );
      })}
    </div>
  );
}

export function Gallery({ project }) {
  const { lang, t } = useI18n();
  const cover = getProjectCoverName(project);
  const images = useMemo(() => {
    const extra = (project.gallery || []).filter(hasImage);
    return Array.from(new Set([cover, ...extra].filter(Boolean)));
  }, [project, cover]);
  const [current, setCurrent] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  useEffect(() => {
    setCurrent(0);
    setLightboxOpen(false);
  }, [project.slug]);

  useEffect(() => {
    if (lightboxOpen || images.length < 2) return;
    const timer = setInterval(() => setCurrent(value => (value + 1) % images.length), 10000);
    return () => clearInterval(timer);
  }, [images.length, lightboxOpen]);

  useEffect(() => {
    if (!lightboxOpen) return;
    const onKeyDown = event => {
      if (event.key === 'Escape') setLightboxOpen(false);
      if (event.key === 'ArrowLeft') setCurrent(value => (value - 1 + images.length) % images.length);
      if (event.key === 'ArrowRight') setCurrent(value => (value + 1) % images.length);
    };
    document.addEventListener('keydown', onKeyDown);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [images.length, lightboxOpen]);

  const galleryCopy = {
    en: { title: 'Project presentation', hint: images.length > 1 ? 'Slides switch automatically every 10 seconds. Open the preview to navigate manually.' : 'Open the preview to inspect the image.', open: 'Open larger preview', close: 'Close preview', previous: 'Previous image', next: 'Next image', counter: `${current + 1} / ${images.length}` },
    ru: { title: 'Презентация проекта', hint: images.length > 1 ? 'Слайды автоматически переключаются каждые 10 секунд. В увеличенном режиме переключение только вручную.' : 'Откройте превью, чтобы рассмотреть изображение подробнее.', open: 'Открыть увеличенный просмотр', close: 'Закрыть просмотр', previous: 'Предыдущее изображение', next: 'Следующее изображение', counter: `${current + 1} / ${images.length}` },
    uk: { title: 'Презентація проєкту', hint: images.length > 1 ? 'Слайди автоматично перемикаються кожні 10 секунд. У збільшеному режимі перемикання лише вручну.' : 'Відкрийте прев’ю, щоб роздивитися зображення детальніше.', open: 'Відкрити збільшений перегляд', close: 'Закрити перегляд', previous: 'Попереднє зображення', next: 'Наступне зображення', counter: `${current + 1} / ${images.length}` }
  };
  const copy = galleryCopy[lang] || galleryCopy.en;

  const move = direction => setCurrent(value => (value + direction + images.length) % images.length);

  return (
    <section className="project-gallery-shell subsection showcase-section">
      <div className="section-head gallery-heading">
        <div>
          <h2>{copy.title}</h2>
          <p>{copy.hint}</p>
        </div>
        <button type="button" className="btn" onClick={() => setLightboxOpen(true)}>{copy.open}</button>
      </div>

      <div className="project-gallery stage-card">
        <button type="button" className="project-gallery-main" onClick={() => setLightboxOpen(true)} aria-label={copy.open}>
          <CoverImage name={images[current]} alt={`${project.name} slide ${current + 1}`} sizes="(max-width: 600px) 92vw, (max-width: 1100px) 100vw, 900px" />
        </button>

        {images.length > 1 && (
          <>
            <button type="button" className="gallery-nav gallery-nav-prev" onClick={() => move(-1)} aria-label={copy.previous}><Icon name="arrow" /></button>
            <button type="button" className="gallery-nav gallery-nav-next" onClick={() => move(1)} aria-label={copy.next}><Icon name="arrow" /></button>
          </>
        )}

        <div className="gallery-toolbar">
          <span className="gallery-counter">{copy.counter}</span>
          {images.length > 1 && (
            <div className="gallery-dots" role="tablist" aria-label={t('projectPage.gallery')}>
              {images.map((name, index) => (
                <button type="button" key={name + index} aria-current={index === current} onClick={() => setCurrent(index)}>
                  <span />
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {images.length > 1 && (
        <div className="gallery-thumbs" role="list">
          {images.map((name, index) => (
            <button key={name + index} type="button" className={'gallery-thumb' + (index === current ? ' is-active' : '')} onClick={() => setCurrent(index)}>
              <CoverImage name={name} alt={`${project.name} thumbnail ${index + 1}`} sizes="140px" />
            </button>
          ))}
        </div>
      )}

      {lightboxOpen && (
        <div className="lightbox" role="dialog" aria-modal="true" aria-label={project.name} onClick={() => setLightboxOpen(false)}>
          <div className="lightbox-inner" onClick={event => event.stopPropagation()}>
            <button type="button" className="lightbox-close" onClick={() => setLightboxOpen(false)} aria-label={copy.close}>×</button>
            {images.length > 1 && <button type="button" className="gallery-nav gallery-nav-prev" onClick={() => move(-1)} aria-label={copy.previous}><Icon name="arrow" /></button>}
            <div className="lightbox-stage">
              <CoverImage name={images[current]} alt={`${project.name} preview ${current + 1}`} sizes="(max-width: 1400px) 90vw, 1200px" />
            </div>
            {images.length > 1 && <button type="button" className="gallery-nav gallery-nav-next" onClick={() => move(1)} aria-label={copy.next}><Icon name="arrow" /></button>}
            <div className="lightbox-footer">
              <strong>{project.name}</strong>
              <span>{copy.counter}</span>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
