import { weaponArt } from './weapons.js';
import { attack } from './attacks.js';
import { Slime } from './slime.js';
import { cast, sprite } from './cast.js';
import { drawBubble } from './bubble.js';

const colors = ['#23efff', '#ff489b'];
const ink = '#080624';
const yellow = '#ffdf16';
const pi = Math.PI;
const clamp = n => Math.max(0, Math.min(1, n));
const reduced = matchMedia('(prefers-reduced-motion: reduce)');

export function scaleCanvas(canvas) {
  const width = canvas.clientWidth;
  const height = canvas.clientHeight;
  const ratio = Math.min(devicePixelRatio, 2.5);
  canvas.width = Math.round(width * ratio);
  canvas.height = Math.round(height * ratio);
  const ctx = canvas.getContext('2d');
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  return { width, height, ctx };
}

function text(ctx, label, x, y, size, tint, tilt, maxWidth) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(tilt);
  ctx.transform(1, 0, -.14, 1, 0, 0);
  ctx.font = '900 ' + size + 'px Rubik, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';
  ctx.lineWidth = Math.max(4, size * .2);
  ctx.strokeStyle = ink;
  ctx.strokeText(label, 0, 1, maxWidth);
  ctx.fillStyle = tint;
  ctx.fillText(label, 0, 0, maxWidth);
  ctx.restore();
}

function ring(ctx, x, y, radius, color, line, end = 1) {
  ctx.beginPath();
  ctx.arc(x, y, radius, -pi / 2, pi * (2 * end - .5));
  ctx.strokeStyle = color;
  ctx.lineWidth = line;
  ctx.stroke();
}

export class Field {
  constructor(canvas, { field, shouts, cliches }) {
    this.labels = field;
    this.shouts = shouts;
    this.cliches = cliches;
    this.spoken = new Set();
    this.clicheIndex = Math.floor(Math.random() * cliches.length);
    this.nextShout = 1;
    this.side = 1;
    this.canvas = canvas;
    this.resize();
    this.clearEffects();
  }

  resize() {
    Object.assign(this, scaleCanvas(this.canvas));
    this.laneWidth = this.width / 2;
    this.stage = Math.min(this.height * .255, this.width * .52);
    this.monsterSize = Math.min(this.stage * .91, this.width * .425);
    this.size = Math.min(this.laneWidth * .55, this.height * .153);
    this.target = this.height * (this.height < 465 ? .715 : .74);
    this.speed = (this.target - this.stage) / 1.28;
    this.x = [this.width * .25, this.width * .75];
  }

  clearEffects() {
    this.slime = new Slime();
    this.effects = [];
    this.bubble = null;
  }

  position(lane) {
    const size = this.monsterSize;
    const x = lane === null ? this.width / 2 : this.width / 2 + (lane ? 1 : -1) * size * .58;
    return { x, y: this.stage / 2, size };
  }

  judge(event, time) {
    if (event.type === 'hold') return;
    if (event.type === 'hit') {
      const { x, y, size } = this.position(event.target.lane);
      const monster = cast[event.target.monster];
      this.slime.burst(x, y, size * .78, monster.colors, time, !!event.note.length);
    }
    this.effects.push({ ...event, at: time });
  }

  shout(target, beat, entering) {
    // Both sides of the stage are occupied during chords.
    if (target?.lane !== null) {
      this.bubble = null;
      return;
    }
    if (beat >= this.nextShout && !entering) {
      const id = cast[target.monster].id;
      const phrase = this.spoken.has(id)
        ? this.cliches[this.clicheIndex++ % this.cliches.length]
        : this.shouts[id];
      this.spoken.add(id);
      this.bubble = { target, lines: phrase.split('\n'), at: beat };
      this.side *= -1;
      this.nextShout = Math.floor(beat) + 12.5 + 2 * Math.floor(Math.random() * 4);
    }
    if (!this.bubble) return;
    const age = beat - this.bubble.at;
    if (age >= 3.5) {
      this.bubble = null;
      return;
    }
    // After a quick hit, leave the punchline readable without pointing at the next monster.
    drawBubble(this, this.bubble.lines, this.side, target === this.bubble.target, age, reduced.matches);
  }

  // A separate strip keeps the monster and its hit reaction above both lanes.
  arena(round, holds, time, beat) {
    const { ctx, width, stage, size, x, target, slime } = this;
    const pulse = (1 - (beat - Math.floor(beat))) ** 3;
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, width, stage);
    ctx.clip();
    const glow = ctx.createRadialGradient(width / 2, stage / 2, 0, width / 2, stage / 2, width * .65);
    glow.addColorStop(0, '#914aff');
    glow.addColorStop(.55, '#3e2695');
    glow.addColorStop(1, '#120b39');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, width, stage);
    ctx.translate(width / 2, stage / 2);
    ctx.fillStyle = '#11055647';
    for (let i = 0; i < 28; i++) {
      ctx.rotate(pi / 14);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(width, -.06 * width);
      ctx.lineTo(width, .09 * width);
      ctx.fill();
    }
    ctx.restore();
    ctx.fillStyle = '#9982ff99';
    ctx.fillRect(0, stage - 2, width, 2);

    for (const note of holds) {
      const victim = round.targetFor(note.lane);
      const pos = this.position(victim.lane);
      slime.pour(pos.x, pos.y, pos.size * .69, cast[victim.monster].colors, time);
    }
    slime.draw(ctx, time, false);
    const hits = this.effects.filter(e => e.type === 'hit' && time - e.at < .2);
    for (const victim of round.targets) {
      const pos = this.position(victim.lane);
      const recent = hits.findLast(e => e.target.lane === null || victim.lane === null || e.target.lane === victim.lane);
      const enter = recent ? clamp((time - recent.at - .115) / .075) : 1;
      if (!enter) continue;
      const active = holds.some(n => round.targetFor(n.lane) === victim);
      const monster = cast[victim.monster];
      const tilt = active && !reduced.matches ? .055 * Math.sin(time * 67) : 0;
      const scale = reduced.matches ? 1 : (1 + pulse * .035) * (1 - (1 - enter) ** 2);
      sprite(ctx, active ? monster.hurt : monster.face, pos.x, pos.y, pos.size * scale, tilt);
    }
    for (const hit of hits) {
      const pos = this.position(hit.target.lane);
      const age = time - hit.at;
      const shrink = clamp((age - .08) / .085);
      if (shrink < 1) {
        sprite(ctx, cast[hit.target.monster].hurt, pos.x, pos.y, pos.size * (1 - shrink ** 2),
          reduced.matches ? 0 : hit.lane ? -.13 : .13);
      }
    }
    slime.draw(ctx, time, true);
    for (const hit of hits) {
      if (hit.note.length) continue;
      const pos = this.position(hit.target.lane);
      attack(ctx, hit.note, x[hit.lane], target, pos.x, pos.y, size, time - hit.at, reduced.matches);
    }
    for (const note of holds) {
      const pos = this.position(round.targetFor(note.lane).lane);
      attack(ctx, note, x[note.lane], target, pos.x, pos.y, size, Math.max(0, time - note.time), reduced.matches);
    }
    this.shout(round.targets[0], beat, hits.length > 0);
  }

  lane(lane, phase, secondsPerBeat, down) {
    const { ctx, width, height, x, laneWidth, target, size, speed } = this;
    const color = colors[lane];
    const pulse = (1 - phase) ** 3;
    const center = x[lane];
    const start = lane * laneWidth;
    const glow = ctx.createLinearGradient(0, 0, 0, height);
    glow.addColorStop(0, color + '00');
    glow.addColorStop(target / height, color + (down ? '7b' : '22'));
    glow.addColorStop(1, color + '07');
    ctx.fillStyle = glow;
    ctx.fillRect(start, 0, laneWidth, height);
    ctx.fillStyle = color + '29';
    for (let i = 1; i < 5; i++) {
      const y = target - (i - phase) * secondsPerBeat * speed;
      ctx.fillRect(start + 2, y, laneWidth - 4, 1.4);
    }
    ctx.fillStyle = color + '88';
    ctx.fillRect(lane ? width - 3 : 0, 0, 3, height);
    ctx.fillStyle = color;
    ctx.fillRect(start, target - 1.5, laneWidth, 3);
    const radius = size * .55;
    ctx.save();
    ctx.translate(center, target);
    if (!reduced.matches) {
      ctx.globalAlpha = .3 * pulse;
      ring(ctx, 0, 0, radius * (1.12 + phase * .32), color, 3);
      ctx.globalAlpha = 1;
    }
    ctx.fillStyle = down ? color : ink;
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, 2 * pi);
    ctx.fill();
    ring(ctx, 0, 0, radius, ink, size * .14);
    ring(ctx, 0, 0, radius, color, size * .067);
    ring(ctx, 0, 0, radius * .82, color + '74', 2);
    ctx.fillStyle = down ? ink : color;
    ctx.beginPath();
    ctx.arc(0, 0, size * (.075 + pulse * .02), 0, 2 * pi);
    ctx.fill();
    for (const sign of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(sign * radius * 1.11, 0);
      ctx.lineTo(sign * radius * 1.36, size * .1);
      ctx.lineTo(sign * radius * 1.36, -size * .1);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  tail(note, x, y, top) {
    const { ctx, size } = this;
    const color = colors[note.lane];
    const w = size * .39;
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(x - w / 2, top - w / 2, w, y - top + w, w / 2);
    ctx.strokeStyle = ink;
    ctx.lineWidth = 8;
    ctx.stroke();
    ctx.strokeStyle = 'white';
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.fillStyle = color;
    ctx.fill();
    ctx.clip();
    ctx.fillStyle = '#04051f45';
    for (let i = top; i < y; i += w * .5) {
      ctx.beginPath();
      ctx.moveTo(x - w * .5, i);
      ctx.lineTo(x + w * .5, i - w * .4);
      ctx.lineTo(x + w * .5, i - w * .16);
      ctx.lineTo(x - w * .5, i + w * .24);
      ctx.fill();
    }
    ctx.restore();
  }

  draw(round, time, down) {
    const { ctx, width, height, size, x, target, speed, labels } = this;
    const laneTextWidth = this.laneWidth * .9;
    ctx.clearRect(0, 0, width, height);
    const beat = round.beatAt(time);
    const phase = beat - Math.floor(beat);
    for (let lane = 0; lane < 2; lane++) this.lane(lane, phase, round.secondsPerBeat, down[lane]);
    ctx.fillStyle = '#bcb3ff50';
    ctx.fillRect(width / 2 - 1, 0, 2, height);
    this.effects = this.effects.filter(e => time - e.at < .42);
    const holds = round.notes.filter(n => n.state === 'holding');
    // Draw streams over held tails but behind upcoming weapons.
    for (const note of holds) {
      this.tail(note, x[note.lane], target, target - (note.end - time) * speed);
    }
    this.arena(round, holds, time, beat);
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, this.stage, width, height - this.stage);
    ctx.clip();
    for (const note of round.notes) {
      const dt = note.time - time;
      const y = target - dt * speed;
      if (y < this.stage - size / 2) break;
      if (note.state !== 'waiting') continue;
      const cx = x[note.lane];
      if (note.length) this.tail(note, cx, y, target - (note.end - time) * speed);
      const scale = 1 - .15 * clamp(dt);
      sprite(ctx, weaponArt[note.weapon], cx, y, size * scale, reduced.matches ? 0 : Math.sin(dt * 6) * .08);
      if (note.length) text(ctx, labels.hold, cx, y - size * .56, size * .19, yellow, -.06, laneTextWidth);
    }
    ctx.restore();
    for (const note of holds) {
      const cx = x[note.lane];
      // A contact tool moves up to the monster, leaving its control in the ring.
      if (note.weapon === 'chainsaw' || note.weapon === 'drill') {
        sprite(ctx, weaponArt[note.weapon], cx, target, size * .91);
      }
      ring(ctx, cx, target, size * .61, yellow, size * .05, clamp((time - note.time) / (note.end - note.time)));
    }
    for (const { type, lane, at, grade } of this.effects) {
      const age = time - at;
      const hit = type === 'hit';
      const perfect = grade === 'perfect';
      ctx.globalAlpha = clamp((.42 - age) / .14);
      const word = labels[hit ? grade : type];
      text(ctx, word, x[lane], target - size * (.65 + age * .74), size * .26,
        hit ? (perfect ? yellow : '#fff') : '#ff7699', -.1, laneTextWidth);
      ctx.globalAlpha = 1;
    }
    for (const note of holds) {
      text(ctx, labels.hold, x[note.lane], target - size * .76, size * .22, yellow, -.06, laneTextWidth);
    }
    const remaining = round.notes[0].beat - beat;
    if (remaining > .2) {
      const count = Math.min(3, Math.ceil(remaining) - 1);
      text(ctx, count || labels.go, width / 2, height * .41, size * (count ? .69 : .35), yellow, -.08, width * .9);
      if (count) text(ctx, labels.hint, width / 2, height * .51, size * .19, 'white', -.05, width * .9);
    }
  }
}
