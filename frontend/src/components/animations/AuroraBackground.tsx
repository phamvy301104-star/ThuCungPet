import { Floating } from './Floating';

const sparkles = [
  { e: '🌸', top: '10%', left: '3%', size: 'text-3xl', d: 7, delay: 0 },
  { e: '✨', top: '24%', left: '93%', size: 'text-2xl', d: 5, delay: 1 },
  { e: '🌸', top: '52%', left: '2%', size: 'text-3xl', d: 9, delay: 2 },
  { e: '🐾', top: '72%', left: '95%', size: 'text-4xl', d: 8, delay: 0.5 },
  { e: '💜', top: '88%', left: '8%', size: 'text-2xl', d: 6, delay: 1.5 },
];

/** Fixed airy lavender wash: near-white base with a few very soft pastel blobs. Purely decorative. */
export function AuroraBackground() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-[linear-gradient(165deg,#fdfcff_0%,#f3edff_42%,#f8f1ff_68%,#edf3ff_100%)]">
      <div className="absolute -left-40 -top-40 h-[34rem] w-[34rem] animate-blob rounded-full bg-[#d9c8ff]/45 blur-[120px]" />
      <div className="absolute -right-40 top-1/4 h-[30rem] w-[30rem] animate-blob rounded-full bg-[#ffd3f0]/40 blur-[130px] [animation-delay:-6s]" />
      <div className="absolute bottom-[-10rem] left-1/3 h-[32rem] w-[32rem] animate-blob rounded-full bg-[#c9e3ff]/45 blur-[130px] [animation-delay:-12s]" />
      {sparkles.map((s, i) => (
        <Floating key={i} duration={s.d} delay={s.delay} className="absolute inset-0 opacity-30" amplitude={14}>
          <span className={s.size} style={{ position: 'absolute', top: s.top, left: s.left }}>
            {s.e}
          </span>
        </Floating>
      ))}
    </div>
  );
}
