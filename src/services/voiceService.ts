/**
 * Voice service abstraction designed so a real-time WebRTC / AI voice provider
 * and cloud audio storage can replace the local browser prototype later without
 * changing UI components.
 */

export type MicPermissionState =
  | 'idle'
  | 'requesting'
  | 'granted'
  | 'denied'
  | 'unsupported';

export type LiveCallConnectionState =
  | 'disconnected'
  | 'checking_mic'
  | 'prototype_standby'
  | 'error';

export interface VoiceRecordingResult {
  audioUrl: string;
  mimeType: string;
  durationSeconds: number;
  waveformBars: number[];
}

export interface LiveVoiceProviderAdapter {
  readonly providerName: string;
  readonly isLiveProviderConnected: boolean;
  requestMicrophoneStream(): Promise<MediaStream>;
  stopStream(stream: MediaStream | null): void;
}

export function isAudioRecordingSupported(): boolean {
  return (
    typeof window !== 'undefined' &&
    typeof navigator !== 'undefined' &&
    Boolean(navigator.mediaDevices?.getUserMedia) &&
    typeof MediaRecorder !== 'undefined'
  );
}

/**
 * Generates a short silent/soft-chime WAV blob URL so pre-seeded prototype
 * voice messages and fallback sample attachments play cleanly in <audio>.
 */
export function createPrototypeToneWavUrl(durationSeconds = 3): string {
  const sampleRate = 8000;
  const numSamples = sampleRate * durationSeconds;
  const buffer = new ArrayBuffer(44 + numSamples * 2);
  const view = new DataView(buffer);

  const writeString = (offset: number, str: string) => {
    for (let i = 0; i < str.length; i += 1) {
      view.setUint8(offset + i, str.charCodeAt(i));
    }
  };

  writeString(0, 'RIFF');
  view.setUint32(4, 36 + numSamples * 2, true);
  writeString(8, 'WAVE');
  writeString(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeString(36, 'data');
  view.setUint32(40, numSamples * 2, true);

  // Very gentle soft pulse at start/end so audio playback advances smoothly
  for (let i = 0; i < numSamples; i += 1) {
    const t = i / sampleRate;
    const envelope = t < 0.25 ? Math.sin((t / 0.25) * Math.PI) * 0.08 : 0;
    const sample = Math.sin(2 * Math.PI * 440 * t) * envelope;
    view.setInt16(44 + i * 2, Math.floor(sample * 32767), true);
  }

  const bytes = new Uint8Array(buffer);
  let binary = '';
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  return `data:audio/wav;base64,${btoa(binary)}`;
}

export function generateWaveformBars(seed: number, count = 24): number[] {
  const bars: number[] = [];
  let value = Math.abs(seed) + 17;
  for (let i = 0; i < count; i += 1) {
    value = (value * 1103515245 + 12345) % 2147483647;
    bars.push(22 + (value % 72));
  }
  return bars;
}

export const prototypeVoiceAdapter: LiveVoiceProviderAdapter = {
  providerName: 'Frontend Prototype Adapter (No Live Provider Connected)',
  isLiveProviderConnected: false,
  async requestMicrophoneStream(): Promise<MediaStream> {
    if (!navigator.mediaDevices?.getUserMedia) {
      throw new Error('Browser microphone access is not supported in this environment.');
    }
    return navigator.mediaDevices.getUserMedia({ audio: true });
  },
  stopStream(stream: MediaStream | null): void {
    if (!stream) return;
    stream.getTracks().forEach((track) => track.stop());
  },
};
