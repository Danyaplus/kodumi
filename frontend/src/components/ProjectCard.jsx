import React, { useEffect, useMemo, useRef, useState } from 'react';
import { getProjectMedia, mediaUrl } from '../lib/media.js';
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
  const {draftMedia,draftMediaUrl}=useI18n();
  const [, color] = visuals[project.category];
  const name = getProjectCoverName(project);
  const custom = (draftMedia?(draftMedia.projects[project.slug]||{}):getProjectMedia(project.slug)).cover;
  return (
    <div className="project-cover" style={{ '--cover': color }}>
      {custom ? <img src={(draftMediaUrl||mediaUrl)(custom)} alt={project.name} loading="lazy" /> : <CoverImage key={name} name={name} alt={project.name} />}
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

function SlideMedia({ item, alt, expanded = false }) {
  const {draftMediaUrl}=useI18n();
  if (item.type === 'video') return <video key={item.path} src={(draftMediaUrl||mediaUrl)(item.path)} controls playsInline preload="metadata" aria-label={alt} />;
  if (item.path.startsWith('media/')) return <img src={(draftMediaUrl||mediaUrl)(item.path)} alt={alt} />;
  return <ResponsiveImage name={item.path} alt={alt} sizes={expanded ? '94vw' : '(max-width: 900px) 94vw, 900px'} />;
}

export function Gallery({ project }) {
  const { lang,draftMedia } = useI18n();
  const customMedia = draftMedia?(draftMedia.projects[project.slug]||{}):getProjectMedia(project.slug);
  const images = useMemo(() => {
    const custom = customMedia;
    const cover = custom.cover || getProjectCoverName(project);
    const items = [...(custom.items || []), ...(project.gallery || []).filter(hasImage).map(path => ({ type: 'image', path }))];
    if (!items.some(item => item.path === cover)) items.push({ type: 'image', path: cover });
    return items.filter((item, index) => items.findIndex(other => other.path === item.path) === index);
  }, [project.slug, project.gallery, customMedia]);
  const [current, setCurrent] = useState(0);
  const [open, setOpen] = useState(false);
  const dialog = useRef(null);
  const trigger = useRef(null);
  const item = images[current] || images[0];
  const copy = ({en: ['Project gallery','Previous','Next','Close','Enlarge','Pause slideshow','Resume slideshow'],ru: ['Галерея проекта','Назад','Вперёд','Закрыть','Увеличить','Пауза слайд-шоу','Продолжить слайд-шоу'],uk: ['Галерея проєкту','Назад','Далі','Закрити','Збільшити','Пауза слайд-шоу','Продовжити слайд-шоу']})[lang];
  const [paused, setPaused] = useState(false);
  const move = delta => { setCurrent(index => (index + delta + images.length) % images.length); };
  useEffect(() => {
    if (open || paused || item.type === 'video' || images.length < 2 || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const timer = setTimeout(() => move(1), 10000);
    return () => clearTimeout(timer);
  }, [current, open, paused, images.length, item.type]);
  useEffect(() => {
    if (!open) return;
    const el = dialog.current;
    document.querySelectorAll(".gallery-stage-v3 video").forEach(video => video.pause());
    el.showModal();
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { if (el.open) el.close(); document.body.style.overflow = overflow; trigger.current?.focus(); };
  }, [open]);
  const arrows = () => images.length > 1 && <><button type="button" className="gallery-nav gallery-nav-prev" onClick={() => move(-1)} aria-label={copy[1]}><Icon name="arrow" /></button><button type="button" className="gallery-nav gallery-nav-next" onClick={() => move(1)} aria-label={copy[2]}><Icon name="arrow" /></button></>;
  const alt = `${project.name} — ${current + 1}`;
  return <section className="project-gallery-shell subsection">
    <div className="project-gallery stage-card gallery-stage-v3">
      {item.type === 'video' ? <div className="gallery-video"><SlideMedia item={item} alt={alt}/><button ref={trigger} className="gallery-expand-icon" aria-label={copy[4]} onClick={() => setOpen(true)}>⛶</button></div> : <button ref={trigger} type="button" className="project-gallery-main" onClick={() => setOpen(true)} aria-label={copy[4]}><SlideMedia item={item} alt={alt}/></button>}
      <span className="gallery-count-overlay">{current + 1} / {images.length}</span>
      {arrows()}
      {images.length > 1 && <button type="button" className="gallery-pause" aria-label={paused ? copy[6] : copy[5]} onClick={() => setPaused(v => !v)}>{paused ? '▶' : 'Ⅱ'}</button>}
    </div>
    {images.length > 1 && <div className="gallery-thumbs">{images.map((slide, index) => <button key={slide.path} type="button" aria-label={`${copy[0]} ${index + 1}`} aria-current={index === current} className={'gallery-thumb' + (index === current ? ' is-active' : '')} onClick={() => {setCurrent(index);}}>{slide.type === 'video' ? <span className="video-thumb">▶ VIDEO</span> : <SlideMedia item={slide} alt={`${project.name} ${index + 1}`}/>}</button>)}</div>}
    {open && <dialog ref={dialog} className="gallery-dialog" aria-label={copy[0]} onCancel={event => {event.preventDefault(); setOpen(false);}} onClick={event => {if (event.target === dialog.current) setOpen(false);}} onKeyDown={event => {if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {if (event.target.tagName === 'VIDEO') return; event.preventDefault(); move(event.key === 'ArrowLeft' ? -1 : 1);}}}>
      <div className="gallery-dialog-media"><SlideMedia item={item} alt={alt} expanded/><span className="gallery-count-overlay">{current + 1} / {images.length}</span><button type="button" className="gallery-dialog-close" aria-label={copy[3]} onClick={() => setOpen(false)}>×</button></div>{arrows()}
    </dialog>}
  </section>;
}
