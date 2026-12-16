import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { Link } from 'react-router-dom';
import { Check, X } from 'lucide-react';
import RecorderToy from './RecorderToy';
import { workbenchProjects } from '../data/workbenchData';
import type { BuildStage, WorkbenchPanel, WorkbenchProject } from '../data/workbenchData';
import { getAssetPath } from '../lib/assets';

const PIN_COLORS = ['bg-signal-blue', 'bg-tech-teal', 'bg-deep-indigo'];

/**
 * Runs a state change as a view transition, so a card grows off the board into
 * its opened view. Browsers without view transitions just swap.
 */
const withTransition = (update: () => void, onDone?: () => void) => {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reducedMotion || typeof document.startViewTransition !== 'function') {
    update();
    onDone?.();
    return;
  }
  const transition = document.startViewTransition(() => flushSync(update));
  transition.ready.catch(() => undefined); // rejects when a newer transition takes over
  transition.finished.finally(onDone);
};

const Workbench: React.FC = () => {
  const [openId, setOpenId] = useState<string | null>(null);
  // The card that is moving between the board and its opened view
  const [movingId, setMovingId] = useState<string | null>(null);
  const openProject = workbenchProjects.find((project) => project.id === openId);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const openCard = (id: string) => {
    flushSync(() => setMovingId(id));
    withTransition(() => setOpenId(id));
  };

  const closeCard = () => {
    if (!openId) return;
    withTransition(() => setOpenId(null), () => {
      setMovingId(null);
      // Once the card is back on the board, return keyboard focus to it
      window.setTimeout(() => document.getElementById(`card-${openId}`)?.focus({ preventScroll: true }));
    });
  };

  return (
    <div className="min-h-screen bg-soft-white flex flex-col">
      {/* Navigation Header */}
      <div className="bg-soft-white border-b border-slate-gray/10 py-4">
        <div className="max-w-6xl mx-auto px-6 flex justify-between items-center">
          <Link to="/" className="flex items-center gap-3 hover:opacity-80 transition-opacity">
            <img
              src={getAssetPath('personalLogoV2grey.svg')}
              alt="William Ryan Logo"
              className="w-8 h-8"
            />
            <span className="hidden sm:inline text-xl font-bold text-deep-indigo hover:text-signal-blue transition-colors">
              william ryan
            </span>
          </Link>

          <div className="flex items-center gap-4 sm:gap-8 text-sm sm:text-base">
            <Link
              to="/"
              className="text-slate-gray hover:text-deep-indigo font-medium"
            >
              work
            </Link>
            <Link
              to="/about"
              className="text-slate-gray hover:text-deep-indigo font-medium"
            >
              about
            </Link>
            <Link
              to="/bookshelf"
              className="text-slate-gray hover:text-deep-indigo font-medium"
            >
              <span className="hidden sm:inline">the </span>bookshelf
            </Link>
            <Link
              to="/workbench"
              className="text-slate-gray hover:text-deep-indigo font-medium"
            >
              <span className="hidden sm:inline">the </span>workbench
            </Link>
          </div>
        </div>
      </div>

      {/* Header */}
      <div className="py-12 max-w-6xl mx-auto px-6 text-center">
        <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold mb-8 text-deep-indigo">the workbench</h1>
        <p className="text-2xl md:text-3xl font-bold text-deep-indigo max-w-3xl mx-auto leading-relaxed text-balance">
          I believe every project is a classroom
        </p>
        <p className="mt-4 text-slate-gray leading-relaxed">
          Take a card off the board and poke around.
        </p>
      </div>

      {/* The pegboard */}
      <main className="pegboard flex-1 py-16 md:py-20">
        <ul className="max-w-6xl mx-auto px-6 flex flex-wrap justify-center items-start gap-x-16 gap-y-16">
          {workbenchProjects.map((project, index) => (
            <PinnedCard
              key={project.id}
              project={project}
              pinColor={PIN_COLORS[index % PIN_COLORS.length]}
              tilt={index % 2 === 0 ? '-rotate-1' : 'rotate-2 md:mt-12'}
              isOpen={project.id === openId}
              isMoving={project.id === movingId}
              onOpen={() => openCard(project.id)}
            />
          ))}
        </ul>
      </main>

      {/* The edge of the bench, under the board */}
      <div aria-hidden="true">
        <div className="h-4 bg-warm-sand" />
        <div className="h-2 bg-warm-sand brightness-75" />
      </div>

      {openProject && <OpenedCard project={openProject} onClose={closeCard} />}
    </div>
  );
};

interface PinnedCardProps {
  project: WorkbenchProject;
  pinColor: string;
  tilt: string;
  isOpen: boolean;
  isMoving: boolean;
  onOpen: () => void;
}

/** On the board: picture, title, status, and tags only. */
const PinnedCard: React.FC<PinnedCardProps> = ({ project, pinColor, tilt, isOpen, isMoving, onOpen }) => (
  <li className={`relative w-full ${project.coverImage ? 'sm:w-[34rem]' : 'sm:w-80'} ${tilt}`}>
    {/* While a card is off the board, its outline shows where it goes back */}
    {isOpen && <div className="absolute inset-0 rounded-md border-2 border-dashed border-deep-indigo/40" />}
    <button
      id={`card-${project.id}`}
      type="button"
      onClick={onOpen}
      aria-haspopup="dialog"
      className={`group relative block w-full rounded-md bg-white p-3 pb-5 text-left shadow-lg hover:-translate-y-1.5 hover:rotate-1 hover:shadow-2xl motion-reduce:hover:transform-none ${
        isOpen ? 'invisible' : ''
      }`}
      style={{ viewTransitionName: isMoving && !isOpen ? 'workbench-card' : undefined }}
    >
      <Pin color={pinColor} />
      {project.coverImage ? (
        <img
          src={getAssetPath(project.coverImage)}
          alt=""
          width={1200}
          height={834}
          className="w-full rounded-sm border border-slate-gray/15"
        />
      ) : (
        <span className="blueprint block aspect-square rounded-sm p-8">
          <BlueprintDrawing name={project.coverDrawing} />
        </span>
      )}
      <span className="mt-4 block px-2 text-2xl font-bold text-deep-indigo group-hover:text-signal-blue">
        {project.title}
      </span>
      <span className="mt-3 block px-2">
        <Tags project={project} />
      </span>
    </button>
  </li>
);

const Pin: React.FC<{ color: string }> = ({ color }) => (
  <span
    aria-hidden="true"
    className={`absolute -top-3 left-1/2 z-10 h-6 w-6 -translate-x-1/2 rounded-full shadow-md ${color}`}
  >
    <span className="absolute left-1.5 top-1 h-2 w-2 rounded-full bg-white/50" />
  </span>
);

const Tags: React.FC<{ project: WorkbenchProject }> = ({ project }) => (
  <span className="flex flex-wrap gap-2">
    <span
      className={`text-xs font-medium text-deep-indigo px-2 py-1 rounded-md ${
        project.status === 'In progress' ? 'bg-tech-teal/20' : 'bg-warm-sand/50'
      }`}
    >
      {project.status}
    </span>
    {project.tags.map((tag) => (
      <span key={tag} className="text-xs bg-slate-gray/10 text-deep-indigo px-2 py-1 rounded-md">
        {tag}
      </span>
    ))}
  </span>
);

/** Off the board: a short hook and one panel at a time. */
const OpenedCard: React.FC<{ project: WorkbenchProject; onClose: () => void }> = ({ project, onClose }) => {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [activePanel, setActivePanel] = useState(0);
  const panel = project.panels[activePanel];
  const titleId = `${project.id}-title`;

  useLayoutEffect(() => {
    dialogRef.current?.showModal();
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = '';
    };
  }, []);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClose={onClose}
      onClick={(event) => {
        if (event.target === dialogRef.current) onClose();
      }}
      className={`m-auto w-[calc(100%-1.5rem)] max-w-none overflow-visible rounded-md bg-white p-0 shadow-2xl backdrop:bg-deep-indigo/70 ${
        project.panels.length > 1 ? 'lg:w-[62rem]' : 'md:w-[46rem]'
      }`}
      style={{ viewTransitionName: 'workbench-card' }}
    >
      <Pin color={PIN_COLORS[workbenchProjects.indexOf(project) % PIN_COLORS.length]} />
      <div className="flex max-h-[calc(100dvh-3rem)] flex-col">
        {/* The title and close button stay put; everything below them scrolls */}
        <div className="flex items-start justify-between gap-4 px-5 pb-3 pt-6 sm:px-8 sm:pt-8">
          <h2 id={titleId} className="text-2xl md:text-3xl font-bold text-deep-indigo">{project.title}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Put the card back"
            className="-mr-2 -mt-1 flex-none rounded-full p-2 text-slate-gray hover:bg-slate-gray/10 hover:text-deep-indigo"
          >
            <X size={24} aria-hidden="true" />
          </button>
        </div>

        <div className="min-h-0 overflow-y-auto px-5 pb-5 sm:px-8 sm:pb-8">
          <Tags project={project} />
          <p className="mt-4 max-w-2xl text-slate-gray leading-relaxed">{project.hook}</p>

          {project.panels.length > 1 && (
            <div className="mt-5 flex flex-wrap gap-2" role="group" aria-label="Explore this project">
              {project.panels.map((option, index) => (
                <button
                  key={option.label}
                  type="button"
                  aria-pressed={index === activePanel}
                  onClick={() => setActivePanel(index)}
                  className={`rounded-full px-3 py-2 text-sm font-medium sm:px-4 ${
                    index === activePanel
                      ? 'bg-deep-indigo text-soft-white'
                      : 'bg-signal-blue/10 text-signal-blue hover:bg-signal-blue/20'
                  }`}
                >
                  {option.label}
                </button>
              ))}
            </div>
          )}

          <div key={panel.label} className={`stage-in mt-6 ${project.panels.length > 1 ? 'lg:min-h-[27.75rem]' : ''}`}>
            {panel.type === 'screens' && <ScreensPanel panel={panel} />}
            {panel.type === 'recorder' && <RecorderToy />}
            {panel.type === 'build' && <BuildPanel panel={panel} />}
            {panel.type === 'spigot' && <SpigotToy />}
          </div>
        </div>
      </div>
    </dialog>
  );
};

/** One screen at a time, with dots to pick for a closer look. */
const ScreensPanel: React.FC<{ panel: WorkbenchPanel }> = ({ panel }) => {
  const screens = panel.screens ?? [];
  const [activeScreen, setActiveScreen] = useState(0);
  const [activeSpot, setActiveSpot] = useState<number | null>(null);
  const [seen, setSeen] = useState<string[]>([]);
  const screen = screens[activeScreen];
  const spot = activeSpot === null ? undefined : screen.spots[activeSpot];

  const pickScreen = (index: number) => {
    setActiveScreen(index);
    setActiveSpot(null);
  };

  const pickSpot = (index: number) => {
    setActiveSpot(index);
    setSeen([...seen, screen.spots[index].title]);
  };

  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_17rem] lg:gap-8">
      <div className="rounded-2xl bg-deep-indigo p-2 md:rounded-3xl md:p-3">
        <div className="relative">
          <img
            src={getAssetPath(screen.image)}
            alt={screen.imageAlt}
            width={1600}
            height={1112}
            className="w-full rounded-lg md:rounded-xl"
          />
          {screen.spots.map((option, index) => {
            const isActive = index === activeSpot;
            const isSeen = seen.includes(option.title);
            return (
              <button
                key={option.title}
                type="button"
                aria-label={option.title}
                aria-pressed={isActive}
                onClick={() => pickSpot(index)}
                className="absolute flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full"
                style={{ left: `${option.x}%`, top: `${option.y}%` }}
              >
                {!isSeen && (
                  <span className="absolute h-6 w-6 rounded-full bg-signal-blue/60 motion-safe:animate-ping" />
                )}
                <span
                  className={`relative rounded-full border-[3px] border-white shadow-lg transition-all ${
                    isActive ? 'h-8 w-8 bg-deep-indigo' : `h-6 w-6 ${isSeen ? 'bg-tech-teal' : 'bg-signal-blue'}`
                  }`}
                />
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex flex-col gap-4 lg:gap-5 lg:justify-between">
        <div className="min-h-[7rem]" aria-live="polite">
          {spot ? (
            <div key={spot.title} className="stage-in">
              <h3 className="text-lg font-bold text-deep-indigo">{spot.title}</h3>
              <p className="mt-2 text-slate-gray leading-relaxed">{spot.body}</p>
            </div>
          ) : (
            <p className="text-slate-gray">Pick a blue dot to look closer.</p>
          )}
        </div>
        <div className="grid grid-cols-4 items-start gap-3 lg:grid-cols-2">
          {screens.map((option, index) => (
            <button
              key={option.name}
              type="button"
              aria-pressed={index === activeScreen}
              onClick={() => pickScreen(index)}
              className="group text-left"
            >
              <img
                src={getAssetPath(option.image)}
                alt=""
                width={1600}
                height={1112}
                className={`w-full rounded-md border-2 ${
                  index === activeScreen ? 'border-signal-blue' : 'border-slate-gray/20 group-hover:border-signal-blue/50'
                }`}
              />
              <span className={`mt-1 block text-xs leading-tight ${
                index === activeScreen ? 'font-semibold text-deep-indigo' : 'text-slate-gray'
              }`}>
                {option.name}
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

const BuildPanel: React.FC<{ panel: WorkbenchPanel }> = ({ panel }) => (
  <div>
    <div className="grid gap-6 md:grid-cols-2 md:gap-10">
      {panel.questions?.map((item) => (
        <div key={item.question}>
          <h3 className="text-lg font-bold text-deep-indigo">{item.question}</h3>
          <p className="mt-2 text-slate-gray leading-relaxed">{item.answer}</p>
        </div>
      ))}
    </div>
    {panel.stages && (
      <>
        <h3 className="mt-10 text-lg font-bold text-deep-indigo">How far along is it?</h3>
        <ol className="mt-4 grid gap-x-6 gap-y-5 sm:grid-cols-2 lg:grid-cols-4">
          {panel.stages.map((stage, index) => (
            <StageItem key={stage.label} stage={stage} number={index + 1} />
          ))}
        </ol>
      </>
    )}
  </div>
);

const StageItem: React.FC<{ stage: BuildStage; number: number }> = ({ stage, number }) => {
  const barColor = {
    built: 'bg-tech-teal',
    next: 'bg-warm-sand',
    later: 'bg-slate-gray/20',
  }[stage.status];
  const statusText = { built: 'Built', next: 'Up next', later: 'Later' }[stage.status];

  return (
    <li>
      <div className={`h-1.5 rounded-full ${barColor}`} />
      <p className="mt-3 font-medium text-deep-indigo">{number}. {stage.label}</p>
      <p className="mt-1 flex items-center gap-1 text-sm text-slate-gray">
        {stage.status === 'built' && <Check size={14} className="text-tech-teal" aria-hidden="true" />}
        {statusText}
      </p>
    </li>
  );
};

/** A garden spigot in dashed blueprint lines. */
const SpigotDrawing: React.FC<{ running?: boolean }> = ({ running = false }) => (
  <svg viewBox="0 0 200 200" className="h-full w-full" aria-hidden="true">
    <g
      className="fill-soft-white/10 stroke-soft-white"
      strokeWidth={2}
      strokeDasharray="6 4"
      strokeLinejoin="round"
    >
      <path d="M24 62 h14 v10 h46 v-14 h8 v-18 h16 v18 h8 v14 C150 72 168 92 168 122 v12 h6 v16 h-46 v-16 h6 v-12 C134 110 126 104 112 104 H38 v10 H24 Z" />
      <path
        d="M66 22 h68 a9 9 0 0 1 0 18 h-68 a9 9 0 0 1 0 -18 Z"
        className={`spigot-handle ${running ? 'spigot-handle-on' : ''}`}
      />
    </g>
    <path
      d="M151 158 C156 166 159 170 159 175 a8 8 0 0 1 -16 0 C143 170 146 166 151 158 Z"
      className={running ? 'spigot-drop fill-signal-blue' : 'fill-none stroke-soft-white/50'}
      strokeWidth={1.5}
      strokeDasharray={running ? undefined : '4 3'}
    />
  </svg>
);

const drawings: Record<NonNullable<WorkbenchProject['coverDrawing']>, React.FC> = {
  spigot: SpigotDrawing,
};

/** A blueprint card without a drawing yet is just blank blueprint paper. */
const BlueprintDrawing: React.FC<{ name: WorkbenchProject['coverDrawing'] }> = ({ name }) => {
  if (!name) return null;
  const Drawing = drawings[name];
  return <Drawing />;
};

const SpigotToy: React.FC = () => {
  const [running, setRunning] = useState(false);

  return (
    <div>
      <div className="blueprint flex h-72 justify-center rounded-md p-6 md:h-80">
        <SpigotDrawing running={running} />
      </div>
      <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-3">
        <button
          type="button"
          aria-pressed={running}
          onClick={() => setRunning(!running)}
          className="rounded-lg bg-signal-blue px-5 py-3 font-medium text-soft-white hover:bg-signal-blue/90"
        >
          {running ? 'Turn it off' : 'Turn it on'}
        </button>
        <p className="text-slate-gray" aria-live="polite">
          {running ? 'One imaginary drip at a time. Nothing is hooked up yet.' : ''}
        </p>
      </div>
    </div>
  );
};

export default Workbench;
