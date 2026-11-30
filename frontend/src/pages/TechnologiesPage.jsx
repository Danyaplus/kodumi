import React from 'react';
import { useI18n } from '../lib/i18n.jsx';
import { Intro, Link, TechSymbol, Icon, SectionHead, Empty } from '../components/Ui.jsx';
import { ProjectGrid } from '../components/ProjectCard.jsx';

export default function TechnologiesPage({ slug }) {
  const { projects, technologies, techBySlug, messages, lang } = useI18n();

  if (!slug) {
    return (
      <Intro title={messages.technologiesPage.title} description={messages.technologiesPage.description}>
        <div className="tech-grid">
          {technologies.map(tech => (
            <Link key={tech.slug} to={`/technologies/${tech.slug}/`} className="tech-card" style={{ '--tech': tech.color }}>
              <TechSymbol tech={tech} />
              <h3>{tech.name}</h3>
              <p>{tech.description}</p>
              <span className="textlink">{messages.technologiesPage.cardLabel} · {projects.filter(project => project.technologies.includes(tech.slug)).length}<Icon name="arrow" /></span>
            </Link>
          ))}
        </div>
      </Intro>
    );
  }

  const tech = techBySlug[slug];
  const labels = ({en:['What it is','How we use it','Database systems','Available on request; no published project in this catalog yet.'],ru:['Что это такое','Как мы применяем','Системы управления базами данных','Возможно применение под задачу; опубликованных проектов с этой технологией пока нет.'],uk:['Що це таке','Як ми застосовуємо','Системи керування базами даних','Можливе застосування під задачу; опублікованих проєктів із цією технологією поки немає.']})[lang];
  const items = projects.filter(project => project.technologies.includes(slug));

  return (
    <Intro title={tech.name} description={tech.application} parents={[['/technologies/', messages.breadcrumbs.technologies]]}>
      <div className="tech-intro-card" style={{ '--tech': tech.color }}>
        <TechSymbol tech={tech} />
        <div>
          <span className="stack-label">{messages.common.technology}</span>
          <h2>{tech.name}</h2>
          <p>{tech.application}</p>
        </div>
        <div className="tech-count"><strong>{items.length}</strong><span>{messages.technologiesPage.countLabel}</span></div>
      </div>
      <div className="tech-detail-content">
        <section className="panel"><h2>{labels[0]}</h2><p>{tech.description}</p></section>
        <section className="panel"><h2>{labels[1]}</h2><p>{tech.application}</p>{!items.length && <p className="subsection">{labels[3]}</p>}</section>
        {slug === 'sql' && <section className="panel"><h2>{labels[2]}</h2><div className="tech-related">{['mysql','postgresql','mariadb','sqlite'].map(id => <Link key={id} to={`/technologies/${id}/`} className="chip" style={{'--tech': techBySlug[id].color}}><TechSymbol tech={techBySlug[id]}/>{techBySlug[id].name}<Icon name="arrow"/></Link>)}</div><ul>{['mysql','postgresql','mariadb','sqlite'].map(id => <li key={id}><strong>{techBySlug[id].name}:</strong> {techBySlug[id].application}</li>)}</ul></section>}
      </div>
      <SectionHead title={messages.technologiesPage.headingPrefix + tech.name} />
      {items.length ? <ProjectGrid items={items} /> : <Empty message={messages.technologiesPage.empty} />}
    </Intro>
  );
}
