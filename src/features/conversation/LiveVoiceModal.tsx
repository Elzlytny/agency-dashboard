import { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  Mic,
  MicOff,
  PhoneOff,
  Radio,
  ShieldAlert,
} from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Modal } from '../../components/ui/Modal';
import { Badge } from '../../components/ui/StatusBadge';
import { AGENCY_BRAND } from '../../config/brand';
import {
  isAudioRecordingSupported,
  prototypeVoiceAdapter,
  type LiveCallConnectionState,
  type MicPermissionState,
} from '../../services/voiceService';
import { formatDuration } from '../../utils/formatters';

interface LiveVoiceModalProps {
  open: boolean;
  onClose: () => void;
  projectName: string;
}

export function LiveVoiceModal({
  open,
  onClose,
  projectName,
}: LiveVoiceModalProps) {
  const streamRef = useRef<MediaStream | null>(null);

  const [micState, setMicState] = useState<MicPermissionState>('idle');
  const [connectionState, setConnectionState] =
    useState<LiveCallConnectionState>('disconnected');
  const [muted, setMuted] = useState(false);
  const [durationSeconds, setDurationSeconds] = useState(0);
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    if (!open) {
      prototypeVoiceAdapter.stopStream(streamRef.current);
      streamRef.current = null;
      setMicState('idle');
      setConnectionState('disconnected');
      setMuted(false);
      setDurationSeconds(0);
      setErrorMessage('');
      return;
    }

    let cancelled = false;

    async function initVoiceSession() {
      if (!isAudioRecordingSupported()) {
        setMicState('unsupported');
        setConnectionState('error');
        setErrorMessage(
          'Your browser or environment does not support WebRTC microphone capture.',
        );
        return;
      }

      setMicState('requesting');
      setConnectionState('checking_mic');
      setErrorMessage('');

      try {
        const stream = await prototypeVoiceAdapter.requestMicrophoneStream();
        if (cancelled) {
          prototypeVoiceAdapter.stopStream(stream);
          return;
        }
        streamRef.current = stream;
        setMicState('granted');
        setConnectionState('prototype_standby');
      } catch (err) {
        if (cancelled) return;
        const msg =
          err instanceof Error
            ? err.message
            : 'Microphone permission was denied or no input device was found.';
        setMicState('denied');
        setConnectionState('error');
        setErrorMessage(msg);
      }
    }

    void initVoiceSession();

    return () => {
      cancelled = true;
      prototypeVoiceAdapter.stopStream(streamRef.current);
      streamRef.current = null;
    };
  }, [open]);

  useEffect(() => {
    if (!open || connectionState !== 'prototype_standby') return;
    const timer = window.setInterval(() => {
      setDurationSeconds((s) => s + 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [open, connectionState]);

  const toggleMute = () => {
    const nextMuted = !muted;
    setMuted(nextMuted);
    if (streamRef.current) {
      streamRef.current.getAudioTracks().forEach((track) => {
        track.enabled = !nextMuted;
      });
    }
  };

  const handleEndCall = () => {
    prototypeVoiceAdapter.stopStream(streamRef.current);
    streamRef.current = null;
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={handleEndCall}
      title="Live Voice Conversation (Prototype)"
      description={`${projectName} • ${AGENCY_BRAND.businessAnalystName}`}
      maxWidthClass="max-w-md"
    >
      <div className="space-y-4">
        {/* Transparent Prototype Notice */}
        <div className="rounded-[var(--radius-md)] border border-[var(--border-cyan)] bg-[var(--accent-secondary-muted)] px-3.5 py-2.5 text-xs text-[var(--text-secondary)]">
          <p className="font-semibold text-[var(--accent-secondary)]">
            Frontend Voice Interface Prototype
          </p>
          <p className="mt-0.5 text-[11px] text-[var(--text-muted)]">
            No live real-time voice provider is connected yet. Local microphone
            permission and call controls are active for integration readiness.
          </p>
        </div>

        {/* Call Status Display */}
        <div className="flex flex-col items-center justify-center rounded-[var(--radius-lg)] border border-[var(--border-default)] bg-[var(--bg-base)] px-5 py-6 text-center">
          <div
            className={`flex h-14 w-14 items-center justify-center rounded-full border ${
              connectionState === 'error'
                ? 'border-[var(--border-danger)] bg-[var(--status-danger-muted)] text-[var(--status-danger)]'
                : muted
                  ? 'border-amber-500/40 bg-[var(--status-warning-muted)] text-amber-300'
                  : 'border-[var(--border-accent)] bg-[var(--accent-primary-muted)] text-[var(--accent-primary)]'
            }`}
          >
            {connectionState === 'error' ? (
              <ShieldAlert className="h-6 w-6" />
            ) : muted ? (
              <MicOff className="h-6 w-6" />
            ) : (
              <Radio className="h-6 w-6" />
            )}
          </div>

          <p className="mt-3 text-sm font-semibold text-[var(--text-primary)]">
            {AGENCY_BRAND.businessAnalystName}
          </p>

          <div className="mt-2 flex flex-wrap items-center justify-center gap-2">
            <Badge
              label={
                connectionState === 'prototype_standby'
                  ? 'Standby • No Live Provider'
                  : connectionState === 'checking_mic'
                    ? 'Checking Microphone…'
                    : connectionState === 'error'
                      ? 'Audio Unavailable'
                      : 'Disconnected'
              }
              tone={
                connectionState === 'prototype_standby'
                  ? 'cyan'
                  : connectionState === 'error'
                    ? 'red'
                    : 'neutral'
              }
              dot
            />
            <Badge
              label={
                micState === 'granted'
                  ? muted
                    ? 'Mic Muted'
                    : 'Mic Active'
                  : micState === 'denied'
                    ? 'Mic Permission Denied'
                    : micState === 'unsupported'
                      ? 'Mic Unsupported'
                      : 'Mic Pending'
              }
              tone={
                micState === 'granted'
                  ? muted
                    ? 'amber'
                    : 'green'
                  : micState === 'denied' || micState === 'unsupported'
                    ? 'red'
                    : 'neutral'
              }
            />
          </div>

          <p className="font-mono-num mt-4 text-2xl font-semibold tracking-wider text-[var(--text-primary)]">
            {formatDuration(durationSeconds)}
          </p>
        </div>

        {errorMessage && (
          <div className="flex items-start gap-2.5 rounded-[var(--radius-md)] border border-[var(--border-danger)] bg-[var(--status-danger-muted)] px-3.5 py-2.5 text-xs text-[var(--status-danger)]">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
            <div>
              <p className="font-medium">Microphone access blocked or unavailable</p>
              <p className="mt-0.5 text-[11px] opacity-90">{errorMessage}</p>
            </div>
          </div>
        )}

        {/* Controls */}
        <div className="flex items-center justify-center gap-3 pt-1">
          <Button
            variant={muted ? 'cyan' : 'secondary'}
            size="md"
            disabled={micState !== 'granted'}
            icon={muted ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
            onClick={toggleMute}
          >
            {muted ? 'Unmute Mic' : 'Mute Mic'}
          </Button>
          <Button
            variant="danger"
            size="md"
            icon={<PhoneOff className="h-4 w-4" />}
            onClick={handleEndCall}
          >
            End Call
          </Button>
        </div>
      </div>
    </Modal>
  );
}
