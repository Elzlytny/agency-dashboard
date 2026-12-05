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
import { usePortal } from '../../context/PortalContext';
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
  projectId: string;
  projectName: string;
}

export function LiveVoiceModal({
  open,
  onClose,
  projectId,
  projectName,
}: LiveVoiceModalProps) {
  const { refreshPortal } = usePortal();
  const streamRef = useRef<MediaStream | null>(null);
  const wsRef = useRef<WebSocket | null>(null);

  const [micState, setMicState] = useState<MicPermissionState>('idle');
  const [connectionState, setConnectionState] =
    useState<LiveCallConnectionState>('disconnected');
  const [providerNotice, setProviderNotice] = useState('');
  const [isSimulation, setIsSimulation] = useState(true);
  const [muted, setMuted] = useState(false);
  const [durationSeconds, setDurationSeconds] = useState(0);
  const [errorMessage, setErrorMessage] = useState('');
  const [voiceTranscript, setVoiceTranscript] = useState('');
  const [lastAnalystReply, setLastAnalystReply] = useState('');

  useEffect(() => {
    if (!open) {
      wsRef.current?.close();
      wsRef.current = null;
      prototypeVoiceAdapter.stopStream(streamRef.current);
      streamRef.current = null;
      setMicState('idle');
      setConnectionState('disconnected');
      setMuted(false);
      setDurationSeconds(0);
      setErrorMessage('');
      setVoiceTranscript('');
      setLastAnalystReply('');
      return;
    }

    let cancelled = false;

    async function initVoiceSession() {
      if (!isAudioRecordingSupported()) {
        setMicState('unsupported');
        setConnectionState('error');
        setErrorMessage(
          'Your browser does not support microphone access here.',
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

        const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
        const ws = new WebSocket(
          `${protocol}//${window.location.host}/ws/voice?projectId=${encodeURIComponent(projectId)}`,
        );
        wsRef.current = ws;

        ws.onmessage = (event) => {
          try {
            const payload = JSON.parse(event.data as string) as {
              type?: string;
              isSimulation?: boolean;
              message?: string;
              text?: string;
            };
            if (payload.type === 'session_ready') {
              setIsSimulation(Boolean(payload.isSimulation));
              setProviderNotice(payload.message ?? '');
              setConnectionState('prototype_standby');
            } else if (payload.type === 'analyst_response' && payload.text) {
              setLastAnalystReply(payload.text);
              void refreshPortal();
            }
          } catch {
            // Ignore malformed message
          }
        };

        ws.onerror = () => {
          if (!cancelled) {
            setConnectionState('prototype_standby');
          }
        };
      } catch (err) {
        if (cancelled) return;
        const msg =
          err instanceof Error
            ? err.message
            : 'Microphone permission was denied or no microphone was found.';
        setMicState('denied');
        setConnectionState('error');
        setErrorMessage(msg);
      }
    }

    void initVoiceSession();

    return () => {
      cancelled = true;
      wsRef.current?.close();
      wsRef.current = null;
      prototypeVoiceAdapter.stopStream(streamRef.current);
      streamRef.current = null;
    };
  }, [open, projectId, refreshPortal]);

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

  const handleSendSpeechTurn = () => {
    const text = voiceTranscript.trim();
    if (!text || !wsRef.current || wsRef.current.readyState !== WebSocket.OPEN) {
      return;
    }
    wsRef.current.send(
      JSON.stringify({ type: 'speech_turn', transcript: text }),
    );
    setVoiceTranscript('');
  };

  const handleEndCall = () => {
    wsRef.current?.close();
    wsRef.current = null;
    prototypeVoiceAdapter.stopStream(streamRef.current);
    streamRef.current = null;
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={handleEndCall}
      title="Voice Call"
      description={`${projectName} • ${AGENCY_BRAND.businessAnalystName}`}
      maxWidthClass="max-w-md"
    >
      <div className="space-y-4">
        <div className="rounded-[var(--radius-md)] border border-[var(--border-cyan)] bg-[var(--accent-secondary-muted)] px-3.5 py-2.5 text-xs text-[var(--text-secondary)]">
          <p className="font-semibold text-[var(--accent-secondary)]">
            {isSimulation ? 'Voice Call (Development Simulation)' : 'Live Voice Connected'}
          </p>
          <p className="mt-0.5 text-[11px] text-[var(--text-muted)]">
            {providerNotice ||
              'Connected to agency voice session channel. External real-time voice provider keys are not configured yet.'}
          </p>
        </div>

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
                  ? isSimulation
                    ? 'Simulation Channel Ready'
                    : 'Live Voice Connected'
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
                    : 'Mic On'
                  : micState === 'denied'
                    ? 'Mic Permission Denied'
                    : micState === 'unsupported'
                      ? 'Mic Unavailable'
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

        {connectionState === 'prototype_standby' && (
          <div className="space-y-2">
            <div className="flex gap-2">
              <input
                type="text"
                value={voiceTranscript}
                onChange={(e) => setVoiceTranscript(e.target.value)}
                placeholder="Simulate speaking to your analyst…"
                className="h-9 flex-1 rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--bg-input)] px-3 text-xs text-[var(--text-primary)] focus-ring"
              />
              <Button
                variant="secondary"
                size="sm"
                onClick={handleSendSpeechTurn}
                disabled={!voiceTranscript.trim()}
              >
                Speak
              </Button>
            </div>
            {lastAnalystReply && (
              <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-base)] p-3 text-xs text-[var(--text-secondary)]">
                <span className="font-semibold text-[var(--accent-secondary)]">
                  Analyst reply:{' '}
                </span>
                {lastAnalystReply}
              </div>
            )}
          </div>
        )}

        {errorMessage && (
          <div className="flex items-start gap-2.5 rounded-[var(--radius-md)] border border-[var(--border-danger)] bg-[var(--status-danger-muted)] px-3.5 py-2.5 text-xs text-[var(--status-danger)]">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
            <div>
              <p className="font-medium">Could not access your microphone</p>
              <p className="mt-0.5 text-[11px] opacity-90">{errorMessage}</p>
            </div>
          </div>
        )}

        <div className="flex items-center justify-center gap-3 pt-1">
          <Button
            variant={muted ? 'cyan' : 'secondary'}
            size="md"
            disabled={micState !== 'granted'}
            icon={
              muted ? (
                <MicOff className="h-4 w-4" />
              ) : (
                <Mic className="h-4 w-4" />
              )
            }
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
