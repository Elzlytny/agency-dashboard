import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
} from 'react';
import {
  AlertCircle,
  Check,
  CheckCheck,
  Mic,
  Paperclip,
  PhoneCall,
  Send,
  Square,
  Trash2,
} from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import {
  Badge,
  getConversationStatusLabel,
  getConversationStatusTone,
} from '../../components/ui/StatusBadge';
import { AGENCY_BRAND } from '../../config/brand';
import { usePortal } from '../../context/PortalContext';
import { useToast } from '../../context/ToastContext';
import { useWorkspaceProject } from '../../layouts/ProjectWorkspaceLayout';
import {
  createPrototypeToneWavBlob,
  generateWaveformBars,
  isAudioRecordingSupported,
  prototypeVoiceAdapter,
} from '../../services/voiceService';
import type { VoiceAttachment } from '../../types/domain';
import { formatDuration, formatTime } from '../../utils/formatters';
import { LiveVoiceModal } from './LiveVoiceModal';
import { VoiceMessageBubble } from './VoiceMessageBubble';

interface PendingVoiceState {
  attachment: VoiceAttachment;
  blob: Blob;
}

export function AgencyConversationTab() {
  const project = useWorkspaceProject();
  const {
    getConversationByProjectId,
    sendMessage,
    markConversationRead,
  } = usePortal();
  const { showToast } = useToast();

  const conversation = getConversationByProjectId(project.id);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  const [draftText, setDraftText] = useState('');
  const [sending, setSending] = useState(false);
  const [liveVoiceOpen, setLiveVoiceOpen] = useState(false);

  const [isRecording, setIsRecording] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const [voiceError, setVoiceError] = useState('');
  const [pendingVoice, setPendingVoice] = useState<PendingVoiceState | null>(
    null,
  );

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const recordedChunksRef = useRef<Blob[]>([]);
  const recordingSecondsRef = useRef(0);

  useEffect(() => {
    if (conversation && conversation.unreadCount > 0) {
      void markConversationRead(project.id);
    }
  }, [project.id, conversation, markConversationRead]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [conversation?.messages.length]);

  useEffect(() => {
    if (!isRecording) return;
    const timer = window.setInterval(() => {
      recordingSecondsRef.current += 1;
      setRecordingSeconds(recordingSecondsRef.current);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [isRecording]);

  useEffect(() => {
    return () => {
      if (
        mediaRecorderRef.current &&
        mediaRecorderRef.current.state !== 'inactive'
      ) {
        mediaRecorderRef.current.stop();
      }
      prototypeVoiceAdapter.stopStream(mediaStreamRef.current);
    };
  }, []);

  const handleSendText = async (e?: FormEvent) => {
    e?.preventDefault();
    if (sending) return;

    if (pendingVoice) {
      setSending(true);
      try {
        await sendMessage(project.id, {
          kind: 'voice',
          content: `Voice message (${formatDuration(pendingVoice.attachment.durationSeconds)})`,
          audioBlob: pendingVoice.blob,
          durationSeconds: pendingVoice.attachment.durationSeconds,
          waveformBars: pendingVoice.attachment.waveformBars,
          label: pendingVoice.attachment.label,
          isSimulation: pendingVoice.attachment.isPrototypeSample,
        });
        setPendingVoice(null);
        showToast({
          title: 'Voice message sent',
          description: 'Uploaded and shared with your Business Analyst.',
          variant: 'success',
        });
      } catch (err) {
        showToast({
          title: 'Voice upload failed',
          description:
            err instanceof Error ? err.message : 'Unable to send voice note.',
          variant: 'error',
        });
      } finally {
        setSending(false);
      }
      return;
    }

    const trimmed = draftText.trim();
    if (!trimmed) return;

    setSending(true);
    setDraftText('');
    try {
      await sendMessage(project.id, {
        kind: 'text',
        content: trimmed,
      });
    } catch (err) {
      setDraftText(trimmed);
      showToast({
        title: 'Message failed',
        description:
          err instanceof Error ? err.message : 'Unable to send message.',
        variant: 'error',
      });
    } finally {
      setSending(false);
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      void handleSendText();
    }
  };

  const startVoiceRecording = async () => {
    setVoiceError('');
    if (!isAudioRecordingSupported()) {
      setVoiceError(
        'Audio recording is not available in this browser. You can attach a sample voice clip instead.',
      );
      return;
    }

    try {
      const stream = await prototypeVoiceAdapter.requestMicrophoneStream();
      mediaStreamRef.current = stream;
      recordedChunksRef.current = [];
      recordingSecondsRef.current = 0;
      setRecordingSeconds(0);

      const recorder = new MediaRecorder(stream);
      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          recordedChunksRef.current.push(event.data);
        }
      };

      recorder.onstop = () => {
        const mimeType = recorder.mimeType || 'audio/webm';
        const blob = new Blob(recordedChunksRef.current, { type: mimeType });
        const audioUrl = URL.createObjectURL(blob);
        const duration = Math.max(1, recordingSecondsRef.current);

        setPendingVoice({
          blob,
          attachment: {
            id: `voice-${Date.now()}`,
            durationSeconds: duration,
            mimeType,
            audioUrl,
            waveformBars: generateWaveformBars(Date.now()),
            isPrototypeSample: false,
            label: 'Recorded Voice Message',
          },
        });

        prototypeVoiceAdapter.stopStream(mediaStreamRef.current);
        mediaStreamRef.current = null;
        setIsRecording(false);
      };

      recorder.start();
      setIsRecording(true);
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : 'Microphone access was blocked or no microphone was found.';
      setVoiceError(`${msg} You can attach a sample voice clip below.`);
      setIsRecording(false);
    }
  };

  const stopVoiceRecording = () => {
    if (
      mediaRecorderRef.current &&
      mediaRecorderRef.current.state !== 'inactive'
    ) {
      mediaRecorderRef.current.stop();
    }
  };

  const cancelVoiceRecording = () => {
    if (
      mediaRecorderRef.current &&
      mediaRecorderRef.current.state !== 'inactive'
    ) {
      mediaRecorderRef.current.onstop = null;
      mediaRecorderRef.current.stop();
    }
    prototypeVoiceAdapter.stopStream(mediaStreamRef.current);
    mediaStreamRef.current = null;
    setIsRecording(false);
    setRecordingSeconds(0);
  };

  const attachSimulatedSample = () => {
    setVoiceError('');
    const duration = 6;
    const blob = createPrototypeToneWavBlob(duration);
    const url = URL.createObjectURL(blob);
    setPendingVoice({
      blob,
      attachment: {
        id: `voice-sample-${Date.now()}`,
        durationSeconds: duration,
        mimeType: 'audio/wav',
        audioUrl: url,
        waveformBars: generateWaveformBars(duration * 99),
        isPrototypeSample: true,
        label: 'Sample Voice Note',
      },
    });
  };

  if (!conversation) {
    return null;
  }

  return (
    <div className="space-y-4">
      <Card className="flex flex-col overflow-hidden">
        {/* Conversation Header */}
        <div className="flex flex-col gap-3 border-b border-[var(--border-subtle)] bg-[var(--bg-base)] px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-[var(--radius-md)] border border-[var(--border-cyan)] bg-[var(--accent-secondary-muted)] text-xs font-bold text-[var(--accent-secondary)]">
              BA
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-sm font-semibold text-[var(--text-primary)]">
                  {AGENCY_BRAND.businessAnalystName}
                </h2>
                <Badge
                  label={getConversationStatusLabel(conversation.status)}
                  tone={getConversationStatusTone(conversation.status)}
                />
              </div>
              <p className="text-xs text-[var(--text-muted)]">
                {AGENCY_BRAND.businessAnalystRole} • {project.name}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="cyan"
              size="sm"
              icon={<PhoneCall className="h-3.5 w-3.5" />}
              onClick={() => setLiveVoiceOpen(true)}
            >
              Voice Call
            </Button>
          </div>
        </div>

        {/* Message History */}
        <div className="flex-1 space-y-4 overflow-y-auto px-5 py-5 max-h-[470px] min-h-[320px] bg-[var(--bg-canvas)]/40">
          {conversation.messages.map((msg) => {
            const isClient = msg.sender === 'client';
            return (
              <div
                key={msg.id}
                className={`flex flex-col ${
                  isClient ? 'items-end' : 'items-start'
                }`}
              >
                <div
                  className={`max-w-[85%] sm:max-w-[72%] rounded-[var(--radius-lg)] border px-4 py-3 ${
                    isClient
                      ? 'border-[var(--border-accent)] bg-[var(--accent-primary-muted)] text-[var(--text-primary)]'
                      : 'border-[var(--border-default)] bg-[var(--bg-surface)] text-[var(--text-secondary)]'
                  }`}
                >
                  <div className="mb-1.5 flex items-center justify-between gap-4 text-[11px]">
                    <span
                      className={`font-semibold ${
                        isClient
                          ? 'text-[var(--accent-primary-text)]'
                          : 'text-[var(--accent-secondary)]'
                      }`}
                    >
                      {msg.senderName}
                    </span>
                    <span className="font-mono-num text-[10px] text-[var(--text-subtle)]">
                      {formatTime(msg.timestamp)}
                    </span>
                  </div>

                  {msg.kind === 'voice' && msg.voiceAttachment ? (
                    <VoiceMessageBubble
                      attachment={msg.voiceAttachment}
                      isClient={isClient}
                    />
                  ) : (
                    <p className="whitespace-pre-wrap text-xs sm:text-[13px] leading-relaxed">
                      {msg.content}
                    </p>
                  )}

                  {isClient && (
                    <div className="mt-1.5 flex items-center justify-end gap-1 text-[10px] text-[var(--text-muted)]">
                      {msg.status === 'read' ? (
                        <CheckCheck className="h-3 w-3 text-[var(--accent-primary)]" />
                      ) : msg.status === 'delivered' ? (
                        <CheckCheck className="h-3 w-3 text-[var(--text-subtle)]" />
                      ) : (
                        <Check className="h-3 w-3 text-[var(--text-subtle)]" />
                      )}
                      <span className="capitalize">{msg.status}</span>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
          <div ref={messagesEndRef} />
        </div>

        {/* Voice Error Banner */}
        {voiceError && (
          <div className="flex flex-col gap-2 border-t border-[var(--border-danger)] bg-[var(--status-danger-muted)] px-5 py-2.5 text-xs text-[var(--status-danger)] sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-2">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{voiceError}</span>
            </div>
            <Button
              variant="secondary"
              size="sm"
              icon={<Paperclip className="h-3.5 w-3.5" />}
              onClick={attachSimulatedSample}
              className="shrink-0"
            >
              Attach Sample Voice Note
            </Button>
          </div>
        )}

        {/* Composer */}
        <form
          onSubmit={handleSendText}
          className="border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 space-y-3"
        >
          {isRecording ? (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-[var(--radius-md)] border border-[var(--border-danger)] bg-[var(--status-danger-muted)] px-4 py-2.5">
              <div className="flex items-center gap-2.5">
                <span className="h-2.5 w-2.5 rounded-full bg-[var(--status-danger)] animate-pulse" />
                <span className="text-xs font-medium text-[var(--text-primary)]">
                  Recording voice message…
                </span>
                <span className="font-mono-num text-xs font-semibold text-[var(--status-danger)]">
                  {formatDuration(recordingSeconds)}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  variant="ghost"
                  size="sm"
                  icon={<Trash2 className="h-3.5 w-3.5" />}
                  onClick={cancelVoiceRecording}
                >
                  Cancel
                </Button>
                <Button
                  variant="primary"
                  size="sm"
                  icon={<Square className="h-3.5 w-3.5" />}
                  onClick={stopVoiceRecording}
                >
                  Stop & Attach
                </Button>
              </div>
            </div>
          ) : pendingVoice ? (
            <div className="flex flex-col gap-3 rounded-[var(--radius-md)] border border-[var(--border-accent)] bg-[var(--bg-base)] p-3 sm:flex-row sm:items-center sm:justify-between">
              <VoiceMessageBubble
                attachment={pendingVoice.attachment}
                isClient
              />
              <div className="flex items-center gap-2 shrink-0">
                <Button
                  variant="ghost"
                  size="sm"
                  icon={<Trash2 className="h-3.5 w-3.5" />}
                  onClick={() => setPendingVoice(null)}
                >
                  Remove
                </Button>
                <Button
                  type="submit"
                  variant="primary"
                  size="sm"
                  loading={sending}
                  icon={<Send className="h-3.5 w-3.5" />}
                >
                  Send Voice Note
                </Button>
              </div>
            </div>
          ) : (
            <div className="flex flex-col gap-2.5 sm:flex-row sm:items-end">
              <textarea
                rows={2}
                value={draftText}
                onChange={(e) => setDraftText(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Write a message to your Business Analyst… (press Enter to send)"
                aria-label="Message input"
                className="min-h-[60px] flex-1 resize-none rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--bg-input)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-subtle)] focus-ring"
              />

              <div className="flex items-center justify-between gap-2 sm:justify-end">
                <div className="flex items-center gap-1.5">
                  <Button
                    variant="secondary"
                    size="md"
                    icon={
                      <Mic className="h-4 w-4 text-[var(--accent-secondary)]" />
                    }
                    onClick={startVoiceRecording}
                    title="Record a voice message"
                  >
                    Voice Note
                  </Button>
                  <Button
                    variant="outline"
                    size="md"
                    onClick={attachSimulatedSample}
                    title="Attach a sample voice clip"
                  >
                    Sample Clip
                  </Button>
                </div>

                <Button
                  type="submit"
                  variant="primary"
                  size="md"
                  loading={sending}
                  disabled={!draftText.trim() || sending}
                  icon={<Send className="h-4 w-4" />}
                >
                  Send
                </Button>
              </div>
            </div>
          )}

          <p className="text-[11px] text-[var(--text-subtle)]">
            Recorded voice notes upload securely to your project thread.
          </p>
        </form>
      </Card>

      <LiveVoiceModal
        open={liveVoiceOpen}
        onClose={() => setLiveVoiceOpen(false)}
        projectId={project.id}
        projectName={project.name}
      />
    </div>
  );
}
