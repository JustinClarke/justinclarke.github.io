/**
 * PixelScatter: a layerable pixel-art background. Many small creatures, each a
 * grid of square cells, live on the canvas: koi school and kick, jellyfish
 * pulse, butterflies flutter, dragonflies hover and dart, frogs hop, crabs
 * scuttle sideways and birds flock. Cells blink out ("scatter" dropout) mostly
 * along silhouettes, bodies ripple with a travelling wave, and a short fading
 * ghost trails each creature. Far creatures are smaller, dimmer and slower.
 *
 * Fits in: drop it inside any `relative` parent; it fills the parent, ignores
 *          pointer events and is hidden from assistive tech. Sprites, palettes
 *          and per-creature motion profiles live in config/constants.ts
 *          (PIXEL_CREATURES). Reduced motion or `paused` renders a still frame.
 */
import { useEffect, useMemo, useRef } from 'react';
import { PIXEL_CREATURES, type PixelCreatureKey, type PixelMotion } from '@/config/constants';

export interface PixelScatterProps {
  /** Sprite set to draw. Default 'koi'. */
  creature?: PixelCreatureKey;
  /** Number of creatures on screen. Default 70. */
  count?: number;
  /** Speed multiplier (1 = the creature's natural pace, about 40 CSS px per second). 0 holds them in place but keeps them animating. Default 1. */
  speed?: number;
  /** Overall travel angle in degrees, 0 = right, 90 = up. Creatures wander around it. Default 35 (up and right). */
  direction?: number;
  /** Size of one sprite cell in CSS px for the nearest creatures. Default 4. */
  cellSize?: number;
  /** Gap between cells in CSS px (scaled down with distance). Default 1. */
  gap?: number;
  /** Chance (0 to 1) that a cell blinks out, weighted toward silhouette edges. Defaults to the creature's tuned value. */
  dropout?: number;
  /** Body-wave amplitude in cells at the tail. Defaults to the creature's tuned value. */
  wobble?: number;
  /** Override palette letters, e.g. { o: '#fff' }. Merged over the sprite palette. */
  palette?: Partial<Record<string, string>>;
  /** Freeze motion (a static frame stays visible). Default false. */
  paused?: boolean;
  /** Optional base colour painted under the creatures (any CSS colour). Transparent by default. */
  background?: string;
  /** Fading ghost of previous positions, 0 (none) to 1 (long). Default 0.45. */
  trail?: number;
  /** Depth spread, 0 (all on one plane) to 1 (far ones are under half size, faint and slow). Default 0.7. */
  depth?: number;
  /** Schooling strength multiplier for koi and birds (0 turns flocking off). Default 1. */
  flocking?: number;
  className?: string;
}

/** One frame: a flat list of cells grouped by colour, so each colour is one path fill. */
interface CompiledFrame {
  colors: string[];
  /** Per colour: [col, row, col, row, ...] relative to the sprite centre (in cells). */
  cells: Float32Array[];
  /** Per colour: per cell base dropout weight (0 = never drops, eyes). */
  weights: Float32Array[];
  /** Per colour: per cell wave weight (0 at the anchor, 1 at the far end). */
  waves: Float32Array[];
}

interface Critter {
  x: number; y: number;
  /** Heading in radians, screen space (0 = right, +PI/2 = down). */
  h: number;
  /** Current speed in px/s. */
  v: number;
  /** Depth 0 (far) to 1 (near). */
  z: number; scale: number; alpha: number; pace: number;
  s1: number; s2: number; s3: number; id: number;
  /** Animation clock in frames, body wave clock, gait state clock. */
  anim: number; wave: number; clock: number; dur: number; state: number;
  /** Heading the creature is turning toward during a pause (hop, dart). */
  aim: number;
  /** Flocking accumulators. */
  ax: number; ay: number; cx: number; cy: number; sx: number; sy: number; n: number;
  /** Extra render-only offsets (bob, hop lift). */
  lift: number; bob: number;
}

const BASE_SPEED = 40;
const TAU = Math.PI * 2;
const rand = (a: number, b: number) => a + Math.random() * (b - a);
const clamp = (v: number, a: number, b: number) => (v < a ? a : v > b ? b : v);
/** Wrap an angle to (-PI, PI]. */
const wrap = (a: number) => a - TAU * Math.floor((a + Math.PI) / TAU);
/** Integer hash to [0, 1), for temporally coherent per-cell dropout. */
const hash = (a: number) => {
  a = Math.imul(a ^ (a >>> 16), 0x7feb352d);
  a = Math.imul(a ^ (a >>> 15), 0x846ca68b);
  return ((a ^ (a >>> 16)) >>> 0) / 4294967296;
};

function compile(frames: readonly (readonly string[])[], pal: Record<string, string | undefined>, motion: PixelMotion) {
  const w = Math.max(...frames.flatMap(f => f.map(l => l.length)));
  const h = Math.max(...frames.map(f => f.length));
  const cx = (w - 1) / 2, cy = (h - 1) / 2;
  const compiled: CompiledFrame[] = frames.map(grid => {
    const at = (c: number, r: number) => (grid[r]?.[c] ?? '.') !== '.';
    const groups = new Map<string, { c: number[]; w: number[]; v: number[] }>();
    grid.forEach((line, r) => {
      [...line].forEach((ch, c) => {
        const color = pal[ch];
        if (ch === '.' || !color) return;
        let g = groups.get(color);
        if (!g) { g = { c: [], w: [], v: [] }; groups.set(color, g); }
        g.c.push(c - cx, r - cy);
        // Silhouette cells blink far more than interior ones; eyes ('k') never do.
        const open = +!at(c - 1, r) + +!at(c + 1, r) + +!at(c, r - 1) + +!at(c, r + 1);
        g.w.push(ch === 'k' ? 0 : 0.35 + open * 0.55);
        // Wave weight: side-on bodies bend from the head (right) back to the tail;
        // hanging parts (tentacles) sway more the further down they are.
        const t = motion.wobbleAxis === 'y'
          ? 1 - c / Math.max(1, w - 1)
          : Math.max(0, (r - h * 0.45) / (h * 0.55));
        g.v.push(t * t);
      });
    });
    const entries = [...groups];
    return {
      colors: entries.map(([k]) => k),
      cells: entries.map(([, g]) => new Float32Array(g.c)),
      weights: entries.map(([, g]) => new Float32Array(g.w)),
      waves: entries.map(([, g]) => new Float32Array(g.v)),
    };
  });
  return { w, h, frames: compiled };
}

export function PixelScatter({
  creature = 'koi',
  count = 70,
  speed = 1,
  direction = 35,
  cellSize = 4,
  gap = 1,
  dropout,
  wobble,
  palette,
  paused = false,
  background,
  trail = 0.45,
  depth = 0.7,
  flocking = 1,
  className = '',
}: PixelScatterProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const def = PIXEL_CREATURES[creature];
  const motion: PixelMotion = def.motion;
  const live = useRef({ speed, direction, dropout: 0, wobble: 0, gap, trail, flocking });
  live.current = {
    speed, direction, gap, trail, flocking,
    dropout: dropout ?? motion.dropout,
    // The prop is in cells at the tail; 0.8 was the old default, so it maps to the tuned amount.
    wobble: wobble === undefined ? motion.wobble : motion.wobble * (wobble / 0.8),
  };

  const sprite = useMemo(
    () => compile(def.frames, { ...def.palette, ...palette }, motion),
    [def, palette, motion],
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const still = paused || reduced;
    const m = motion;
    let W = 0, H = 0, dpr = 1, raf = 0, last = 0, t = 0;
    let crits: Critter[] = [];
    const margin = () => (Math.max(sprite.w, sprite.h) + 4) * cellSize;

    const make = (i: number): Critter => {
      // Bias toward the near plane so the far layer reads as a sparse backdrop.
      const z = 1 - Math.pow(Math.random(), 1.6);
      const far = 1 - z;
      const pref = (-direction * Math.PI) / 180;
      return {
        x: rand(0, W), y: rand(0, H), h: pref + rand(-1, 1) * m.wander, v: 0,
        z, scale: 1 - depth * 0.58 * far, alpha: 1 - depth * 0.72 * far, pace: 1 - depth * 0.5 * far,
        s1: rand(0, TAU), s2: rand(0, TAU), s3: rand(0.8, 1.25), id: i * 7919 + 13,
        anim: rand(0, 64), wave: rand(0, TAU), clock: rand(0, 2), dur: rand(0.3, 2), state: Math.random() < 0.5 ? 0 : 1,
        aim: pref, ax: 0, ay: 0, cx: 0, cy: 0, sx: 0, sy: 0, n: 0, lift: 0, bob: 0,
      };
    };

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      const r = canvas.getBoundingClientRect();
      W = r.width; H = r.height;
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      draw(0);
    };

    /** Accumulate neighbour sums for schooling. O(n^2) but n is small and the reject is cheap. */
    const flock = (strength: number) => {
      const R = 26 * cellSize;
      const R2 = R * R;
      for (const a of crits) { a.ax = a.ay = a.cx = a.cy = a.sx = a.sy = a.n = 0; }
      for (let i = 0; i < crits.length; i++) {
        const a = crits[i];
        for (let j = i + 1; j < crits.length; j++) {
          const b = crits[j];
          if (Math.abs(a.z - b.z) > 0.28) continue; // schools stay within their depth layer
          const dx = b.x - a.x, dy = b.y - a.y;
          const d2 = dx * dx + dy * dy;
          if (d2 > R2 || d2 < 1e-3) continue;
          const bh = Math.cos(b.h), bs = Math.sin(b.h), ah = Math.cos(a.h), as = Math.sin(a.h);
          a.ax += bh; a.ay += bs; b.ax += ah; b.ay += as;
          a.cx += dx; a.cy += dy; b.cx -= dx; b.cy -= dy;
          const push = (1 - Math.sqrt(d2) / R) ** 2 / Math.sqrt(d2);
          a.sx -= dx * push; a.sy -= dy * push; b.sx += dx * push; b.sy += dy * push;
          a.n++; b.n++;
        }
      }
      for (const a of crits) {
        if (!a.n) continue;
        a.ax = (a.ax / a.n) * strength; a.ay = (a.ay / a.n) * strength;
        const cl = Math.hypot(a.cx, a.cy) || 1;
        a.cx = (a.cx / cl) * 0.45 * strength; a.cy = (a.cy / cl) * 0.45 * strength;
        a.sx *= 2.2; a.sy *= 2.2;
      }
    };

    const steer = (p: Critter, target: number, rate: number, dt: number) => {
      const d = wrap(target - p.h);
      p.h = wrap(p.h + clamp(d, -rate * dt, rate * dt));
    };

    const step = (p: Critter, dt: number) => {
      const { speed: sp, direction: dir } = live.current;
      const pref = (-dir * Math.PI) / 180;
      const wr = m.wanderRate * p.s3;
      const wanderH = pref + m.wander * (0.62 * Math.sin(t * wr * TAU * 0.5 + p.s1) + 0.38 * Math.sin(t * wr * TAU * 1.27 + p.s2));
      const cruise = BASE_SPEED * m.speed * sp * p.pace * p.s3;
      p.clock += dt;
      p.lift = 0; p.bob = 0;

      switch (m.gait) {
        case 'swim': case 'flock': {
          let dx = Math.cos(wanderH), dy = Math.sin(wanderH);
          if (p.n) { dx += p.ax + p.cx + p.sx; dy += p.ay + p.cy + p.sy; }
          steer(p, Math.atan2(dy, dx), m.turn, dt);
          if (m.gait === 'swim') {
            // Cruise with a lazy tail, then the occasional strong kick forward.
            if (p.clock > p.dur) { p.state = p.state ? 0 : 1; p.clock = 0; p.dur = p.state ? rand(0.5, 0.9) : rand(1.5, 4.5); }
            const kick = p.state === 1 ? Math.sin((p.clock / p.dur) * Math.PI) : 0;
            const target = cruise * (0.55 + 1.3 * kick);
            p.v += (target - p.v) * Math.min(1, dt * 2.5);
            p.wave += dt * (2.2 + 9 * kick) * Math.max(0.4, Math.min(1.6, sp || 0.4));
          } else {
            // Bursts of flapping, then a glide that bleeds speed.
            if (p.clock > p.dur) { p.state = p.state ? 0 : 1; p.clock = 0; p.dur = p.state ? rand(0.7, 1.6) : rand(0.4, 1.1); }
            const target = cruise * (p.state === 1 ? 1.15 : 0.8);
            p.v += (target - p.v) * Math.min(1, dt * (p.state ? 2 : 0.6));
            if (p.state === 1) p.anim += dt * m.fps * p.s3;
            else p.anim = 1; // cycle[1] is the spread-wing frame, held for the glide
            p.bob = Math.sin(p.wave) * 0.6;
            p.wave += dt * 3;
          }
          break;
        }
        case 'pulse': {
          // Bell contracts (thrust), then relaxes while the body coasts.
          const period = 1.7 / p.s3;
          const u = ((t + p.s1) % period) / period;
          p.state = u < 0.28 ? 1 : 0;
          const thrust = u < 0.28 ? Math.sin((u / 0.28) * Math.PI * 0.5) : Math.exp(-(u - 0.28) * 3.2);
          p.v = cruise * (0.15 + 1.5 * thrust);
          steer(p, wanderH, m.turn, dt);
          p.wave += dt * (1.6 + 2.5 * (1 - thrust));
          break;
        }
        case 'flutter': {
          // Erratic heading, a lift on every downstroke, short open-wing glides.
          if (p.clock > p.dur) { p.state = p.state ? 0 : 1; p.clock = 0; p.dur = p.state ? rand(1, 2.6) : rand(0.25, 0.6); }
          const jitter = 0.9 * Math.sin(t * 7.3 * p.s3 + p.s2) * Math.sin(t * 2.1 + p.s1);
          steer(p, wanderH + jitter, m.turn, dt);
          if (p.state === 1) {
            p.anim += dt * m.fps * p.s3;
            p.v += (cruise * 1.1 - p.v) * Math.min(1, dt * 4);
          } else {
            p.anim = 0;
            p.v += (cruise * 0.6 - p.v) * Math.min(1, dt * 2);
          }
          p.bob = p.state === 1 ? Math.sin(p.anim * (TAU / m.cycle.length)) * 3 : 0;
          break;
        }
        case 'dart': {
          // Hover with tiny corrections, pick a new line, then zip along it.
          p.anim += dt * m.fps;
          if (p.state === 0) {
            p.v += (cruise * 0.05 - p.v) * Math.min(1, dt * 6);
            steer(p, p.aim, m.turn, dt);
            p.bob = Math.sin(t * 9 + p.s1) * 0.8;
            if (p.clock > p.dur) { p.state = 1; p.clock = 0; p.dur = rand(0.25, 0.5); p.v = cruise * rand(4, 6.5); }
          } else {
            p.v *= Math.exp(-dt * 2.2);
            if (p.clock > p.dur) { p.state = 0; p.clock = 0; p.dur = rand(0.5, 2.2); p.aim = wanderH + rand(-0.9, 0.9); }
          }
          break;
        }
        case 'hop': {
          if (p.state === 0) {
            // Sit, turn to face the next hop, then spring.
            p.v = 0;
            steer(p, p.aim, m.turn, dt);
            p.bob = p.clock > p.dur - 0.12 ? -0.6 : 0; // crouch before the jump
            if (p.clock > p.dur && Math.abs(wrap(p.aim - p.h)) < 0.2) { p.state = 1; p.clock = 0; p.dur = rand(0.32, 0.45); }
          } else {
            const u = p.clock / p.dur;
            p.v = (cruise * 3.2) * (1 - u * 0.5);
            p.lift = Math.sin(Math.min(1, u) * Math.PI);
            if (u >= 1) { p.state = 0; p.clock = 0; p.dur = rand(0.4, 2.2); p.aim = wanderH + rand(-0.7, 0.7); }
          }
          p.anim = p.state === 1 ? 1 : 0;
          break;
        }
        case 'scuttle': {
          // Bursts of sideways legwork with abrupt stops.
          if (p.clock > p.dur) {
            p.state = p.state ? 0 : 1; p.clock = 0;
            p.dur = p.state ? rand(0.5, 1.5) : rand(0.25, 1.1);
            if (p.state) p.aim = wanderH + rand(-0.5, 0.5);
          }
          steer(p, p.aim, m.turn, dt);
          const target = p.state ? cruise * 1.2 : 0;
          p.v += (target - p.v) * Math.min(1, dt * 10);
          if (p.state) { p.anim += dt * m.fps * p.s3; p.bob = Math.abs(Math.sin(p.anim * Math.PI)) * -0.5; }
          break;
        }
      }
      if (m.gait === 'swim' || m.gait === 'pulse') p.anim += dt * (m.fps || 2) * (p.state === 1 ? 2 : 1);

      p.x += Math.cos(p.h) * p.v * dt;
      p.y += Math.sin(p.h) * p.v * dt;
      // Wrap around the edges with a margin so creatures enter fully formed.
      const mg = margin();
      if (p.x > W + mg) p.x -= W + mg * 2; else if (p.x < -mg) p.x += W + mg * 2;
      if (p.y > H + mg) p.y -= H + mg * 2; else if (p.y < -mg) p.y += H + mg * 2;
    };

    const draw = (dt: number) => {
      const { dropout: drop, wobble: wob, gap: g, trail: tr } = live.current;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      if (tr > 0 && dt > 0) {
        // Fade, rather than clear, to leave a short ghost. Keep stays under 0.75 so
        // 8-bit alpha rounding cannot strand visible residue on the canvas.
        const keep = Math.pow(clamp(tr, 0, 1) * 0.72, dt * 60);
        ctx.globalCompositeOperation = 'destination-out';
        ctx.globalAlpha = 1 - keep;
        ctx.fillStyle = 'black';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.globalCompositeOperation = 'source-over';
      } else {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
      const cycle = m.cycle;
      const blinkTick = Math.floor(t * 9);
      for (const p of crits) {
        const frame = sprite.frames[cycle[((Math.floor(p.anim) % cycle.length) + cycle.length) % cycle.length]];
        const sc = p.scale * (1 + p.lift * 0.28);
        const cell = cellSize * sc;
        const stepPx = cell + g * p.scale;
        // Orientation per view.
        let rot = 0, fx = 1;
        if (m.view === 'top') rot = p.h;
        else if (m.view === 'side') {
          const c = Math.cos(p.h);
          // Side-on bodies only bank a little; a steep climb would read as a rocket.
          if (c < 0) { fx = -1; rot = clamp(wrap(p.h - Math.PI), -0.38, 0.38); } else rot = clamp(p.h, -0.38, 0.38);
        } else {
          // Jellyfish lean their bell into the swim; crabs rock a little as they scuttle.
          rot = m.gait === 'pulse' ? clamp(wrap(p.h + Math.PI / 2), -0.7, 0.7) : Math.sin(p.anim * Math.PI) * 0.06;
        }
        const cs = Math.cos(rot) * dpr, sn = Math.sin(rot) * dpr;
        const ox = p.x, oy = p.y + p.bob * cell - p.lift * cell * 2.5;
        ctx.setTransform(cs * fx, sn * fx, -sn, cs, ox * dpr, oy * dpr);
        ctx.globalAlpha = p.alpha;
        const waveAmp = wob * stepPx;
        const half = cell / 2;
        for (let k = 0; k < frame.colors.length; k++) {
          const cells = frame.cells[k], wts = frame.weights[k], wvs = frame.waves[k];
          ctx.fillStyle = frame.colors[k];
          ctx.beginPath();
          for (let i = 0, j = 0; i < cells.length; i += 2, j++) {
            if (drop > 0 && wts[j] > 0 && hash((p.id + j * 131 + k * 977) ^ (blinkTick + ((p.id * 31 + j * 17) & 7)) * 2654435761) < drop * wts[j]) continue;
            const col = cells[i], row = cells[i + 1];
            const wv = wvs[j];
            let dx = 0, dy = 0;
            if (wv > 0 && waveAmp > 0) {
              if (m.wobbleAxis === 'y') dy = Math.sin(p.wave - col * 0.55) * waveAmp * wv;
              else dx = Math.sin(p.wave - row * 0.6) * waveAmp * wv;
            }
            ctx.rect(col * stepPx + dx - half, row * stepPx + dy - half, cell, cell);
          }
          ctx.fill();
        }
      }
      ctx.globalAlpha = 1;
    };

    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      t += dt;
      const fl = m.flock * live.current.flocking;
      if (fl > 0) flock(fl);
      for (const p of crits) step(p, dt);
      draw(dt);
      raf = requestAnimationFrame(tick);
    };

    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    const r = canvas.getBoundingClientRect();
    W = r.width; H = r.height;
    // Far creatures first so near ones paint over them.
    crits = Array.from({ length: count }, (_, i) => make(i)).sort((a, b) => a.z - b.z);
    // Settle gait clocks and schools a little so the first frame is not uniform.
    for (let i = 0; i < 20; i++) { t += 0.05; if (m.flock * flocking > 0) flock(m.flock * flocking); for (const p of crits) step(p, 0.05); }
    resize();
    if (!still) {
      last = performance.now();
      raf = requestAnimationFrame(tick);
    }

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
    // direction and flocking are read live; the seed uses their value at mount.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sprite, count, cellSize, paused, depth, motion]);

  return (
    <div
      aria-hidden="true"
      style={background ? ({ '--ps-bg': background } as React.CSSProperties) : undefined}
      className={`pointer-events-none absolute inset-0 z-0 overflow-hidden ${background ? 'bg-(--ps-bg)' : ''} ${className}`}
    >
      <canvas ref={canvasRef} className="block size-full" />
    </div>
  );
}
