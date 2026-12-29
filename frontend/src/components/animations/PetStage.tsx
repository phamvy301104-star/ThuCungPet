import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react';
import { Heart, Maximize2, Minimize2, Volume2, VolumeX } from 'lucide-react';
import { handSprite, stagePets, type StagePet } from '@/assets/pets/stagePets';
import { useCanHover, useMediaQuery, usePrefersReducedMotion } from '@/hooks/useMedia';
import { usePurr } from '@/hooks/usePurr';
import { cn } from '@/lib/format';

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

interface Sprite {
  img: HTMLImageElement;
  width: number;
  height: number;
  /** RGBA pixels, used to tell whether the pointer is on the cat or on the cloth. */
  data: Uint8ClampedArray;
}

const spriteCache = new Map<string, Promise<Sprite>>();
function loadSprite(url: string) {
  let hit = spriteCache.get(url);
  if (!hit) {
    hit = new Promise<Sprite>((resolve, reject) => {
      const img = new Image();
      img.onload = () => {
        const c = document.createElement('canvas');
        c.width = img.naturalWidth;
        c.height = img.naturalHeight;
        const ctx = c.getContext('2d', { willReadFrequently: true });
        if (!ctx) return reject(new Error('2d context unavailable'));
        ctx.drawImage(img, 0, 0);
        resolve({ img, width: c.width, height: c.height, data: ctx.getImageData(0, 0, c.width, c.height).data });
      };
      img.onerror = () => reject(new Error(`Cannot load ${url}`));
      img.src = url;
    });
    spriteCache.set(url, hit);
  }
  return hit;
}

interface Pop {
  id: number;
  x: number;
  y: number;
  dx: number;
}

/** Live state of the petting motion. Everything eases back to zero when the hand leaves. */
interface Fur {
  intensity: number;
  /** Signed sideways push under the hand, from the stroke direction. */
  push: number;
  /** Hand position on the cat, 0..1 of the cat image. */
  px: number;
  py: number;
  phase: number;
  /** Hand target and eased position, in stage pixels (tip of the fingers). */
  hx: number;
  hy: number;
  cx: number;
  cy: number;
  hand: boolean;
  press: number;
  lastX: number;
  lastY: number;
  lastT: number;
  length: number;
  popAt: number;
  countAt: number;
  raf: number;
  t: number;
  active: boolean;
}

const SEGMENTS = 9;

/**
 * Pet-the-cat style home stage: a cat curled up on a cloth, seen from above. A hand follows the pointer; stroking over
 * the cat ripples its fur, makes it purr (optional sound) and floats hearts up. Works with mouse, touch and keyboard.
 * `children` is the DichVuPet text/CTA block laid over the stage.
 */
export function PetStage({ children, className }: { children?: ReactNode; className?: string }) {
  const reduced = usePrefersReducedMotion();
  const narrow = useMediaQuery('(max-width: 767px)');
  const canHover = useCanHover();
  const purr = usePurr();

  const stageRef = useRef<HTMLDivElement>(null);
  const catRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const handRef = useRef<HTMLImageElement>(null);
  const spriteRef = useRef<Sprite | null>(null);
  const purrLevel = useRef(purr.level);
  purrLevel.current = purr.level;

  const [sel, setSel] = useState(0);
  const [loaded, setLoaded] = useState(false);
  const [pops, setPops] = useState<Pop[]>([]);
  const [count, setCount] = useState(0);
  const [purring, setPurring] = useState(false);
  const [full, setFull] = useState(false);
  const popId = useRef(0);
  const purringRef = useRef(false);
  const fur = useRef<Fur>({ intensity: 0, push: 0, px: 0.5, py: 0.5, phase: 0, hx: 0, hy: 0, cx: 0, cy: 0, hand: false, press: 0, lastX: 0, lastY: 0, lastT: 0, length: 0, popAt: 0, countAt: 0, raf: 0, t: 0, active: false });

  const pet: StagePet = stagePets[sel];
  const aspect = pet.width / pet.height;
  const catW = narrow ? 0.94 : 0.58;
  const place = { left: narrow ? '50%' : '70%', top: narrow ? '63%' : '54%', width: `${catW * 100}%`, aspectRatio: `${pet.width} / ${pet.height}` };

  /** Draws the cat, then re-draws the area under the hand as thin strips shifted sideways by the current stroke. */
  const draw = useCallback(() => {
    const c = canvasRef.current;
    const sp = spriteRef.current;
    const ctx = c?.getContext('2d');
    if (!c || !sp || !ctx) return;
    const W = c.width;
    const H = c.height;
    ctx.clearRect(0, 0, W, H);
    ctx.drawImage(sp.img, 0, 0, W, H);
    const f = fur.current;
    if (f.intensity < 0.004 && Math.abs(f.push) < 0.004) return;

    const dpr = W / (c.clientWidth || W);
    const step = Math.max(2, Math.round(2 * dpr));
    const k = sp.height / H;
    const cx = f.px * W;
    const cy = f.py * H;
    const rW = 0.26 * W;
    const rH = 0.36 * H;
    const x0 = Math.max(0, Math.floor(cx - rW));
    const x1 = Math.min(W, Math.ceil(cx + rW));
    const segW = Math.ceil((x1 - x0) / SEGMENTS);
    const y0 = Math.max(0, Math.floor(cy - rH));
    const y1 = Math.min(H, Math.ceil(cy + rH));

    for (let y = y0; y < y1; y += step) {
      const ty = (y - cy) / rH;
      const wy = Math.max(0, 1 - ty * ty) ** 2;
      if (wy < 0.02) continue;
      const sy = Math.round(y * k);
      const sh = Math.min(Math.round((y + step) * k) - sy + 1, sp.height - sy);
      if (sh <= 0) break;
      for (let s = 0; s < SEGMENTS; s++) {
        const sx = x0 + s * segW;
        if (sx >= x1) break;
        const cw = Math.min(segW, x1 - sx);
        const tx = (sx + cw / 2 - cx) / rW;
        const w = wy * Math.max(0, 1 - tx * tx) ** 2;
        if (w < 0.02) continue;
        const dx = f.push * w * W * 0.032 + Math.sin(y * 0.06 - f.phase) * f.intensity * w * W * 0.0035;
        const ssx = Math.round((sx / W) * sp.width);
        const ssw = Math.round(((sx + cw) / W) * sp.width) - ssx;
        if (ssw <= 0) continue;
        ctx.drawImage(sp.img, ssx, sy, ssw, sh, Math.round(sx + dx), y, cw, step + 1);
      }
    }  }, []);

  // Keep the canvas matched to its displayed size and redraw when the cat or the layout changes.
  useEffect(() => {
    const c = canvasRef.current;
    if (!c) return;
    const fit = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const w = Math.max(1, Math.round(c.clientWidth * dpr));
      const h = Math.max(1, Math.round(c.clientHeight * dpr));
      if (c.width !== w || c.height !== h) {
        c.width = w;
        c.height = h;
      }
      draw();
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(c);
    return () => ro.disconnect();
  }, [draw, loaded, sel, narrow]);

  useEffect(() => {
    let cancelled = false;
    setLoaded(false);
    loadSprite(pet.src)
      .then((s) => {
        if (cancelled) return;
        spriteRef.current = s;
        setLoaded(true);
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [pet.src]);

  useEffect(() => {
    const onFs = () => setFull(document.fullscreenElement === stageRef.current);
    document.addEventListener('fullscreenchange', onFs);
    return () => document.removeEventListener('fullscreenchange', onFs);
  }, []);

  const spawn = useCallback(
    (clientX: number, clientY: number) => {
      const r = stageRef.current?.getBoundingClientRect();
      if (!r || reduced) return;
      const id = ++popId.current;
      setPops((p) => [...p.slice(-7), { id, x: clientX - r.left, y: clientY - r.top, dx: (Math.random() - 0.5) * 46 }]);
      window.setTimeout(() => setPops((p) => p.filter((v) => v.id !== id)), 1300);
    },
    [reduced],
  );

  const tick = useCallback(
    (t: number) => {
      const f = fur.current;
      const dt = Math.min(0.05, Math.max(0.001, (t - f.t) / 1000 || 0.016));
      f.t = t;
      f.intensity *= Math.exp(-dt * 1.6);
      f.push *= Math.exp(-dt * 4.5);
      f.phase += dt * 11;
      const k = 1 - Math.exp(-dt * 16);
      f.cx += (f.hx - f.cx) * k;
      f.cy += (f.hy - f.cy) * k;
      const hand = handRef.current;
      if (hand) {
        const target = f.hand ? 1 : 0;
        const op = Number(hand.style.opacity || 0);
        hand.style.opacity = String(op + (target - op) * (1 - Math.exp(-dt * 12)));
        f.press += ((f.intensity > 0.05 ? 1 : 0) - f.press) * (1 - Math.exp(-dt * 10));
        hand.style.transform = `translate(${f.cx.toFixed(1)}px, ${f.cy.toFixed(1)}px) rotate(${(-4 * f.press + f.push * 3).toFixed(2)}deg) scale(${(1 - 0.03 * f.press).toFixed(3)})`;
      }
      draw();
      purrLevel.current(f.intensity);

      const on = f.intensity > 0.28;
      if (on !== purringRef.current) {
        purringRef.current = on;
        setPurring(on);
      }
      if (!f.hand && f.intensity < 0.01 && Math.abs(f.push) < 0.004 && Math.abs(f.hx - f.cx) < 0.5 && Number(hand?.style.opacity || 0) < 0.02) {
        f.intensity = 0;
        f.push = 0;
        draw();
        purrLevel.current(0);
        f.active = false;
        f.raf = 0;
        return;
      }
      f.raf = requestAnimationFrame(tick);
    },
    [draw],
  );

  const addStroke = useCallback(
    (clientX: number, clientY: number, dist: number, vx: number, u: number, v: number) => {
      const f = fur.current;
      f.intensity = Math.min(1, f.intensity + dist / 240);
      f.push += (clamp(vx / 700, -1, 1) - f.push) * 0.35;
      f.px += (u - f.px) * 0.5;
      f.py += (v - f.py) * 0.5;
      f.length += dist;
      if (f.length - f.popAt > 130) {
        f.popAt = f.length;
        spawn(clientX, clientY);
      }
      if (f.length - f.countAt > 360) {
        f.countAt = f.length;
        setCount((c) => c + 1);
      }
      if (!f.active && !reduced) {
        f.active = true;
        f.t = performance.now();
        f.raf = requestAnimationFrame(tick);
      }
    },
    [reduced, spawn, tick],
  );

  useEffect(() => () => cancelAnimationFrame(fur.current.raf), []);

  const wake = useCallback(() => {
    const f = fur.current;
    if (f.active || reduced) return;
    f.active = true;
    f.t = performance.now();
    f.raf = requestAnimationFrame(tick);
  }, [reduced, tick]);

  const moveHand = (clientX: number, clientY: number) => {
    const stage = stageRef.current?.getBoundingClientRect();
    const hand = handRef.current;
    if (!stage || !hand) return;
    const f = fur.current;
    f.hx = clientX - stage.left - hand.offsetWidth * handSprite.tipX;
    f.hy = clientY - stage.top - hand.offsetHeight * handSprite.tipY;
    if (!f.hand) {
      f.cx = f.hx;
      f.cy = f.hy;
    }
    f.hand = true;
    if (reduced) {
      hand.style.transform = `translate(${f.hx}px, ${f.hy}px)`;
      hand.style.opacity = '1';
    } else wake();
  };
  const onStageMove = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'mouse' || e.buttons || e.pointerType === 'touch') moveHand(e.clientX, e.clientY);
    const sp = spriteRef.current;
    const box = catRef.current?.getBoundingClientRect();
    const f = fur.current;
    if (!sp || !box || !box.width) return;
    const u = (e.clientX - box.left) / box.width;
    const v = (e.clientY - box.top) / box.height;
    const ix = Math.floor(u * sp.width);
    const iy = Math.floor(v * sp.height);
    const onCat = ix >= 0 && iy >= 0 && ix < sp.width && iy < sp.height && sp.data[(iy * sp.width + ix) * 4 + 3] > 60;
    if (!onCat) {
      f.lastT = 0;
      return;
    }
    const dt = Math.max(1, e.timeStamp - f.lastT);
    if (f.lastT && dt < 200) {
      const dx = e.clientX - f.lastX;
      const dist = Math.hypot(dx, e.clientY - f.lastY);
      if (dist > 0.5) addStroke(e.clientX, e.clientY, dist, (dx / dt) * 1000, clamp(u, 0, 1), clamp(v, 0, 1));
    }
    f.lastX = e.clientX;
    f.lastY = e.clientY;
    f.lastT = e.timeStamp;
  };

  const hideHand = () => {
    fur.current.hand = false;
    fur.current.lastT = 0;
    if (reduced && handRef.current) handRef.current.style.opacity = '0';
    wake();
  };

  const onKey = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    e.preventDefault();
    const box = catRef.current?.getBoundingClientRect();
    if (!box) return;
    for (let i = 0; i < 5; i++) {
      const u = 0.35 + 0.08 * i;
      addStroke(box.left + box.width * u, box.top + box.height * 0.45, 80, i % 2 ? 500 : -500, u, 0.45);
    }
  };

  const toggleFull = () => {
    const el = stageRef.current;
    if (!el) return;
    if (document.fullscreenElement) void document.exitFullscreen();
    else void el.requestFullscreen?.();
  };

  const hint = purring ? 'Bé đang thích lắm… 💜' : count > 0 ? `💜 ${count}` : canHover ? 'Rê chuột lên lưng bé để vuốt ve' : 'Vuốt nhẹ lên lưng bé';

  return (
    <section className={cn('relative', className)} aria-label="Sân khấu thú cưng">
      <div className="relative z-10 mb-4 md:pointer-events-none md:absolute md:left-0 md:top-0 md:mb-0 md:w-[42%] md:p-9 md:[&_a]:pointer-events-auto lg:p-12">{children}</div>

      <div
        ref={stageRef}
        onPointerMove={onStageMove}
        onPointerDown={(e) => {
          moveHand(e.clientX, e.clientY);
          fur.current.lastX = e.clientX;
          fur.current.lastY = e.clientY;
          fur.current.lastT = e.timeStamp;
        }}
        onPointerUp={(e) => {
          if (e.pointerType === 'touch') hideHand();
          else moveHand(e.clientX, e.clientY);
        }}
        onPointerLeave={hideHand}
        onPointerCancel={hideHand}
        className="relative mx-auto aspect-[4/5] w-full touch-none select-none overflow-hidden rounded-[clamp(16px,2vw,32px)] bg-[#d9d7ee] shadow-[0_18px_50px_rgba(124,92,224,0.2)] ring-1 ring-white/70 md:aspect-[1517/935] md:max-h-[calc(100svh-9rem)] md:min-h-[37rem] md:cursor-none"
      >
        {/* Woven cloth: fine crossing threads under a soft window-light glow */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-90"
          style={{
            backgroundImage:
              'radial-gradient(70% 60% at 68% 50%, rgba(255,255,255,0.55), transparent 72%), radial-gradient(40% 30% at 8% 4%, rgba(255,246,226,0.7), transparent 70%), repeating-linear-gradient(0deg, rgba(120,110,170,0.07) 0 1px, transparent 1px 3px), repeating-linear-gradient(90deg, rgba(255,255,255,0.1) 0 1px, transparent 1px 3px)',
          }}
        />
        <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(120%_100%_at_50%_50%,transparent_55%,rgba(70,55,130,0.22))]" />

        <div ref={catRef} className="absolute -translate-x-1/2 -translate-y-1/2" style={place}>
          <div aria-hidden className="pointer-events-none absolute inset-x-[4%] top-[14%] h-[86%] rounded-[50%] bg-[radial-gradient(ellipse_at_center,rgba(50,40,100,0.32),transparent_70%)] blur-md" />
          <div className={cn('pointer-events-none relative h-full w-full transition-[opacity,transform] duration-500 ease-out [animation:pet-breathe_4.6s_ease-in-out_infinite]', loaded ? 'scale-100 opacity-100' : 'scale-[0.97] opacity-0')}>
            <canvas ref={canvasRef} aria-hidden className="block h-full w-full" />
          </div>
          <button
            type="button"
            aria-label={`${pet.label} – rê chuột lên lưng, vuốt hoặc nhấn Enter để vuốt ve`}
            onKeyDown={onKey}
            className="absolute inset-0 rounded-[40%] outline-none focus-visible:ring-2 focus-visible:ring-[#a78bfa]"
            style={{ pointerEvents: 'none' }}
          />
        </div>

        {pops.map((h) => (
          <span key={h.id} aria-hidden className="pointer-events-none absolute z-10 text-[#ec6fc0]" style={{ left: h.x, top: h.y, ['--dx' as string]: `${h.dx}px`, animation: 'pet-heart 1.2s ease-out forwards' }}>
            <Heart className="h-5 w-5 fill-current drop-shadow-[0_2px_6px_rgba(236,111,192,0.55)]" />
          </span>
        ))}

        <img
          ref={handRef}
          src={handSprite.src}
          alt=""
          aria-hidden
          draggable={false}
          className="pointer-events-none absolute left-0 top-0 z-20 w-[34%] opacity-0 drop-shadow-[0_10px_14px_rgba(40,30,90,0.35)] [transform-origin:28%_20%] md:w-[19%]"
        />

        <span role="status" aria-live="polite" className="glass absolute bottom-3 left-3 z-10 rounded-full px-3 py-1 text-[11px] font-semibold md:cursor-default">
          {hint}
        </span>
      </div>

      <div className="flex items-center justify-between gap-3 pt-3">
        <div role="group" aria-label="Chọn thú cưng" className="flex min-w-0 flex-wrap items-center gap-1.5 sm:gap-2.5">
          {stagePets.map((p, i) => (
            <button
              key={p.id}
              type="button"
              aria-label={p.label}
              aria-pressed={i === sel}
              title={p.label}
              onClick={() => setSel(i)}
              className={cn('glass flex h-12 w-12 items-center justify-center overflow-hidden rounded-full p-1.5 outline-none transition focus-visible:ring-2 focus-visible:ring-[#a78bfa] sm:h-14 sm:w-14', i === sel ? 'ring-2 ring-[#8b6cf6]' : 'opacity-80 hover:opacity-100')}
            >
              <img src={p.src} alt="" draggable={false} className="h-full w-full object-contain" />
            </button>
          ))}
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <button type="button" onClick={purr.toggle} role="switch" aria-checked={purr.on} aria-label="Âm thanh gừ gừ" className="glass flex h-10 w-10 items-center justify-center rounded-full outline-none focus-visible:ring-2 focus-visible:ring-[#a78bfa]">
            {purr.on ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
          </button>
          <button type="button" onClick={toggleFull} aria-pressed={full} aria-label={full ? 'Thoát toàn màn hình' : 'Toàn màn hình'} className="glass flex h-10 w-10 items-center justify-center rounded-full outline-none focus-visible:ring-2 focus-visible:ring-[#a78bfa]">
            {full ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
          </button>
        </div>
      </div>
    </section>
  );
}
