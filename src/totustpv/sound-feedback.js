export const SOUND_PATTERNS = Object.freeze({
  claro: {label: 'Pitido claro', wave: 'sine', notes: [1050]},
  scanner: {label: 'Escáner súper (potente)', wave: 'square', notes: [1800]},
  doble: {label: 'Doble pitido', wave: 'sine', notes: [850, 1250]},
  doble_agudo: {label: 'Doble escáner', wave: 'square', notes: [1400, 1950]},
  campana: {label: 'Campana', wave: 'triangle', notes: [1318, 987]},
  caja: {label: 'Caja registradora', wave: 'triangle', notes: [1046, 1318, 1568]},
  suave: {label: 'Tono suave', wave: 'sine', notes: [587]},
  alerta: {label: 'Triple agudo', wave: 'sawtooth', notes: [1600, 1600, 2100]}
});

export function createSoundFeedback({getStorage, getIdentity, getHost, isEnabled, renderButton}) {
  let audioContext = null;

  function storage() {
    return getStorage() || globalThis.localStorage;
  }

  function deviceSound() {
    try {
      const value = JSON.parse(storage().getItem('totus:tpv:sound:' + getIdentity()));
      if (
        Object.hasOwn(SOUND_PATTERNS, value?.tone) &&
        Number.isInteger(value.volume) &&
        value.volume >= 0 &&
        value.volume <= 200
      ) {
        return value;
      }
    } catch {}
    return {tone: 'scanner', volume: 100};
  }

  function soundSettingsHtml() {
    const {tone, volume} = deviceSound();
    const options = Object.entries(SOUND_PATTERNS)
      .map(([id, pattern]) => `<option value="${id}" ${id === tone ? 'selected' : ''}>${pattern.label}</option>`)
      .join('');
    return (
      `<div class="tpv-sound-settings">` +
      `<label>Sonido<select data-tpv-sound-tone>${options}</select></label>` +
      `<label>Volumen <output data-tpv-sound-volume-value>${volume} %</output>` +
      `<input type="range" min="0" max="200" step="5" value="${volume}" data-tpv-sound-volume></label>` +
      `${renderButton('test-sound', 'Escuchar')}` +
      `<small data-tpv-sound-status aria-live="polite">Sonido y volumen guardados en este navegador.</small>` +
      `</div>`
    );
  }

  function saveDeviceSound() {
    const host = getHost();
    if (!host) return;
    const tone = host.querySelector('[data-tpv-sound-tone]')?.value;
    const volume = Number(host.querySelector('[data-tpv-sound-volume]')?.value);
    if (!Object.hasOwn(SOUND_PATTERNS, tone) || !Number.isInteger(volume) || volume < 0 || volume > 200) return;
    const output = host.querySelector('[data-tpv-sound-volume-value]');
    if (output) output.value = volume + ' %';
    const status = host.querySelector('[data-tpv-sound-status]');
    try {
      storage().setItem('totus:tpv:sound:' + getIdentity(), JSON.stringify({tone, volume}));
      if (status) status.textContent = 'Sonido y volumen guardados en este navegador.';
    } catch {
      if (status) status.textContent = 'El navegador no ha podido guardar el sonido.';
    }
  }

  function prepareAudio() {
    try {
      const Audio = globalThis.AudioContext || globalThis.webkitAudioContext;
      if (!Audio) return null;
      audioContext ??= new Audio();
      const context = audioContext;
      return context
        .resume()
        .then(() => (context === audioContext && context.state === 'running' ? context : null))
        .catch(() => null);
    } catch {
      return null;
    }
  }

  async function playAddFeedback(preview = false) {
    if (!preview && !isEnabled()) return;
    const host = getHost();
    const {tone, volume} = preview
      ? {
          tone: host?.querySelector('[data-tpv-sound-tone]')?.value,
          volume: Number(host?.querySelector('[data-tpv-sound-volume]')?.value)
        }
      : deviceSound();
    const status = preview ? host?.querySelector('[data-tpv-sound-status]') : null;
    if (!volume) {
      if (status) status.textContent = 'Sube el volumen para escuchar la muestra.';
      return;
    }
    const context = await prepareAudio();
    const pattern = SOUND_PATTERNS[tone];
    if (!context || !pattern) {
      if (status) status.textContent = 'El navegador no ha podido reproducir el sonido.';
      return;
    }
    const peak = Math.max(0.05, Math.min(2.4, (volume / 100) * 1.2));
    try {
      const compressor =
        typeof context.createDynamicsCompressor === 'function' ? context.createDynamicsCompressor() : null;
      if (compressor) {
        compressor.threshold.value = -10;
        compressor.knee.value = 12;
        compressor.ratio.value = 8;
        compressor.connect(context.destination);
      }
      const outputNode = compressor || context.destination;
      pattern.notes.forEach((frequency, index) => {
        const oscillator = context.createOscillator();
        const gain = context.createGain();
        const start = context.currentTime + 0.01 + index * 0.135;
        oscillator.type = pattern.wave;
        oscillator.frequency.value = frequency;
        gain.gain.setValueAtTime(0.001, start);
        gain.gain.exponentialRampToValueAtTime(peak, start + 0.012);
        gain.gain.setValueAtTime(peak, start + 0.07);
        gain.gain.exponentialRampToValueAtTime(0.001, start + 0.125);
        oscillator.connect(gain);
        gain.connect(outputNode);
        oscillator.start(start);
        oscillator.stop(start + 0.13);
        oscillator.onended = () => {
          oscillator.disconnect();
          gain.disconnect();
        };
      });
    } catch {
      if (status) status.textContent = 'El navegador no ha podido reproducir el sonido.';
      return;
    }
    if (status) status.textContent = 'Reproduciendo ' + pattern.label.toLocaleLowerCase('es') + '.';
  }

  function close() {
    if (audioContext) {
      void audioContext.close().catch(() => {});
      audioContext = null;
    }
  }

  return {
    deviceSound,
    soundSettingsHtml,
    saveDeviceSound,
    prepareAudio,
    playAddFeedback,
    close
  };
}
