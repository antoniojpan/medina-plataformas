// sonido.js — Efectos y melodía sintetizados con WebAudio (sin archivos de audio).

export function crearSonido() {
  let ctx = null;
  let maestro = null;
  let activo = true;
  let musicaOn = false;
  let intervalo = null;
  let paso = 0;

  function asegurar() {
    if (typeof window === 'undefined') return null;
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      try {
        ctx = new AC();
        maestro = ctx.createGain();
        maestro.gain.value = activo ? 0.9 : 0;
        maestro.connect(ctx.destination);
      } catch {
        ctx = null;
        return null;
      }
    }
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    return ctx;
  }

  function tono(freq, dur, tipo = 'square', vol = 0.07, freqFinal = null, retardo = 0) {
    if (!activo) return;
    const c = asegurar();
    if (!c) return;
    const t0 = c.currentTime + retardo;
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = tipo;
    o.frequency.setValueAtTime(freq, t0);
    if (freqFinal) o.frequency.exponentialRampToValueAtTime(Math.max(20, freqFinal), t0 + dur);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(vol, t0 + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + Math.max(0.03, dur));
    o.connect(g);
    g.connect(maestro);
    o.start(t0);
    o.stop(t0 + dur + 0.04);
  }

  function ruido(dur, vol = 0.06, retardo = 0) {
    if (!activo) return;
    const c = asegurar();
    if (!c) return;
    const n = Math.floor(c.sampleRate * Math.max(0.02, dur));
    const buf = c.createBuffer(1, n, c.sampleRate);
    const datos = buf.getChannelData(0);
    for (let i = 0; i < n; i++) datos[i] = (Math.random() * 2 - 1) * (1 - i / n);
    const src = c.createBufferSource();
    src.buffer = buf;
    const g = c.createGain();
    g.gain.value = vol;
    src.connect(g);
    g.connect(maestro);
    src.start(c.currentTime + retardo);
  }

  const SFX = {
    salto: () => tono(300, 0.15, 'square', 0.065, 690),
    moneda: () => {
      tono(988, 0.065, 'square', 0.055);
      tono(1319, 0.13, 'square', 0.055, null, 0.065);
    },
    sello: () => {
      [659, 880, 1047, 1319, 1568].forEach((f, i) => tono(f, 0.14, 'square', 0.06, null, i * 0.075));
    },
    pisotón: () => {
      ruido(0.07, 0.055);
      tono(190, 0.09, 'square', 0.06, 80);
    },
    daño: () => tono(330, 0.25, 'sawtooth', 0.07, 130),
    muerte: () => {
      [523, 392, 330, 262, 196].forEach((f, i) => tono(f, 0.17, 'square', 0.065, null, i * 0.13));
    },
    romper: () => {
      ruido(0.16, 0.07);
      tono(140, 0.12, 'square', 0.05, 70);
    },
    golpe: () => tono(115, 0.06, 'square', 0.05),
    aparezco: () => tono(330, 0.18, 'triangle', 0.07, 700),
    poder: () => {
      [523, 659, 784, 1047].forEach((f, i) => tono(f, 0.1, 'square', 0.06, null, i * 0.055));
    },
    meta: () => {
      [523, 659, 784, 1047, 1319, 1568].forEach((f, i) => tono(f, 0.16, 'square', 0.06, null, i * 0.085));
      tono(1568, 0.45, 'triangle', 0.055, null, 0.55);
    },
    checkpoint: () => {
      tono(784, 0.09, 'square', 0.055);
      tono(1047, 0.16, 'square', 0.055, null, 0.09);
    },
    vida: () => {
      [1047, 1319, 1568].forEach((f, i) => tono(f, 0.12, 'square', 0.06, null, i * 0.08));
    },
    reaparece: () => {
      tono(392, 0.09, 'triangle', 0.05);
      tono(523, 0.12, 'triangle', 0.05, null, 0.09);
    },
    gameover: () => {
      [392, 349, 294, 196].forEach((f, i) => tono(f, 0.28, 'square', 0.06, null, i * 0.22));
    },
  };

  // Melodía original en La menor con aire andaluz (Am · G · F · E).
  const NEGRA = 0.17;
  const MELODIA = [
    440, 0, 523, 494, 440, 0, 392, 0,
    392, 0, 440, 392, 349, 0, 330, 0,
    349, 0, 440, 523, 494, 0, 440, 0,
    330, 0, 349, 392, 330, 0, 0, 0,
    523, 0, 587, 523, 494, 0, 440, 0,
    392, 0, 440, 494, 440, 0, 392, 0,
    349, 0, 392, 349, 330, 0, 294, 0,
    330, 0, 392, 440, 330, 0, 0, 0,
  ];
  const BAJOS = [110, 98, 87.31, 82.41];

  function arrancarMusica() {
    if (intervalo) return;
    intervalo = setInterval(() => {
      if (!activo || !musicaOn) return;
      const n = MELODIA[paso % MELODIA.length];
      const compas = Math.floor((paso % MELODIA.length) / 16) % 4;
      if (paso % 8 === 0) tono(BAJOS[compas], 0.4, 'triangle', 0.045);
      if (paso % 8 === 4) tono(BAJOS[compas] * 1.5, 0.25, 'triangle', 0.03);
      if (n) tono(n, NEGRA * 0.82, 'square', 0.022);
      paso++;
    }, NEGRA * 1000);
  }

  return {
    despertar: asegurar,
    sfx(nombre) {
      const fn = SFX[nombre];
      if (fn && activo) fn();
    },
    musica(on) {
      musicaOn = !!on;
      if (musicaOn) {
        arrancarMusica();
        asegurar();
      }
    },
    setActivo(v) {
      activo = !!v;
      if (maestro) maestro.gain.value = activo ? 0.9 : 0;
    },
    get activo() {
      return activo;
    },
    get musicaOn() {
      return musicaOn;
    },
  };
}
