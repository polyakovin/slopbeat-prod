import { flight } from './flight.js?v=f2722a6cf800513893dde228b747ac20782c8aae';
import { sprite } from './cast.js?v=f2722a6cf800513893dde228b747ac20782c8aae';
import { contactTools, weaponArt } from './weapons.js?v=f2722a6cf800513893dde228b747ac20782c8aae';

const gold = '#ffe732';
const white = '#fffee4';
const tau = Math.PI * 2;
const riflePeriod = .075;
const icePeriod = .115;

function line(ctx, x1, y1, x2, y2, width, color) {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.stroke();
}

function sparks(ctx, x, time, color) {
  ctx.save();
  ctx.translate(x, 0);
  for (let i = 0; i < 11; i++) {
    const t = (time * 6 + i * .37) % 1;
    ctx.rotate(tau / 11);
    line(ctx, t * .35, 0, t * .53 + .06, 0, .055 * (1 - t), i % 2 ? white : color);
  }
  ctx.restore();
}

// Reuse the same bevels for every cube in the stream.
const cubeOutline = new Path2D('M0 -10 L9 -6 V5 L0 10 L-9 5 V-6 Z');
const cubeSides = new Path2D('M-9 -6 L0 -2 L9 -6 V5 L0 10 L-9 5 Z');
const cubeShade = new Path2D('M0 -2 L9 -6 V5 L0 10 Z');

function iceCube(ctx, x, angle) {
  ctx.save();
  ctx.translate(x, 0);
  ctx.rotate(angle);
  ctx.scale(.0135, .0135);
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#10124b';
  ctx.stroke(cubeOutline);
  ctx.fillStyle = '#bdfffd';
  ctx.fill(cubeOutline);
  ctx.fillStyle = '#35deff';
  ctx.fill(cubeSides);
  ctx.fillStyle = '#527aff';
  ctx.fill(cubeShade);
  line(ctx, -9, -6, 0, -2, 1.5, white);
  line(ctx, 0, -2, 9, -6, 1.5, white);
  line(ctx, -6.5, 2, -4, -.5, 1.6, white);
  ctx.restore();
}

// Work in weapon diameters, with the positive X axis aimed at the monster.
function stream(ctx, id, start, end, time) {
  if (end <= start) return;
  if (id === 'rifle') {
    const spacing = 1.1;
    for (let x = start + (time / riflePeriod % 1) * spacing; x < end; x += spacing) {
      line(ctx, x, 0, Math.min(end, x + .32), 0, .105, '#ff7300');
      line(ctx, x, 0, Math.min(end, x + .29), 0, .058, white);
    }
    sparks(ctx, start, time, gold);
  } else if (id === 'icemachine') {
    // Keep each cube and its streak together as it spins out of the chute.
    const phase = time / icePeriod % 1;
    for (let x = start + .83 * phase; x < end; x += .83) {
      line(ctx, Math.max(start, x - .4), 0, x, 0, .07, '#93eaffb0');
      iceCube(ctx, x, (x - start) * 1.85);
    }
  } else if (id === 'snowgun') {
    line(ctx, start, 0, end, 0, .24, '#52eaff66');
    // Fan the snow out from the muzzle. Keep the flakes on their paths across frames.
    for (let i = 0; i < 34; i++) {
      const t = (time * 3 + i * .37) % 1;
      const x = start + (end - start) * t;
      const y = (.045 + .24 * t) * Math.sin(i * 14 + t * 2);
      ctx.beginPath();
      ctx.arc(x, y, .04 + .018 * (i % 3), 0, tau);
      ctx.fillStyle = i % 3 ? '#efffff' : '#6beaff';
      ctx.fill();
    }
  } else if (id === 'tesla') {
    ctx.beginPath();
    ctx.moveTo(start, 0);
    for (let x = start + .16; x < end; x += .16) {
      ctx.lineTo(x, .15 * Math.sin(x * 21 + Math.floor(time * 23) * 11));
    }
    ctx.lineTo(end, 0);
    for (const [width, color] of [[.18, '#7831ff'], [.09, '#33faff'], [.035, white]]) {
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.stroke();
    }
  } else if (id === 'flame') {
    // A hot core with widening, flickering tongues of fire at the edges.
    for (const [width, color] of [[.26, '#ff4616'], [.18, '#ffb600'], [.08, white]]) {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(start, 0);
      for (const side of [-1, 1]) {
        for (let i = 0; i <= 24; i++) {
          const t = side < 0 ? i / 24 : 1 - i / 24;
          const wave = Math.sin(t * 30 - time * 42 + side);
          const tip = i % 2 ? .44 : 1;
          const x = start + t * (end - start);
          ctx.lineTo(x, side * width * (.3 + t * (tip + .27 * wave)));
        }
        if (side < 0) ctx.lineTo(end + width * .7, 0);
      }
      ctx.fill();
    }
  } else if (id === 'laser') {
    line(ctx, start, 0, end, 0, .25 + .06 * Math.sin(time * 32), '#ff187f88');
    line(ctx, start, 0, end, 0, .14, '#ff1787');
    line(ctx, start, 0, end, 0, .07, white);
  }
}

// A fast flash at contact, followed by the expanding shock wave.
function explosion(ctx, age) {
  const t = Math.min(1, age / .16);
  const r = .4 + .85 * (1 - (1 - t) ** 3);
  ctx.save();
  ctx.globalAlpha = 1 - t;
  ctx.beginPath();
  ctx.arc(0, 0, r * 1.17, 0, tau);
  ctx.lineWidth = .08 * (1 - t);
  ctx.strokeStyle = white;
  ctx.stroke();
  ctx.globalAlpha = 1 - t ** 2;
  ctx.scale(r, r);
  for (const color of ['#ff3916', '#ffaf00', '#fff18b', white]) {
    ctx.beginPath();
    for (let i = 0; i < 24; i++) {
      const ray = i % 2 ? .51 : i % 4 ? .83 : 1.1;
      ctx.lineTo(ray * Math.cos(i * tau / 24), ray * Math.sin(i * tau / 24));
    }
    ctx.closePath();
    if (color === '#ff3916') {
      ctx.strokeStyle = '#200b36';
      ctx.lineWidth = .065;
      ctx.stroke();
    }
    ctx.fillStyle = color;
    ctx.fill();
    ctx.rotate(.12);
    ctx.scale(.76, .76);
  }
  ctx.restore();
}

function snowBurst(ctx, age) {
  const t = Math.min(1, age / .18);
  ctx.save();
  ctx.globalAlpha = 1 - t * t;
  ctx.translate(0, .48 * t * t);
  // A dense puff breaks into clumps and fine powder.
  for (let i = 0; i < 26; i++) {
    const r = .08 + (1.14 + .51 * Math.sin(i * 17)) * t;
    ctx.rotate(tau / 26);
    ctx.beginPath();
    ctx.arc(r, 0, (i % 3 ? .055 : .16) * (1 - .72 * t), 0, tau);
    ctx.fillStyle = i % 2 ? '#f5ffff' : '#95e9ff';
    ctx.fill();
  }
  ctx.restore();
}

function shatter(ctx, age) {
  const t = Math.min(1, age / .18);
  const colors = ['#ff1554', gold, '#ff84ae', '#27f7cc'];
  ctx.save();
  ctx.globalAlpha = 1 - t ** 2;
  ctx.translate(0, .37 * t ** 2);
  for (let i = 0; i < 14; i++) {
    ctx.rotate(tau / 14);
    ctx.save();
    ctx.translate(.23 + (1.2 + .36 * Math.sin(2 * i)) * t, 0);
    ctx.rotate(i + 5 * t);
    ctx.beginPath();
    ctx.moveTo(-.12, -.08);
    ctx.lineTo(.14, 0);
    ctx.lineTo(-.08, .1);
    ctx.closePath();
    ctx.strokeStyle = '#200b36';
    ctx.lineWidth = .045;
    ctx.stroke();
    ctx.fillStyle = colors[i % colors.length];
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}

function trail(ctx, note, from, to, size, t) {
  const hot = note.weapon === 'rocket' || note.weapon === 'bomb';
  const tint = hot ? '#ff6416' : note.weapon === 'boomerang' ? '#10ffdb'
    : note.weapon === 'candycane' ? '#ff1554' : '#69ecff';
  const span = Math.min(t, hot ? .36 : .25);
  let prev = flight(note, from, to, size, t - span);
  for (let i = 1; i <= 12; i++) {
    const f = i / 12;
    const next = flight(note, from, to, size, t - span * (1 - f));
    const w = size * f * (hot ? .24 : .15);
    ctx.globalAlpha = .8 * f;
    line(ctx, prev.x, prev.y, next.x, next.y, w, tint);
    line(ctx, prev.x, prev.y, next.x, next.y, w * .4, white);
    prev = next;
  }
  ctx.globalAlpha = 1;
}

export function projectile(ctx, effect, from, to, size, time) {
  const { note, at, contact, still } = effect;
  const id = note.weapon;
  const age = time - contact;
  const t = still ? 1 : Math.min(1, (time - at) / (contact - at));
  const explosive = id === 'bomb' || id === 'rocket';
  const returning = id === 'boomerang';
  const pose = flight(note, from, to, size, t);

  ctx.save();
  ctx.lineJoin = ctx.lineCap = 'round';
  if (!still && age < 0) trail(ctx, note, from, to, size, t);
  const recoils = !explosive && !returning && id !== 'bauble' && id !== 'snowball';
  if (age < 0 || (recoils && age < .105)) {
    const recoil = still || age < 0 ? 0 : age / .105;
    const bounce = id === 'glove' ? .87 : id === 'sword' ? 0 : .29;
    ctx.globalAlpha = 1 - recoil ** 2;
    sprite(ctx, weaponArt[id], pose.x, pose.y + size * bounce * recoil, size * pose.scale, pose.turn);
  }
  if (age >= 0) {
    ctx.translate(to.x, to.y - (returning ? to.size * .31 : 0));
    ctx.scale(size, size);
    ctx.globalAlpha = 1;
    if (explosive) explosion(ctx, still ? .04 : age);
    else if (id === 'bauble') shatter(ctx, still ? .055 : age);
    else if (id === 'snowball') snowBurst(ctx, still ? .065 : age);
    else if (!still && age < .095) {
      // Short, directional impact rays. The boomerang strikes the back of the head.
      const p = age / .095;
      for (let i = 0; i < 9; i++) {
        ctx.rotate(tau / 9);
        const start = .29 + .52 * p;
        const end = start + (i % 2 ? .25 : .43) * (1 - p);
        line(ctx, start, 0, end, 0, .11 * (1 - p), '#ff8100');
        line(ctx, start, 0, end, 0, .06 * (1 - p), white);
      }
    }
    ctx.globalAlpha = Math.max(0, 1 - age / .15);
    sparks(ctx, 0, still ? 0 : age, id === 'snowball' ? '#63eaff' : gold);
  }
  ctx.restore();
}

export function continuous(ctx, effect, from, to, size, ring, time) {
  const { note, at, contact, still } = effect;
  const id = note.weapon;
  const tool = contactTools.includes(id);
  const facing = note.lane ? -1 : 1;
  const age = still ? 0 : time - at;
  const t = still ? 1 : Math.min(1, age / (contact - at));
  const lift = 1 - (1 - t) ** 2;
  const width = size * (from.scale + ((tool ? 1.22 : .94) - from.scale) * lift);
  // Allow room for recoil at the outside edge of a narrow phone.
  const offset = Math.min(size * .74, ring.margin - size * .55);
  const endX = tool ? to.x - facing * size * .38 : ring.x - facing * offset;
  const endY = tool ? to.y + size * .61 : ring.y - size * 1.38;
  const x = from.x + (endX - from.x) * lift;
  const y = from.y + (endY - from.y) * lift;
  const distance = Math.hypot(to.x - x, to.y - y) / width;
  // Aim in the mirrored coordinate system so the grip stays below the barrel.
  const angle = Math.atan2(to.y - y, facing * (to.x - x));
  const aim = angle + (id === 'tesla' ? 35 : 40) * Math.PI / 180;
  const turn = from.turn + (aim - from.turn) * Math.min(1, lift * 2);
  ctx.save();
  ctx.lineJoin = ctx.lineCap = 'round';
  ctx.translate(x, y);
  ctx.scale(facing, 1);
  ctx.rotate(angle);
  ctx.scale(width, width);
  if (id === 'sparkler') {
    // Its lit tip sits just above the grip, a sixth of the sprite ahead of centre.
    sprite(ctx, weaponArt[id], 0, 0, 1, turn - angle);
    if (time >= contact) {
      ctx.translate(.17, 0);
      ctx.scale(1.45, 1.45);
      sparks(ctx, 0, age, '#ff9600');
      ctx.rotate(tau / 22);
      sparks(ctx, 0, age + .08, gold);
    }
  } else if (tool) {
    const buzz = .04 * Math.sin(age * 106);
    const swing = id === 'chainsaw' ? .15 * Math.sin(age * 22) : 0;
    sprite(ctx, weaponArt[id], buzz, buzz * .53, 1, turn - angle + swing);
  } else {
    const period = id === 'rifle' ? riflePeriod : id === 'icemachine' ? icePeriod : 0;
    const kick = period && !still ? -.095 * (1 - age / period % 1) * lift : 0;
    stream(ctx, id, .49 + kick, distance * (t - .2) / .8, age);
    sprite(ctx, weaponArt[id], kick, 0, 1, turn - angle);
  }
  const cold = id === 'tesla' || id === 'snowgun' || id === 'icemachine';
  if (time >= contact && id !== 'sparkler') sparks(ctx, distance, age, cold ? '#1fffff' : gold);
  ctx.restore();
}
