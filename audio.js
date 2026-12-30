import { asset } from './assets.js?v=f2722a6cf800513893dde228b747ac20782c8aae';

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
function mixer(ctx, output) {
  const input = ctx.createGain();
  input.gain.value = .5;
  const limiter = ctx.createWaveShaper();
  limiter.curve = Float32Array.from({ length: 2049 }, (_, i) => {
    const sample = i / 512 - 2;
    const peak = Math.abs(sample);
    if (peak <= .8) return sample;
    return Math.sign(sample) * (.8 + .19 * Math.tanh((peak - .8) / .19));
  });
  input.connect(limiter).connect(output);
  return input;
}

export class AudioPlayer {
  constructor() {
    this.volume = 1;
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
      this.master = this.context.createGain();
      this.master.connect(this.context.destination);
      this.mix = mixer(this.context, this.master);
      this.master.gain.value = this.volume;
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
    return this.volume === 0;
  }

  setVolume(volume) {
    this.volume = volume;
    if (this.music) this.setPlayback(!this.muted);
    if (this.master) this.master.gain.value = volume;
  }

  play(key, volume, offset = 0, when = 0) {
    const ctx = this.context;
    const node = ctx.createBufferSource();
    const gain = ctx.createGain();
    node.buffer = this.buffers[key];
    gain.gain.value = volume;
    node.connect(gain).connect(this.mix);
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
      if (type === 'hit' && !this.muted) {
        if (note.length) this.effect('smash', .38);
        else this.effect(note.weapon, .76, impactSounds.has(note.weapon) ? travelTime : 0);
      }
    }
  }
}
