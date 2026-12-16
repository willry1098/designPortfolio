import React, { useEffect, useState, useRef } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Clock, Users as UsersIcon, Target, User, FileText, Lightbulb, Wrench, CheckCircle, ChevronDown, ChevronLeft, ChevronRight, GraduationCap, MapPin, Maximize2, Search, X } from 'lucide-react';
import { getProjectById } from '../data/projectsData';
import type { Player, ProjectChapter, ProjectGlance, ProjectSection } from '../data/projectsData';

const ProjectDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [scrollProgress, setScrollProgress] = useState(0);
  const sectionRefs = useRef<Record<string, HTMLDivElement | null>>({});

  const project = id ? getProjectById(id) : undefined;

  useEffect(() => {
    const handleScroll = () => {
      const totalHeight = document.documentElement.scrollHeight - window.innerHeight;
      const progress = (window.scrollY / totalHeight) * 100;
      setScrollProgress(progress);
    };

    window.addEventListener('scroll', handleScroll);
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, [project]);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [id]);

  // Projects with their own title and description set them while the page is open
  useEffect(() => {
    if (!project?.metaTitle) return;
    const previousTitle = document.title;
    document.title = project.metaTitle;
    const description = document.createElement('meta');
    description.name = 'description';
    description.content = project.metaDescription ?? project.overview;
    document.head.appendChild(description);
    return () => {
      document.title = previousTitle;
      description.remove();
    };
  }, [project]);

  if (!project) {
    return (
      <div className="min-h-screen bg-soft-white flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-deep-indigo mb-4">Project Not Found</h1>
          <Link to="/projects" className="text-signal-blue hover:underline">
            Return to Projects
          </Link>
        </div>
      </div>
    );
  }

  const renderSection = (section: ProjectSection, index: number) => {
    switch (section.type) {
      case 'text':
        return (
          <div key={index} className="max-w-3xl mx-auto px-6 py-12">
            {section.title && (
              <h2 className="text-3xl font-bold text-deep-indigo mb-4">{section.title}</h2>
            )}
            {section.subtitle && (
              <h3 className="text-2xl font-semibold text-deep-indigo mb-4">{section.subtitle}</h3>
            )}
            {section.content && (
              <RichText
                text={section.content}
                className={`${section.lead ? 'text-xl md:text-2xl' : 'text-lg'} text-slate-gray leading-relaxed`}
              />
            )}
          </div>
        );

      case 'cards':
        return (
          <div key={index} className="max-w-6xl mx-auto px-6 pb-12">
            <div className="grid lg:grid-cols-3 gap-6">
              {section.cards?.map((card) => (
                <div key={card.title} className="bg-slate-gray/5 rounded-lg p-6 flex flex-col">
                  {card.label && <p className="text-sm font-medium text-slate-gray mb-2">{card.label}</p>}
                  <h3 className="text-xl font-semibold text-deep-indigo mb-3">{card.title}</h3>
                  <p className="text-slate-gray leading-relaxed">{card.content}</p>
                  {card.footer && (
                    <div className="mt-auto pt-6">
                      <div className="border-t-2 border-signal-blue pt-3">
                        <p className="text-sm text-slate-gray">{card.footer.label}</p>
                        <p className="text-lg font-semibold text-deep-indigo">{card.footer.text}</p>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        );

      case 'table':
        return <StackedTable key={index} headers={section.headers || []} rows={section.rows || []} />;

      case 'figure':
        return <Figure key={index} section={section} />;

      case 'chips':
        return (
          <ul key={index} className="max-w-3xl mx-auto px-6 pb-12 flex flex-wrap justify-center gap-2">
            {section.chips?.map((chip) => (
              <li
                key={chip.label}
                className={`px-3 py-1 rounded-full ${
                  chip.highlight ? 'bg-deep-indigo font-semibold text-soft-white' : 'bg-slate-gray/10 text-deep-indigo'
                }`}
              >
                {chip.label}
              </li>
            ))}
          </ul>
        );

      case 'image':
        return (
          <div key={index} className="w-full py-12">
            <div className="max-w-5xl mx-auto px-6">
              <img
                src={section.image}
                alt={section.imageAlt || 'Project image'}
                className="w-full h-96 object-cover rounded-lg shadow-lg"
              />
            </div>
          </div>
        );

      case 'split':
        return (
          <div key={index} className="max-w-6xl mx-auto px-6 py-12">
            <div className={`grid lg:grid-cols-2 gap-8 items-center ${
              section.imagePosition === 'left' ? 'lg:grid-flow-dense' : ''
            }`}>
              <div className={section.imagePosition === 'left' ? 'lg:col-start-2' : ''}>
                {section.title && (
                  <h2 className="text-3xl font-bold text-deep-indigo mb-4">{section.title}</h2>
                )}
                {section.subtitle && (
                  <h3 className="text-xl text-slate-gray mb-4">{section.subtitle}</h3>
                )}
                <p className="text-lg text-slate-gray leading-relaxed">{section.content}</p>
              </div>
              <div className={section.imagePosition === 'left' ? 'lg:col-start-1 lg:row-start-1' : ''}>
                <img
                  src={section.image}
                  alt={section.imageAlt || 'Project image'}
                  className="w-full h-auto object-contain rounded-lg shadow-lg"
                />
              </div>
            </div>
          </div>
        );

      case 'quote':
        return (
          <div key={index} className="max-w-4xl mx-auto px-6 py-12">
            <div className="bg-signal-blue/5 border-l-4 border-signal-blue rounded-r-lg p-8">
              <blockquote className="text-2xl font-medium text-deep-indigo mb-4 italic">
                "{section.quote}"
              </blockquote>
              {section.author && (
                <cite className="text-slate-gray not-italic">— {section.author}</cite>
              )}
            </div>
          </div>
        );

      case 'stats':
        return (
          <div key={index} className="max-w-5xl mx-auto px-6 py-12">
            <div className={`grid gap-6 ${section.stats?.length === 4 ? 'sm:grid-cols-2 lg:grid-cols-4' : 'md:grid-cols-3'}`}>
              {section.stats?.map((stat, idx) => (
                <div
                  key={idx}
                  className="bg-slate-gray/5 rounded-lg p-6 text-center hover:shadow-lg transition-shadow"
                >
                  <div className="text-3xl font-bold text-signal-blue mb-2">{stat.value}</div>
                  <div className="text-slate-gray">{stat.label}</div>
                </div>
              ))}
            </div>
          </div>
        );

      case 'video': {
        const isExternalVideo = (section.video ?? '').startsWith('http');
        return (
          <div key={index} className="w-full py-12">
            <div className="max-w-5xl mx-auto px-6">
              {isExternalVideo ? (
                <iframe
                  src={section.video}
                  className="w-full rounded-lg shadow-lg aspect-video"
                  allow="autoplay"
                  allowFullScreen
                />
              ) : (
                <video
                  className="w-full rounded-lg shadow-lg"
                  loop
                  muted
                  playsInline
                  ref={(el) => {
                    if (el) {
                      const observer = new IntersectionObserver(
                        (entries) => {
                          entries.forEach((entry) => {
                            if (entry.isIntersecting) {
                              el.play();
                            } else {
                              el.pause();
                            }
                          });
                        },
                        { threshold: 0.5 }
                      );
                      observer.observe(el);
                    }
                  }}
                >
                  <source src={section.video} type="video/mp4" />
                  Your browser does not support the video tag.
                </video>
              )}
            </div>
          </div>
        );
      }

      case 'pdf':
        return (
          <div key={index} className="w-full py-12">
            <div className="max-w-5xl mx-auto px-6">
              <div className="bg-slate-gray/5 rounded-lg p-4 shadow-lg">
                <iframe
                  src={`${section.pdf}#view=FitH`}
                  className="w-full h-[800px] rounded"
                  title={section.pdfAlt || 'PDF viewer'}
                />
              </div>
            </div>
          </div>
        );

      case 'pdfSplit':
        return (
          <div key={index} className="w-full py-16 bg-slate-gray/5">
            <div className="max-w-6xl mx-auto px-6">
              <div className={`grid md:grid-cols-2 gap-8 items-start ${section.pdfPosition === 'left' ? 'md:grid-flow-dense' : ''}`}>
                <div className={`${section.pdfPosition === 'left' ? 'md:col-start-2' : ''}`}>
                  {section.title && (
                    <h3 className="text-3xl font-semibold text-deep-indigo mb-6">
                      {section.title}
                    </h3>
                  )}
                  <p className="text-slate-gray leading-relaxed whitespace-pre-line">
                    {section.content}
                  </p>
                </div>
                <div className={`${section.pdfPosition === 'left' ? 'md:col-start-1 md:row-start-1' : ''}`}>
                  <div className="bg-white rounded-lg shadow-lg overflow-hidden sticky top-6">
                    <iframe
                      src={`${section.pdf}#view=FitH`}
                      className="w-full h-[700px]"
                      title={section.pdfAlt || 'PDF viewer'}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        );

      case 'carousel':
        return <ImageCarousel key={index} images={section.images || []} />;

      case 'playerTabs':
        return <PlayerTabs key={index} players={section.players || []} />;

      case 'imageWithDisclaimer':
        return (
          <div key={index} className="w-full py-12">
            <div className="max-w-5xl mx-auto px-6">
              <div className="mb-6 relative group cursor-pointer">
                <Link to="/map">
                  <img
                    src={section.image}
                    alt={section.imageAlt}
                    className="w-full rounded-lg shadow-lg transition-transform group-hover:scale-[1.02]"
                  />
                  <div className="absolute inset-0 bg-deep-indigo/0 group-hover:bg-deep-indigo/20 transition-colors rounded-lg flex items-center justify-center">
                    <span className="opacity-0 group-hover:opacity-100 transition-opacity bg-signal-blue text-soft-white px-6 py-3 rounded-lg font-semibold text-lg shadow-lg">
                      Explore Interactive Map
                    </span>
                  </div>
                </Link>
              </div>
              <p className="text-xs text-slate-gray/70 text-center leading-relaxed max-w-3xl mx-auto">
                {section.disclaimer}
              </p>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  const renderHCDPhase = (phaseName: string, sections: ProjectSection[] | undefined) => {
    if (!sections || sections.length === 0) return null;

    const phaseConfig: Record<string, { bg: string; text: string; IconComponent: React.ElementType; displayName?: string }> = {
      theory: { bg: '', text: 'text-deep-indigo', IconComponent: FileText, displayName: 'Theory' },
      'cooking-in-quarantine': { bg: '', text: 'text-deep-indigo', IconComponent: FileText, displayName: 'Cooking in Quarantine' },
      'from-moms-kitchen': { bg: '', text: 'text-deep-indigo', IconComponent: FileText, displayName: "From Mom's Kitchen: Desserts" },
      'meet-the-players': { bg: '', text: 'text-deep-indigo', IconComponent: User, displayName: 'Meet the Players' },
      'explore-the-world': { bg: '', text: 'text-deep-indigo', IconComponent: FileText, displayName: 'Explore the World' },
      user: { bg: 'bg-tech-teal/10', text: 'text-tech-teal', IconComponent: User, displayName: 'User' },
      define: { bg: 'bg-signal-blue/10', text: 'text-signal-blue', IconComponent: Target, displayName: 'Define' },
      ideate: { bg: 'bg-warm-sand/20', text: 'text-warm-sand', IconComponent: Lightbulb, displayName: 'Ideate' },
      prototype: { bg: 'bg-deep-indigo/10', text: 'text-deep-indigo', IconComponent: Wrench, displayName: 'Prototype' },
      test: { bg: 'bg-slate-gray/10', text: 'text-slate-gray', IconComponent: CheckCircle, displayName: 'Test' },
    };

    const phase = phaseConfig[phaseName] || phaseConfig.define;
    const isCustomPhase = ['theory', 'cooking-in-quarantine', 'from-moms-kitchen', 'meet-the-players', 'explore-the-world'].includes(phaseName);

    return (
      <div
        ref={(el) => (sectionRefs.current[phaseName] = el)}
        className={isCustomPhase ? '' : 'max-w-6xl mx-auto px-6 py-12'}
      >
        {!isCustomPhase && (
          <div className={`${phase.bg} rounded-lg p-8 mb-8`}>
            <div className="flex items-center gap-3 mb-6">
              <phase.IconComponent className={phase.text} size={32} strokeWidth={1.5} />
              <h2 className={`text-3xl font-bold ${phase.text}`}>{phase.displayName}</h2>
            </div>
            <div className="space-y-8">
              {sections.map((section, idx) => (
                <div key={idx}>
                  {renderSection(section, idx)}
                </div>
              ))}
            </div>
          </div>
        )}
        {isCustomPhase && (
          <>
            {['meet-the-players', 'explore-the-world'].includes(phaseName) && (
              <div className="bg-slate-gray/5 py-16">
                <div className="max-w-3xl mx-auto px-6 text-center">
                  <h1 className="text-3xl font-bold text-deep-indigo mb-4">{phase.displayName}</h1>
                </div>
              </div>
            )}
            <div className={phaseName === 'explore-the-world' ? 'bg-soft-white' : 'space-y-0'}>
              {sections.map((section, idx) => (
                <div key={idx}>
                  {renderSection(section, idx)}
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-soft-white">
      <div
        className="fixed top-0 left-0 h-1 bg-signal-blue z-50 transition-all duration-150"
        style={{ width: `${scrollProgress}%` }}
      />

      <div className="bg-soft-white border-b border-slate-gray/10 py-4 sticky top-0 z-40 backdrop-blur-sm bg-soft-white/90">
        <div className="max-w-6xl mx-auto px-6 flex justify-between items-center">
          <button
            onClick={() => navigate('/gallery')}
            className="flex items-center gap-2 text-slate-gray hover:text-deep-indigo transition-colors"
          >
            <ArrowLeft size={20} />
            <span className="font-medium">All Projects</span>
          </button>

          <Link to="/" className="flex items-center gap-3 hover:opacity-80 transition-opacity">
            <img
              src={`${import.meta.env.BASE_URL}personalLogoV2grey.svg`}
              alt="William Ryan Logo"
              className="w-8 h-8"
            />
            <span className="text-xl font-bold text-deep-indigo hover:text-signal-blue transition-colors">
              william ryan
            </span>
          </Link>
        </div>
      </div>

      <div className={`relative w-full overflow-hidden ${project.glance ? 'py-14 md:py-20' : 'h-[60vh]'}`}>
        <img
          src={project.heroImage}
          alt={project.heroImageAlt ?? project.title}
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-deep-indigo/80 via-deep-indigo/40 to-transparent" />
        {project.darkenHero && <div className="absolute inset-0 bg-deep-indigo/40" />}
        <div className={`${project.glance ? 'relative' : 'absolute inset-0'} flex items-center justify-center`}>
          <div className="text-center text-soft-white max-w-4xl px-6">
            <div className="mb-4">
              <span className="text-sm font-medium bg-signal-blue px-4 py-2 rounded-full">
                {project.category}
              </span>
            </div>
            <h1 className="text-5xl md:text-6xl font-bold mb-4">{project.title}</h1>
            <p className={`text-xl md:text-2xl font-light ${project.glance ? 'text-balance' : ''}`}>{project.subtitle}</p>
            {project.glance && (
              <a
                href={project.glance.paper.pdf}
                target="_blank"
                rel="noopener"
                className="mt-8 inline-flex items-center gap-2 bg-soft-white text-deep-indigo font-medium px-6 py-3 rounded-lg hover:bg-white"
              >
                <FileText size={20} aria-hidden="true" />
                Read the paper
              </a>
            )}
          </div>
        </div>
      </div>

      {(project.heroCaption || project.disclaimer) && (
        <div className="max-w-6xl mx-auto px-6 pt-4 text-sm text-slate-gray flex flex-col md:flex-row md:justify-between gap-x-8 gap-y-2">
          {project.heroCaption && <p>{project.heroCaption}</p>}
          {project.disclaimer && <p>{project.disclaimer}</p>}
        </div>
      )}

      <div className="max-w-6xl mx-auto px-6 py-12">
        <div className={`grid md:grid-cols-3 gap-6 ${project.glance ? '' : 'mb-12'}`}>
          <div className="bg-slate-gray/5 rounded-lg p-6">
            <div className="flex items-center gap-2 mb-3">
              <Target className="text-signal-blue" size={20} />
              <h2 className="font-semibold text-deep-indigo">Role</h2>
            </div>
            <p className="text-slate-gray">{project.role}</p>
          </div>
          <div className="bg-slate-gray/5 rounded-lg p-6">
            <div className="flex items-center gap-2 mb-3">
              <Clock className="text-signal-blue" size={20} />
              <h2 className="font-semibold text-deep-indigo">Duration</h2>
            </div>
            <p className="text-slate-gray">{project.duration}</p>
          </div>
          <div className="bg-slate-gray/5 rounded-lg p-6">
            <div className="flex items-center gap-2 mb-3">
              <UsersIcon className="text-signal-blue" size={20} />
              <h2 className="font-semibold text-deep-indigo">Team</h2>
            </div>
            <p className="text-slate-gray">{project.team}</p>
          </div>
          {project.program && (
            <div className="bg-slate-gray/5 rounded-lg p-6">
              <div className="flex items-center gap-2 mb-3">
                <GraduationCap className="text-signal-blue" size={20} />
                <h2 className="font-semibold text-deep-indigo">Program</h2>
              </div>
              <p className="text-slate-gray">{project.program}</p>
            </div>
          )}
          {project.caseStudy && (
            <div className="bg-slate-gray/5 rounded-lg p-6">
              <div className="flex items-center gap-2 mb-3">
                <MapPin className="text-signal-blue" size={20} />
                <h2 className="font-semibold text-deep-indigo">Case Study</h2>
              </div>
              <p className="text-slate-gray">{project.caseStudy}</p>
            </div>
          )}
          {project.methods && (
            <div className="bg-slate-gray/5 rounded-lg p-6">
              <div className="flex items-center gap-2 mb-3">
                <Search className="text-signal-blue" size={20} />
                <h2 className="font-semibold text-deep-indigo">Methods</h2>
              </div>
              <p className="text-slate-gray">{project.methods}</p>
            </div>
          )}
        </div>

        {project.overview && !project.glance && (
          <div ref={(el) => (sectionRefs.current.overview = el)} className="max-w-3xl mx-auto mb-12">
            <h2 className="text-3xl font-bold text-deep-indigo mb-4">Overview</h2>
            <p className="text-lg text-slate-gray leading-relaxed mb-6">{project.overview}</p>
            <div className="flex flex-wrap gap-2 mb-6">
              {project.tags.map((tag, index) => (
                <span
                  key={index}
                  className="text-sm bg-signal-blue/10 text-signal-blue px-3 py-1 rounded-full"
                >
                  {tag}
                </span>
              ))}
            </div>
            {project.headerQuote && (
              <div className="mt-8 pt-6 border-t border-slate-gray/20">
                <p className="text-lg text-slate-gray italic leading-relaxed">
                  {project.headerQuote}
                </p>
              </div>
            )}
          </div>
        )}
      </div>

      {project.glance && <Glance glance={project.glance} />}

      {project.outcome && (
        <div ref={(el) => (sectionRefs.current.outcome = el)} className="bg-signal-blue/5 py-16 mb-12">
          <div className="max-w-3xl mx-auto px-6 text-center">
            <h2 className="text-3xl font-bold text-deep-indigo mb-4">Outcome</h2>
            <p className="text-xl text-slate-gray leading-relaxed">{project.outcome}</p>
          </div>
        </div>
      )}

      {project.hcdPhases.theory && renderHCDPhase('theory', project.hcdPhases.theory)}
      {project.hcdPhases['cooking-in-quarantine'] && renderHCDPhase('cooking-in-quarantine', project.hcdPhases['cooking-in-quarantine'])}
      {project.hcdPhases['from-moms-kitchen'] && renderHCDPhase('from-moms-kitchen', project.hcdPhases['from-moms-kitchen'])}
      {project.hcdPhases['meet-the-players'] && renderHCDPhase('meet-the-players', project.hcdPhases['meet-the-players'])}
      {project.hcdPhases['explore-the-world'] && renderHCDPhase('explore-the-world', project.hcdPhases['explore-the-world'])}
      {project.hcdPhases.user && renderHCDPhase('user', project.hcdPhases.user)}
      {project.hcdPhases.define && renderHCDPhase('define', project.hcdPhases.define)}
      {project.hcdPhases.ideate && renderHCDPhase('ideate', project.hcdPhases.ideate)}
      {project.hcdPhases.prototype && renderHCDPhase('prototype', project.hcdPhases.prototype)}
      {project.hcdPhases.test && renderHCDPhase('test', project.hcdPhases.test)}

      {project.chapters && <Chapters chapters={project.chapters} renderSection={renderSection} />}

      {project.sections && project.sections.length > 0 && (
        <>
          <div
            ref={(el) => (sectionRefs.current['detailed-journey'] = el)}
            className="bg-slate-gray/5 py-16"
          >
            <div className="max-w-3xl mx-auto px-6 text-center">
              <h2 className="text-3xl font-bold text-deep-indigo mb-4">
                {id === 'teaching-testimonials' ? 'In Their Own Words' : 'The Story Behind the Project'}
              </h2>
            </div>
          </div>

          {project.sections.map((section, index) => renderSection(section, index))}
        </>
      )}

      {project.status && (
        <div className="bg-signal-blue/5 py-12">
          <p className="max-w-3xl mx-auto px-6 text-center text-xl font-semibold text-deep-indigo">{project.status}</p>
        </div>
      )}

      {project.disclaimer && (
        <p className="max-w-3xl mx-auto px-6 py-8 text-center text-sm text-slate-gray">{project.disclaimer}</p>
      )}

      <div className="bg-deep-indigo text-soft-white py-12">
        <div className="max-w-6xl mx-auto px-6">
          <div className="flex flex-col md:flex-row justify-between items-center gap-6">
            <div>
              <h2 className="text-2xl font-bold mb-2">Interested in continuing the story?</h2>
              <p className="text-slate-gray">Let's write another chapter together.</p>
            </div>
            <div className="flex gap-4">
              <Link
                to="/"
                className="border border-soft-white text-soft-white px-6 py-3 rounded-lg hover:bg-soft-white hover:text-deep-indigo transition-colors"
              >
                View Other Projects
              </Link>
              <Link
                to="/about"
                className="bg-signal-blue text-soft-white px-6 py-3 rounded-lg hover:bg-signal-blue/90 transition-colors"
              >
                Get in Touch
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

/** The paper, beside the project brief, what it means, and what's next. */
const Glance: React.FC<{ glance: ProjectGlance }> = ({ glance: { paper, brief, meaning, next } }) => (
  <div className="max-w-6xl mx-auto px-6 pb-16 grid lg:grid-cols-[26rem_minmax(0,1fr)] gap-10 lg:gap-14 items-start">
    <div className="space-y-10">
      <section>
        <h2 className="text-2xl font-bold text-deep-indigo mb-4">Project brief</h2>
        <dl className="space-y-4">
          {brief.map((item) => (
            <div key={item.label}>
              <dt className="font-semibold text-deep-indigo">{item.label}</dt>
              <dd className="text-slate-gray leading-relaxed">{item.text}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section>
        <h2 className="text-2xl font-bold text-deep-indigo mb-3">What it means for exhibits</h2>
        <p className="text-lg text-deep-indigo leading-relaxed">{meaning.text}</p>
        <ol className="mt-5 space-y-3">
          {meaning.points.map((point, idx) => (
            <li key={point.title} className="flex gap-4">
              <span aria-hidden="true" className="w-4 flex-none font-bold text-signal-blue">{idx + 1}</span>
              <p className="text-slate-gray leading-relaxed">
                <strong className="font-semibold text-deep-indigo">{point.title}</strong> {point.text}
              </p>
            </li>
          ))}
        </ol>
      </section>

      <section>
        <h2 className="text-2xl font-bold text-deep-indigo mb-3">What's next</h2>
        <p className="text-slate-gray leading-relaxed">{next}</p>
      </section>
    </div>

    <a
      href={paper.pdf}
      target="_blank"
      rel="noopener"
      className="group block bg-slate-gray/5 rounded-lg p-6 hover:shadow-lg lg:order-first"
    >
      <img src={paper.cover} alt={paper.coverAlt} className="mx-auto w-full max-w-sm bg-white shadow-lg lg:max-w-none" />
      <span className="mt-5 block font-semibold text-deep-indigo leading-snug group-hover:text-signal-blue">{paper.title}</span>
      <span className="mt-1 block text-sm text-slate-gray">{paper.meta}</span>
      <span className="mt-4 flex items-center justify-center gap-2 rounded-lg bg-deep-indigo px-6 py-3 font-medium text-soft-white">
        <FileText size={20} aria-hidden="true" />
        Read the paper
      </span>
    </a>
  </div>
);

/** A long case study folded into parts. Each title and summary tells the story on its own. */
const Chapters: React.FC<{
  chapters: ProjectChapter[];
  renderSection: (section: ProjectSection, index: number) => React.ReactNode;
}> = ({ chapters, renderSection }) => {
  const [open, setOpen] = useState<boolean[]>(chapters.map(() => false));
  const allOpen = open.every(Boolean);

  return (
    <div className="border-t border-slate-gray/20 pt-12 pb-16">
      <div className="max-w-3xl mx-auto px-6 mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold text-deep-indigo mb-2">The full case study</h2>
          <p className="text-lg text-slate-gray">Open any part for the detail.</p>
        </div>
        <button
          type="button"
          onClick={() => setOpen(chapters.map(() => !allOpen))}
          className="border border-slate-gray/30 text-deep-indigo px-4 py-2 rounded-lg hover:bg-slate-gray/5"
        >
          {allOpen ? 'Close all' : 'Open all'}
        </button>
      </div>

      {chapters.map((chapter, index) => (
        <details
          key={chapter.title}
          open={open[index]}
          onToggle={(event) => {
            const isOpen = event.currentTarget.open;
            setOpen((current) => current.map((value, idx) => (idx === index ? isOpen : value)));
          }}
          className="group/chapter"
        >
          <summary className="group/row mx-auto grid w-[calc(100%-3rem)] max-w-[45rem] cursor-pointer list-none grid-cols-[minmax(0,1fr)_auto] items-center gap-x-6 gap-y-1 border-t border-slate-gray/20 py-5 [&::-webkit-details-marker]:hidden">
            <h3 className="text-xl md:text-2xl font-semibold text-deep-indigo group-hover/row:text-signal-blue">{chapter.title}</h3>
            <span className="col-start-1 text-slate-gray">{chapter.summary}</span>
            <ChevronDown
              size={24}
              aria-hidden="true"
              className="col-start-2 row-span-2 row-start-1 text-signal-blue motion-safe:transition-transform group-open/chapter:rotate-180"
            />
          </summary>
          <div className="[&>*:first-child]:pt-0">
            {chapter.sections.map((section, idx) => renderSection(section, idx))}
          </div>
        </details>
      ))}
    </div>
  );
};

/** Turns **bold** and *italic* into tags. */
const renderInline = (text: string) =>
  text.split(/(\*\*.+?\*\*|\*.+?\*)/).map((part, idx) => {
    if (part.startsWith('**')) {
      return <strong key={idx} className="font-semibold text-deep-indigo">{part.slice(2, -2)}</strong>;
    }
    if (part.startsWith('*')) return <em key={idx}>{part.slice(1, -1)}</em>;
    return part;
  });

/** Blank lines split paragraphs; a block of "- " lines becomes a list. */
const RichText: React.FC<{ text: string; className: string }> = ({ text, className }) => (
  <div className={`space-y-4 ${className}`}>
    {text.split('\n\n').map((block, idx) =>
      block.startsWith('- ') ? (
        <ul key={idx} className="list-disc pl-6 space-y-2">
          {block.split('\n').map((line) => (
            <li key={line}>{renderInline(line.slice(2))}</li>
          ))}
        </ul>
      ) : (
        <p key={idx}>{renderInline(block)}</p>
      )
    )}
  </div>
);

/** A table on wide screens; on phones each row stacks, with its column names repeated. */
const StackedTable: React.FC<{ headers: string[]; rows: string[][] }> = ({ headers, rows }) => (
  <div className="max-w-5xl mx-auto px-6 pb-12">
    <table className="hidden md:table w-full text-left">
      <thead>
        <tr className="border-b-2 border-deep-indigo text-deep-indigo">
          {headers.map((header) => (
            <th key={header} scope="col" className="py-3 pr-6 font-semibold">{header}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map(([name, ...cells]) => (
          <tr key={name} className="border-b border-slate-gray/20 align-top">
            <th scope="row" className="py-4 pr-6 font-semibold text-deep-indigo whitespace-nowrap">{name}</th>
            {cells.map((cell) => (
              <td key={cell} className="py-4 pr-6 text-slate-gray leading-relaxed">{cell}</td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
    <ul className="md:hidden space-y-6">
      {rows.map(([name, ...cells]) => (
        <li key={name} className="border-t border-slate-gray/20 pt-4">
          <p className="text-lg font-semibold text-deep-indigo">{name}</p>
          <dl>
            {cells.map((cell, idx) => (
              <div key={cell} className="mt-2">
                <dt className="text-sm font-medium text-deep-indigo">{headers[idx + 1]}</dt>
                <dd className="text-slate-gray leading-relaxed">{cell}</dd>
              </div>
            ))}
          </dl>
        </li>
      ))}
    </ul>
  </div>
);

/**
 * A captioned drawing, picture, or row of pictures, shown whole. SVG labels get too
 * small on phones, so a figure can give `bars` or `lists` to show there instead.
 */
const Figure: React.FC<{ section: ProjectSection }> = ({ section }) => {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [isOpen, setIsOpen] = useState(false);
  const phoneVersion = section.bars || section.lists;

  useEffect(() => {
    if (!isOpen) return;
    dialogRef.current?.showModal();
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  const picture = section.svg ? (
    <span role="img" aria-label={section.imageAlt} className="case-figure" dangerouslySetInnerHTML={{ __html: section.svg }} />
  ) : (
    <img src={section.image} alt={section.imageAlt} className="w-full mix-blend-multiply" />
  );

  return (
    <figure className="max-w-5xl mx-auto px-6 pb-12">
      {section.images ? (
        <div className="grid sm:grid-cols-3 gap-4">
          {section.images.map((image) => (
            <div key={image.src} className="bg-slate-gray/5 rounded-lg p-2">
              <img src={image.src} alt={image.alt} className="w-full mix-blend-multiply" />
            </div>
          ))}
        </div>
      ) : section.enlarge ? (
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          aria-haspopup="dialog"
          className="group block w-full bg-slate-gray/5 rounded-lg p-2 md:p-4 cursor-zoom-in hover:shadow-lg"
        >
          {picture}
          <span className="mt-2 flex items-center justify-center gap-2 text-sm font-medium text-deep-indigo group-hover:text-signal-blue">
            <Maximize2 size={16} aria-hidden="true" />
            Enlarge
          </span>
        </button>
      ) : (
        <div className={`bg-slate-gray/5 rounded-lg p-2 md:p-4 ${phoneVersion ? 'hidden md:block' : ''}`}>{picture}</div>
      )}

      {section.bars && (
        <div className="md:hidden bg-slate-gray/5 rounded-lg p-5">
          <ul className="space-y-5">
            {section.bars.map((bar) => (
              <li key={bar.label}>
                <p className="flex justify-between gap-4 text-deep-indigo">
                  <span>{bar.label}</span>
                  <span className="font-semibold whitespace-nowrap">{bar.value} of {bar.total}</span>
                </p>
                <div
                  className={`mt-2 h-4 rounded-r ${bar.highlight ? 'bg-signal-blue' : 'bg-deep-indigo'}`}
                  style={{ width: `${(bar.value / bar.total) * 100}%` }}
                />
              </li>
            ))}
          </ul>
          {section.phoneNote && <p className="mt-5 text-sm text-slate-gray">{section.phoneNote}</p>}
        </div>
      )}

      {section.lists && (
        <div className="md:hidden bg-slate-gray/5 rounded-lg p-5 space-y-6">
          {section.lists.map((list) => (
            <div key={list.title}>
              <p className="text-lg font-semibold text-deep-indigo">{list.title}</p>
              <ul className="mt-2 space-y-2 text-deep-indigo">
                {list.items.map((item) => (
                  <li key={item}>
                    {list.underlined?.includes(item) ? (
                      <span className="font-semibold border-b-2 border-signal-blue">{item}</span>
                    ) : (
                      item
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
          {section.phoneNote && <p className="text-sm text-slate-gray">{section.phoneNote}</p>}
        </div>
      )}

      {section.caption && (
        <figcaption className="mt-3 text-sm text-slate-gray text-center leading-relaxed max-w-3xl mx-auto">
          {section.caption}
        </figcaption>
      )}

      {isOpen && (
        <dialog
          ref={dialogRef}
          aria-label={section.caption}
          onClose={() => setIsOpen(false)}
          onClick={(event) => {
            if (event.target === dialogRef.current) dialogRef.current?.close();
          }}
          className="m-auto w-[calc(100%-1.5rem)] max-w-[100rem] rounded-lg bg-white p-0 shadow-2xl backdrop:bg-deep-indigo/70"
        >
          <div className="flex max-h-[calc(100dvh-3rem)] flex-col">
            <div className="flex justify-end p-2">
              <button
                type="button"
                onClick={() => dialogRef.current?.close()}
                aria-label="Close"
                className="rounded-full p-2 text-slate-gray hover:bg-slate-gray/10 hover:text-deep-indigo"
              >
                <X size={24} aria-hidden="true" />
              </button>
            </div>
            <div className="min-h-0 overflow-auto px-4 pb-4">
              {/* Fits the window's height; phones scroll sideways to read it full size */}
              <div className="min-w-[60rem] [&_img]:mx-auto [&_img]:w-auto [&_img]:max-h-[calc(100dvh-8rem)] [&_svg]:max-h-[calc(100dvh-8rem)]">
                {picture}
              </div>
            </div>
          </div>
        </dialog>
      )}
    </figure>
  );
};

const ImageCarousel: React.FC<{ images: Array<{ src: string; alt: string }> }> = ({ images }) => {
  const [currentIndex, setCurrentIndex] = useState(0);

  const nextSlide = () => {
    setCurrentIndex((prev) => (prev + 1) % images.length);
  };

  const prevSlide = () => {
    setCurrentIndex((prev) => (prev - 1 + images.length) % images.length);
  };

  if (!images || images.length === 0) return null;

  return (
    <div className="w-full py-12 bg-slate-gray/5">
      <div className="max-w-5xl mx-auto px-6">
        <div className="relative">
          <div className="aspect-[16/9] overflow-hidden rounded-lg shadow-xl">
            <img
              src={images[currentIndex].src}
              alt={images[currentIndex].alt}
              className="w-full h-full object-cover"
            />
          </div>

          {images.length > 1 && (
            <>
              <button
                onClick={prevSlide}
                className="absolute left-4 top-1/2 -translate-y-1/2 bg-white/90 hover:bg-white text-deep-indigo p-3 rounded-full shadow-lg transition-all"
                aria-label="Previous image"
              >
                <ChevronLeft size={24} />
              </button>
              <button
                onClick={nextSlide}
                className="absolute right-4 top-1/2 -translate-y-1/2 bg-white/90 hover:bg-white text-deep-indigo p-3 rounded-full shadow-lg transition-all"
                aria-label="Next image"
              >
                <ChevronRight size={24} />
              </button>

              <div className="flex justify-center gap-2 mt-4">
                {images.map((_, idx) => (
                  <button
                    key={idx}
                    onClick={() => setCurrentIndex(idx)}
                    className={`w-2 h-2 rounded-full transition-all ${
                      idx === currentIndex ? 'bg-signal-blue w-8' : 'bg-slate-gray/30'
                    }`}
                    aria-label={`Go to image ${idx + 1}`}
                  />
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

const PlayerTabs: React.FC<{ players: Player[] }> = ({ players }) => {
  const [activePlayer, setActivePlayer] = useState(0);

  if (!players || players.length === 0) return null;

  return (
    <div className="w-full py-8">
      <div className="max-w-4xl mx-auto">
        <div className="flex overflow-x-auto gap-2 mb-6 pb-2">
          {players.map((player, idx) => (
            <button
              key={idx}
              onClick={() => setActivePlayer(idx)}
              className={`flex-shrink-0 px-4 py-2 rounded-lg font-medium transition-all ${
                idx === activePlayer
                  ? 'bg-signal-blue text-soft-white'
                  : 'bg-slate-gray/10 text-slate-gray hover:bg-slate-gray/20'
              }`}
            >
              {player.name}
            </button>
          ))}
        </div>

        <div className="bg-slate-gray/5 rounded-lg p-6">
          <div className="grid md:grid-cols-3 gap-6">
            <div className="md:col-span-1">
              <img
                src={players[activePlayer].image}
                alt={players[activePlayer].name}
                className="w-full aspect-[1/2] object-cover rounded-lg shadow-md"
              />
            </div>
            <div className="md:col-span-2 flex flex-col justify-center">
              <h3 className="text-2xl font-bold text-deep-indigo mb-4">
                {players[activePlayer].name}
              </h3>
              <p className="text-slate-gray leading-relaxed">
                {players[activePlayer].description}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProjectDetailPage;
