/**
 * ScatterLab: a blank demo page for the PixelScatter background, with a
 * floating control deck: creature tiles (each a live mini sprite), sliders for
 * the motion props with value readouts, and pause / reset.
 *
 * Fits in: hidden route /scatter-lab (see content/routes.ts and App.tsx). The
 *          deck sits bottom-left on wide screens so it clears the site's
 *          CommandDock (bottom-right), and at the top on narrow ones.
 */
import { useEffect, useRef, useState } from 'react';
import { PixelScatter } from '@/components/effects/PixelScatter';
import { PIXEL_CREATURES, type PixelCreatureKey } from '@/config/constants';

const CREATURES = Object.keys(PIXEL_CREATURES) as PixelCreatureKey[];

const BLURB: Record<PixelCreatureKey, string> = {
  koi: 'Schools in loose shoals, cruises, then kicks forward.',
  jellyfish: 'Contracts its bell to thrust, then coasts and sways.',
  butterfly: 'Erratic flutter with a lift on every downstroke.',
  dragonfly: 'Hovers, lines up a new heading, then darts.',
  frog: 'Sits, turns to aim, crouches and leaps.',
  crab: 'Scuttles sideways in bursts and stops dead.',
  bird: 'Flocks together, flaps in bursts and glides.',
};

const DEFAULTS = { speed: 1, count: 70, direction: 35, trail: 0.45, depth: 0.7 };

/** A tiny animated preview of a creature, drawn from the same sprite data. */
function SpriteChip({ creature, active }: { creature: PixelCreatureKey; active: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    const def = PIXEL_CREATURES[creature];
    const pal: Record<string, string> = def.palette;
    const w = Math.max(...def.frames.flatMap(f => f.map(l => l.length)));
    const h = Math.max(...def.frames.map(f => f.length));
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const box = canvas.getBoundingClientRect();
    canvas.width = Math.round(box.width * dpr);
    canvas.height = Math.round(box.height * dpr);
    const cell = Math.min(canvas.width / w, canvas.height / h);
    const ox = (canvas.width - cell * w) / 2, oy = (canvas.height - cell * h) / 2;
    const paint = (fi: number) => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      def.frames[fi].forEach((line, r) => [...line].forEach((ch, c) => {
        const color = pal[ch];
        if (!color) return;
        ctx.fillStyle = color;
        ctx.fillRect(Math.floor(ox + c * cell), Math.floor(oy + r * cell), Math.ceil(cell * 0.86), Math.ceil(cell * 0.86));
      }));
    };
    paint(0);
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!active || reduced) return;
    const cycle = def.motion.cycle;
    let i = 0;
    const id = window.setInterval(() => { i = (i + 1) % cycle.length; paint(cycle[i]); }, 1000 / Math.max(3, Math.min(def.motion.fps || 3, 8)));
    return () => window.clearInterval(id);
  }, [creature, active]);
  return <canvas ref={ref} aria-hidden="true" className="block h-7 w-10" />;
}

function Slider({ label, value, display, min, max, step, onChange }: {
  label: string; value: number; display: string; min: number; max: number; step: number; onChange: (v: number) => void;
}) {
  return (
    <label className="grid grid-cols-[4.5rem_1fr_2.75rem] items-center gap-2 font-mono text-micro uppercase tracking-mega text-text-tertiary">
      <span>{label}</span>
      <input
        type="range" min={min} max={max} step={step} value={value}
        onChange={e => onChange(Number(e.target.value))}
        className="h-1 w-full cursor-pointer accent-brand-primary"
      />
      <span className="text-right tabular-nums text-text-secondary">{display}</span>
    </label>
  );
}

export function ScatterLabPage() {
  const [creature, setCreature] = useState<PixelCreatureKey>('koi');
  const [speed, setSpeed] = useState(DEFAULTS.speed);
  const [count, setCount] = useState(DEFAULTS.count);
  const [dropout, setDropout] = useState<number | null>(null);
  const [direction, setDirection] = useState(DEFAULTS.direction);
  const [trail, setTrail] = useState(DEFAULTS.trail);
  const [depth, setDepth] = useState(DEFAULTS.depth);
  const [paused, setPaused] = useState(false);

  const tunedDrop = PIXEL_CREATURES[creature].motion.dropout;
  const pick = (c: PixelCreatureKey) => { setCreature(c); setDropout(null); };
  const reset = () => {
    setSpeed(DEFAULTS.speed); setCount(DEFAULTS.count); setDirection(DEFAULTS.direction);
    setTrail(DEFAULTS.trail); setDepth(DEFAULTS.depth); setDropout(null); setPaused(false);
  };

  return (
    <div className="relative min-h-screen flex-1 overflow-hidden bg-linear-to-br from-graphite-950 via-brand-bg to-graphite-800">
      <PixelScatter
        creature={creature} speed={speed} count={count} direction={direction}
        dropout={dropout ?? undefined} trail={trail} depth={depth} paused={paused}
      />

      <section
        aria-label="Scatter controls"
        className="fixed inset-x-4 top-4 z-50 mx-auto max-w-md rounded-2xl border border-border-studio-heavy bg-glass-bg p-4 shadow-2xl backdrop-blur-xl lg:inset-x-auto lg:top-auto lg:bottom-8 lg:left-8 lg:mx-0 lg:w-104 lg:max-w-none"
      >
        <header className="mb-3 flex items-baseline justify-between gap-3">
          <div className="min-w-0">
            <p className="font-mono text-micro uppercase tracking-ultra text-text-tertiary">Scatter lab</p>
            <h1 className="font-mono text-label uppercase tracking-mega text-text-primary">{creature}</h1>
          </div>
          <div className="flex shrink-0 gap-1">
            <button
              type="button" onClick={() => setPaused(p => !p)} aria-pressed={paused}
              className="rounded-full border border-border-studio px-3 py-1 font-mono text-micro uppercase tracking-mega text-text-secondary transition-colors hover:border-brand-primary hover:text-text-primary"
            >
              {paused ? 'Play' : 'Pause'}
            </button>
            <button
              type="button" onClick={reset}
              className="rounded-full border border-border-studio px-3 py-1 font-mono text-micro uppercase tracking-mega text-text-secondary transition-colors hover:border-brand-primary hover:text-text-primary"
            >
              Reset
            </button>
          </div>
        </header>

        <p className="mb-3 text-caption text-text-secondary">{BLURB[creature]}</p>

        <div className="mb-4 grid grid-cols-4 gap-1.5">
          {CREATURES.map(c => (
            <button
              key={c} type="button" onClick={() => pick(c)} aria-pressed={c === creature} title={c}
              className={`flex flex-col items-center gap-1 rounded-xl border px-1 pt-1.5 pb-1 transition-colors ${
                c === creature
                  ? 'border-brand-primary bg-brand-primary/10 text-text-primary'
                  : 'border-transparent text-text-tertiary hover:border-border-studio hover:text-text-secondary'
              }`}
            >
              <SpriteChip creature={c} active={c === creature} />
              <span className="max-w-full truncate font-mono text-micro">{c}</span>
            </button>
          ))}
        </div>

        <div className="grid gap-2">
          <Slider label="Speed" value={speed} display={`${speed.toFixed(1)}x`} min={0} max={4} step={0.1} onChange={setSpeed} />
          <Slider label="Count" value={count} display={String(count)} min={10} max={200} step={5} onChange={setCount} />
          <Slider label="Angle" value={direction} display={`${direction}°`} min={0} max={360} step={5} onChange={setDirection} />
          <Slider label="Dropout" value={dropout ?? tunedDrop} display={(dropout ?? tunedDrop).toFixed(2)} min={0} max={0.6} step={0.02} onChange={setDropout} />
          <Slider label="Trail" value={trail} display={trail.toFixed(2)} min={0} max={1} step={0.05} onChange={setTrail} />
          <Slider label="Depth" value={depth} display={depth.toFixed(2)} min={0} max={1} step={0.05} onChange={setDepth} />
        </div>
      </section>
    </div>
  );
}
