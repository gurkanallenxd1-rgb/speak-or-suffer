import { SpeechSegment } from '@/types';

export interface SpeechCallbacks {
  onTranscript: (text: string, isFinal: boolean) => void;
  onError: (errorMessageTr: string) => void;
  onEnd: () => void;
}

export interface SpeechProvider {
  readonly id: string;
  isRecognitionSupported(): boolean;
  isSynthesisSupported(): boolean;
  unlockAudio(): void;
  startListening(callbacks: SpeechCallbacks, lang?: 'en-US' | 'tr-TR'): void;
  stopListening(): void;
  speak(
    text: string,
    options?: { lang?: 'en-US' | 'tr-TR'; rate?: number; pitch?: number; onEnd?: () => void }
  ): void;
  speakSegments(
    segments: SpeechSegment[],
    options?: { rate?: number; pitch?: number; onEnd?: () => void }
  ): void;
  cancelSpeech(): void;
}

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}

interface SpeechRecognitionResultLike {
  isFinal: boolean;
  0: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionEventLike {
  results: ArrayLike<SpeechRecognitionResultLike>;
}

interface SpeechRecognitionErrorEventLike {
  error: string;
}

interface SpeechRecognitionInstanceLike {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  maxAlternatives: number;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEventLike) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

type SpeechRecognitionCtor = new () => SpeechRecognitionInstanceLike;

function getRecognitionCtor(): SpeechRecognitionCtor | null {
  if (typeof window === 'undefined') return null;
  const win = window as unknown as {
    SpeechRecognition?: SpeechRecognitionCtor;
    webkitSpeechRecognition?: SpeechRecognitionCtor;
  };
  return win.SpeechRecognition || win.webkitSpeechRecognition || null;
}

function pickVoiceForLang(lang: 'en-US' | 'tr-TR'): SpeechSynthesisVoice | null {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
  const voices = window.speechSynthesis.getVoices();
  if (!voices || voices.length === 0) return null;
  const prefix = lang.slice(0, 2).toLowerCase();
  return (
    voices.find((v) => v.lang.toLowerCase() === lang.toLowerCase()) ||
    voices.find((v) => v.lang.toLowerCase().startsWith(prefix)) ||
    null
  );
}

export class WebSpeechProvider implements SpeechProvider {
  readonly id = 'web-speech-v2';
  private recognition: SpeechRecognitionInstanceLike | null = null;
  private audioUnlocked = false;
  private playbackToken = 0;

  isRecognitionSupported(): boolean {
    return getRecognitionCtor() !== null;
  }

  isSynthesisSupported(): boolean {
    return typeof window !== 'undefined' && 'speechSynthesis' in window;
  }

  unlockAudio(): void {
    if (this.audioUnlocked || !this.isSynthesisSupported()) return;
    try {
      const utterance = new SpeechSynthesisUtterance('');
      utterance.volume = 0;
      window.speechSynthesis.speak(utterance);
      this.audioUnlocked = true;
    } catch {
      // Ignore unlock failures on restricted environments
    }
  }

  startListening(callbacks: SpeechCallbacks, lang: 'en-US' | 'tr-TR' = 'en-US'): void {
    const Ctor = getRecognitionCtor();
    if (!Ctor) {
      callbacks.onError(
        'Tarayıcın canlı mikrofon tanımayı desteklemiyor. Aşağıdaki demo yanıtlarını veya metin girişini kullanabilirsin.'
      );
      callbacks.onEnd();
      return;
    }

    this.stopListening();

    try {
      const recognition = new Ctor();
      recognition.lang = lang;
      recognition.interimResults = true;
      recognition.continuous = false;
      recognition.maxAlternatives = 1;

      recognition.onresult = (event) => {
        let combined = '';
        let hasFinal = false;
        for (let i = 0; i < event.results.length; i += 1) {
          const res = event.results[i];
          combined += res[0]?.transcript ?? '';
          if (res.isFinal) hasFinal = true;
        }
        callbacks.onTranscript(combined.trim(), hasFinal);
      };

      recognition.onerror = (event) => {
        const map: Record<string, string> = {
          'not-allowed': 'Mikrofon izni reddedildi. Safari/tarayıcı ayarlarından izin ver.',
          'no-speech': 'Ses algılanamadı. Mikrofona daha net konuş.',
          network: 'Ses tanıma ağ hatası. Demo yanıtlarıyla devam edebilirsin.',
        };
        callbacks.onError(map[event.error] ?? 'Mikrofon dinlenirken bir hata oluştu.');
      };

      recognition.onend = () => {
        this.recognition = null;
        callbacks.onEnd();
      };

      this.recognition = recognition;
      recognition.start();
    } catch {
      callbacks.onError('Mikrofon başlatılamadı. Demo butonlarını kullanabilirsin.');
      callbacks.onEnd();
    }
  }

  stopListening(): void {
    if (this.recognition) {
      try {
        this.recognition.stop();
      } catch {
        // Ignore already stopped
      }
      this.recognition = null;
    }
  }

  speak(
    text: string,
    options?: { lang?: 'en-US' | 'tr-TR'; rate?: number; pitch?: number; onEnd?: () => void }
  ): void {
    this.speakSegments(
      [{ text, lang: options?.lang ?? 'en-US' }],
      { rate: options?.rate, pitch: options?.pitch, onEnd: options?.onEnd }
    );
  }

  speakSegments(
    segments: SpeechSegment[],
    options?: { rate?: number; pitch?: number; onEnd?: () => void }
  ): void {
    const valid = segments.filter((s) => s.text.trim().length > 0);
    if (!this.isSynthesisSupported() || valid.length === 0) {
      options?.onEnd?.();
      return;
    }

    const token = ++this.playbackToken;
    try {
      window.speechSynthesis.cancel();
    } catch {
      // Ignore cancel error
    }

    let index = 0;
    const speakNext = () => {
      if (token !== this.playbackToken || index >= valid.length) {
        if (token === this.playbackToken) {
          options?.onEnd?.();
        }
        return;
      }

      const segment = valid[index];
      index += 1;

      try {
        const utterance = new SpeechSynthesisUtterance(segment.text);
        utterance.lang = segment.lang;
        const matchedVoice = pickVoiceForLang(segment.lang);
        if (matchedVoice) {
          utterance.voice = matchedVoice;
        }
        utterance.rate = options?.rate ?? 1.0;
        utterance.pitch = options?.pitch ?? 0.9;
        utterance.onend = () => speakNext();
        utterance.onerror = () => speakNext();
        window.speechSynthesis.speak(utterance);
      } catch {
        speakNext();
      }
    };

    speakNext();
  }

  cancelSpeech(): void {
    this.playbackToken += 1;
    if (this.isSynthesisSupported()) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Ignore
      }
    }
  }
}

export const defaultSpeechProvider = new WebSpeechProvider();
