import { Slime } from './slime.js';
import { cast, sprite } from './cast.js';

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

function text(ctx, label, x, y, size, tint, tilt = 0) {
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
  ctx.strokeText(label, 0, 1);
  ctx.fillStyle = tint;
  ctx.fillText(label, 0, 0);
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
  constructor(canvas) {
    this.canvas = canvas;
    this.resize();
    this.clearEffects();
  }

  resize() {
    Object.assign(this, scaleCanvas(this.canvas));
    this.laneWidth = this.width / 2;
    this.size = Math.min(this.laneWidth * .59, this.height * .185);
    this.target = this.height - Math.max(this.height * .245, this.size * 1.62);
    this.speed = this.target / 1.42;
    this.x = [this.width * .25, this.width * .75];
  }

  clearEffects() {
    this.slime = new Slime();
    this.effects = [];
  }

  judge(event, time) {
    const { lane, note, type } = event;
    if (type === 'hit' || type === 'hold') {
      this.slime.burst(this.x[lane], this.target, this.size, cast[note.monster].colors, time, !!note.length && type === 'hit');
    }
    this.effects.push({ ...event, at: time });
  }

  lane(lane, time, down) {
    const { ctx, width, height, x, laneWidth, target, size, speed } = this;
    const color = colors[lane];
    const phase = ((time * 2) % 1 + 1) % 1;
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
      const y = target - (i - phase) * .5 * speed;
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
    const { ctx, width, height, size, x, target, speed, slime } = this;
    ctx.clearRect(0, 0, width, height);
    for (let lane = 0; lane < 2; lane++) this.lane(lane, time, down[lane]);
    ctx.fillStyle = '#bcb3ff50';
    ctx.fillRect(width / 2 - 1, 0, 2, height);
    const holds = [];
    for (const note of round.notes) {
      const dt = note.time - time;
      if (dt > 1.42 + size / speed) break;
      if (note.state !== 'waiting' && note.state !== 'holding') continue;
      const cx = x[note.lane];
      const monster = cast[note.monster];
      const held = note.state === 'holding';
      const y = held ? target : target - dt * speed;
      if (note.length) this.tail(note, cx, y, target - (note.end - time) * speed);
      if (held) {
        slime.pour(cx, y, size, monster.colors, time);
        holds.push(note);
      } else {
        const scale = 1 - .15 * clamp(dt);
        sprite(ctx, monster.face, cx, y, size * scale, reduced.matches ? 0 : Math.sin(dt * 6) * .085);
        if (note.length) text(ctx, 'ДЕРЖИ', cx, y - size * .56, size * .19, yellow, -.06);
      }
    }

    slime.draw(ctx, time, false);
    for (const note of holds) {
      const cx = x[note.lane];
      const wobble = reduced.matches ? 0 : Math.sin(time * 49) * .06;
      sprite(ctx, cast[note.monster].hurt, cx, target, size * 1.1, wobble);
      ring(ctx, cx, target, size * .61, yellow, size * .05, clamp((time - note.time) / (note.end - note.time)));
    }
    this.effects = this.effects.filter(e => time - e.at < .42);
    for (const { note, lane, at, type } of this.effects) {
      if (type !== 'hit') continue;
      const age = time - at;
      const shrink = clamp((age - .16) / .11);
      if (shrink < 1) {
        sprite(ctx, cast[note.monster].hurt, x[lane], target,
          size * (1.15 - shrink ** 2), (lane ? .08 : -.08));
      }
    }
    slime.draw(ctx, time, true);
    for (const { type, lane, at, grade } of this.effects) {
      if (type === 'hold') continue;
      const age = time - at;
      const hit = type === 'hit';
      const perfect = grade === 'perfect';
      ctx.globalAlpha = clamp((.42 - age) / .14);
      const word = hit ? (perfect ? 'ИДЕАЛ!' : 'ЕСТЬ!') : (type === 'miss' ? 'МИМО' : 'ПУСТО');
      text(ctx, word, x[lane], target - size * (.65 + age * .74), size * .26,
        hit ? (perfect ? yellow : '#fff') : '#ff7699', -.1);
      ctx.globalAlpha = 1;
    }
    for (const note of holds) {
      text(ctx, 'ДЕРЖИ', x[note.lane], target - size * .76, size * .22, yellow, -.06);
    }
    if (time < 1.9) {
      const countdown = time < .5 ? '3' : time < 1 ? '2' : time < 1.5 ? '1' : 'В БИТ!';
      text(ctx, countdown, width / 2, height * .32, size * (time < 1.5 ? .78 : .42), yellow, -.08);
      if (time < 1.4) text(ctx, 'БЕЙ В КРУГЕ', width / 2, height * .47, size * .22, 'white', -.05);
    }
  }
}
