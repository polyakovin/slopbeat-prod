// Music playback and input judgement share the same hardware clock.
const files = { music: 'music.mp3', hit: 'hit.wav', smash: 'smash.wav' };

export class AudioPlayer {
  constructor(muted) {
    this.muted = muted;
    this.files = {};
    this.buffers = {};
    for (const [key, file] of Object.entries(files)) {
      this.files[key] = fetch('./assets/audio/' + file).then(r => {
        if (!r.ok) throw Error(file);
        return r.arrayBuffer();
      }).catch(() => null);
    }
  }

  async ready() {
    if (!this.context) {
      this.context = new AudioContext({latencyHint: 'interactive'});
      this.master = this.context.createGain();
      this.master.connect(this.context.destination);
      this.setMuted(this.muted);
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

  setMuted(muted) {
    this.muted = muted;
    if (this.master) this.master.gain.value = muted ? 0 : 1;
  }

  play(key, volume, rate = 1, offset = 0, when = 0) {
    const ctx = this.context;
    const node = ctx.createBufferSource();
    const gain = ctx.createGain();
    node.buffer = this.buffers[key];
    node.playbackRate.value = rate;
    gain.gain.value = volume;
    node.connect(gain).connect(this.master);
    node.start(when, offset);
    return node;
  }

  start(offset) {
    this.stop();
    const ctx = this.context;
    const when = ctx.currentTime + .08;
    this.origin = when - offset + Math.min(.3, ctx.outputLatency || 0);
    this.music = this.play('music', .85, 1, offset, when);
  }

  stop() {
    this.music?.stop();
    this.music = null;
  }

  time() {
    return this.context.currentTime - this.origin;
  }

  hit(lane, big) {
    if (!this.muted && this.buffers.hit && this.buffers.smash) {
      this.play(big ? 'smash' : 'hit', .7, lane ? 1.08 : .94);
    }
  }
}
