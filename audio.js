import { asset } from './assets.js?v=940f8ded763a2a064afaffc5fb541fcbefec504f';

export const defaultVolume = { music: 100, effects: 70 };

// Music playback and input judgement share the same hardware clock.
const files = { tick: 'hit.wav', smash: 'smash.wav' };
// These samples start at impact. Other taps include the launch or swing.
const impactSounds = new Set(['bomb', 'bauble', 'candycane', 'snowball']);

function load(file) {
  return fetch(asset('audio/' + file)).then(r => {
    if (!r.ok) throw Error(file);
    return r.arrayBuffer();
  }).catch(() => null);
}

// Leave normal levels untouched and round off peaks when two attacks coincide.
// The half-gain input gives the shaper room for peaks up to twice full scale.
function mixer(ctx, music, effects) {
  const input = ctx.createGain();
  input.gain.value = .5;
  music.connect(input);
  effects.connect(input);
  const limiter = ctx.createWaveShaper();
  limiter.curve = Float32Array.from({ length: 2049 }, (_, i) => {
    const sample = i / 512 - 2;
    const peak = Math.abs(sample);
    if (peak <= .8) return sample;
    return Math.sign(sample) * (.8 + .19 * Math.tanh((peak - .8) / .19));
  });
  return input.connect(limiter);
}

export class AudioPlayer {
  constructor() {
    this.musicVolume = defaultVolume.music / 100;
    this.effectsVolume = defaultVolume.effects / 100;
    this.files = {};
    this.decoding = {};
    this.buffers = {};
    this.effects = new Set();
    this.holds = [null, null];
  }

  preload(arsenal, file) {
    this.arsenal = arsenal;
    for (const key of this.keys()) {
      this.files[key] ??= load(files[key] || 'weapons/' + key + '.wav').then(bytes => {
        if (!bytes) delete this.files[key]; // Allow retry after reconnecting.
        return bytes;
      });
    }
    if (file !== this.musicFile) {
      this.musicFile = file;
      this.musicBytes = file && load(file).then(bytes => {
        if (!bytes && this.musicFile === file) this.musicFile = null;
        return bytes;
      });
      this.buffers.music = null;
    }
    return Promise.all([this.musicBytes, ...this.keys().map(key => this.files[key])]);
  }

  keys() {
    return [...Object.keys(files), ...this.arsenal];
  }

  // WebKit can silence ambient Web Audio with the phone's ringer switch.
  // Request media playback only while the player wants to hear the round.
  setPlayback(active) {
    try {
      const session = navigator.audioSession;
      if (!session) return;
      if (active && session.type !== 'playback') {
        const previous = session.type;
        session.type = 'playback';
        this.previousSessionType = previous;
      } else if (!active && this.previousSessionType != null) {
        session.type = this.previousSessionType;
        this.previousSessionType = null;
      }
    } catch { /* Keep using Web Audio if the browser denies the change. */ }
  }

  async readyForRound() {
    if (!this.muted) this.setPlayback(true);
    await this.ready();
    if (!this.buffers.music) {
      const bytes = await this.musicBytes;
      if (!bytes) throw Error(this.musicFile);
      this.buffers.music = await this.context.decodeAudioData(bytes);
    }
  }

  resume() {
    if (!this.context) {
      this.context = new AudioContext({latencyHint: 'interactive'});
      this.musicGain = this.context.createGain();
      this.effectsGain = this.context.createGain();
      this.master = mixer(this.context, this.musicGain, this.effectsGain);
      this.master.connect(this.context.destination);
      this.setVolumes(this.musicVolume, this.effectsVolume);
    }
    return this.context.resume();
  }

  async decode(key) {
    try {
      const bytes = await this.files[key];
      if (!bytes) throw Error(key);
      this.buffers[key] = await this.context.decodeAudioData(bytes);
    } catch (error) {
      delete this.files[key];
      delete this.decoding[key];
      throw error;
    }
  }

  async ready() {
    // A fast switch from the gallery to Play can share an in-flight decode.
    await Promise.all([this.resume(), ...this.keys().map(key => this.decoding[key] ??= this.decode(key))]);
  }

  get duration() {
    return this.buffers.music.duration;
  }

  get muted() {
    return this.musicVolume === 0 && this.effectsVolume === 0;
  }

  setVolumes(music, effects) {
    this.musicVolume = music;
    this.effectsVolume = effects;
    if (this.music) this.setPlayback(!this.muted);
    if (this.context) {
      this.musicGain.gain.value = music;
      this.effectsGain.gain.value = effects;
    }
  }

  play(key, volume, offset = 0, when = 0) {
    const ctx = this.context;
    const node = ctx.createBufferSource();
    const gain = ctx.createGain();
    node.buffer = this.buffers[key];
    gain.gain.value = volume;
    node.connect(gain).connect(key === 'music' ? this.musicGain : this.effectsGain);
    node.start(when, offset);
    return { node, gain };
  }

  start(offset) {
    this.stopSources();
    const ctx = this.context;
    // Negative time belongs to the count-in. Schedule the intact recording later.
    const when = ctx.currentTime + .08 + Math.max(0, -offset);
    const position = Math.max(0, offset);
    this.origin = when - position + Math.min(.3, ctx.outputLatency || 0);
    this.music = this.play('music', .64, position, when);
  }

  stop() {
    this.stopSources();
    this.setPlayback(false);
  }

  stopSources() {
    this.music?.node.stop();
    this.music = null;
    for (const effect of this.effects) this.fade(effect);
    this.holds.fill(null);
  }

  time() {
    return this.context.currentTime - this.origin;
  }

  effect(key, volume, delay = 0) {
    if (!this.buffers[key]) return;
    const sound = this.play(key, volume, 0, this.context.currentTime + delay);
    this.effects.add(sound);
    sound.node.onended = () => this.effects.delete(sound);
    return sound;
  }

  fade(sound) {
    const now = this.context.currentTime;
    const level = sound.gain.gain;
    level.setValueAtTime(level.value, now);
    level.linearRampToValueAtTime(0, now + .012);
    sound.node.stop(now + .012);
    this.effects.delete(sound);
  }

  attack({ type, note, lane }, travelTime) {
    if (type === 'hold') {
      // Keep the sample in sync even if the player unmutes midway through.
      this.holds[lane] = this.effect(note.weapon, .6);
    } else if (type === 'hit' || type === 'miss') {
      if (this.holds[lane]) {
        this.fade(this.holds[lane]);
        this.holds[lane] = null;
      }
      if (type === 'hit' && this.effectsVolume > 0) {
        if (note.length) this.effect('smash', .38);
        else this.effect(note.weapon, .76, impactSounds.has(note.weapon) ? travelTime : 0);
      }
    }
  }
}
