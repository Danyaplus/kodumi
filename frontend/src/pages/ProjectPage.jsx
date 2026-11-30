import React from 'react';
import { useI18n } from '../lib/i18n.jsx';
import { Intro, External, Icon } from '../components/Ui.jsx';
import { ProjectStack, Gallery } from '../components/ProjectCard.jsx';

const copyByLang = {
  en: { highlights: 'Key highlights', modules: 'What is included', stackCard: 'Technology stack', linkCard: 'Project link', linkText: 'A public project link can be placed here when the product or demo is ready.' },
  ru: { highlights: 'Ключевые особенности', modules: 'Что входит в проект', stackCard: 'Технологический стек', linkCard: 'Ссылка на проект', linkText: 'Здесь можно разместить публичную ссылку, когда будет готова демо-версия или открытый запуск продукта.' },
  uk: { highlights: 'Ключові особливості', modules: 'Що входить до проєкту', stackCard: 'Технологічний стек', linkCard: 'Посилання на проєкт', linkText: 'Тут можна розмістити публічне посилання, коли буде готова демо-версія або відкритий запуск продукту.' }
};

export default function ProjectPage({ slug }) {
  const { projects, messages, lang } = useI18n();
  const project = projects.find(item => item.slug === slug);
  if (!project) return null;
  const copy = copyByLang[lang] || copyByLang.en;

  return (
    <Intro title={project.name} description={project.summary} parents={[['/projects/', messages.breadcrumbs.projects]]}>
      <div className="detail-grid project-detail-layout">
        <div className="project-main-column">
          <Gallery project={project} />

          <section className="panel prose project-story-card">
            <h2>{messages.projectPage.about}</h2>
            <p>{project.description}</p>
          </section>

          {project.highlights?.length ? (
            <section className="subsection">
              <div className="section-head compact-head">
                <div>
                  <h2>{copy.highlights}</h2>
                </div>
              </div>
              <div className="project-highlight-grid">
                {project.highlights.map(([title, text]) => (
                  <article key={title} className="project-highlight-card panel">
                    <span className="project-highlight-icon"><Icon name="spark" /></span>
                    <h3>{title}</h3>
                    <p>{text}</p>
                  </article>
                ))}
              </div>
            </section>
          ) : null}

          <section className="panel prose project-story-card subsection">
            <h2>{messages.projectPage.features}</h2>
            <ul className="feature-list">
              {project.features.map(feature => <li key={feature}>{feature}</li>)}
            </ul>
          </section>

          {project.modules?.length ? (
            <section className="panel prose project-story-card subsection">
              <h2>{copy.modules}</h2>
              <ul className="feature-list">
                {project.modules.map(item => <li key={item}>{item}</li>)}
              </ul>
            </section>
          ) : null}
        </div>

        <aside className="stack-panel project-sidebar">
          <div className="panel sidebar-card">
            <span className="status">{project.status}</span>
            <h2 style={{ marginTop: 12 }}>{messages.projectPage.stackTitle}</h2>
            <p>{messages.projectPage.stackText}</p>
            <ProjectStack project={project} />
          </div>

          <div className="panel sidebar-card subsection project-link-card">
            <h2>{copy.linkCard}</h2>
            <p>{copy.linkText}</p>
            <div className="subsection project-link-action">
              {project.url ? <External url={project.url} className="btn primary">{messages.common.openProject}</External> : <p className="notice">{messages.common.pendingLink}</p>}
            </div>
          </div>
        </aside>
      </div>
    </Intro>
  );
}
