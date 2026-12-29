import { asset } from './assets.js?v=360f2781f4ba501b13840cdbd02e4e756752ac13';
import { weapons } from './weapons.js?v=360f2781f4ba501b13840cdbd02e4e756752ac13';

// Music playback and input judgement share the same hardware clock.
const files = { tick: 'hit.wav', smash: 'smash.wav' };
for (const id of weapons) files[id] = 'weapons/' + id + '.wav';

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
  constructor(file) {
    this.volume = 1;
    this.files = {};
    this.buffers = {};
    this.effects = new Set();
    this.holds = [null, null];
    for (const [key, path] of Object.entries(files)) this.files[key] = load(path);
    this.selectMusic(file);
  }

  selectMusic(file) {
    if (file === this.musicFile) return;
    this.musicFile = file;
    this.musicBytes = load(file);
    this.buffers.music = null;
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

  async ready() {
    if (!this.context) {
      this.context = new AudioContext({latencyHint: 'interactive'});
      this.master = this.context.createGain();
      this.master.connect(this.context.destination);
      this.mix = mixer(this.context, this.master);
      this.master.gain.value = this.volume;
    }
    const ctx = this.context;
    const resume = ctx.resume();
    this.decoding ??= Promise.all(Object.keys(files).map(async key => {
      const bytes = await this.files[key];
      if (!bytes) throw Error(key);
      this.buffers[key] = await ctx.decodeAudioData(bytes);
    }));
    await Promise.all([resume, this.decoding]);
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
        // The rocket sample includes its launch. The bomb starts with the explosion.
        else this.effect(note.weapon, .76, note.weapon === 'bomb' ? travelTime : 0);
      }
    }
  }
}
