import { useEffect, useRef, useState } from 'react';
import { Pause, Play, Volume2 } from 'lucide-react';
import type { VoiceAttachment } from '../../types/domain';
import { createPrototypeToneWavUrl } from '../../services/voiceService';
import { formatDuration } from '../../utils/formatters';

interface VoiceMessageBubbleProps {
  attachment: VoiceAttachment;
  isClient: boolean;
}

export function VoiceMessageBubble({
  attachment,
  isClient,
}: VoiceMessageBubbleProps) {
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);

  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, [attachment.audioUrl, attachment.durationSeconds]);

  const ensureAudio = (): HTMLAudioElement => {
    if (audioRef.current) return audioRef.current;

    const src =
      attachment.audioUrl ||
      createPrototypeToneWavUrl(
        Math.min(6, Math.max(2, attachment.durationSeconds)),
      );

    const audio = new Audio(src);
    audio.addEventListener('timeupdate', () =>
      setCurrentTime(audio.currentTime),
    );
    audio.addEventListener('ended', () => {
      setIsPlaying(false);
      setCurrentTime(0);
    });
    audio.addEventListener('pause', () => setIsPlaying(false));

    audioRef.current = audio;
    return audio;
  };

  const togglePlay = async () => {
    const audio = ensureAudio();
    if (isPlaying) {
      audio.pause();
      setIsPlaying(false);
    } else {
      try {
        await audio.play();
        setIsPlaying(true);
      } catch {
        setIsPlaying(false);
      }
    }
  };

  const progressRatio =
    attachment.durationSeconds > 0
      ? Math.min(1, currentTime / attachment.durationSeconds)
      : 0;

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={togglePlay}
          aria-label={isPlaying ? 'Pause voice message' : 'Play voice message'}
          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border transition-colors cursor-pointer ${
            isClient
              ? 'border-[var(--border-accent)] bg-[var(--accent-primary)] text-[var(--text-inverse)]'
              : 'border-[var(--border-cyan)] bg-[var(--accent-secondary-muted)] text-[var(--accent-secondary)]'
          }`}
        >
          {isPlaying ? (
            <Pause className="h-3.5 w-3.5" />
          ) : (
            <Play className="h-3.5 w-3.5 ml-0.5" />
          )}
        </button>

        <div className="flex flex-1 items-center gap-[3px] h-7 min-w-[140px]">
          {attachment.waveformBars.map((height, idx) => {
            const barRatio = idx / Math.max(1, attachment.waveformBars.length);
            const active = barRatio <= progressRatio && isPlaying;
            return (
              <span
                key={idx}
                className={`w-1 rounded-full transition-colors ${
                  active
                    ? isClient
                      ? 'bg-[var(--accent-primary)]'
                      : 'bg-[var(--accent-secondary)]'
                    : 'bg-[var(--border-strong)]'
                }`}
                style={{ height: `${Math.max(20, height)}%` }}
              />
            );
          })}
        </div>

        <span className="font-mono-num text-[11px] text-[var(--text-secondary)] shrink-0">
          {isPlaying
            ? formatDuration(currentTime)
            : formatDuration(attachment.durationSeconds)}
        </span>
      </div>

      <div className="flex items-center gap-1.5 text-[10px] text-[var(--text-muted)]">
        <Volume2 className="h-3 w-3 text-[var(--accent-secondary)]" />
        <span>
          {attachment.label}
          {attachment.isPrototypeSample ? ' • Prototype Audio' : ''}
        </span>
      </div>
    </div>
  );
}
