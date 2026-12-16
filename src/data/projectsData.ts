import { getAssetPath } from '../lib/assets';
import attentionTallySvg from './figures/attention-tally.svg?raw';
import effortMapSvg from './figures/effort-map.svg?raw';
import needsOverlapSvg from './figures/needs-overlap.svg?raw';

export interface Player {
  name: string;
  image: string;
  description: string;
}

export interface SectionCard {
  label?: string;
  title: string;
  content: string;
  // The line the card builds to, e.g. what a sprint led to, or what an insight rests on
  footer?: { label: string; text: string };
}

export interface ProjectSection {
  type:
    | 'text'
    | 'cards'
    | 'table'
    | 'figure'
    | 'chips'
    | 'image'
    | 'split'
    | 'quote'
    | 'stats'
    | 'video'
    | 'carousel'
    | 'pdf'
    | 'pdfSplit'
    | 'playerTabs'
    | 'imageWithDisclaimer';
  title?: string;
  subtitle?: string;
  content?: string;
  image?: string;
  imageAlt?: string;
  imagePosition?: 'left' | 'right';
  quote?: string;
  author?: string;
  stats?: Array<{ label: string; value: string }>;
  video?: string;
  videoAlt?: string;
  images?: Array<{ src: string; alt: string }>;
  pdf?: string;
  pdfAlt?: string;
  pdfPosition?: 'left' | 'right';
  players?: Player[];
  disclaimer?: string;
  lead?: boolean; // text: larger type, for an opening statement
  cards?: SectionCard[];
  headers?: string[]; // table: the first column names each row
  rows?: string[][];
  chips?: Array<{ label: string; highlight?: boolean }>;
  // figure: one `svg` or `image`, or a row of `images`
  svg?: string;
  caption?: string;
  enlarge?: boolean;
  // figure: what phones show in place of an SVG with small labels
  bars?: Array<{ label: string; value: number; total: number; highlight?: boolean }>;
  lists?: Array<{ title: string; items: string[]; underlined?: string[] }>;
  phoneNote?: string;
}

// The story in one screen: the project brief, what it means, and what's next, beside the paper itself
export interface ProjectGlance {
  paper: { title: string; meta: string; cover: string; coverAlt: string; pdf: string };
  brief: Array<{ label: string; text: string }>;
  meaning: { text: string; points: Array<{ title: string; text: string }> };
  next: string;
}

// One part of a long case study, closed until a reader opens it
export interface ProjectChapter {
  title: string;
  summary: string;
  sections: ProjectSection[];
}

export interface Project {
  id: string;
  title: string;
  subtitle: string;
  category: string;
  heroImage: string;
  overview: string;
  role: string;
  duration: string;
  team: string;
  tags: string[];
  headerQuote?: string;
  draft?: boolean; // shows in `npm run dev` only, never in a production build
  status?: string; // closing line, for a project that isn't finished
  heroImageAlt?: string;
  heroCaption?: string;
  darkenHero?: boolean; // for a hero photo too bright to read the title over
  program?: string;
  caseStudy?: string;
  methods?: string;
  glance?: ProjectGlance; // leads the project page in place of `overview`; cards still use `overview`
  chapters?: ProjectChapter[]; // folds a long case study; shown before any `sections`
  disclaimer?: string; // shown under the hero and again at the end
  metaTitle?: string;
  metaDescription?: string;
  hcdPhases: {
    // Non-HCD story sections, rendered before the HCD phases (see ProjectDetailPage)
    theory?: ProjectSection[];
    'cooking-in-quarantine'?: ProjectSection[];
    'from-moms-kitchen'?: ProjectSection[];
    'meet-the-players'?: ProjectSection[];
    'explore-the-world'?: ProjectSection[];
    // Standard HCD phases
    user?: ProjectSection[];
    define?: ProjectSection[];
    ideate?: ProjectSection[];
    prototype?: ProjectSection[];
    test?: ProjectSection[];
  };
  outcome: string;
  sections: ProjectSection[];
}

export const projects: Project[] = [
  {
    id: 'dynamic-dioramas',
    title: 'Dynamic Dioramas',
    subtitle: 'Dioramas don\'t lack families\' attention. What families lack is the time and support to turn that attention into shared meaning before the child moves on.',
    category: 'Part 1 of 2: Research',
    heroImage: getAssetPath('/projects/dynamic-dioramas/orangutan-diorama.webp'),
    heroImageAlt: 'Museum diorama of orangutans in a forest canopy. One reaches a long arm toward a young orangutan hanging from a branch, with spiky durian fruit in the leaves above.',
    heroCaption: 'Orangutan diorama, Mammals Hall, Field Museum, Chicago.',
    darkenHero: true,
    metaTitle: 'Dynamic Dioramas: researching how families use museum dioramas',
    metaDescription: 'A thesis research case study on museum dioramas and families: what 21 visitor groups did at one diorama, three insights, and the concept they led to.',
    overview: 'At a museum diorama, everyone looked and almost no one asked a question. I went to find out why.',
    role: 'Solo designer and researcher',
    duration: 'Part 1: October to December 2026. Part 2: January to March 2027',
    team: 'Solo master\'s thesis',
    program: 'MS in Engineering, Design, and Innovation, Segal Design Institute, Northwestern University',
    caseStudy: 'Dioramas at the Field Museum, Chicago',
    methods: 'Literature scan, behavioral observation, interviews, personas, jobs to be done, journey mapping, sketching',
    tags: ['Exhibit research', 'Visitor observation', 'Human-centered design'],
    glance: {
      paper: {
        title: 'Attention Management and Meaning-Making with Families at Natural History Dioramas',
        meta: 'Research paper, 15 pages',
        cover: getAssetPath('/projects/dynamic-dioramas/paper-cover.webp'),
        coverAlt: 'First page of the paper, with its title, abstract, and introduction.',
        pdf: getAssetPath('/projects/dynamic-dioramas/families-at-dioramas-paper.pdf')
      },
      brief: [
        {
          label: 'Challenge',
          text: 'Dioramas are good at catching attention. What a family learns from one depends on what a parent can explain on the spot, at a child\'s pace.'
        },
        {
          label: 'Question',
          text: 'How might we turn the stop families already make at a diorama into a question they explore together, within the few seconds they give it?'
        },
        {
          label: 'What I did',
          text: 'I scanned 89 sources, made six site visits, ran seven interviews, and tallied how 21 groups behaved at one diorama.'
        },
        {
          label: 'What I found',
          text: 'The parent does the interpreting, not the label, and a fast-moving child leaves little time for it.'
        }
      ],
      meaning: {
        text: 'Keep the child engaged at the case for longer, lighten the parent\'s teaching load, and leave the scene itself alone.',
        points: [
          { title: 'Start with the child.', text: 'Give them something to do at the glass that pays off in seconds.' },
          { title: 'Let the parent join at a glance.', text: 'They shouldn\'t have to read first and then relay.' },
          { title: 'Lead with the question families already ask.', text: '"Is it real, and how did it get here?" is a ready hook.' },
          { title: 'Hold attention without taking it from the specimen.', text: 'Send eyes back into the case, not to a screen.' },
          { title: 'Leave the box alone.', text: 'Design the space in front of the scene, not the scene.' }
        ]
      },
      next: 'A hunt for ideas instead of animals, to be tested in winter 2027 as an app and as a paper field guide. It\'s a concept, not yet built or tested.'
    },
    status: 'Part 2 of 2: Prototype and test. Starts January 2027.',
    disclaimer: 'Independent student case study. Not affiliated with or sponsored by the Field Museum.',
    hcdPhases: {},
    outcome: '',
    chapters: [
      {
        title: 'Dioramas earn the look, but not the conversation',
        summary: 'The problem, and why it matters.',
        sections: [
          {
            type: 'text',
            lead: true,
            content: 'Dioramas draw people in. What a family learns there depends on what a parent can explain on the spot, at a child\'s pace, and the label is rarely used. So most stops end at looking.\n\nThat\'s a problem for museums too. A diorama takes space, money, and care to keep, and a stop that ends at looking makes its value hard to show.'
          },
          {
            type: 'text',
            subtitle: 'Why it matters',
            content: 'You can learn about an orangutan anywhere. A museum adds the real thing, the fun, and space for kids to lead.\n\nDioramas have the real thing. They should deliver all three: **fun, learning, and autonomy.**'
          }
        ]
      },
      {
        title: 'Three sprints, three decisions',
        summary: 'How the evidence moved the project.',
        sections: [
          {
            type: 'cards',
            cards: [
              {
                title: 'Sprint 1: Frame',
                content: 'A first scan of 32 sources, a research plan, and a working hypothesis.',
                footer: { label: 'Led to', text: 'Families as the lead users.' }
              },
              {
                title: 'Sprint 2: Discover',
                content: 'Site visits, behavioral observation, and interviews with families, learning-sciences experts, and museum professionals.',
                footer: { label: 'Led to', text: 'The parent as the interpreter.' }
              },
              {
                title: 'Sprint 3: Define',
                content: 'Findings, personas, and frameworks, pulled together into three insights.',
                footer: { label: 'Led to', text: 'Nine questions to design for.' }
              }
            ]
          },
          {
            type: 'stats',
            stats: [
              { label: 'sources scanned', value: '89' },
              { label: 'site visits, three to the Field Museum and three to the Shedd Aquarium for comparison', value: '6' },
              { label: 'interviews', value: '7' },
              { label: 'groups tallied at one diorama', value: '21' }
            ]
          }
        ]
      },
      {
        title: 'Everyone looked. Two asked.',
        summary: 'A 20-minute tally at one diorama, and the anatomy of a stop.',
        sections: [
          {
            type: 'text',
            content: 'I sat on a bench in the Mammals Hall for 20 minutes and tallied every group that passed the orangutan diorama. All 21 looked. Thirteen stopped for three seconds or more. Five read the label, and two asked a question.'
          },
          {
            type: 'figure',
            svg: attentionTallySvg,
            imageAlt: 'Bar chart of 21 visitor groups at one diorama: 21 looked, 13 stopped for three seconds or more, 5 read the label, and 2 asked a question.',
            caption: 'One session, one diorama, and one observer. Nine groups also talked, but the tally didn\'t separate talk about the scene from other talk.',
            bars: [
              { label: 'Looked', value: 21, total: 21 },
              { label: 'Stopped for 3 seconds or more', value: 13, total: 21 },
              { label: 'Read the label', value: 5, total: 21 },
              { label: 'Asked a question', value: 2, total: 21, highlight: true }
            ],
            phoneNote: 'Groups of visitors, one 20-minute session at one diorama, October 23, 2026'
          },
          {
            type: 'text',
            subtitle: 'Anatomy of a stop',
            content: 'A stop at a diorama is short, and it has four parts. Each one is a place where design could help.'
          },
          {
            type: 'table',
            headers: ['Moment', 'What I saw', 'Where design could help'],
            rows: [
              [
                'Catch sight',
                'Every group looked, and many kept chatting about their day.',
                'Give them a reason to talk about the scene, not past it.'
              ],
              [
                'Step up',
                'Children go right up to the glass, at the center of the scene.',
                'Meet each person at their own height and pace.'
              ],
              [
                'At the case',
                'Parents explain from what they already know. Few groups read the label.',
                'Give the parent something worth saying at a glance.'
              ],
              [
                'Move on',
                'The child sets off, and the parent keeps up.',
                'Offer a next step, so the stop doesn\'t end at looking.'
              ]
            ]
          }
        ]
      },
      {
        title: 'The parent is the interpreter',
        summary: 'How families made sense of the scenes.',
        sections: [
          {
            type: 'text',
            content: 'Families were making sense of the scenes, but it ran through the adult. Parents keeping up with young children skipped the panel and leaned on what they already knew. Older adults sometimes did the reverse: panel first, then the scene.\n\nThree smaller things stayed with me.'
          },
          {
            type: 'cards',
            cards: [
              {
                title: '"Is it real?" is a way in.',
                content: 'Visitors may wonder whether the animals are real and how they got there. I heard it from one family, so it\'s a lead, not yet a pattern.'
              },
              {
                title: 'Talk drifts.',
                content: 'In the diorama hall, conversation wandered to daily life. In the dinosaur hall, it stayed on the exhibit.'
              },
              {
                title: 'Reactions run both ways.',
                content: 'The same scene drew delight at an animal and disgust at a piece of fruit. Both are engagement.'
              }
            ]
          }
        ]
      },
      {
        title: 'Finding the open space',
        summary: 'What parents and children need, and the gap between exhibit formats.',
        sections: [
          {
            type: 'text',
            subtitle: 'Parents and children share the looking, not the facts',
            content: 'Parents come for learning. Children want control, touch, and their own pace. What they share is attention: looking at the same thing, together.'
          },
          {
            type: 'figure',
            svg: needsOverlapSvg,
            imageAlt: 'Venn diagram of needs on a museum visit. Parents want learning for their child, time to read before explaining, confidence in the content, and to keep the visit moving. Children want to get close to the real thing, control and choice, touch, and their own pace. Both want to look at the same thing, spend time together, and call each other over. Control, touch, and pace are marked as needs a diorama doesn\'t serve today.',
            caption: 'Drawn from published research on family visits and from my own observation. Which circle a need sits in is partly my judgment.',
            lists: [
              {
                title: 'Parent',
                items: ['Learning for my child', 'Time to read before I have to explain', 'Feeling sure of the content', 'Keeping the visit moving']
              },
              {
                title: 'Both',
                items: ['Looking at the same thing', 'Time together', 'Calling each other over']
              },
              {
                title: 'Child',
                items: ['Getting close to the real thing', 'Control and choice', 'Touching and handling', 'Setting the pace'],
                underlined: ['Control and choice', 'Touching and handling', 'Setting the pace']
              }
            ],
            phoneNote: 'Underlined: needs a diorama doesn\'t serve today'
          },
          {
            type: 'text',
            subtitle: 'The gap is a facilitator that isn\'t a person',
            content: 'Guided tours and staffed touch carts make learning easy on parents, but they only work when staff are there. Dioramas are always there, but they ask the parent to do the work. Between the two is room for a tool that points, asks, and gets out of the way.\n\nThere\'s a hint that this can work. In a study at another museum\'s dioramas, giving the child a flashlight to point with raised the family\'s learning talk (Povis and Crowley, 2015).'
          },
          {
            type: 'figure',
            svg: effortMapSvg,
            imageAlt: 'Map of nine exhibit formats by parent effort and learning. Dioramas sit at high effort and middling learning. Guided tours and staffed touch carts sit at low effort and high learning. A dashed area between them marks the open space, a facilitator that isn\'t a person, with a child-held flashlight and shared AR inside it.',
            caption: 'Nine of the 16 exhibit formats I compared. Positions are my judgment, not measurements.',
            enlarge: true
          }
        ]
      },
      {
        title: 'Three insights',
        summary: 'One each for the parent, the exhibit designer, and the child.',
        sections: [
          {
            type: 'text',
            content: 'Each insight takes one person\'s side. The people are personas I built to think with, not visitors I interviewed.'
          },
          {
            type: 'cards',
            cards: [
              {
                label: 'The parent',
                title: '1. A Time to Move and a Time to Learn',
                content: 'Parents want to help their child understand a diorama, but an energetic child is often at the next case before the parent can take in the label and pass it on.',
                footer: { label: 'Evidence', text: 'Early field data' }
              },
              {
                label: 'The exhibit designer',
                title: '2. Augmentation over Replacement',
                content: 'Exhibit designers want to tell these stories in more experiential ways, but donor restrictions, cost, and legacy make it hard to change what\'s in the box.',
                footer: { label: 'Evidence', text: 'Hypothesis to test' }
              },
              {
                label: 'The child',
                title: '3. Understanding the Dead Zoo',
                content: 'To a child, a diorama may be more than a picture in a book but less than a live animal. The detail is incredible up close, but nothing moves.',
                footer: { label: 'Evidence', text: 'Hypothesis to test' }
              }
            ]
          }
        ]
      },
      {
        title: 'Nine questions, 32 sketches',
        summary: 'From insights to ideas.',
        sections: [
          {
            type: 'text',
            content: 'Each insight opened three design questions. Here\'s one from each:\n\n- How might we change who leads the exploration, or the way they lead it?\n- How might we change how people interact with the diorama?\n- How might we link the specimens to real animals, their behaviors, and their status?\n\nThen I sketched. One Crazy 4s session took on eight of the nine questions, with four ideas for each, and the 32 sketches fell into seven themes.'
          },
          {
            type: 'figure',
            image: getAssetPath('/projects/dynamic-dioramas/sketch-wall.webp'),
            imageAlt: 'Twelve hand-drawn idea sketches in a grid: scavenger hunt, field explorer\'s guide, stamp collection, animal punchcard, app with expanded info, audio guide, child eye-level plaque, variable lighting and sound board, touch tables, biome extension, a human in the diorama, and photos showing construction.',
            caption: 'Twelve of the 32 sketches.',
            enlarge: true
          },
          {
            type: 'chips',
            chips: [
              { label: 'Better labels (5)' },
              { label: 'Guides and devices (6)', highlight: true },
              { label: 'Quests and collecting (4)', highlight: true },
              { label: 'Change the case (6)' },
              { label: 'Change the approach (4)' },
              { label: 'Who tells the story (4)' },
              { label: 'Behind the scenes (3)' }
            ]
          }
        ]
      },
      {
        title: 'Hunt for ideas, not animals',
        summary: 'The concept I\'ll test next.',
        sections: [
          {
            type: 'text',
            content: 'One idea kept coming back. Instead of looking for a lion, a family hunts for an idea:\n\n- Find a mother protecting her young.\n- Find an example of camouflage.\n- Find a predator hunting its prey.\n\nMore than one diorama can answer each prompt, so the family decides what counts and why. The museum stops being the only interpreter, and the visitor becomes one. Nothing in the case has to change.'
          },
          {
            type: 'figure',
            images: [
              {
                src: getAssetPath('/projects/dynamic-dioramas/sketch-scavenger-hunt.webp'),
                alt: 'Hand-drawn sketch of a scavenger hunt card with two prompts: mom protects, and finding food.'
              },
              {
                src: getAssetPath('/projects/dynamic-dioramas/sketch-field-explorers-guide.webp'),
                alt: 'Hand-drawn sketch of an open booklet labeled field explorer\'s guide.'
              },
              {
                src: getAssetPath('/projects/dynamic-dioramas/sketch-stamp-collection.webp'),
                alt: 'Hand-drawn sketch of a stamp card listing hippo, wolf, and bird, next to a rubber stamp.'
              }
            ],
            caption: 'Early sketches that led to the idea hunt.'
          },
          {
            type: 'text',
            content: 'I\'ll test it two ways, as an app and as a paper field guide, against one rule: **the tool points, and the diorama does the work.**\n\n*This is a concept, not yet built or tested.*'
          }
        ]
      },
      {
        title: 'What I don\'t know yet',
        summary: 'The limits of the data, and what part 2 will test.',
        sections: [
          {
            type: 'text',
            content: 'The field data is small. One tally at one diorama shows a pattern worth testing, not a conclusion. A published review of visitor studies found that dioramas do prompt questions (Schwarzer and Sutton, 2009), and I saw few, so I\'m keeping that tension open.\n\nTwo of the three insights are still hypotheses. I also need a baseline from more than one diorama, so I can tell whether a prototype changes anything.'
          },
          {
            type: 'text',
            subtitle: 'Next: prototype and test',
            content: 'From January to March 2027, I\'ll build both versions of the idea hunt and test them with families over three rounds. Each round asks the same thing: are their eyes on the diorama, or on the tool?'
          }
        ]
      }
    ],
    sections: []
  },
  {
    id: 'pampered-chef-showcase',
    title: 'Product Showcase (Pampered Chef)',
    subtitle: '2026 New-Product Release Showcase and Expo Set Design',
    category: 'Event & Spatial Design',
    heroImage: getAssetPath('/projects/pampered-chef-showcase/hero.jpg'),
    overview: 'In preparation for the 2026 Pampered Conference (Pampered Chef\'s annual consultant expo, new product release, and training conference) I joined a team of five designers to imagine, organize, and install over a dozen vignettes to relate new products, stories, and ideas to Pampered Chef consultants. Over the course of two weeks, we worked at Pampered Chef HQ and McCormick Place in Chicago to install the showcase.',
    role: 'Design Assistant',
    duration: '2 Weeks',
    team: 'Pampered Chef Marketing Specialist, Interior Design Specialist, 3 Design Assistants',
    tags: ['Set Design', 'Event Design', 'Retail Experience', 'Team Collaboration'],
    hcdPhases: {},
    outcome: '',
    sections: [
      {
        type: 'split',
        title: 'When Less is More',
        content: 'The most important lesson I took away from working on the Pampered Conference was learning to balance different levels of user attention. While a user may be able to take in large amounts of surface-level information about a space when they first enter (quickly making snap judgements about which spaces look intriguing or inviting), they can only focus on a small handful of stimuli when engaging in detailed exploration. Thus, we tried to showcase three or fewer products per moment when we wanted deeper engagement, and used large statement pieces to capture and direct user attention as they moved about different spaces.',
        image: getAssetPath('/projects/pampered-chef-showcase/vignette-yellow.jpg'),
        imageAlt: 'A curated product vignette styled with just a few featured items',
        imagePosition: 'right'
      },
      {
        type: 'split',
        title: '"It all starts with a plan."',
        content: 'This year, the Pampered Conference returned to Chicago (having been held in Rosemont, IL for the last few years), so our first step was to design a floorplan based off the East Building in McCormick Place. Within the showroom, we identified three key needs of our consultants (users): new product showcases to display products for the upcoming holiday seasons, interactive demos to allow consultants to get their hands on the products and gain first-person experience, and video creation booths to allow consultants to create their own content to bring the stories back to their in-person and digital communities. Using the provided floorplan, we blocked out areas to serve each of these user needs and facilitate user flows and storytelling in space.',
        image: getAssetPath('/projects/pampered-chef-showcase/floorplan.jpg'),
        imageAlt: 'Annotated floorplan of the McCormick Place East Building showroom',
        imagePosition: 'left'
      },
      {
        type: 'split',
        title: 'Designing A Centerpiece',
        content: 'Every good set designer knows that a powerful set needs a noteworthy centerpiece. For the 2026 Pampered Conference, this meant a four-part wall arch that would provide us ample room to display products, craft segmented stories in space, and allow consultants to explore the showroom floor in multiple dimensions, deepening their sense of immersion and connection to the space. Working with PC\'s production company, we created the arch-wall to anchor our different dining vignettes in the center of the showroom floor (Everyday Spaces [Green]; Holiday Gifting [Purple]; Seasonal Living [Yellow]; Family Feast [Gray]).',
        image: getAssetPath('/projects/pampered-chef-showcase/archwall-diagram.jpg'),
        imageAlt: 'Color-coded diagram of the four-part arch wall centerpiece design',
        imagePosition: 'right'
      },
      {
        type: 'split',
        title: 'The Setup for the Setup',
        content: 'While it might look cluttered when tucked side-to-side in the PC Distribution Center, the scene staging we did at home office was essential in getting us set up to move 55 pallets worth of product, sets, and props into McCormick center and complete our setup in just two days. In our warehouse dry run, we organized each of our vignettes to identify appropriate products, props, and layouts. Each of these sets were then packed together, placed on pallets, and shipped down to the convention center.',
        image: getAssetPath('/projects/pampered-chef-showcase/warehouse-staging.jpg'),
        imageAlt: 'Vignettes staged side-by-side at the Pampered Chef Distribution Center warehouse',
        imagePosition: 'left'
      },
      {
        type: 'split',
        title: 'Transforming Spaces: Installation Day',
        content: 'It is incredible how quickly an empty room can become a moment of excitement, joy, and exploration with the right planning. We arrived at McCormick Convention Center where we partnered with union contractors for pipe & drape, AV & electrical, and docking & loading to rapidly move in our pallets and begin transforming the space.',
        image: getAssetPath('/projects/pampered-chef-showcase/installation-early.jpg'),
        imageAlt: 'An empty convention hall in the early stages of installation',
        imagePosition: 'right'
      },
      {
        type: 'split',
        title: 'Making a House Ballroom a Home',
        content: 'In just two days, we unloaded and re-staged over a dozen different vignettes in space, demo stations, and video content creation booths, all stocked with Pampered Chef products to help our consultants envision bringing PC into their homes so that they may eventually help customers to do the same.',
        image: getAssetPath('/projects/pampered-chef-showcase/installation-complete.jpg'),
        imageAlt: 'The showroom floor fully staged with vignettes, demo stations, and lounge areas',
        imagePosition: 'left'
      },
      {
        type: 'carousel',
        images: [
          { src: getAssetPath('/projects/pampered-chef-showcase/carousel-1.jpg'), alt: 'Placeholder photo — empty convention hall during early installation' },
          { src: getAssetPath('/projects/pampered-chef-showcase/carousel-2.jpg'), alt: 'Placeholder photo — team members setting up product display tables' },
          { src: getAssetPath('/projects/pampered-chef-showcase/carousel-3.jpg'), alt: 'Placeholder photo — the Family Feast vignette styled in yellow' },
          { src: getAssetPath('/projects/pampered-chef-showcase/carousel-4.jpg'), alt: 'Placeholder photo — a black shelving unit styled with kitchen products' },
          { src: getAssetPath('/projects/pampered-chef-showcase/carousel-5.jpg'), alt: 'Placeholder photo — close-up styling detail on the yellow vignette wall' }
        ]
      }
    ]
  },
  {
    id: 'chapel-row-markers',
    title: 'Chapel Row Markers',
    subtitle: 'Student-Generated Designs Improving Timeless Chapel',
    category: 'Design Education & Physical Product',
    heroImage: getAssetPath('/projects/chapel-row-markers/hero.jpg'),
    overview: 'In spring 2025, I guided six ninth-grade engineering students through a semester-long redesign of our school\'s chapel row markers. The project aimed to practically demonstrate human centered design principles to create durable, aesthetically coherent seating plaques that would honor the space\'s tradition while improving organization during assemblies. The project fused education, design, and community impact, culminating in over 100 student-fabricated plaques now permanently installed in the school\'s chapel.',
    role: 'Teacher (Team Manager), Lead Designer',
    duration: '5 months (January–May 2025)',
    team: '1 teacher, 6 students',
    tags: ['Design Education', 'Physical Design', 'Fabrication', 'Student Projects'],
    hcdPhases: {},
    outcome: '',
    sections: [
      {
        type: 'split',
        title: '"Who needs what and why?"',
        content: 'was the question I repeatedly presented to our class. Through the class project, the team arrived at \'Belmont Hill needs more-permanent row markers to help students find their seats in chapel because the current paper signs do not match the aethestics of the rest of the chapel.\' This led the team to begin by measuring the current markers and the pews, researching available materials for prototyping, and conducting interviews with the Director of Facilities regarding the design language of the building and school branding.',
        image: getAssetPath('/projects/chapel-row-markers/pew-measurement.jpg'),
        imageAlt: 'Students conducting research in chapel',
        imagePosition: 'right'
      },
      {
        type: 'quote',
        quote: 'We wanted to create something that would last and make the chapel better for everyone.',
        author: 'Student Team Member'
      },
      {
        type: 'split',
        title: 'To R, or not to R',
        content: 'The team explored multiple design variables through sketching and physical prototyping. We tested different materials, fonts, and finishes to find the perfect balance between durability, readability, and aesthetic balance with the chapel\'s traditional architecture. During this stage, students learned how to design with vector-editing software (Inkscape), operate our lazer cutter, and practice feedback mechanisms such as dot-voting and user-interviews. The decision to exclude the "R" emblem originally proved contentios amongst the team, but user feedback revealed clear ambiguity as to whether this represented "row," "stage right," or "house right," and so the team decided on a minimal design excluding the "R" in order to simplify the process for users.',
        image: getAssetPath('/projects/chapel-row-markers/plaque-prototypes.jpg'),
        imageAlt: 'Student design prototypes',
        imagePosition: 'left'
      },
      {
        type: 'text',
        title: 'Who (really) makes the decisions?',
        content: 'After our best efforts as designers, we must, invariably, put our work forward for the judgement (and often the selctection) of others. Towards the end of the class project, we had the chance to meet again with the Director of Facilities, the Chair of Campus Operations (boardmember representative), and the Headmaster. This gave the students the chance to present their work to the stakeholders and learn to reconcile their designs and persoanl attatchments with "client" interests. The team placed various prototypes in situ then solicited feedback from these stakeholders to inform their final design.'
      },
      {
        type: 'image',
        image: getAssetPath('/projects/chapel-row-markers/prototypes-in-place.jpg'),
        imageAlt: 'Evaluating prototypes in place'
      },
      {
        type: 'split',
        title: 'Lessons at Scale',
        content: 'After finalizing our design the team used the school makerspace to laser-cut over 100 plaques, through which students learned tricks such as batch processing for ensuring consistency of alignment, cut depth, and clarity when producing at scale. After production, the team collaborated with facilities staff for installation where the students had the chance to practice the ability to bring another team onto a project and communicate expectations and requirements such as positioning and ordering of the new row markers.',
        image: getAssetPath('/projects/chapel-row-markers/laser-cut-plaques.jpg'),
        imageAlt: 'Students fabricating markers',
        imagePosition: 'right'
      },
      {
        type: 'stats',
        stats: [
          { label: 'Plaques fabricated', value: '100+' },
          { label: 'Student team size', value: '6' },
          { label: 'Design iterations', value: '12+' }
        ]
      },
      {
        type: 'split',
        title: 'Legacy Impact',
        content: 'These chapel row markers represent more than functional plaques; they are the product of team-initative, user-centered design, and experiential learning. Every time the school community gathers in chapel, the team gets to see their work serving a real need. This project demonstrates how design education can create lasting value while teaching essential skills in creativity, problem-solving, and collaboration.',
        image: getAssetPath('/projects/chapel-row-markers/hero.jpg'),
        imageAlt: 'Chapel with installed row markers',
        imagePosition: 'left'
      }
    ]
  },
  {
    id: 'chapel-app',
    title: 'Chapel App',
    subtitle: 'A Smarter System for Chapel Seating and Attendance',
    category: 'Mobile App Design',
    heroImage: getAssetPath('/projects/chapel-app/hero.jpg'),
    overview: 'When I returned to my high school as a faculty member, I found that our assembly attendance system still relied on paper, clipboards, and Excel charts. I designed and developed a two-part application to automate seat assignments and streamline attendance tracking, replacing hours of manual administrative work with an automated workflow. The project merged Python scripting and a Java-based mobile interface to deliver real-time attendance data while integrating into the existing the structure and routines of weekly assemblies.',
    role: 'Lead Product Designer, UX Researcher, Software Engineer',
    duration: '2 months',
    team: 'Solo, partnered closely with school\'s program directors',
    tags: ['Mobile Design', 'Automation', 'Data Systems', 'User Research'],
    hcdPhases: {},
    outcome: '',
    sections: [
      {
        type: 'text',
        title: 'Moving Beyond the Paper Age',
        content: 'After observing the workflows of assembley proctors and administrators responsible for taking attendance, I knew I could develope a better solution for the school. I mapped user interactions from start-of-year seat assignment through daily attendance logging to identify opportunities for automation. I interviewed these users to define technical comfort levels, available data formats, and desired outputs (mobile app, graphic layout, email integration). Through my interviews, I learned that the most approporate solutuion would include two parts: a program which automatically assigned students into an Excel sheet representation of the chapel and a simple digital interface that faculty could use to check-off present students then submit to administration office for attendance.'
      },
      {
        type: 'split',
        title: 'Automating the Mundane',
        content: 'Copying and pasting students names into a geometrically-complex seating layout is, at best, monotonous. More relevantly, it was manual, time-intensive, and error-prone. Seat assignments were built by hand in Excel each year requiring hours of human work, and it would all need to be refactored if a single student applied for a semester abroad, withdrew, or was enrolled late. While fairly straightforward for a program, my application now saves the school this administrative overhead, and it is still in use today. The included documentation instructs the user how to run the prorgram, requiring only an alphabetized CSV (output by the school\'s registrar software, to produce the formatted Excel sheet of the seating assignment so that even users without programming experience can still use the program.',
        image: getAssetPath('/projects/chapel-app/attendance-in-use.jpg'),
        imageAlt: 'Chapel attendance system in use',
        imagePosition: 'left'
      },
      {
        type: 'quote',
        quote: 'What once took hours of manual work now happens in minutes, giving us time to focus on what really matters — the students.',
        author: 'Jim Peck (Faculty Administrator)'
      },
      {
        type: 'split',
        title: 'Clipboard and Pen Made Digital',
        content: 'In addition to the Excel layout, the Python program produces a text output which may then be passed into the Java-based mobile application designed for the Galaxy tablets which faculty use to take attendance in real-time. The developement of this app included many iterations and co-design moments with the faculty responsible for taking attendance during assemblies in which we revised elements such as tap target sizing, color coding for present/absent, and a "send attendance" quick-action button for clear signaling.',
        image: getAssetPath('/projects/chapel-app/java-code.jpg'),
        imageAlt: 'Java code for chapel app',
        imagePosition: 'right'
      },
      {
        type: 'stats',
        stats: [
          { label: 'Seat assignment time', value: '< 2 min' },
          { label: 'Admin overhead', value: '↓ 90%' },
          { label: 'Data accuracy', value: '↑ 95%' }
        ]
      },
      {
        type: 'video',
        video: getAssetPath('/projects/chapel-app/demo.mp4'),
        videoAlt: 'Chapel app demonstration'
      }
    ]
  },
  {
    id: 'teaching-testimonials',
    title: 'Teaching Experience',
    subtitle: 'Design as Practice, Character as Outcome',
    category: 'Education & Mentorship',
    heroImage: getAssetPath('/projects/teaching-testimonials/hero.jpg'),
    overview: 'As any educator already knows, and perceptive students come to discover, good teachers are excellent designers–constantly referencing the needs of their students to better develop their experience, adjust curricula, and demonstrate lessons. Following in the footsteps of my model teachers, and even benefiting from their mentorship, I try to be the same. I had the privilege to teach for four years at an independent boys\' school in Massachusetts, working, as per our mission, to educate students in "mind, body, and spirit." I developed a computer science program comprised of four distinct courses, coached the middle school wrestling and rowing teams, assisted in the Makerspace and wood shop, sung with the choir, and ran a challenge board outside my room with weekly puzzles and riddles.',
    role: 'Teacher, Coach, Advisor',
    duration: '4 years',
    team: '200+ students, 65+ faculty, 50+ staff',
    tags: ['Education', 'Curriculum Design', 'Computer Science', 'Human-Centered Growth'],
    headerQuote: 'As teachers, the products of our labors lie not in goods, products, slide decks, or presentations, but in the hearts and minds of those we aspire to educate.',
    hcdPhases: {},
    outcome: '',
    sections: [
      {
        type: 'quote',
        quote: 'I think that his teaching style is very good for someone new coming into programming. It brings out a love for Computer Science.',
        author: 'William Sandor \'27 (Computer Science 1)'
      },
      {
        type: 'quote',
        quote: 'He gives great advice, and he has a lot of ability to help you expand your vision of what programming is.',
        author: 'Jack Shah \'23 (AP Computer Science A)'
      },
      {
        type: 'video',
        video: getAssetPath('https://drive.google.com/file/d/1tt00J14wmYGi7BEGATG3ckOv6nQxuQbx/preview'),
        videoAlt: 'Teaching demonstration'
      },
      {
        type: 'quote',
        quote: 'One of the things we talk about at Belmont Hill is balancing tradition with innovation. I think Will represents that perfectly.',
        author: 'Lauren Hamilton (Dean of Teaching & Learning)'
      },
      {
        type: 'quote',
        quote: 'Working with Mr. Ryan, I felt like he was able to force you to expand the limits of your imagination with every single project.',
        author: 'Yareh Constant \'25 (AP Computer Science Principles; Advanced Topics: IoT)'
      },
      {
        type: 'text',
        title: '',
        content: 'I aspire to encourage students to fight against the societal trend of specialization—to demonstrate that life is more interesting when we entertain multiple passions. I believe in the power of asking "Why?" and making room to "fail forward." Through independent student projects and the school\'s foundational teacher-coach model, I strove to enact positive change in my community across a variety of theaters.'
      }
    ]
  },
  {
    id: 'cookbooks',
    title: 'Cookbooks',
    subtitle: 'Stories Through Food & Photography',
    category: 'Photography & Publishing',
    heroImage: getAssetPath('/projects/cookbooks/hero.jpg'),
    overview: '',
    role: 'Author, Photographer, Editor',
    duration: '6 months (Cooking in Quarantine), 3 months (From Mom\'s Kitchen)',
    team: 'Solo projects with friends and family taste testers',
    tags: ['Photography', 'Publishing', 'Food', 'Storytelling'],
    hcdPhases: {
      theory: [
        {
          type: 'split',
          title: 'Theory',
          content: 'For as long as I can remember, food has played an integral role in my life. From sharing family dinners to baking my mom\'s cookies for new friends, food has become one of my favorite ways to connect with people. These two cookbooks represent the intersection of my passions for cooking, photography, and storytelling.\n\nIn 2019, after hosting regular weekend dinner parties for friends, I began to explore cooking professionally. This kicked off an adventure in which I learned from some of Boston\'s top chefs, explored private catering, traveled Europe to study wine, and earned my WSET 2 certification. Over the years, I have fostered my love for food, personal cooking abilities, and interest in photography—these cookbooks are one result.',
          image: getAssetPath('/projects/cookbooks/cooking-prep.jpg'),
          imageAlt: 'Cooking preparation',
          imagePosition: 'right'
        }
      ],
      'cooking-in-quarantine': [
        {
          type: 'pdfSplit',
          title: 'Cooking in Quarantine',
          content: 'In an attempt to keep my productive energies occupied during quarantine throughout the summer of 2020, I dove headlong into cooking. In a composition notebook, I recorded recipes, shopping lists, weather conditions, and notes on everything I cooked for my family. I cooked my way through a variety of styles, cuisines, and experiments. While I was not going to have the opportunity to move to Austin, TX to study barbecue as I had hoped, I delighted in summer afternoons spent in the driveway with the smoker I had purchased. My cookbook, "Cooking In Quarantine," serves as a reproduction of some of my favorite recipes from 2020. It includes all original recipes and photography. The style of the book was chosen to reflect the original composition notebook in the hopes that friends and family may continue to share in some of the happy memories made during such unprecedented times.',
          pdf: getAssetPath('/projects/cookbooks/cooking-in-quarantine.pdf'),
          pdfAlt: 'Cooking in Quarantine cookbook',
          pdfPosition: 'right'
        }
      ],
      'from-moms-kitchen': [
        {
          type: 'pdfSplit',
          title: 'From Mom\'s Kitchen: Desserts',
          content: 'Created in 2017 as an independent study in photography, From Mom\'s Kitchen: Desserts was my first cookbook and my first real foray into the world of cooking. Throughout this project, I learned how to bake the recipes alongside my mom, practiced studio lighting techniques, and designed a layout which enabled me to share the stories behind the recipes as well as the instructions themselves. Food has long been one of my favorite ways to tell a story. This book serves as an ode to the matriarchs of my family, linked in their love of baking and sharing time with their families. The meat grinder on the rear cover originally belonged to my great-grandmother before making its way to my mother. It performs an instrumental role in making the filling for our family cookie, Kolachki (sadly omitted). To date, copies of this cookbook have made their way into the homes of friends and family far and wide. Now, my mom\'s baking is able to reach further than ever before, and it is always so exciting to see some of our family favorites make appearances at the homes of our dear friends.',
          pdf: getAssetPath('/projects/cookbooks/from-moms-kitchen-desserts.pdf'),
          pdfAlt: 'From Mom\'s Kitchen: Desserts cookbook',
          pdfPosition: 'left'
        }
      ]
    },
    outcome: '',
    sections: []
  },
  {
    id: 'cerca-mare',
    title: 'Cerca Mare',
    subtitle: 'Designing a Living Myth Through Collaborative Play',
    category: 'Narrative Design & World Building',
    heroImage: getAssetPath('/projects/cerca-mare/hero.png'),
    overview: 'Cerca Mare is a long-form Dungeons & Dragons campaign setting inspired by the political and spiritual complexity of the ancient Mediterranean. Drawing from Roman and Greek mythos, the world explores the tension between divine order and human ambition — where gods interfere, empires rise, and individuals wrestle with the cost of conviction.\n\nPlayed weekly across a distributed group of seven players, the campaign acts as a digital co-creation lab, where narrative, system, and emotion intertwine to create shared memory through play.',
    role: 'Dungeon Master, System Architect, Narrative Designer',
    duration: 'Multiple years, ongoing',
    team: '1 DM, 7 Players',
    tags: ['Narrative Design', 'Systems Thinking', 'Collaborative Storytelling', 'Mythology', 'World Building'],
    hcdPhases: {
      'meet-the-players': [
        {
          type: 'playerTabs',
          players: [
            {
              name: 'Adrastus',
              image: getAssetPath('/projects/cerca-mare/characters/adrastus.jpg'),
              description: 'Hiya! My name\'s Adrastus, and I am one heck of a pet detective! When I\'m not tracking down lost horses or chasing off sand moles, I am practicing for my future as a pirate ship first mate with my friend Pandora. Sure, we\'ve never seen more water than the bath tub, but that isn\'t gonna stop us. No sir!'
            },
            {
              name: 'Farwin',
              image: getAssetPath('/projects/cerca-mare/characters/farwin.jpg'),
              description: 'Whatsupman, I’m Farwin, an autumn Eladrin from Lilonia. I vibe to the natural cycles of life and death. Sure, my curiosity kinda took a strange turn when I encountered a peculiar dark fungus in the forest that seemed to reverse that cycle. I swear a dead fox was moving like it was alive. I guess I became obsessed with the transition between life, death, and undeath, or whatever. They weren\'t super cool with this back home though, so I set out to explore the mysteries of this cycle and how to control it. '
            },
            {
              name: 'Hjalti',
              image: getAssetPath('/projects/cerca-mare/characters/hjalti.jpg'),
              description: 'I\'m Hjalti Stormcrown, a long lost son of Bergen. Raised a second son, I joined the clergy of Oceon on my naming day, and served as a fisher-priest for five years before seeing a vision of the long lost heart of the sea. Compelled by my faith to return the heart, I set out with a crew of strong sailors and the wind at my back. But rougher waters awaited. The rest of my first crew has long since perished. Still, I search for the heart, hoping to reclaim both it and my honor before the journey home.'
            },
            {
              name: 'Lyanna',
              image: getAssetPath('/projects/cerca-mare/characters/lyanna.jpg'),
              description: 'Well hello darling! I am Lyanna Goldclaw (yes, those Goldclaws) from Cortis, the City of the Golden Sands. Raised amidst the splendor of the Roaring Heights, I’ve always sought to honor my proud lionfolk heritage–even if living under my father’s thumb wasn’t the easiest. I’ve devoted myself to mastering the art of martial combat, and now, I cannot wait to step beyond the city walls to carve out my own legacy. Just don’t get in my way–or you might find yourself at on wrong end of my claws.'
            },
            {
              name: 'Pandora',
              image: getAssetPath('/projects/cerca-mare/characters/pandora.jpg'),
              description: 'Umm, hello. My name is Pandora, and, uh, I want to be the greatest pirate captain to ever sail the Inner Sea. Sure, I don\'t know how to sail just yet... or swim... and I\'ve never seen the sea, but I won\'t let that stop me! I almost drowned in the bathtub when I was a kid, and they tell us it\'s important to face our fears, so that\'s just what I\'m going to do! I\'m gonna face my fears and become the best darn pirate you\'ve ever seen!'
            },
            {
              name: 'Roderick',
              image: getAssetPath('/projects/cerca-mare/characters/roderick.png'),
              description: 'Ayyygh, I’m Roderick “Crab Heart” Grimbledor, a former first mate aboard The Phantom Gale, where I spent over four decades under the legendary Captain Corwin “The Kraken” Malgrave. After a life of piracy that ended with a fateful voyage and the loss of my mentor, I traded the high seas for a stint captaining luxury pirate adventures for the elite. But the thrill was never the same, so I sold my ship and set out across the continent, seeking one last grand adventure.'
            },
            {
              name: 'Shai',
              image: getAssetPath('/projects/cerca-mare/characters/shai.jpeg'),
              description: 'I am Shai Selah, hailing from the golden desert kingdom of Palmyra. Though I once raided ancient Petran tombs to maintain my livelihood, fortune turned in my (and my pet monkey, Sweetheart’s) favor when I was gifted arcane power by a Djinni. The source of my magic remains largely obscured to most, but so long as I provide information that furthers the interests of Palmyra abroad, my employers don’t seem to mind.'
            }
          ]
        }
      ],
      'explore-the-world': [
        {
          type: 'imageWithDisclaimer',
          image: getAssetPath('/map/cerca-mare-map.jpeg'),
          imageAlt: 'Map of Cerca Mare campaign world',
          disclaimer: 'This Dungeons & Dragons campaign is a private, non-monetized project created solely for entertainment and to share enjoyable storytelling experiences with friends. Resources such as ChatGPT and Microsoft Image Creator are used to enhance the campaign for personal use only. Special thanks to the talented map makers and homebrewers (especially Afternoon Maps and Limithron) whose creative content has helped bring this world to life—your work is invaluable and deeply appreciated!'
        }
      ]
    },
    outcome: '',
    sections: [
      {
        type: 'split',
        title: 'Character-Driven Stories',
        content: 'Each player character has personal arcs woven into the larger narrative. I work with players to develop their backstories into meaningful campaign elements, giving each character moments to shine and choices that resonate with their personal journey.',
        image: getAssetPath('/projects/cerca-mare/dnd.jpg'),
        imageAlt: 'Character development',
        imagePosition: 'right'
      },
      {
        type: 'text',
        title: 'The Storytelling Experience',
        content: 'Running a long-form campaign is a masterclass in user experience design. It requires understanding player motivations, creating clear feedback loops, balancing challenge and reward, adapting to unexpected inputs, and maintaining emotional engagement over time. The skills are directly applicable to product design.'
      },
      {
        type: 'text',
        title: 'Lessons for Design',
        content: 'D&D taught me invaluable lessons about user engagement: the importance of agency, the power of emotional investment, how to handle unexpected user behavior gracefully, and the magic that happens when users feel their choices truly matter. These principles inform all my design work.'
      }
    ]
  }
];

const isVisible = (project: Project): boolean => !project.draft || import.meta.env.DEV;

export const getProjectById = (id: string): Project | undefined => {
  return projects.find(project => project.id === id && isVisible(project));
};

export const getAllProjects = (): Project[] => {
  return projects.filter(isVisible);
};
