let currentAudio: HTMLAudioElement | null = null;

export function stopAllAudio() {
  if (currentAudio) {
    currentAudio.pause();
    currentAudio.currentTime = 0;
    currentAudio = null;
  }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}

export function playPronunciation(options: {
  audioUrl?: string;
  fallbackText: string;
  lang: string;
  rate?: number;
  onStart?: () => void;
  onEnd?: () => void;
}) {
  const { audioUrl, fallbackText, lang, rate = 1.0, onStart, onEnd } = options;
  stopAllAudio();

  const speakFallback = () => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      onEnd?.();
      return;
    }
    const utterance = new SpeechSynthesisUtterance(fallbackText);
    utterance.lang = lang;
    utterance.rate = rate;
    utterance.onstart = () => onStart?.();
    utterance.onend = () => onEnd?.();
    utterance.onerror = () => onEnd?.();
    window.speechSynthesis.speak(utterance);
  };

  if (audioUrl) {
    const audio = new Audio(audioUrl);
    audio.playbackRate = rate;
    currentAudio = audio;
    audio.onplay = () => onStart?.();
    audio.onended = () => {
      currentAudio = null;
      onEnd?.();
    };
    audio.onerror = () => {
      currentAudio = null;
      speakFallback();
    };
    audio.play().catch(() => {
      currentAudio = null;
      speakFallback();
    });
  } else {
    speakFallback();
  }
}
