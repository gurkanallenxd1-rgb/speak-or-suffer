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
  startListening(callbacks: SpeechCallbacks): void;
  stopListening(): void;
  speak(text: string, options?: { rate?: number; pitch?: number; onEnd?: () => void }): void;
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

export class WebSpeechProvider implements SpeechProvider {
  readonly id = 'web-speech-v1';
  private recognition: SpeechRecognitionInstanceLike | null = null;
  private audioUnlocked = false;

  isRecognitionSupported(): boolean {
    return getRecognitionCtor() !== null;
  }

  isSynthesisSupported(): boolean {
    return typeof window !== 'undefined' && 'speechSynthesis' in window;
  }

  /**
   * iPhone Safari requires a user-gesture-initiated audio/speech call to unlock audio output.
   */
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

  startListening(callbacks: SpeechCallbacks): void {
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
      recognition.lang = 'en-US';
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

  speak(text: string, options?: { rate?: number; pitch?: number; onEnd?: () => void }): void {
    if (!this.isSynthesisSupported()) {
      options?.onEnd?.();
      return;
    }

    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'en-US';
      utterance.rate = options?.rate ?? 1.02;
      utterance.pitch = options?.pitch ?? 0.9;
      utterance.onend = () => options?.onEnd?.();
      utterance.onerror = () => options?.onEnd?.();
      window.speechSynthesis.speak(utterance);
    } catch {
      options?.onEnd?.();
    }
  }

  cancelSpeech(): void {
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
