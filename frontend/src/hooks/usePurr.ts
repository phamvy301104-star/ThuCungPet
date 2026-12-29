import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * A synthesised purr (no audio files): filtered brown noise whose loudness is pulsed at about 25 Hz.
 * Nothing is created until the visitor switches sound on, which also satisfies browsers' autoplay rules.
 */
export function usePurr() {
  const [on, setOn] = useState(false);
  const ctx = useRef<AudioContext | null>(null);
  const gain = useRef<GainNode | null>(null);
  const nodes = useRef<AudioNode[]>([]);

  const build = useCallback(() => {
    const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return null;
    const c = new AC();
    const len = c.sampleRate * 2;
    const buf = c.createBuffer(1, len, c.sampleRate);
    const d = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) {
      last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02;
      d[i] = last * 3.5;
    }
    const src = c.createBufferSource();
    src.buffer = buf;
    src.loop = true;
    const low = c.createBiquadFilter();
    low.type = 'lowpass';
    low.frequency.value = 180;
    const pulse = c.createGain();
    pulse.gain.value = 0.6;
    const lfo = c.createOscillator();
    lfo.frequency.value = 25;
    const depth = c.createGain();
    depth.gain.value = 0.4;
    lfo.connect(depth).connect(pulse.gain);
    const master = c.createGain();
    master.gain.value = 0;
    src.connect(low).connect(pulse).connect(master).connect(c.destination);
    src.start();
    lfo.start();
    nodes.current = [src, lfo];
    ctx.current = c;
    gain.current = master;
    return c;
  }, []);

  const toggle = useCallback(() => {
    setOn((v) => {
      const next = !v;
      if (next) {
        const c = ctx.current ?? build();
        void c?.resume();
      } else if (gain.current && ctx.current) {
        gain.current.gain.setTargetAtTime(0, ctx.current.currentTime, 0.05);
      }
      return next;
    });
  }, [build]);

  /** 0..1 loudness; call continuously while petting. */
  const level = useCallback(
    (v: number) => {
      if (!on || !gain.current || !ctx.current) return;
      gain.current.gain.setTargetAtTime(Math.min(1, Math.max(0, v)) * 0.5, ctx.current.currentTime, 0.12);
    },
    [on],
  );

  useEffect(
    () => () => {
      nodes.current.forEach((n) => {
        try {
          (n as AudioScheduledSourceNode).stop();
        } catch {
          /* already stopped */
        }
      });
      void ctx.current?.close();
    },
    [],
  );

  return { on, toggle, level };
}
