import React, { useEffect, useRef, useState } from 'react';
import { Loader2, Volume2, VolumeX } from 'lucide-react';

const SONG_SRC = '/audio/jingle-bells-ukulele.mp3';
const TARGET_VOLUME = 0.55;

export const MusicToggle: React.FC = () => {
  // Music is OFF by default per design requirements
  const [playing, setPlaying] = useState(false);
  const [buffering, setBuffering] = useState(false);
  const [loadError, setLoadError] = useState(false);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const fadeRafRef = useRef<number | null>(null);

  const cancelFade = () => {
    if (fadeRafRef.current !== null) {
      window.cancelAnimationFrame(fadeRafRef.current);
      fadeRafRef.current = null;
    }
  };

  useEffect(() => {
    const audio = new Audio();
    audio.src = SONG_SRC;
    audio.loop = true;
    audio.preload = 'metadata';
    audio.volume = 0;

    const handlePlaying = () => {
      setBuffering(false);
      setLoadError(false);
      setPlaying(true);
    };

    const handleWaiting = () => {
      setBuffering(true);
    };

    const handleCanPlay = () => {
      setBuffering(false);
    };

    const handlePause = () => {
      setBuffering(false);
      setPlaying(false);
    };

    const handleError = () => {
      setBuffering(false);
      setPlaying(false);
      setLoadError(true);
    };

    audio.addEventListener('playing', handlePlaying);
    audio.addEventListener('waiting', handleWaiting);
    audio.addEventListener('canplay', handleCanPlay);
    audio.addEventListener('pause', handlePause);
    audio.addEventListener('error', handleError);

    audioRef.current = audio;

    return () => {
      cancelFade();
      audio.pause();
      audio.removeEventListener('playing', handlePlaying);
      audio.removeEventListener('waiting', handleWaiting);
      audio.removeEventListener('canplay', handleCanPlay);
      audio.removeEventListener('pause', handlePause);
      audio.removeEventListener('error', handleError);
      audio.removeAttribute('src');
      audio.load();
      audioRef.current = null;
    };
  }, []);

  const fadeVolumeTo = (target: number, durationMs: number, onDone?: () => void) => {
    const audio = audioRef.current;
    if (!audio) return;
    cancelFade();

    const startVol = audio.volume;
    const startTime = performance.now();

    const step = (now: number) => {
      const progress = Math.min(1, (now - startTime) / durationMs);
      audio.volume = startVol + (target - startVol) * progress;
      if (progress < 1) {
        fadeRafRef.current = window.requestAnimationFrame(step);
      } else {
        fadeRafRef.current = null;
        onDone?.();
      }
    };

    fadeRafRef.current = window.requestAnimationFrame(step);
  };

  const handleWarmup = () => {
    const audio = audioRef.current;
    if (audio && audio.preload !== 'auto') {
      audio.preload = 'auto';
    }
  };

  const handleToggle = async () => {
    const audio = audioRef.current;
    if (!audio) return;

    if (playing) {
      cancelFade();
      fadeVolumeTo(0, 220, () => {
        audio.pause();
      });
      setPlaying(false);
      return;
    }

    setLoadError(false);
    setBuffering(true);
    audio.preload = 'auto';
    audio.volume = 0.05;

    try {
      await audio.play();
      fadeVolumeTo(TARGET_VOLUME, 550);
    } catch {
      setBuffering(false);
      setPlaying(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handleToggle}
      onPointerEnter={handleWarmup}
      onFocus={handleWarmup}
      aria-pressed={playing}
      aria-label={
        loadError
          ? 'Background song unavailable'
          : playing
            ? 'Mute Jingle Bells background music'
            : 'Play Jingle Bells background music'
      }
      title={
        loadError
          ? 'Could not load background song'
          : playing
            ? 'Playing: Jingle Bells (tap to mute)'
            : 'Play Jingle Bells'
      }
      className={`flex min-h-[44px] items-center gap-2 rounded-full border px-3.5 py-2 text-xs font-semibold transition focus:outline-none focus:ring-2 focus:ring-gold-300 sm:text-sm ${
        playing
          ? 'border-gold-300 bg-gold-400/20 text-gold-200 shadow-glow'
          : 'border-gold-400/25 bg-navy-900/80 text-snow-200 hover:border-gold-400/50 hover:text-white'
      }`}
    >
      {buffering ? (
        <Loader2 className="h-4 w-4 animate-spin text-gold-300" />
      ) : playing ? (
        <Volume2 className="h-4 w-4 text-gold-300" />
      ) : (
        <VolumeX className="h-4 w-4 text-snow-200/75" />
      )}
      <span className="hidden sm:inline">
        {buffering ? 'Loading...' : playing ? 'Music On' : 'Music Off'}
      </span>
    </button>
  );
};
