/*
 * Content for /workbench: small projects pinned to a pegboard, not case studies
 * (those live in projectsData.ts).
 *
 * Three layers, so nobody gets the whole project at once:
 *   1. On the board: picture, title, status, and tags. Nothing else.
 *   2. Card opened: the one- or two-sentence `hook` and the first panel.
 *   3. Inside the card: the other panels, and the dots within each screen.
 * Keep hooks, spots, and answers to a sentence or two.
 *
 * Images go in public/workbench/<project id>/.
 */

/** A dot on a screen. `x` and `y` are percentages from the top left. */
export interface ScreenSpot {
  x: number;
  y: number;
  title: string;
  body: string;
}

export interface ProjectScreen {
  name: string;
  /** Path under public/. 1600x1112, so every screen fits the same frame. */
  image: string;
  imageAlt: string;
  spots: ScreenSpot[];
}

export interface BuildStage {
  label: string;
  status: 'built' | 'next' | 'later';
}

export interface WorkbenchPanel {
  /**
   * 'screens' and 'build' work for any project. 'recorder' and 'spigot' are
   * one-off interactive pieces (RecorderToy.tsx, and SpigotToy in Workbench.tsx).
   */
  type: 'screens' | 'build' | 'recorder' | 'spigot';
  /** Button text. Not shown when a project has only one panel. */
  label: string;
  screens?: ProjectScreen[];
  questions?: Array<{ question: string; answer: string }>;
  stages?: BuildStage[];
}

export interface WorkbenchProject {
  id: string;
  title: string;
  status: 'In progress' | 'Not built yet';
  tags: string[];
  hook: string;
  /** Path under public/, 1200x834. Leave it out for a blueprint card. */
  coverImage?: string;
  /** Drawing for a blueprint card, from `drawings` in Workbench.tsx. */
  coverDrawing?: 'spigot';
  panels: WorkbenchPanel[];
}

export const workbenchProjects: WorkbenchProject[] = [
  {
    id: 'recorder-trainer',
    title: 'Alto Recorder Trainer',
    status: 'In progress',
    tags: ['iPad app', 'Music', 'AI-assisted'],
    hook: 'I miss practicing music, so I\'m teaching myself the alto recorder. This is the practice partner I\'m building along the way.',
    coverImage: 'workbench/recorder-trainer/cover.webp',
    panels: [
      {
        type: 'screens',
        label: 'Look around',
        screens: [
          {
            name: 'Play along',
            image: 'workbench/recorder-trainer/play-along.webp',
            imageAlt: 'iPad screen showing Amazing Grace on a treble staff, with note names and small fingering diagrams under the notes. One note is highlighted in blue, and a large recorder diagram on the right shows how to finger it.',
            spots: [
              {
                x: 29.1,
                y: 51,
                title: 'It waits for you',
                body: 'The song holds here until you play the right note.'
              },
              {
                x: 77,
                y: 47,
                title: 'Shape before color',
                body: 'A pinched thumb gets a notch as well as orange, so you can read it without seeing the color.'
              }
            ]
          },
          {
            name: 'Fingering chart',
            image: 'workbench/recorder-trainer/fingering-chart.webp',
            imageAlt: 'Fingering chart for F sharp 6: a recorder diagram with an orange, notched thumb hole, the note on a staff, a tip to close the bell end against your knee, and a piano keyboard from F4 to G6.',
            spots: [
              {
                x: 18.5,
                y: 80,
                title: 'Yes, your knee',
                body: 'F♯6 needs the end of the recorder closed, so you press it against your knee.'
              },
              {
                x: 89,
                y: 15.9,
                title: 'Or just play it',
                body: 'Turn on Listen, play a note, and the chart jumps to it.'
              }
            ]
          },
          {
            name: 'Noise gate',
            image: 'workbench/recorder-trainer/noise-gate.webp',
            imageAlt: 'Settings screen with controls for reference pitch and tuning tolerance, and a noise gate slider with a level meter underneath.',
            spots: [
              {
                x: 14,
                y: 49.5,
                title: 'What the tests missed',
                body: 'Every automated test passed. Then the app ignored my soft low notes, because this gate was too strict.'
              }
            ]
          },
          {
            name: 'Play in time',
            image: 'workbench/recorder-trainer/melody-warning.webp',
            imageAlt: 'Danny Boy in Play in time mode, with an orange message recommending headphones because the microphone also hears the app.',
            spots: [
              {
                x: 90,
                y: 25.9,
                title: 'Admitting the trade-off',
                body: 'The microphone hears the app\'s melody too, which inflates your score. So the app says so.'
              }
            ]
          }
        ]
      },
      {
        type: 'recorder',
        label: 'Play a tune'
      },
      {
        type: 'build',
        label: 'The build',
        questions: [
          {
            question: 'Why build one?',
            answer: 'The recorder apps I found only support the soprano. The alto has its own fingerings and its own range.'
          },
          {
            question: 'Who does what?',
            answer: 'I wrote the spec, made the design decisions, and tested each stage on my iPad with my own alto. Claude Code wrote the code.'
          }
        ],
        stages: [
          { label: 'Fingering chart and tuner', status: 'built' },
          { label: 'Sheet music and play-along', status: 'built' },
          { label: 'Importing songs', status: 'next' },
          { label: 'Accessibility, a real name, and an icon', status: 'later' }
        ]
      }
    ]
  },
  {
    // Placeholder until the build starts.
    id: 'home-irrigation',
    title: 'Home irrigation',
    status: 'Not built yet',
    tags: ['Internet of Things'],
    hook: 'My students built smart, weather-based irrigation systems in the Internet of Things course I designed and taught. The one for my own home is still just a drawing.',
    coverDrawing: 'spigot',
    panels: [{ type: 'spigot', label: 'The drawing' }]
  }
];
