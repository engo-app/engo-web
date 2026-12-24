export type TtsAccent = 'US' | 'UK';

// Giữ tham chiếu utterance hiện tại và bộ đếm phiên để chặn callback cũ (stale)
let activeUtterance: SpeechSynthesisUtterance | null = null;
let speakTimer: number | null = null;
let fallbackTimer: number | null = null;
let speakGeneration = 0;
let remoteVoiceFailed = false;

export function isSpeechSupported(): boolean {
  return (
    typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    typeof SpeechSynthesisUtterance !== 'undefined'
  );
}

function clearTimers(): void {
  if (speakTimer !== null) {
    window.clearTimeout(speakTimer);
    speakTimer = null;
  }
  if (fallbackTimer !== null) {
    window.clearTimeout(fallbackTimer);
    fallbackTimer = null;
  }
}

export function stopSpeaking(): void {
  speakGeneration += 1;
  clearTimers();
  activeUtterance = null;
  if (!isSpeechSupported()) return;
  window.speechSynthesis.cancel();
}

function normalizeLang(lang: string): string {
  return lang.replace('_', '-').toLowerCase();
}

function pickVoice(
  voices: SpeechSynthesisVoice[],
  targetLang: string,
  localOnly = false,
): SpeechSynthesisVoice | undefined {
  const target = normalizeLang(targetLang);
  const pool = localOnly ? voices.filter((v) => v.localService) : voices;

  // 1. Ưu tiên giọng local khớp đúng locale (en-gb / en-us)
  const localExact = pool.find(
    (v) => v.localService && normalizeLang(v.lang) === target,
  );
  if (localExact) return localExact;

  // 2. Sau đó tới bất kỳ giọng nào khớp đúng locale (gồm giọng online như Google UK)
  const anyExact = pool.find((v) => normalizeLang(v.lang) === target);
  if (anyExact) return anyExact;

  // 3. Fallback về giọng tiếng Anh local của máy, rồi mới tới giọng tiếng Anh bất kỳ
  const localEnglish = pool.find(
    (v) => v.localService && normalizeLang(v.lang).startsWith('en'),
  );
  if (localEnglish) return localEnglish;

  return pool.find((v) => normalizeLang(v.lang).startsWith('en'));
}

export function speakText(text: string, accent: TtsAccent = 'US'): boolean {
  const cleaned = text.trim();
  if (!cleaned || !isSpeechSupported()) return false;

  const targetLang = accent === 'UK' ? 'en-GB' : 'en-US';
  const synth = window.speechSynthesis;

  speakGeneration += 1;
  const currentGen = speakGeneration;
  clearTimers();

  const runSpeak = (useLocalFallback: boolean) => {
    if (currentGen !== speakGeneration) return;

    const voices = synth.getVoices();
    const matchedVoice = pickVoice(voices, targetLang, useLocalFallback);

    const utterance = new SpeechSynthesisUtterance(cleaned);
    utterance.rate = 0.95;

    if (matchedVoice) {
      utterance.voice = matchedVoice;
      utterance.lang = matchedVoice.lang;
    } else {
      utterance.lang = targetLang;
    }

    let started = false;

    const triggerLocalFallback = () => {
      if (useLocalFallback || currentGen !== speakGeneration) return;
      remoteVoiceFailed = true;
      synth.cancel();
      speakTimer = window.setTimeout(() => {
        speakTimer = null;
        runSpeak(true);
      }, 50);
    };

    utterance.onstart = () => {
      started = true;
      if (fallbackTimer !== null) {
        window.clearTimeout(fallbackTimer);
        fallbackTimer = null;
      }
    };

    utterance.onend = () => {
      if (activeUtterance === utterance) {
        activeUtterance = null;
      }
      if (fallbackTimer !== null) {
        window.clearTimeout(fallbackTimer);
        fallbackTimer = null;
      }
    };

    utterance.onerror = (event) => {
      if (currentGen !== speakGeneration) return;
      if (event.error === 'canceled' || event.error === 'interrupted') return;
      triggerLocalFallback();
    };

    // Nếu là giọng online (VD: Google UK) mà sau 600ms không bắt đầu đọc -> tự lùi về giọng local
    if (!useLocalFallback && matchedVoice && !matchedVoice.localService) {
      fallbackTimer = window.setTimeout(() => {
        fallbackTimer = null;
        if (!started) {
          triggerLocalFallback();
        }
      }, 600);
    }

    activeUtterance = utterance;
    if (synth.paused) {
      synth.resume();
    }
    synth.speak(utterance);
  };

  const shouldUseLocalImmediately = remoteVoiceFailed;

  if (synth.speaking || synth.pending) {
    synth.cancel();
    speakTimer = window.setTimeout(() => {
      speakTimer = null;
      runSpeak(shouldUseLocalImmediately);
    }, 50);
  } else {
    runSpeak(shouldUseLocalImmediately);
  }

  return true;
}
