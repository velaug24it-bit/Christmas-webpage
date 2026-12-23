import React, { useEffect, useRef, useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';

// Gentle celesta-style holiday melody notes (MIDI frequencies in Hz)
// "We Wish You a Merry Christmas" & "Silent Night" motif in a calm music-box tempo
const MELODY_NOTES: Array<{ freq: number; beats: number }> = [
  { freq: 392.0, beats: 1 }, // G4
  { freq: 523.25, beats: 1 }, // C5
  { freq: 523.25, beats: 0.5 }, // C5
  { freq: 587.33, beats: 0.5 }, // D5
  { freq: 523.25, beats: 0.5 }, // C5
  { freq: 493.88, beats: 0.5 }, // B4
  { freq: 440.0, beats: 1 }, // A4
  { freq: 440.0, beats: 1 }, // A4
  { freq: 440.0, beats: 1 }, // A4
  { freq: 587.33, beats: 1 }, // D5
  { freq: 587.33, beats: 0.5 }, // D5
  { freq: 659.25, beats: 0.5 }, // E5
  { freq: 587.33, beats: 0.5 }, // D5
  { freq: 523.25, beats: 0.5 }, // C5
  { freq: 493.88, beats: 1 }, // B4
  { freq: 392.0, beats: 1 }, // G4
  { freq: 392.0, beats: 1 }, // G4
  { freq: 659.25, beats: 1 }, // E5
  { freq: 659.25, beats: 0.5 }, // E5
  { freq: 698.46, beats: 0.5 }, // F5
  { freq: 659.25, beats: 0.5 }, // E5
  { freq: 587.33, beats: 0.5 }, // D5
  { freq: 523.25, beats: 1 }, // C5
  { freq: 440.0, beats: 1 }, // A4
  { freq: 392.0, beats: 0.5 }, // G4
  { freq: 392.0, beats: 0.5 }, // G4
  { freq: 440.0, beats: 1 }, // A4
  { freq: 587.33, beats: 1 }, // D5
  { freq: 493.88, beats: 1 }, // B4
  { freq: 523.25, beats: 2 }, // C5
];

export const MusicToggle: React.FC = () => {
  // Music is OFF by default per design requirements
  const [playing, setPlaying] = useState(false);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const timerRef = useRef<number | null>(null);
  const stepRef = useRef(0);

  const stopMusic = () => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    if (audioCtxRef.current && audioCtxRef.current.state === 'running') {
      void audioCtxRef.current.suspend();
    }
  };

  useEffect(() => {
    if (!playing) {
      stopMusic();
      return;
    }

    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;

    if (!AudioCtx) return;

    if (!audioCtxRef.current) {
      audioCtxRef.current = new AudioCtx();
    }
    const ctx = audioCtxRef.current;
    if (ctx.state === 'suspended') {
      void ctx.resume();
    }

    let cancelled = false;

    const scheduleNext = () => {
      if (cancelled || !audioCtxRef.current) return;
      const note = MELODY_NOTES[stepRef.current % MELODY_NOTES.length];
      stepRef.current += 1;

      const now = ctx.currentTime;
      const dur = note.beats * 0.48;

      const osc = ctx.createOscillator();
      const overtone = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(note.freq, now);

      overtone.type = 'triangle';
      overtone.frequency.setValueAtTime(note.freq * 2, now);

      const overtoneGain = ctx.createGain();
      overtoneGain.gain.setValueAtTime(0.08, now);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.07, now + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + dur * 0.95);

      osc.connect(gain);
      overtone.connect(overtoneGain);
      overtoneGain.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now);
      overtone.start(now);
      osc.stop(now + dur);
      overtone.stop(now + dur);

      timerRef.current = window.setTimeout(scheduleNext, dur * 1000);
    };

    scheduleNext();

    return () => {
      cancelled = true;
      stopMusic();
    };
  }, [playing]);

  useEffect(() => {
    return () => {
      stopMusic();
      if (audioCtxRef.current) {
        void audioCtxRef.current.close();
        audioCtxRef.current = null;
      }
    };
  }, []);

  return (
    <button
      type="button"
      onClick={() => setPlaying((p) => !p)}
      aria-pressed={playing}
      aria-label={playing ? 'Mute festive music' : 'Play festive music'}
      className={`flex min-h-[44px] items-center gap-2 rounded-full border px-3.5 py-2 text-xs font-semibold transition focus:outline-none focus:ring-2 focus:ring-gold-300 sm:text-sm ${
        playing
          ? 'border-gold-300 bg-gold-400/20 text-gold-200 shadow-glow'
          : 'border-gold-400/25 bg-navy-900/80 text-snow-200 hover:border-gold-400/50 hover:text-white'
      }`}
    >
      {playing ? (
        <Volume2 className="h-4 w-4 text-gold-300" />
      ) : (
        <VolumeX className="h-4 w-4 text-snow-200/75" />
      )}
      <span className="hidden sm:inline">
        {playing ? 'Music On' : 'Music Off'}
      </span>
    </button>
  );
};
