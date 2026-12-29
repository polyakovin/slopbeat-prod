import { sprite } from './cast.js';
import { weaponArt } from './weapons.js';

const gold = '#ffe732';
const white = '#fffee4';
const tau = Math.PI * 2;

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

// Work in weapon diameters, with the positive X axis aimed at the monster.
function stream(ctx, id, end, time) {
  const start = .44;
  if (id === 'rifle') {
    const spacing = .84;
    for (let x = start + time * 12 % spacing; x < end; x += spacing) {
      line(ctx, x, 0, x + .32, 0, .105, '#ff7300');
      line(ctx, x, 0, x + .29, 0, .058, white);
    }
    sparks(ctx, start, time, gold);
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

// The weapon art points diagonally up and right in its own square.
export function attack(ctx, note, fromX, fromY, toX, toY, size, age, still) {
  const id = note.weapon;
  const tool = id === 'chainsaw' || id === 'drill';
  const side = note.lane ? -1 : 1;
  const distance = Math.hypot(toX - fromX, toY - fromY) / size;
  const end = distance - .24;
  const time = still ? 0 : age;
  ctx.save();
  ctx.translate(fromX, fromY);
  ctx.rotate(Math.atan2(toY - fromY, toX - fromX));
  ctx.scale(size, size * side);
  ctx.lineJoin = ctx.lineCap = 'round';

  if (note.length) {
    if (tool) {
      const vibration = Math.sin(time * 99);
      const swing = .38 + .09 * Math.sin(time * 24);
      ctx.save();
      ctx.translate(end, 0);
      ctx.rotate(swing);
      sprite(ctx, weaponArt[id], -.54 + .04 * vibration, .035 * vibration, 1.2, .78);
      ctx.restore();
    } else {
      stream(ctx, id, end, time);
      const kick = id === 'rifle' ? -.08 * Math.sin(time * 90) : 0;
      sprite(ctx, weaponArt[id], kick, 0, 1, .78);
    }
    sparks(ctx, end, time, id === 'tesla' ? '#1fffff' : gold);
  } else {
    const spin = id === 'shuriken' || id === 'boomerang';
    const fly = spin || id === 'rocket' || id === 'bomb' || id === 'glove';
    const progress = still ? 1 : 1 - Math.max(0, 1 - age / .085) ** 3;
    const x = (end - (fly ? 0 : .28)) * progress;
    const angle = spin ? time * 30 : .78 - (fly ? 0 : (1 - progress) * 1.4);
    ctx.globalAlpha = Math.min(1, (.2 - age) / .08);
    if (!still) {
      line(ctx, x * .55, 0, x, 0, .15, '#ffb90066');
      line(ctx, x * .7, 0, x, 0, .06, white);
    }
    sprite(ctx, weaponArt[id], x, 0, fly ? .92 : 1.12, angle);
    if (progress > .85) sparks(ctx, end, time, gold);
  }
  ctx.restore();
}
