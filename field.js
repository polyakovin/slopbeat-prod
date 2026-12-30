import { contactTools, weaponArt } from './weapons.js?v=cda5f7c2e63d469f7d925999e90e3155cce672c7';
import { continuous, projectile } from './attacks.js?v=cda5f7c2e63d469f7d925999e90e3155cce672c7';
import { travel } from './flight.js?v=cda5f7c2e63d469f7d925999e90e3155cce672c7';
import { countInBeats, monsterLives, timeAt } from './rhythm.js?v=cda5f7c2e63d469f7d925999e90e3155cce672c7';
import { Slime } from './slime.js?v=cda5f7c2e63d469f7d925999e90e3155cce672c7';
import { cast, sprite } from './cast.js?v=cda5f7c2e63d469f7d925999e90e3155cce672c7';
import { drawBubble, mouthPosition, nextShout, shoutBeats } from './bubble.js?v=cda5f7c2e63d469f7d925999e90e3155cce672c7';

const colors = ['#23efff', '#ff489b'];
const lightBars = [9, 6, 8, 4, 6, 3, 2];
const ink = '#080624';
const yellow = '#ffdf16';
const pi = Math.PI;
const approach = 1.28;
const farScale = .54;
const reaction = .19;
const ringRadius = .55;
const clamp = n => Math.max(0, Math.min(1, n));
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const coarsePointer = matchMedia('(pointer: coarse)');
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

function hearts(ctx, x, y, size, lives) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size, size);
  ctx.lineJoin = 'round';
  for (let i = 0; i < monsterLives; i++) {
    const amount = clamp(lives - i);
    ctx.save();
    ctx.translate((i - (monsterLives - 1) / 2) * 1.23, 0);
    ctx.beginPath();
    ctx.moveTo(0, .46);
    ctx.bezierCurveTo(-1, -.14, -.25, -.74, 0, -.29);
    ctx.bezierCurveTo(.25, -.74, 1, -.14, 0, .46);
    ctx.closePath();
    ctx.strokeStyle = ink;
    ctx.lineWidth = .25;
    ctx.stroke();
    ctx.fillStyle = amount ? '#ff205b' : '#27204d';
    ctx.fill();
    if (amount > 0 && amount < 1) {
      ctx.save();
      ctx.clip();
      ctx.fillStyle = '#27204d';
      ctx.fillRect(-.5, -.5, 1, .96 - .88 * amount);
      ctx.restore();
    }
    ctx.strokeStyle = amount ? '#fff1cf' : '#9b91d2';
    ctx.lineWidth = .068;
    ctx.stroke();
    if (amount > .85) {
      ctx.fillStyle = 'white';
      ctx.beginPath();
      ctx.arc(-.235, -.215, .09, 0, 2 * pi);
      ctx.fill();
    }
    ctx.restore();
  }
  ctx.restore();
}

function weaponIcon(ctx, note, x, y, size, turn = 0) {
  ctx.save();
  ctx.translate(x, y);
  if (note.length && note.lane) ctx.scale(-1, 1);
  sprite(ctx, weaponArt[note.weapon], 0, 0, size, turn);
  ctx.restore();
}

function marker(ctx, head, diameter, lane, paired, onBeat) {
  const { x, y } = head;
  const r = diameter * ringRadius;
  const color = paired ? yellow : colors[lane];
  ctx.beginPath();
  ctx.arc(x, y, r, 0, pi * 2);
  ctx.fillStyle = onBeat ? color : (lane ? '#58104e' : '#063967');
  ctx.fill();
  ring(ctx, x, y, r, ink, diameter * .13);
  ring(ctx, x, y, r, onBeat ? 'white' : color, diameter * .073);
  ring(ctx, x, y, r - diameter * .027, 'white', diameter * .018);
}

// The two arrows travel with the shared beat, even before it reaches the rings.
function chord(ctx, left, right, y, diameter) {
  ctx.save();
  ctx.translate((left + right) / 2, y);
  ctx.scale(diameter, diameter);
  const half = (right - left) / (2 * diameter);
  ctx.fillStyle = yellow;
  ctx.strokeStyle = ink;
  ctx.lineWidth = .055;
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.rect(-half, -.07, 2 * half, .14);
  ctx.stroke();
  ctx.fill();
  ctx.beginPath();
  ctx.roundRect(-.2, -.16, .4, .32, .08);
  ctx.stroke();
  ctx.fill();
  ctx.lineCap = 'round';
  ctx.lineWidth = .04;
  for (const x of [-.085, .085]) {
    ctx.beginPath();
    ctx.moveTo(x, -.075);
    ctx.lineTo(x, .075);
    ctx.moveTo(x - .053, .015);
    ctx.lineTo(x, .075);
    ctx.lineTo(x + .053, .015);
    ctx.stroke();
  }
  ctx.restore();
}

export class Field {
  constructor(canvas, { field, shouts }, skyline) {
    this.labels = field;
    this.shouts = shouts;
    this.skyline = skyline;
    this.nextShoutBeat = 0;
    this.canvas = canvas;
    this.resize();
    this.clearEffects();
  }

  resize() {
    Object.assign(this, scaleCanvas(this.canvas));
    this.horizon = this.height * .015;
    this.monsterSize = Math.min(this.height * .35, this.width * .74);
    this.monsterY = this.height * .225;
    this.target = this.height * .845;
    // The rails meet the sides at the hit line and continue offscreen below it.
    this.laneWidth = this.width / 2;
    this.size = Math.min(this.width * .27, this.height * .14);
    this.x = [this.width * .25, this.width * .75];
  }

  // Distance from the vanishing point and apparent width share one scale.
  // Scale 1 is the exact hit line. Late notes continue past it until a miss.
  project(lane, seconds) {
    const t = Math.min(1, seconds / approach);
    const scale = farScale + (1 - farScale) * (1 - t) / (1 + .18 * t);
    return {
      x: this.width / 2 + (this.x[lane] - this.width / 2) * scale,
      y: this.horizon + (this.target - this.horizon) * scale,
      scale,
      turn: 0,
    };
  }

  clearEffects() {
    this.slime = new Slime();
    this.effects = [];
    this.feedback = [null, null];
    this.bubble = null;
  }

  position(lane) {
    const solo = lane === null;
    const x = this.width * (solo ? .5 : lane ? .75 : .25);
    const maxWidth = this.width * (solo ? .78 : .43);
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
    const { lane, note, type, expiredAt } = event;
    const effect = { ...event, at: expiredAt ?? time, still: reduced.matches };
    // A later accent can be played before the other hand's window closes.
    // Keep both results for chords, whose two notes share the same time.
    const other = this.feedback[1 - lane];
    if (type === 'hit' || type === 'hold') {
      if (other?.type === 'stray' || (other?.type === 'miss' && other.note.time < note.time)) {
        this.feedback[1 - lane] = null;
      }
    } else if (expiredAt != null && (other?.type === 'hit' || other?.type === 'hold')
        && other.note.time > note.time) {
      return 0;
    }
    this.feedback[lane] = effect;
    if (type === 'miss' || type === 'stray') return 0;
    if (type === 'hold' || !note.length) {
      // The round has already advanced. Keep each defeated face until its own
      // projectile lands, even when two fast taps share the center of the stage.
      let delay = travel[note.weapon];
      for (const prior of this.effects) {
        if (prior.type === 'hit' && sameSpot(event.target.lane, prior.target.lane)) {
          const gap = prior.defeated || event.target.lane !== prior.target.lane ? reaction : .145;
          delay = Math.max(delay, prior.contact + gap - time);
        }
      }
      effect.contact = time + (effect.still ? 0 : delay);
    } else {
      effect.contact = time;
    }
    this.effects.push(effect);
    return effect.contact - time;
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

  backdrop(beat) {
    const { ctx, width, height, monsterY: y, skyline } = this;
    // Rock left and right over two beats, peaking on every beat in either direction.
    const sway = reduced.matches ? 0 : Math.cos(beat * pi);
    const pulse = sway ** 4;
    if (skyline) skyline.style.transform = reduced.matches ? '' : `scale(${1 + .017 * pulse})`;
    const reach = Math.max(width, height);
    ctx.save();
    ctx.translate(width / 2, y);
    const glow = ctx.createRadialGradient(0, 0, 0, 0, 0, height * (.65 + .055 * pulse));
    glow.addColorStop(0, '#914aff');
    glow.addColorStop(.52, '#4723a3');
    glow.addColorStop(1, '#120b3900');
    ctx.fillStyle = glow;
    ctx.fillRect(-width / 2, -y, width, height);
    ctx.fillStyle = '#11055647';
    ctx.rotate(.04 * sway);
    for (let i = 0; i < 28; i++) {
      ctx.rotate(pi / 14);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(reach, -.06 * reach);
      ctx.lineTo(reach, .09 * reach);
      ctx.fill();
    }
    ctx.restore();

    // Each step along the rail raises the next column by four lights.
    const step = width * .026;
    const rise = step / this.laneWidth * (this.target - this.horizon);
    const block = rise / 4;
    for (let lane = 0; lane < 2; lane++) {
      ctx.save();
      ctx.translate(lane * width, 0);
      if (lane) ctx.scale(-1, 1);
      ctx.fillStyle = colors[lane];
      for (const [i, amplitude] of lightBars.entries()) {
        const x = (i + .25) * step;
        const bottom = this.target - (i + 2.75) * rise;
        const accent = 1 + (i % 2 ? .3 : -.3) * sway;
        const count = 5 + Math.round(amplitude * (.25 + pulse * accent));
        for (let j = 0; j < count; j++) {
          ctx.globalAlpha = j === count - 1 ? .78 : .14 + .36 * j / count;
          ctx.fillRect(x, bottom - (j + 1) * block, step * .76, block * .72);
        }
      }
      ctx.restore();
    }
  }

  arena(round, holds, time, beat) {
    const { ctx, size, slime } = this;
    const pulse = (1 - (beat - Math.floor(beat))) ** 3;
    const floor = this.height * .49;
    const hits = this.effects.filter(e => e.type === 'hit' && time - e.contact < reaction);
    for (const hit of hits) {
      if (time < hit.contact || hit.splashed) continue;
      const pos = this.position(hit.target.lane);
      const splash = pos.size * (hit.defeated ? .67 : .52);
      slime.burst(pos.x, pos.y, splash, cast[hit.target.monster].colors, hit.contact, hit.defeated);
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

    // Keep the hit's original position until contact. Multiple projectiles can
    // be in flight toward one face while the round already knows its successor.
    const visible = [];
    for (const target of [...hits.map(h => h.target), ...round.targets]) {
      // Stay on the other side until the defeated partner has disappeared.
      const partner = hits.find(h => h.survivor?.id === target.id && visible.includes(h.target));
      const victim = partner?.survivor ?? target;
      if (visible.some(v => v.id === victim.id || sameSpot(v.lane, victim.lane))) continue;
      visible.push(victim);
    }
    let speaker, mouth;
    const meters = [];
    for (const victim of visible) {
      const attacks = hits.filter(h => h.target.id === victim.id);
      const impact = attacks.findLast(h => time >= h.contact);
      const pending = attacks.find(h => time < h.contact);
      const hold = holds.find(h => h.target.id === victim.id);
      const active = hold && time >= hold.contact;
      const lives = impact?.lives ?? pending?.beforeLives ??
        (hold && !active ? hold.beforeLives : victim.lives);
      const pos = this.position(victim.lane);
      const monster = cast[victim.monster];
      const age = impact ? time - impact.contact : 0;
      const kick = reduced.matches ? 0 : Math.sin(pi * age / reaction);
      const tilt = active && !reduced.matches ? .055 * Math.sin(time * 67) : kick * (impact?.lane ? -.13 : .13);
      const scale = lives ? (reduced.matches ? 1 : 1 + pulse * .035 - kick * .075)
        : 1 - clamp((age - .085) / (reaction - .085)) ** 2;
      meters.push({ x: pos.x, y: pos.y - pos.size / 2 - this.height * .022, lives });
      pos.y += kick * pos.size * (impact?.note.weapon === 'boomerang' ? .1 : -.04);
      const hurt = active || impact;
      speaker = victim;
      mouth = this.monster(hurt ? monster.hurt : monster.face, pos, scale, tilt,
        hurt ? monster.hurtMouth : monster.mouth);
    }
    slime.draw(ctx, time, true, floor);
    for (const hit of hits) {
      if (!hit.note.length && !behind(hit)) drawShot(hit);
    }
    for (const hold of holds) {
      const pos = this.position(round.targetFor(hold.lane).lane);
      const from = this.project(hold.lane, hold.note.time - hold.at);
      const ring = { x: this.x[hold.lane], y: this.target, margin: this.x[0] };
      continuous(ctx, hold, from, pos, size, ring, time);
    }
    // Keep the line readable even when a sparkler is held beside the mouth.
    this.shout(round, beat, hits.length > 0, speaker, mouth);
    for (const meter of meters) {
      hearts(ctx, meter.x, meter.y, Math.min(this.height * .035, this.width * .07), meter.lives);
    }
  }

  lane(lane, beat, timing, down, ready, onBeat, time) {
    const { ctx, width, height, x, laneWidth, target, size, horizon } = this;
    const color = colors[lane];
    const center = x[lane];
    const mid = width / 2;
    const span = lane ? laneWidth : -laneWidth;
    const edge = mid + span * (height - horizon) / (target - horizon);
    ctx.beginPath();
    ctx.moveTo(mid, horizon);
    ctx.lineTo(edge, height);
    ctx.lineTo(mid, height);
    ctx.closePath();
    const road = ctx.createLinearGradient(0, horizon, 0, height);
    road.addColorStop(.29, '#08072900');
    road.addColorStop(.46, '#080729ef');
    ctx.fillStyle = road;
    ctx.fill();
    const glow = ctx.createLinearGradient(0, horizon, 0, height);
    glow.addColorStop(.31, color + '00');
    glow.addColorStop((target - horizon) / (height - horizon), color + (down ? '85' : '38'));
    glow.addColorStop(1, color + '18');
    ctx.fillStyle = glow;
    ctx.fill();
    for (let next = Math.floor(beat) + 1; ; next++) {
      const dt = timeAt(timing, next) - time;
      if (dt > approach) break;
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
      const rail = ctx.createLinearGradient(0, horizon, 0, height);
      rail.addColorStop(.32, 'transparent');
      rail.addColorStop(.49, tint);
      ctx.fillStyle = rail;
      ctx.fill();
    }
    ctx.fillStyle = color;
    ctx.fillRect(mid, target - 1.5, span, 3);
    const radius = size * ringRadius;
    ctx.save();
    ctx.translate(center, target);
    // A quick tap may already be up by the first frame. React to the
    // accepted press, independently of weapon travel and hold completion.
    const feedback = this.feedback[lane];
    const pressed = feedback?.type === 'hold' || (feedback?.type === 'hit' && !feedback.note.length);
    const pulse = pressed ? clamp(1 - (time - feedback.at) / .21) : 0;
    if (pulse && !reduced.matches) {
      const wave = size * (.91 - .3 * pulse ** 2);
      ctx.globalAlpha = pulse;
      ring(ctx, 0, 0, wave, color, size * .105 * pulse);
      ring(ctx, 0, 0, wave, 'white', size * .047 * pulse);
      ctx.globalAlpha = 1;
      const scale = 1 - .2 * pulse * Math.cos(2 * pi * pulse);
      ctx.scale(scale, scale);
    }
    if (ready) {
      ctx.globalAlpha = onBeat ? 1 : .7;
      ring(ctx, 0, 0, size * .67, onBeat ? 'white' : color, size * .045);
      ctx.globalAlpha = 1;
    }
    ctx.fillStyle = down ? color : ink;
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, 2 * pi);
    ctx.fill();
    ring(ctx, 0, 0, radius, ink, size * .14);
    ring(ctx, 0, 0, radius, color, size * .067);
    if (pulse) {
      ctx.globalAlpha = pulse;
      ctx.fillStyle = color;
      ctx.fill();
      ring(ctx, 0, 0, radius, 'white', size * .067);
      ctx.globalAlpha = 1;
    }
    ring(ctx, 0, 0, radius * .82, color + '74', 2);
    ctx.fillStyle = down ? ink : color;
    for (const sign of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(sign * radius * 1.11, 0);
      ctx.lineTo(sign * radius * 1.36, size * .1);
      ctx.lineTo(sign * radius * 1.36, -size * .1);
      ctx.closePath();
      ctx.fill();
    }
    if (coarsePointer.matches) {
      ctx.beginPath();
      ctx.arc(0, 0, size * (onBeat ? .095 : .075), 0, 2 * pi);
      ctx.fill();
    } else {
      ctx.font = '900 ' + size * .57 + 'px Rubik, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'alphabetic';
      ctx.fillStyle = down || pulse > .5 ? ink : color;
      // Rubik capitals are 0.7 em tall. Center them on the hit line.
      ctx.fillText(lane ? 'J' : 'F', 0, size * .2);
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
    const { ctx, width, height, size, x, target, labels } = this;
    if (!width || !height) return;
    const laneTextWidth = this.laneWidth * .8;
    ctx.clearRect(0, 0, width, height);
    const beat = round.beatAt(time);
    this.backdrop(beat);
    for (let lane = 0; lane < 2; lane++) {
      const note = round.activeNote(lane, time);
      const ready = note?.state === 'waiting';
      const onBeat = ready && Math.abs(note.time - time) <= round.level.perfect;
      if (ready) this.feedback[lane] = null;
      this.lane(lane, beat, round.timing, down[lane], ready, onBeat, time);
    }
    ctx.fillStyle = '#bcb3ff80';
    ctx.fillRect(width / 2 - 1, height * .39, 2, height * .61);
    this.effects = this.effects.filter(e => e.type === 'hold' ? e.note.state === 'holding'
      : time - e.contact < reaction);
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
      const other = round.notes[i + (note.lane ? -1 : 1)];
      const paired = other?.beat === note.beat && other.state === 'waiting';
      if (note.length) this.tail(note, head, time);
      if (paired && note.lane === 1) chord(ctx, width - head.x, head.x, head.y, diameter);
      marker(ctx, head, diameter, note.lane, paired, Math.abs(dt) <= round.level.perfect);
      weaponIcon(ctx, note, head.x, head.y, diameter, head.turn);
      if (note.length && head.scale > .62) {
        text(ctx, labels.hold, head.x, head.y - diameter * .67, diameter * .19, yellow, -.06, laneTextWidth * clamp(head.scale));
      }
    }
    for (const { note, contact } of holds) {
      const cx = x[note.lane];
      // A contact tool leaves a small control icon after it reaches the monster.
      if (time >= contact && contactTools.includes(note.weapon)) {
        ctx.globalAlpha = .65;
        weaponIcon(ctx, note, cx, target, size * .56);
        ctx.globalAlpha = 1;
      }
      ring(ctx, cx, target, size * .61, yellow, size * .05, clamp((time - note.time) / (note.end - note.time)));
    }
    for (const feedback of this.feedback) {
      if (!feedback || feedback.type === 'hold') continue;
      const { type, lane, at, grade, note } = feedback;
      const age = time - at;
      if (age >= .42) continue;
      const hit = type === 'hit';
      const perfect = grade === 'perfect';
      ctx.globalAlpha = clamp((.42 - age) / .14);
      const brokenHold = type === 'miss' && note.grade != null;
      const word = brokenHold ? labels.holdLonger : labels[hit ? grade : type];
      const y = target + size * ((brokenHold ? .85 : .9) - age * .31);
      text(ctx, word, x[lane], y, size * .23,
        hit ? (perfect ? yellow : '#fff') : '#ff7699', brokenHold ? -.035 : -.1, laneTextWidth);
      ctx.globalAlpha = 1;
    }
    for (const { note } of holds) {
      text(ctx, labels.hold, x[note.lane], target + size * .85, size * .22, yellow, -.06, laneTextWidth);
    }
    if (time < 0) {
      const remaining = -time / round.secondsPerBeat;
      const count = Math.min(countInBeats, Math.ceil(remaining));
      const pop = reduced.matches ? 0 : clamp(1 + remaining - count) ** 4;
      text(ctx, count, width / 2, height * .44, size * (.82 + .16 * pop), yellow, -.08, width * .5);
      text(ctx, labels.hint, width / 2, target + size * .84, size * .22, 'white', -.05, width * .9);
    } else if (time < round.secondsPerBeat && round.notes[0].state === 'waiting') {
      text(ctx, labels.go, width / 2, target + size * .84, size * .29, yellow, -.05, width * .9);
    }
  }
}
