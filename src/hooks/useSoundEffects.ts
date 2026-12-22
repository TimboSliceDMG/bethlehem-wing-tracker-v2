import { useCallback, useEffect, useRef, useState } from 'react';
import { APP_CONFIG } from '../data/config';

export function useSoundEffects() {
  const ctxRef = useRef<AudioContext | null>(null);
  const masterRef = useRef<GainNode | null>(null);
  const [muted, setMuted] = useState<boolean>(() => {
    try {
      return localStorage.getItem(APP_CONFIG.storageKeys.soundMuted) === 'true';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(APP_CONFIG.storageKeys.soundMuted, String(muted));
    } catch {
      // Ignore storage quota errors
    }
  }, [muted]);

  const ensureContext = useCallback(() => {
    if (typeof window === 'undefined') return null;
    if (!ctxRef.current) {
      const AudioCtx = window.AudioContext;
      if (!AudioCtx) return null;
      const ctx = new AudioCtx();
      const master = ctx.createGain();
      const comp = ctx.createDynamicsCompressor();
      master.gain.value = 0.18;
      master.connect(comp);
      comp.connect(ctx.destination);
      ctxRef.current = ctx;
      masterRef.current = master;
    }
    if (ctxRef.current.state === 'suspended') {
      void ctxRef.current.resume();
    }
    return { ctx: ctxRef.current, master: masterRef.current };
  }, []);

  const playTick = useCallback(() => {
    if (muted) return;
    const audio = ensureContext();
    if (!audio || !audio.master) return;
    const { ctx, master } = audio;
    const now = ctx.currentTime;
    const jitter = 0.9 + Math.random() * 0.2;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(520 * jitter, now);
    osc.frequency.exponentialRampToValueAtTime(220 * jitter, now + 0.045);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(0.35, now + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.055);

    osc.connect(gain);
    gain.connect(master);
    osc.start(now);
    osc.stop(now + 0.06);
  }, [ensureContext, muted]);

  const playSpinTick = useCallback(
    (stepRatio: number) => {
      if (muted) return;
      const audio = ensureContext();
      if (!audio || !audio.master) return;
      const { ctx, master } = audio;
      const now = ctx.currentTime;

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      const baseFreq = 340 + stepRatio * 420;
      osc.frequency.setValueAtTime(baseFreq, now);
      osc.frequency.exponentialRampToValueAtTime(baseFreq * 0.65, now + 0.035);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.exponentialRampToValueAtTime(0.28, now + 0.006);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.04);

      osc.connect(gain);
      gain.connect(master);
      osc.start(now);
      osc.stop(now + 0.045);
    },
    [ensureContext, muted]
  );

  const playSuccess = useCallback(() => {
    if (muted) return;
    const audio = ensureContext();
    if (!audio || !audio.master) return;
    const { ctx, master } = audio;
    const now = ctx.currentTime;

    [440, 554.37, 659.25, 880].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const t = now + idx * 0.055;
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.exponentialRampToValueAtTime(0.26, t + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.18);
      osc.connect(gain);
      gain.connect(master);
      osc.start(t);
      osc.stop(t + 0.2);
    });
  }, [ensureContext, muted]);

  return {
    muted,
    toggleMute: () => setMuted((prev) => !prev),
    playTick,
    playSpinTick,
    playSuccess,
  };
}
