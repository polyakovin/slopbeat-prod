import { weaponArt } from './weapons.js';
import { continuous, projectile } from './attacks.js';
import { travel } from './flight.js';
import { Slime } from './slime.js';
import { cast, sprite } from './cast.js';
import { drawBubble, mouthPosition, nextShout, shoutBeats } from './bubble.js';

const colors = ['#23efff', '#ff489b'];
const ink = '#080624';
const yellow = '#ffdf16';
const pi = Math.PI;
const approach = 1.28;
const farScale = .36;
const clamp = n => Math.max(0, Math.min(1, n));
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const sameSpot = (a, b) => a === null || b === null || a === b;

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
  constructor(canvas, { field, shouts }) {
    this.labels = field;
    this.shouts = shouts;
    this.nextShoutBeat = 0;
    this.canvas = canvas;
    this.resize();
    this.clearEffects();
  }

  resize() {
    Object.assign(this, scaleCanvas(this.canvas));
    // The scoreboard takes up part of the top half, above the canvas.
    const screen = this.canvas.parentElement.clientHeight;
    this.horizon = this.height - screen * .5;
    this.monsterSize = screen * .53;
    this.monsterY = this.monsterSize * .53;
    this.target = this.height * .845;
    this.laneWidth = this.width * .4;
    this.size = Math.min(this.laneWidth * .59, this.height * .13);
    this.x = [this.width / 2 - this.laneWidth / 2, this.width / 2 + this.laneWidth / 2];
  }

  // Distance from the vanishing point and apparent width share one scale.
  // Scale 1 is the exact hit line. Late notes continue past it until a miss.
  project(lane, seconds) {
    const t = Math.min(1, seconds / approach);
    const scale = farScale + (1 - farScale) * (1 - t) / (1 + .6 * t);
    return {
      x: this.width / 2 + (this.x[lane] - this.width / 2) * scale,
      y: this.horizon + (this.target - this.horizon) * scale,
      scale,
      turn: reduced.matches ? 0 : Math.sin(seconds * 6) * .08,
    };
  }

  clearEffects() {
    this.slime = new Slime();
    this.effects = [];
    this.bubble = null;
  }

  position(lane) {
    const solo = lane === null;
    const x = this.width * (solo ? .5 : lane ? .75 : .25);
    const maxWidth = this.width * (solo ? .96 : .46);
    const size = solo ? this.monsterSize : Math.min(maxWidth, this.monsterSize);
    return { x, y: this.monsterY, maxWidth, size };
  }

  monster(art, pos, scale, tilt, mouth) {
    // On tall phones fit the shoulders inside the canvas, including the beat pulse.
    const width = Math.min(pos.maxWidth, pos.size * art.naturalWidth / art.naturalHeight);
    sprite(this.ctx, art, pos.x, pos.y, width * scale, tilt, pos.size * scale);
    if (mouth) return mouthPosition(mouth, pos, width * scale, pos.size * scale, tilt);
  }

  judge(event, time) {
    const effect = { ...event, at: time, still: reduced.matches };
    if (event.type === 'hold' || (event.type === 'hit' && !event.note.length)) {
      // The round has already advanced. Keep each defeated face until its own
      // projectile lands, even when two fast taps share the center of the stage.
      let delay = travel[event.note.weapon];
      for (const prior of this.effects) {
        if (prior.type === 'hit' && sameSpot(event.target.lane, prior.target.lane)) {
          delay = Math.max(delay, prior.contact + .145 - time);
        }
      }
      effect.contact = time + (effect.still ? 0 : delay);
    } else if (event.type === 'hit') {
      effect.contact = time;
    }
    this.effects.push(effect);
    return (effect.contact ?? time) - time;
  }

  shout(round, beat, entering, target, mouth) {
    if (target?.lane === null && beat >= this.nextShoutBeat && !entering && mouth) {
      // Only start a line if there is enough music left to finish reading it.
      if (beat + shoutBeats > round.notes.at(-1).beat) return;
      const speaker = cast[target.monster];
      const phrase = nextShout(this.shouts[speaker.id]);
      this.bubble = { target, speaker, lines: phrase.split('\n'), at: beat };
      this.nextShoutBeat = Math.floor(beat) + 12.5 + 2 * Math.floor(Math.random() * 4);
    }
    if (!this.bubble) return;
    const age = beat - this.bubble.at;
    if (age >= shoutBeats) {
      this.bubble = null;
      return;
    }
    drawBubble(this, this.bubble, target === this.bubble.target ? mouth : null, age, reduced.matches);
  }

  backdrop() {
    const { ctx, width, height, monsterY: y } = this;
    const reach = Math.max(width, height);
    ctx.save();
    ctx.translate(width / 2, y);
    const glow = ctx.createRadialGradient(0, 0, 0, 0, 0, height * .65);
    glow.addColorStop(0, '#914aff');
    glow.addColorStop(.52, '#4723a3');
    glow.addColorStop(1, '#120b3900');
    ctx.fillStyle = glow;
    ctx.fillRect(-width / 2, -y, width, height);
    ctx.fillStyle = '#11055647';
    for (let i = 0; i < 28; i++) {
      ctx.rotate(pi / 14);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(reach, -.06 * reach);
      ctx.lineTo(reach, .09 * reach);
      ctx.fill();
    }
    ctx.restore();
  }

  arena(round, holds, time, beat) {
    const { ctx, size, slime } = this;
    const pulse = (1 - (beat - Math.floor(beat))) ** 3;
    const floor = this.target - size * .7;
    const hits = this.effects.filter(e => e.type === 'hit' && time - e.contact < .19);
    for (const hit of hits) {
      if (time < hit.contact || hit.splashed) continue;
      const pos = this.position(hit.target.lane);
      slime.burst(pos.x, pos.y, pos.size * .78, cast[hit.target.monster].colors, hit.contact, !!hit.note.length);
      hit.splashed = true;
    }
    for (const hold of holds) {
      if (time < hold.contact) continue;
      const victim = round.targetFor(hold.lane);
      const pos = this.position(victim.lane);
      slime.pour(pos.x, pos.y, pos.size * .69, cast[victim.monster].colors, time);
    }
    slime.draw(ctx, time, false, floor);

    // On the return leg, the monster occludes the boomerang and its trail.
    const drawShot = hit => {
      const from = this.project(hit.lane, hit.note.time - hit.at);
      projectile(ctx, hit, from, this.position(hit.target.lane), size, time);
    };
    const behind = hit => hit.note.weapon === 'boomerang' && time < hit.contact &&
      time - hit.at > .74 * (hit.contact - hit.at);
    for (const hit of hits) {
      if (behind(hit)) drawShot(hit);
    }

    // Count the entrance of each successor from the previous contact in its slot.
    let speaker, mouth;
    const previous = [];
    const drawTarget = (victim, active) => {
      let enter = 1;
      for (const hit of previous) {
        if (sameSpot(victim.lane, hit.target.lane)) {
          enter = Math.min(enter, clamp((time - hit.contact - .09) / .085));
        }
      }
      if (!enter) return;
      const monster = cast[victim.monster];
      const tilt = active && !reduced.matches ? .055 * Math.sin(time * 67) : 0;
      const scale = reduced.matches ? 1 : (1 + pulse * .035) * (1 - (1 - enter) ** 2);
      speaker = victim;
      mouth = this.monster(active ? monster.hurt : monster.face, this.position(victim.lane), scale, tilt,
        active ? monster.hurtMouth : monster.mouth);
    };
    for (const hit of hits) {
      const age = time - hit.contact;
      if (age < 0) {
        drawTarget(hit.target, false);
      } else if (age < .14) {
        const pos = this.position(hit.target.lane);
        const shrink = clamp((age - .06) / .08);
        const kick = hit.still ? 0 : Math.sin(Math.PI * age / .14);
        pos.y += kick * pos.size * (hit.note.weapon === 'boomerang' ? .1 : -.04);
        this.monster(cast[hit.target.monster].hurt, pos, 1 - shrink ** 2, kick * (hit.lane ? -.15 : .15));
      }
      previous.push(hit);
    }
    for (const victim of round.targets) {
      drawTarget(victim, holds.some(h => time >= h.contact && round.targetFor(h.lane) === victim));
    }
    slime.draw(ctx, time, true, floor);
    this.shout(round, beat, hits.length > 0, speaker, mouth);
    for (const hit of hits) {
      if (!hit.note.length && !behind(hit)) drawShot(hit);
    }
    for (const hold of holds) {
      const pos = this.position(round.targetFor(hold.lane).lane);
      const from = this.project(hold.lane, hold.note.time - hold.at);
      continuous(ctx, hold, from, pos, size, this.project(hold.lane, 0), time);
    }
  }

  lane(lane, phase, secondsPerBeat, down) {
    const { ctx, width, height, x, laneWidth, target, size, horizon } = this;
    const color = colors[lane];
    const pulse = (1 - phase) ** 3;
    const center = x[lane];
    const mid = width / 2;
    const span = lane ? laneWidth : -laneWidth;
    const edge = mid + span * (height - horizon) / (target - horizon);
    ctx.beginPath();
    ctx.moveTo(mid, horizon);
    ctx.lineTo(edge, height);
    ctx.lineTo(mid, height);
    ctx.closePath();
    ctx.fillStyle = '#080729ef';
    ctx.fill();
    const glow = ctx.createLinearGradient(0, horizon, 0, height);
    glow.addColorStop(0, color + '0a');
    glow.addColorStop((target - horizon) / (height - horizon), color + (down ? '85' : '38'));
    glow.addColorStop(1, color + '18');
    ctx.fillStyle = glow;
    ctx.fill();
    for (let dt = (1 - phase) * secondsPerBeat; dt <= approach; dt += secondsPerBeat) {
      const { y, scale } = this.project(lane, dt);
      ctx.fillStyle = color + '66';
      ctx.fillRect(mid, y, span * scale, 2 * scale);
    }
    // Neon rails taper to a common point behind the monster.
    for (const [thickness, tint] of [[.14, color + '35'], [.053, color], [.018, 'white']]) {
      ctx.beginPath();
      ctx.moveTo(mid, horizon);
      ctx.lineTo(edge - size * thickness, height);
      ctx.lineTo(edge + size * thickness, height);
      ctx.fillStyle = tint;
      ctx.fill();
    }
    ctx.fillStyle = color;
    ctx.fillRect(mid, target - 1.5, span, 3);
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

  tail(note, head, time) {
    const { ctx, size } = this;
    const tip = this.project(note.lane, note.end - time);
    const length = Math.hypot(head.x - tip.x, head.y - tip.y);
    const near = size * .195 * head.scale;
    const far = size * .195 * tip.scale;
    ctx.save();
    ctx.translate(tip.x, tip.y);
    ctx.rotate(Math.atan2(tip.x - head.x, head.y - tip.y));
    ctx.beginPath();
    ctx.arc(0, 0, far, pi, 2 * pi);
    ctx.arc(0, length, near, 0, pi);
    ctx.closePath();
    ctx.strokeStyle = ink;
    ctx.lineWidth = size * .08 * head.scale;
    ctx.stroke();
    ctx.strokeStyle = 'white';
    ctx.lineWidth *= .35;
    ctx.stroke();
    ctx.fillStyle = colors[note.lane];
    ctx.fill();
    ctx.clip();
    ctx.fillStyle = '#04051f45';
    for (let i = 0; i < length;) {
      const r = far + (near - far) * i / length;
      ctx.beginPath();
      ctx.moveTo(-r, i);
      ctx.lineTo(r, i - r * .8);
      ctx.lineTo(r, i - r * .32);
      ctx.lineTo(-r, i + r * .48);
      ctx.fill();
      i += r;
    }
    ctx.restore();
  }

  draw(round, time, down) {
    const { ctx, width, height, size, x, target, horizon, labels } = this;
    if (!width || !height) return;
    const laneTextWidth = this.laneWidth * .9;
    ctx.clearRect(0, 0, width, height);
    const beat = round.beatAt(time);
    const phase = beat - Math.floor(beat);
    this.backdrop();
    for (let lane = 0; lane < 2; lane++) this.lane(lane, phase, round.secondsPerBeat, down[lane]);
    ctx.fillStyle = '#bcb3ff80';
    ctx.fillRect(width / 2 - 1, horizon, 2, height - horizon);
    this.effects = this.effects.filter(e => e.type === 'hold' ? e.note.state === 'holding'
      : time - e.at < .42 || (e.type === 'hit' && time - e.contact < .19));
    const holds = this.effects.filter(e => e.type === 'hold');
    // Draw streams over held tails but behind upcoming weapons.
    for (const { note } of holds) {
      this.tail(note, this.project(note.lane, 0), time);
    }
    this.arena(round, holds, time, beat);
    // Paint distant notes first so a close weapon stays readable in a run.
    for (let i = round.notes.length - 1; i >= 0; i--) {
      const note = round.notes[i];
      const dt = note.time - time;
      if (dt > approach || note.state !== 'waiting') continue;
      const head = this.project(note.lane, dt);
      const diameter = size * head.scale;
      if (note.length) this.tail(note, head, time);
      sprite(ctx, weaponArt[note.weapon], head.x, head.y, diameter, head.turn);
      if (note.length && head.scale > .5) {
        text(ctx, labels.hold, head.x, head.y - diameter * .56, diameter * .19, yellow, -.06, laneTextWidth * head.scale);
      }
    }
    for (const { note, contact } of holds) {
      const cx = x[note.lane];
      // A contact tool leaves a small control icon after it reaches the monster.
      if (time >= contact && (note.weapon === 'chainsaw' || note.weapon === 'drill')) {
        ctx.globalAlpha = .65;
        sprite(ctx, weaponArt[note.weapon], cx, target, size * .56);
        ctx.globalAlpha = 1;
      }
      ring(ctx, cx, target, size * .61, yellow, size * .05, clamp((time - note.time) / (note.end - note.time)));
    }
    for (const { type, lane, at, grade } of this.effects) {
      const age = time - at;
      if (type === 'hold' || age >= .42) continue;
      const hit = type === 'hit';
      const perfect = grade === 'perfect';
      ctx.globalAlpha = clamp((.42 - age) / .14);
      const word = labels[hit ? grade : type];
      text(ctx, word, x[lane], target - size * (.65 + age * .74), size * .26,
        hit ? (perfect ? yellow : '#fff') : '#ff7699', -.1, laneTextWidth);
      ctx.globalAlpha = 1;
    }
    for (const { note } of holds) {
      text(ctx, labels.hold, x[note.lane], target + size * .85, size * .22, yellow, -.06, laneTextWidth);
    }
    const remaining = round.notes[0].beat - beat;
    if (remaining > .2) {
      const count = Math.min(3, Math.ceil(remaining) - 1);
      text(ctx, count || labels.go, width / 2, height * .45, size * (count ? .69 : .35), yellow, -.08, width * .9);
      if (count) text(ctx, labels.hint, width / 2, height * .51, size * .19, 'white', -.05, width * .9);
    }
  }
}
