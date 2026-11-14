/**
 * config/constants.ts the single home for shared design constants and the
 * occasional bit of copy/config the UI reads (greetings, timings).
 *
 * Fits in: imported wherever a fixed value is needed in JS (e.g. the Preloader).
 * Note:    per the project's Tailwind rule, colours here are CSS-variable
 *          references like 'var(--color-brand-primary)', NOT raw hex the real
 *          colour values live once in src/index.css's @theme block. This file is
 *          also the ONLY sanctioned place for JS colour constants.
 */
export const THEME = {
  colors: {
    teal: 'var(--color-brand-primary)',
    black: 'var(--color-brand-bg)',
    white: 'var(--color-text-primary)',
  },
  spacing: {
    mobile: '24px',
    desktop: '36px',
    sectionGap: 'clamp(80px, 10vw, 150px)',
  },
  transition: {
    duration: 300,
    ease: [0.16, 1, 0.3, 1],
  },
} as const;

export const OTHER_LANGUAGES = [
  "Hola", "Bonjour", "Hallo", "Ciao", "Olá", "Привет", "你好", "こんにちは", "안녕하세요", "مرحباً", "नमस्ते",
  "Merhaba", "Xin chào", "Cześć", "Hej", "Halo", "สวัสดี", "Γειά σου", "שלום", "Namaste",
  "Szia", "Ahoj", "Selam", "Sawubona", "Hujambo", "God dag", "Dia duit", "Bula"
];

// BOOT_LOGS moved to src/content/terminal.ts it's copy, not config.

export const PIPELINE_COLORS = ['var(--color-brand-primary)', 'var(--color-acc-cloud)', 'var(--color-acc-bi)'] as const;

// Off-the-Pace 5-term identity palette, raw hex for d3/canvas/SVG draw calls
// that cannot read CSS vars (the decomposition waterfall + dbt DAG). This is the
// sanctioned JS home and MUST mirror the --color-term-* tokens in src/index.css.
// Keys match IDENTITY_TERMS / fct_lap_residuals component columns.
export const TERM_COLORS = {
  fuel_component_s: '#475569',        // --color-term-fuel        (slate-600)
  compound_component_s: '#047857',    // --color-term-compound    (emerald-dark)
  constructor_component_s: '#334155', // --color-term-constructor (slate-700)
  dirty_air_tax_s: '#3b82f6',         // --color-term-dirty-air   (blue-bright)
  driver_skill_residual_s: '#e10600', // --color-term-driver      (f1-red)
} as const;

// The AI proxy endpoint lives in SITE.integrations.aiChat (site identity);
// these are the behavioural tuning knobs for talking to it.
export const AI_AGENT = {
  maxSessionQueries: 20,
  maxPromptLength: 500,
  maxHistoryTurns: 6,
  requestTimeoutMs: 30_000,
  // Short display label for the response footer. Backend runs Cloudflare Workers
  // AI: @cf/meta/llama-3.3-70b-instruct-fp8-fast (see worker/worker.js).
  model: 'llama-3.3-70b',
} as const;

export const PRELOADER_TIMELINE = {
  SLOW_PHASE_DURATION: 0.9,
  FAST_PHASE_DURATION: 0.6,
  STILLNESS_DURATION: 0.5,
  TOTAL_DURATION: 2.0,
  EXIT_DURATION: 1.2,
};

export const GAME_COLORS = {
  tetris: {
    shapes: [
      '#0ea5e9', // I (cyan-ish)
      '#3b82f6', // J (blue)
      '#f97316', // L (orange)
      '#eab308', // O (yellow)
      '#22c55e', // S (green)
      '#a855f7', // T (purple)
      '#ef4444'  // Z (red)
    ],
    bg: '#0a0a0a',
    grid: '#1a1a1a',
  },
  spaceInvaders: {
    bg: '#0a0a0a',
    player: '#00c8b4',
    bullet: '#ef4444',
    invaders: [
      '#fbbf24', // type 0
      '#a855f7', // type 1
      '#ef4444', // type 2
    ],
  },
  pong: {
    bg: '#111111',
    player: '#00c8b4',
    ai: '#ef4444',
  },
} as const;

export const LITESTORE_BRAND_TOKENS = [
  { name: 'LiteStore', hex: '#7e7ca6' },
  { name: 'MensXP', hex: '#ff5e03' },
  { name: 'Vitro', hex: '#2c4b35' },
  { name: 'WOW', hex: '#bc9850' },
  { name: 'Sleepycat', hex: '#ff6832' },
  { name: 'JBL', hex: '#ff3200' },
] as const;

export const SEO_THEME_COLORS = {
  dark: '#050505',
  light: '#ffffff',
} as const;

/**
 * StrokTalk case-study palette (src/pages/showcase/StrokTalkPage.tsx).
 * These raw hexes mirror the --color-strok-* tokens in @theme; they live here
 * (the sanctioned JS-hex home) because the colour-system swatches render each
 * value as literal on-screen text/swatch fill, so the hex IS the content.
 */
export const STROKTALK_PALETTE = [
  {
    hex: '#2ECC8F',
    name: 'Signal Mint',
    role: 'Primary · CTA',
    note: 'The brand green. Reserved for the one action that moves a patient forward: Training, Complete, Update. One clear next step, never competing with itself.',
  },
  {
    hex: '#16A578',
    name: 'Deep Mint',
    role: 'Data · Progress',
    note: 'A weightier mint for the progress graph line and gradient anchors. It reads as "growth" on the history screen without shouting over the score.',
  },
  {
    hex: '#2D3540',
    name: 'Slate Ink',
    role: 'Text · Dark UI',
    note: 'Body copy and the heavy secondary buttons (Go ahead, I got it). Softer than pure black so long therapy sessions stay easy on tired eyes.',
  },
  {
    hex: '#EF5364',
    name: 'Coral Cue',
    role: 'Accent · Focus',
    note: 'Used on a single word in each prompt (the same, Sort, below) to point attention exactly where comprehension is being tested. Never decorative.',
  },
  {
    hex: '#F1F3F4',
    name: 'Cloud',
    role: 'Surface · Cards',
    note: 'The near-white card base. Generous neutral space lowers cognitive load and lets the 3D characters and one accent breathe.',
  },
] as const;

/**
 * DataScope particle constellation (src/pages/datascope/components/ui/ParticleField.tsx).
 * Canvas draw calls can't read Tailwind classes, so the hexes live here. They
 * mirror --color-ds-amber / -ds-violet / -ds-ink in @theme, which in turn
 * mirror the live app's own --color-active / --color-fk / --color-ink.
 */
export const DATASCOPE_PARTICLE_COLORS = {
  amber: '#f59e0b',
  violet: '#a855f7',
  bone: '#f2f4f7',
  /** Link strokes: bone at a per-pair alpha, so kept as an rgb triplet. */
  linkRgb: '242, 244, 247',
} as const;

export const LINKEDIN_BANNER_COLORS = {
  dark: {
    frameBg: '#060608',
    profileBorder: '#060608',
    profileBg: 'radial-gradient(circle at 35% 35%, var(--color-term-text), #0d0d0d)',
    syntax: {
      keyword: '#c678dd',
      func: '#61afef',
      string: '#98c379',
      tag: '#e06c75',
      attr: '#d19a66',
    },
  },
  light: {
    outerBg: 'bg-[#f8fafc]',
    chartFill: '#e2e8f0',
    arrowGradEnd: '#0d9488',
    arrowHead: '#0d9488',
    titleDevGrad: 'linear-gradient(135deg, #0d9488, #4f46e5)',
    syntax: {
      keyword: '#a8229b',
      func: '#0277bd',
      string: '#2e7d32',
      tag: '#d84315',
      attr: '#ad7b00',
    },
  },
} as const;


// ─── PixelScatter creature library ───────────────────────────────────────────
// Every sprite faces RIGHT (head on the right). Top-view creatures rotate to
// their heading, side-view ones mirror and tilt, front-view ones only lean.
// Each letter indexes the sprite's palette; '.' is an empty cell. Frames share
// one grid size; `motion.cycle` lists frame indices for the animation loop.
// Eight-digit hex (alpha) marks translucent parts: fins, wings, bells.

/** How a creature moves; read by components/effects/PixelScatter.tsx. */
export interface PixelMotion {
  /** Behaviour model. */
  gait: 'swim' | 'pulse' | 'flutter' | 'dart' | 'hop' | 'scuttle' | 'flock';
  /** top: rotate to heading. side: mirror + tilt. front: lean only. */
  view: 'top' | 'side' | 'front';
  /** Cruise speed multiplier (1 = about 40 CSS px per second). */
  speed: number;
  /** Max turn rate in radians per second. */
  turn: number;
  /** Heading wander amplitude in radians around the travel direction. */
  wander: number;
  /** Wander frequency (higher = twitchier). */
  wanderRate: number;
  /** Schooling strength, 0 = solitary. */
  flock: number;
  /** Animation frames per second. */
  fps: number;
  /** Frame indices for one animation loop. */
  cycle: readonly number[];
  /** Body wave amplitude in cells (scaled by the `wobble` prop / 0.8). */
  wobble: number;
  /** Which way the body wave displaces cells: 'y' bends a side-on body, 'x' sways hanging parts. */
  wobbleAxis: 'x' | 'y';
  /** Tuned default for the dropout prop. */
  dropout: number;
}

export interface PixelSprite {
  frames: readonly (readonly string[])[];
  palette: Readonly<Record<string, string>>;
  motion: PixelMotion;
}

export const PIXEL_CREATURES = {
  koi: {
    frames: [
      [
        '...........ff.....',
        'tt......WWOOOWWW..',
        'tTt...wwwoooowwkw.',
        '.TTtoowwoooowwwooo',
        '.tTtoowwoooowwwwoo',
        '.TTtoowwoooowwwooo',
        'tTt...wwwoooowwkw.',
        'tt......WWOOOWWW..',
        '...........ff.....',
      ],
      [
        '.........f........',
        'tt......WWOOOWWW..',
        'tTt...wwwoooowwkw.',
        '.TTtoowwoooowwwooo',
        '.tTtoowwoooowwwwoo',
        '.TTtoowwoooowwwooo',
        'tTt...wwwoooowwkw.',
        'tt......WWOOOWWW..',
        '.........f........',
      ],
    ],
    palette: { o: '#ff6a2b', O: '#c94a1c', w: '#fff4ea', W: '#d8c8bb', t: '#ffc4a0cc', T: '#ff9a66dd', f: '#ffd9bf99', k: '#14100e' },
    motion: { gait: 'swim', view: 'top', speed: 0.9, turn: 1.6, wander: 0.7, wanderRate: 0.25, flock: 1, fps: 4, cycle: [0, 1], wobble: 1.1, wobbleAxis: 'y', dropout: 0.08 },
  },
  jellyfish: {
    frames: [
      [
        '....pppp....',
        '..pllllppp..',
        '.pllppppppp.',
        '.plpgpgpppP.',
        'pplpggggppPP',
        'pppppgpppPPP',
        'PrPPrPPrPPrP',
        '.m.nnnnn.m..',
        'm..n.nn.n.m.',
        'm..n..n.n..m',
        '.m.n.n..n.m.',
        '.m..n.n.n..m',
        'm...n..n..m.',
        '.m..n..n...m',
      ],
      [
        '....pppp....',
        '...plllpp...',
        '..pllppppp..',
        '..plpgpgpP..',
        '..plggggpP..',
        '..ppppgpPP..',
        '..PrPPrPPr..',
        '...mnnnnm...',
        '...m.nn.m...',
        '..m..nn..m..',
        '...m.n.n.m..',
        '..m..nn...m.',
        '...m.n..m...',
        '..m..n...m..',
      ],
    ],
    palette: { p: '#d58cffdd', P: '#9b55e0dd', l: '#f4d6ffee', g: '#ff9fe0', r: '#f0c2ff', m: '#8f4fd6cc', n: '#e2a8ffcc' },
    motion: { gait: 'pulse', view: 'front', speed: 0.7, turn: 0.5, wander: 0.5, wanderRate: 0.12, flock: 0, fps: 0, cycle: [0, 1], wobble: 1.4, wobbleAxis: 'x', dropout: 0.1 },
  },
  butterfly: {
    frames: [
      [
        '.........BBB...',
        '........BbyyB..',
        '.......BbbbyB..',
        '......BbblbbB..',
        '..BBB.BbllbbB..',
        '.BbybBbbllbbB.a',
        '.BbbbBbbbbbB.a.',
        '...kkkkkkkkh...',
        '.BbbbBbbbbbB.a.',
        '.BbybBbbllbbB.a',
        '..BBB.BbllbbB..',
        '......BbblbbB..',
        '.......BbbbyB..',
        '........BbyyB..',
        '.........BBB...',
      ],
      [
        '...............',
        '...............',
        '...............',
        '......BbyyB....',
        '..BBBBbbbbbB...',
        '.BbybBbllbbB..a',
        '.BbbbBbbbbB..a.',
        '...kkkkkkkkh...',
        '.BbbbBbbbbB..a.',
        '.BbybBbllbbB..a',
        '..BBBBbbbbbB...',
        '......BbyyB....',
        '...............',
        '...............',
        '...............',
      ],
      [
        '...............',
        '...............',
        '...............',
        '...............',
        '...............',
        '..............a',
        '...BBbbbbB...a.',
        '...kkkkkkkkh...',
        '...BBbbbbB...a.',
        '..............a',
        '...............',
        '...............',
        '...............',
        '...............',
        '...............',
      ],
    ],
    palette: { b: '#3aa8ff', B: '#123a7a', l: '#a8dcff', y: '#f4f8ff', k: '#1b1530', h: '#2b2445', a: '#6a6290' },
    motion: { gait: 'flutter', view: 'top', speed: 0.9, turn: 3, wander: 1.1, wanderRate: 0.7, flock: 0, fps: 14, cycle: [0, 1, 2, 1], wobble: 0, wobbleAxis: 'y', dropout: 0.06 },
  },
  dragonfly: {
    frames: [
      [
        '....www...www....',
        '...wwWww.wwWww...',
        '....wwWw..wwWw...',
        '.......ww...ww...',
        '..........ggg.ee.',
        'GgGgGgGgGgggggeeh',
        '..........ggg.ee.',
        '.......ww...ww...',
        '....wwWw..wwWw...',
        '...wwWww.wwWww...',
        '....www...www....',
      ],
      [
        '..www....www.....',
        '.wwWww..wwWww....',
        '...wwWw..wwWw....',
        '.....wwW...wwW...',
        '..........ggg.ee.',
        'GgGgGgGgGgggggeeh',
        '..........ggg.ee.',
        '.....wwW...wwW...',
        '...wwWw..wwWw....',
        '.wwWww..wwWww....',
        '..www....www.....',
      ],
    ],
    palette: { g: '#2fd6a3', G: '#17a27a', w: '#cfeeff80', W: '#8fc4e6a8', e: '#ff4f5e', h: '#ffd0d4' },
    motion: { gait: 'dart', view: 'top', speed: 1.2, turn: 9, wander: 0.9, wanderRate: 0.3, flock: 0, fps: 30, cycle: [0, 1], wobble: 0.35, wobbleAxis: 'y', dropout: 0.06 },
  },
  frog: {
    frames: [
      [
        'GgG..........G.',
        '.GGg.......gG.G',
        '..gGg.....gG...',
        '...ggggggeeg...',
        '..ggllldlgkgg..',
        '..glldllllgggg.',
        '..gllllllgggggg',
        '..glldllllgggg.',
        '..ggllldlgkgg..',
        '...ggggggeeg...',
        '..gGg.....gG...',
        '.GGg.......gG.G',
        'GgG..........G.',
      ],
      [
        '...............',
        '...............',
        '...............',
        'GG.....ggggee..',
        '.GGGGgglldllgkg',
        '.....glldlllggg',
        '....ggllllllggg',
        '.....glldlllggg',
        '.GGGGgglldllgkg',
        'GG.....ggggee..',
        '...............',
        '...............',
        '...............',
      ],
    ],
    palette: { g: '#58c93a', G: '#2f7a1f', l: '#b8f26b', d: '#3f9a2a', e: '#f4fff0', k: '#12200d' },
    motion: { gait: 'hop', view: 'top', speed: 1.4, turn: 3, wander: 0.8, wanderRate: 0.2, flock: 0, fps: 0, cycle: [0, 1], wobble: 0, wobbleAxis: 'y', dropout: 0.05 },
  },
  crab: {
    frames: [
      [
        '.cc.........cc.',
        'cl.c.......c.lc',
        'cccc.w...w.cccc',
        '.cC..k...k..Cc.',
        '...cccllcccc...',
        '..cllccccccCc..',
        '.cCcccccccccCc.',
        'c.c.CCCCCCC.c.c',
        'c..c.......c..c',
      ],
      [
        '.cc.........cc.',
        'cl.c.......c.lc',
        'cccc.w...w.cccc',
        '.cC..k...k..Cc.',
        '...cccllcccc...',
        '..cllccccccCc..',
        '.cCcccccccccCc.',
        '.c.cCCCCCCCc.c.',
        '.c..c.....c..c.',
      ],
    ],
    palette: { c: '#ff4b4b', C: '#b8292e', l: '#ff9a88', w: '#fff0ea', k: '#150a0a' },
    motion: { gait: 'scuttle', view: 'front', speed: 1.3, turn: 4, wander: 0.6, wanderRate: 0.3, flock: 0, fps: 14, cycle: [0, 1], wobble: 0, wobbleAxis: 'y', dropout: 0.05 },
  },
  bird: {
    frames: [
      [
        '...BB..........',
        '....BBb........',
        '.....Bbb.......',
        '......bbb......',
        '......bbbb.....',
        '.......bbbb....',
        'BB......bbbbb..',
        '..BBbbwwwwwbkby',
        'BB......bbbbb..',
        '.......bbbb....',
        '......bbbb.....',
        '......bbb......',
        '.....Bbb.......',
        '....BBb........',
        '...BB..........',
      ],
      [
        '...............',
        '...............',
        '...............',
        '.......BB......',
        '.......Bbb.....',
        '........bbb....',
        'BB......bbbb...',
        '..BBbbwwwwwbkby',
        'BB......bbbb...',
        '........bbb....',
        '.......Bbb.....',
        '.......BB......',
        '...............',
        '...............',
        '...............',
      ],
      [
        '..........BB...',
        '.........BBb...',
        '........Bbb....',
        '........bbb....',
        '.......bbbb....',
        '.......bbbb....',
        'BB.....bbbbb...',
        '..BBbbwwwwwbkby',
        'BB.....bbbbb...',
        '.......bbbb....',
        '.......bbbb....',
        '........bbb....',
        '........Bbb....',
        '.........BBb...',
        '..........BB...',
      ],
    ],
    palette: { b: '#5cc8ff', B: '#1f6fb0', w: '#cfeeff', y: '#ffc83d', k: '#10202b' },
    motion: { gait: 'flock', view: 'top', speed: 1.6, turn: 2.2, wander: 0.5, wanderRate: 0.2, flock: 1, fps: 9, cycle: [1, 0, 2, 0], wobble: 0, wobbleAxis: 'y', dropout: 0.05 },
  },
} as const satisfies Record<string, PixelSprite>;

export type PixelCreatureKey = keyof typeof PIXEL_CREATURES;
