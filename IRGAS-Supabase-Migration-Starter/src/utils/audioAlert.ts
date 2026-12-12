/**
 * Web Audio API synthesizer for instant notification ringtone/chimes
 * Reuses a single unlocked AudioContext to comply with browser autoplay policies
 */
let sharedAudioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  try {
    if (!sharedAudioCtx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        sharedAudioCtx = new AudioCtx();
      }
    }
    if (sharedAudioCtx && sharedAudioCtx.state === 'suspended') {
      sharedAudioCtx.resume().catch(() => {});
    }
    return sharedAudioCtx;
  } catch {
    return null;
  }
}

// Auto-unlock audio engine on first touch/click
if (typeof window !== 'undefined') {
  const unlockAudio = () => {
    const ctx = getAudioContext();
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
  };
  window.addEventListener('click', unlockAudio, { passive: true });
  window.addEventListener('touchstart', unlockAudio, { passive: true });
  window.addEventListener('keydown', unlockAudio, { passive: true });
}

function playChime(ctx: AudioContext, isMention: boolean, soundType: 'chat' | 'news' = 'chat') {
  const now = ctx.currentTime;
  const masterGain = ctx.createGain();
  masterGain.connect(ctx.destination);
  masterGain.gain.setValueAtTime(0.4, now);

  if (soundType === 'news') {
    // 3-tone pleasant news fanfare: (D5 -> G5 -> B5)
    const notes = [587.33, 783.99, 987.77];
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const noteGain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + idx * 0.1);

      noteGain.gain.setValueAtTime(0, now + idx * 0.1);
      noteGain.gain.linearRampToValueAtTime(0.35, now + idx * 0.1 + 0.02);
      noteGain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.1 + 0.4);

      osc.connect(noteGain);
      noteGain.connect(masterGain);

      osc.start(now + idx * 0.1);
      osc.stop(now + idx * 0.1 + 0.42);
    });
    return;
  }

  if (isMention) {
    // WhatsApp-style Mention Chime: 3 crisp ascending tones (E6 -> G#6 -> B6)
    const notes = [1318.51, 1661.22, 1975.53];
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const noteGain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.075);

      noteGain.gain.setValueAtTime(0, now + idx * 0.075);
      noteGain.gain.linearRampToValueAtTime(0.35, now + idx * 0.075 + 0.012);
      noteGain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.075 + 0.32);

      osc.connect(noteGain);
      noteGain.connect(masterGain);

      osc.start(now + idx * 0.075);
      osc.stop(now + idx * 0.075 + 0.34);
    });
  } else {
    // Iconic WhatsApp-style double pop chime (B5 987Hz -> E6 1318Hz)
    const notes = [987.77, 1318.51];
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const noteGain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.09);

      noteGain.gain.setValueAtTime(0, now + idx * 0.09);
      noteGain.gain.linearRampToValueAtTime(0.38, now + idx * 0.09 + 0.015);
      noteGain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.09 + 0.38);

      osc.connect(noteGain);
      noteGain.connect(masterGain);

      osc.start(now + idx * 0.09);
      osc.stop(now + idx * 0.09 + 0.4);
    });
  }
}

export function playNotificationSound(isMention = false, soundType: 'chat' | 'news' = 'chat') {
  try {
    // WhatsApp signature vibration pattern
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      if (soundType === 'news') {
        navigator.vibrate([200, 100, 200]);
      } else if (isMention) {
        navigator.vibrate([150, 75, 150, 75, 200]);
      } else {
        // WhatsApp default double-buzz
        navigator.vibrate([120, 60, 120]);
      }
    }

    const ctx = getAudioContext();
    if (!ctx) return;

    if (ctx.state === 'suspended') {
      ctx.resume().then(() => playChime(ctx, isMention, soundType)).catch(() => {});
    } else {
      playChime(ctx, isMention, soundType);
    }
  } catch {
    // Ignore audio autoplay restrictions
  }
}

export async function requestNotificationPermission(): Promise<NotificationPermission> {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'denied';
  }
  try {
    const perm = await Notification.requestPermission();
    return perm;
  } catch {
    return 'denied';
  }
}
