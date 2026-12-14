/* ==========================================================================
   Le son IMPACT — entièrement synthétisé avec Web Audio (aucun fichier).
   Les navigateurs n'autorisent le son qu'après un geste du visiteur :
   unlock() doit être appelé dans un clic ou une touche.
   ========================================================================== */

type Listener = (enabled: boolean) => void;

const STORAGE_KEY = 'impact-sound';

/* Son activé par défaut : seul un « off » choisi par le visiteur le coupe. */
function readPreference(): boolean {
  try {
    return window.localStorage.getItem(STORAGE_KEY) !== 'off';
  } catch {
    return true;
  }
}

function writePreference(on: boolean): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, on ? 'on' : 'off');
  } catch {
    /* Stockage indisponible : la préférence ne sera pas retenue. */
  }
}

class SoundEngine {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private reverbSend: GainNode | null = null;
  private noise: AudioBuffer | null = null;
  private ambient: { filter: BiquadFilterNode; air: GainNode; out: GainNode } | null = null;
  private listeners = new Set<Listener>();
  private ambientWanted = false;
  private autoStarted = false;
  enabled = typeof window !== 'undefined' ? readPreference() : false;

  get available(): boolean {
    return typeof window !== 'undefined' && ('AudioContext' in window || 'webkitAudioContext' in window);
  }

  get unlocked(): boolean {
    return this.ctx !== null && this.ctx.state === 'running';
  }

  subscribe(listener: Listener): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  /** À appeler dans un geste du visiteur. */
  unlock(): boolean {
    if (!this.available) return false;
    if (!this.ctx) {
      const Ctor: typeof AudioContext =
        window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new Ctor();
      const compressor = ctx.createDynamicsCompressor();
      compressor.threshold.value = -14;
      compressor.ratio.value = 4;
      compressor.connect(ctx.destination);

      const master = ctx.createGain();
      master.gain.value = this.enabled ? 0.9 : 0;
      master.connect(compressor);

      const reverb = ctx.createConvolver();
      reverb.buffer = this.makeImpulse(ctx, 2.8);
      const reverbSend = ctx.createGain();
      reverbSend.gain.value = 0.55;
      reverbSend.connect(reverb);
      reverb.connect(master);

      const length = ctx.sampleRate * 2;
      const noise = ctx.createBuffer(1, length, ctx.sampleRate);
      const data = noise.getChannelData(0);
      for (let i = 0; i < length; i += 1) data[i] = Math.random() * 2 - 1;

      ctx.addEventListener('statechange', () => {
        if (ctx.state === 'running' && this.ambientWanted) this.startAmbient();
      });

      this.ctx = ctx;
      this.master = master;
      this.reverbSend = reverbSend;
      this.noise = noise;
    }
    void this.ctx.resume();
    return true;
  }

  /**
   * Démarre le son sans rien demander. Le navigateur peut le garder en
   * pause tant que la personne n'a pas touché l'écran : on le relance alors
   * au tout premier contact (toucher, clic ou touche du clavier).
   * Le volume et le mode silencieux sont ceux de l'appareil.
   */
  autoStart(): void {
    if (this.autoStarted || !this.available) return;
    this.autoStarted = true;
    this.unlock();
    const events = ['pointerdown', 'touchstart', 'touchend', 'mousedown', 'keydown', 'click'];
    const wake = () => {
      this.unlock();
      if (this.unlocked) events.forEach((name) => window.removeEventListener(name, wake, true));
    };
    events.forEach((name) => window.addEventListener(name, wake, { capture: true, passive: true }));
  }

  /** La nappe d'ambiance démarrera dès que l'audio tourne. */
  wantAmbient(): void {
    this.ambientWanted = true;
    this.startAmbient();
  }

  setEnabled(on: boolean): void {
    this.enabled = on;
    writePreference(on);
    if (this.ctx && this.master) {
      this.master.gain.setTargetAtTime(on ? 0.9 : 0, this.ctx.currentTime, 0.12);
    }
    this.listeners.forEach((listener) => listener(on));
  }

  toggle(): void {
    this.unlock();
    this.setEnabled(!this.enabled);
    if (this.enabled) this.wantAmbient();
  }

  /* ---------- Briques ---------- */

  private makeImpulse(ctx: AudioContext, seconds: number): AudioBuffer {
    const length = Math.floor(ctx.sampleRate * seconds);
    const impulse = ctx.createBuffer(2, length, ctx.sampleRate);
    for (let channel = 0; channel < 2; channel += 1) {
      const data = impulse.getChannelData(channel);
      for (let i = 0; i < length; i += 1) {
        data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / length, 3.2);
      }
    }
    return impulse;
  }

  private ready(): AudioContext | null {
    if (!this.enabled || !this.ctx || !this.master || this.ctx.state !== 'running') return null;
    return this.ctx;
  }

  private out(node: AudioNode, wet = 0.3): void {
    if (!this.master || !this.reverbSend || !this.ctx) return;
    node.connect(this.master);
    if (wet > 0) {
      const send = this.ctx.createGain();
      send.gain.value = wet;
      node.connect(send);
      send.connect(this.reverbSend);
    }
  }

  private noiseSource(ctx: AudioContext): AudioBufferSourceNode {
    const source = ctx.createBufferSource();
    source.buffer = this.noise;
    source.loop = true;
    return source;
  }

  /* ---------- Effets ---------- */

  /** Souffle des particules qui voyagent. */
  whoosh(duration = 1, intensity = 1): void {
    const ctx = this.ready();
    if (!ctx) return;
    const t = ctx.currentTime;
    const source = this.noiseSource(ctx);
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.value = 1.4;
    filter.frequency.setValueAtTime(260, t);
    filter.frequency.exponentialRampToValueAtTime(2600 * Math.min(1.4, intensity), t + duration * 0.7);
    filter.frequency.exponentialRampToValueAtTime(500, t + duration * 1.15);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(0.32 * intensity, t + duration * 0.55);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + duration * 1.2);
    const pan = ctx.createStereoPanner();
    pan.pan.setValueAtTime(-0.6, t);
    pan.pan.linearRampToValueAtTime(0.6, t + duration);
    source.connect(filter).connect(gain).connect(pan);
    this.out(pan, 0.35);
    source.start(t);
    source.stop(t + duration * 1.3);
  }

  /** Explosion des particules (un mot qui éclate). */
  burst(intensity = 1): void {
    const ctx = this.ready();
    if (!ctx) return;
    const t = ctx.currentTime;
    const source = this.noiseSource(ctx);
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(3200, t);
    filter.frequency.exponentialRampToValueAtTime(180, t + 0.6);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.5 * intensity, t);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.7);
    source.connect(filter).connect(gain);
    this.out(gain, 0.4);
    source.start(t);
    source.stop(t + 0.75);
    this.thump(95, 45, 0.4, 0.5 * intensity);
  }

  private thump(from: number, to: number, duration: number, level: number, wet = 0.25): void {
    const ctx = this.ready();
    if (!ctx) return;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(from, t);
    osc.frequency.exponentialRampToValueAtTime(to, t + duration);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(level, t + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + duration * 1.6);
    osc.connect(gain);
    this.out(gain, wet);
    osc.start(t);
    osc.stop(t + duration * 1.7);
  }

  /** LE choc IMPACT : boom grave, craquement, grondement qui s'éteint. */
  impact(): void {
    const ctx = this.ready();
    if (!ctx) return;
    const t = ctx.currentTime;

    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(72, t);
    osc.frequency.exponentialRampToValueAtTime(26, t + 1.4);
    const shaper = ctx.createWaveShaper();
    const curve = new Float32Array(1024);
    for (let i = 0; i < curve.length; i += 1) {
      const x = (i / (curve.length - 1)) * 2 - 1;
      curve[i] = Math.tanh(x * 3.2);
    }
    shaper.curve = curve;
    const boom = ctx.createGain();
    boom.gain.setValueAtTime(0.0001, t);
    boom.gain.exponentialRampToValueAtTime(1, t + 0.01);
    boom.gain.exponentialRampToValueAtTime(0.0001, t + 1.9);
    osc.connect(shaper).connect(boom);
    this.out(boom, 0.5);
    osc.start(t);
    osc.stop(t + 2);

    const crack = this.noiseSource(ctx);
    const high = ctx.createBiquadFilter();
    high.type = 'highpass';
    high.frequency.value = 1400;
    const crackGain = ctx.createGain();
    crackGain.gain.setValueAtTime(0.55, t);
    crackGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.18);
    crack.connect(high).connect(crackGain);
    this.out(crackGain, 0.8);
    crack.start(t);
    crack.stop(t + 0.2);

    const rumble = this.noiseSource(ctx);
    const low = ctx.createBiquadFilter();
    low.type = 'lowpass';
    low.frequency.value = 140;
    const rumbleGain = ctx.createGain();
    rumbleGain.gain.setValueAtTime(0.0001, t);
    rumbleGain.gain.exponentialRampToValueAtTime(0.7, t + 0.05);
    rumbleGain.gain.exponentialRampToValueAtTime(0.0001, t + 2.4);
    rumble.connect(low).connect(rumbleGain);
    this.out(rumbleGain, 0.3);
    rumble.start(t);
    rumble.stop(t + 2.5);
  }

  /** Onde dans le champ : souffle grave et doux. */
  pulse(strength = 1): void {
    const ctx = this.ready();
    if (!ctx) return;
    const level = Math.min(1, strength);
    this.thump(78, 38, 0.6, 0.32 * level, 0.45);
    const t = ctx.currentTime;
    const air = this.noiseSource(ctx);
    const band = ctx.createBiquadFilter();
    band.type = 'bandpass';
    band.frequency.setValueAtTime(900, t);
    band.frequency.exponentialRampToValueAtTime(3800, t + 0.5);
    band.Q.value = 0.8;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(0.07 * level, t + 0.08);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.7);
    air.connect(band).connect(gain);
    this.out(gain, 0.6);
    air.start(t);
    air.stop(t + 0.75);
  }

  private bell(frequency: number, at: number, level: number, decay: number): void {
    const ctx = this.ready();
    if (!ctx) return;
    const t = ctx.currentTime + at;
    [1, 2.76, 5.4].forEach((ratio, index) => {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = frequency * ratio;
      const gain = ctx.createGain();
      const partLevel = level / (index * 1.8 + 1);
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(partLevel, t + 0.006);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + decay / (index + 1));
      osc.connect(gain);
      this.out(gain, 0.6);
      osc.start(t);
      osc.stop(t + decay + 0.05);
    });
  }

  /** Le médaillon qui tourne : pluie de notes qui montent, comme une pièce. */
  shimmer(): void {
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5, 1568, 2093];
    notes.forEach((note, index) => this.bell(note, index * 0.085, 0.07, 0.9));
  }

  /** Le reflet qui traverse le médaillon. */
  ting(): void {
    this.bell(2093, 0, 0.11, 1.8);
    this.bell(3136, 0.04, 0.05, 1.4);
  }

  /** Nappe d'ambiance, qui s'ouvre quand on défile. */
  startAmbient(): void {
    const ctx = this.ready();
    if (!ctx || this.ambient) return;
    const t = ctx.currentTime;
    const out = ctx.createGain();
    out.gain.setValueAtTime(0.0001, t);
    out.gain.exponentialRampToValueAtTime(0.09, t + 3);

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 320;
    filter.Q.value = 2;

    [55, 82.41, 110.3].forEach((frequency, index) => {
      const osc = ctx.createOscillator();
      osc.type = index === 1 ? 'triangle' : 'sine';
      osc.frequency.value = frequency;
      osc.detune.value = (index - 1) * 6;
      const gain = ctx.createGain();
      gain.gain.value = index === 0 ? 0.6 : 0.3;
      osc.connect(gain).connect(filter);
      osc.start(t);
    });

    const lfo = ctx.createOscillator();
    lfo.frequency.value = 0.07;
    const lfoDepth = ctx.createGain();
    lfoDepth.gain.value = 90;
    lfo.connect(lfoDepth).connect(filter.frequency);
    lfo.start(t);

    const air = this.noiseSource(ctx);
    const band = ctx.createBiquadFilter();
    band.type = 'bandpass';
    band.frequency.value = 700;
    band.Q.value = 0.6;
    const airGain = ctx.createGain();
    airGain.gain.value = 0.05;
    air.connect(band).connect(airGain).connect(out);
    air.start(t);

    filter.connect(out);
    this.out(out, 0.4);
    this.ambient = { filter, air: airGain, out };
  }

  /** Énergie du défilement (0 → 1) : la nappe s'ouvre et souffle davantage. */
  setScrollEnergy(energy: number): void {
    const ctx = this.ctx;
    if (!ctx || !this.ambient) return;
    const e = Math.max(0, Math.min(1, energy));
    this.ambient.filter.frequency.setTargetAtTime(320 + e * 1600, ctx.currentTime, 0.25);
    this.ambient.air.gain.setTargetAtTime(0.05 + e * 0.22, ctx.currentTime, 0.25);
  }
}

export const sound = new SoundEngine();
