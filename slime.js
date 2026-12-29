// Positions and velocities inside each splash use the monster diameter as a unit.
const ink = '#120923';
const shade = '#1b073d66';
const random = (lo, hi) => lo + Math.random() * (hi - lo);

function splash(at) {
  return {
    at, phase: random(0, Math.PI * 2),
    lobes: Array.from({ length: 11 }, () => random(.52, .78)),
  };
}

function paint(ctx, color, width) {
  ctx.lineWidth = width;
  ctx.strokeStyle = ink;
  ctx.stroke();
  ctx.fillStyle = color;
  ctx.fill();
}

function glint(ctx, x, y, r) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = '#fffddd';
  ctx.fill();
}

// A connected, scalloped silhouette behind the face on impact.
function splat(ctx, spray, age) {
  const growth = 1 - Math.max(0, 1 - age / .11) ** 3;
  const scale = spray.hold ? .78 + .065 * Math.sin(age * 19)
    : (.54 + .46 * growth) * (spray.big ? 1.14 : 1);
  if (!spray.hold) ctx.translate(0, 3 * age * age);
  ctx.scale(scale, scale);
  ctx.rotate(spray.phase);
  ctx.beginPath();
  ctx.moveTo(.36, 0);
  const angle = Math.PI * 2 / spray.lobes.length;
  for (const radius of spray.lobes) {
    ctx.rotate(angle / 2);
    ctx.bezierCurveTo(.35, -.04, radius - .05, -.18, radius, -.045);
    ctx.bezierCurveTo(radius + .05, .08, .4, .03, .36 * Math.cos(angle / 2), .36 * Math.sin(angle / 2));
    ctx.rotate(angle / 2);
  }
  ctx.closePath();
  paint(ctx, spray.colors[0], .065);
  ctx.fillStyle = spray.colors[1];
  ctx.beginPath();
  ctx.arc(0, 0, .41, 0, Math.PI * 2);
  ctx.fill();
}

// Each jet stretches under gravity, sheds a drop and springs back.
function jet(s, age, lane) {
  const cycle = s.phase + lane * .37 + age * (2.9 + lane * .41);
  const f = cycle - Math.floor(cycle);
  const stretch = Math.min(f / .82, (1 - f) / .18);
  const wave = Math.sin(age * 14 + lane * 2 + s.phase);
  const growth = Math.min(1, age / .13);
  const x = lane * .37 + wave * .06;
  const y = .44 - .1 * Math.abs(lane) + growth * (.17 + .45 * stretch ** 1.5);
  const r = (lane ? .047 : .061) * (1 + .28 * stretch);
  return { x, y, r, released: Math.floor(cycle + .18) };
}

function streams(ctx, s, age, fall) {
  ctx.translate(0, 5 * fall * fall);
  const jets = [-1, 0, 1].map(i => jet(s, age, i));
  ctx.beginPath();
  ctx.moveTo(-.43, .16);
  for (const [i, { x, y, r }] of jets.entries()) {
    const bend = .18 + .34 * y;
    const edge = i === 2 ? .43 : (i - .5) * .34;
    const root = i === 2 ? .16 : .35;
    ctx.bezierCurveTo(x - .075, bend, x, bend, x - r, y - .65 * r);
    ctx.bezierCurveTo(x - 1.7 * r, y + 1.65 * r, x + 1.7 * r, y + 1.35 * r, x + r, y - .65 * r);
    ctx.bezierCurveTo(x, bend, i === 2 ? edge + .035 : edge - .11, root - .035, edge, root);
  }
  ctx.bezierCurveTo(.36, -.05, .26, .29, .1, .26);
  ctx.bezierCurveTo(-.15, .31, -.12, .13, -.25, .2);
  ctx.bezierCurveTo(-.33, .2, -.36, .04, -.43, .16);
  paint(ctx, s.colors[0], .045);
  for (const [i, { x, y, r }] of jets.entries()) {
    const root = i === 1 ? .32 : .2;
    ctx.beginPath();
    const start = (i - 1) * .33;
    ctx.moveTo(start, root);
    ctx.bezierCurveTo(start + .045, root, x, y - r, x + r * .82, y - r * .5);
    ctx.quadraticCurveTo(x + r, y + r, x - r * .48, y + r * .66);
    ctx.bezierCurveTo(x + r * .6, y, start - .025, root, start, root);
    ctx.fillStyle = s.colors[1];
    ctx.fill();
    glint(ctx, x - .35 * r, y - .08 * r, .26 * r);
    glint(ctx, start, root - .008, .017);
  }
}

function drawDrop(ctx, p, t, floor) {
  // Horizontal drag keeps the spray local. Gravity takes over on the way down.
  const drag = Math.exp(-8 * t);
  const vx = p.vx * drag;
  const vy = p.vy + 22 * t;
  const x = p.x + p.size * p.vx * (1 - drag) / 8;
  const y = p.y + p.size * (p.vy * t + 11 * t * t);
  if (y >= floor) return;
  const r = p.size * p.r * Math.min(1, (p.life - t) / .14, (floor - y) / (p.size * .25));
  ctx.translate(x, y);
  ctx.rotate(p.scrap ? p.vx * 4 * t : Math.atan2(-vx, vy));
  ctx.scale(r, r);
  ctx.beginPath();
  if (p.scrap) {
    // Crumpled scraps, with a jagged edge and a folded corner.
    ctx.moveTo(-1.3, -.7);
    ctx.lineTo(-.2, -1.1);
    ctx.lineTo(.3, -.6);
    ctx.lineTo(1.25, -.8);
    ctx.lineTo(.72, .92);
    ctx.lineTo(-.21, .67);
    ctx.lineTo(-.85, 1.2);
    ctx.closePath();
    paint(ctx, p.color, .74);
    ctx.beginPath();
    ctx.moveTo(-1.3, -.7);
    ctx.lineTo(.3, -.6);
    ctx.lineTo(-.85, 1.2);
  } else {
    const tail = 1 + Math.min(2.7, (vx * vx + vy * vy) * .095);
    ctx.moveTo(0, -tail);
    ctx.bezierCurveTo(.16, -.56 * tail, 1, -.7, 1, 0);
    ctx.bezierCurveTo(1, 1.48, -1, 1.48, -1, 0);
    ctx.bezierCurveTo(-1, -.7, -.16, -.56 * tail, 0, -tail);
    paint(ctx, p.color, .72);
    ctx.beginPath();
    ctx.moveTo(.09, -.9);
    ctx.bezierCurveTo(1.6, .25, .48, 1.14, -.26, .85);
    ctx.quadraticCurveTo(.67, .65, .09, -.9);
  }
  ctx.fillStyle = shade;
  ctx.fill();
  if (!p.scrap && p.r > .045) glint(ctx, -.35, -.1, .27);
}

export class Slime {
  sprays = [];
  drops = [];

  #eject(s, at, index) {
    const side = index % 2 ? 1 : -1;
    const upward = index % 5 < 2;
    const scrap = index % 7 === 3;
    const runoff = index % 5 === 4;
    const power = s.big ? 1.14 : 1;
    this.drops.push({
      at, size: s.size, front: index % 4 !== 0, scrap,
      life: random(.36, .57), color: s.colors[index % 3],
      x: s.x + side * (runoff ? random(0, .2) : random(.13, .39)) * s.size,
      y: s.y + (runoff ? .35 : random(-.21, .25)) * s.size,
      r: random(.025, .068) * power,
      vx: side * (runoff ? .45 : random(.9, 4.2)) * power,
      vy: upward ? random(-4.8, -2.5) : random(-1.9, 2.7),
    });
  }

  burst(x, y, size, colors, at, big = false) {
    this.sprays = this.sprays.filter(s => !s.hold || Math.abs(s.x - x) >= size / 2);
    const spray = { ...splash(at), x, y, size, colors, big };
    this.sprays.push(spray);
    for (let i = 0; i < (big ? 38 : 24); i++) this.#eject(spray, at, i);
  }

  pour(x, y, size, colors, at) {
    // Match by lane so even a shaking monster keeps its continuous streams.
    let spray = this.sprays.find(s => s.hold && Math.abs(s.x - x) < size / 2
      && at >= s.last && at - s.last < .12);
    if (!spray) {
      spray = { ...splash(at), hold: true, emitted: 0 };
      this.sprays.push(spray);
    }
    if (spray.last !== undefined) {
      for (let i = -1; i <= 1; i++) {
        const tip = jet(spray, spray.last - spray.at, i);
        if (jet(spray, at - spray.at, i).released > tip.released) {
          this.drops.push({
            at, size, front: true, color: colors[0], life: .32,
            x: x + tip.x * size, y: y + tip.y * size, r: tip.r,
            vx: random(-.45, .45), vy: 1.85,
          });
        }
      }
    }
    Object.assign(spray, { x, y, size, colors, last: at });
    const count = Math.floor((at - spray.at) * 33) + 2;
    while (spray.emitted < count) this.#eject(spray, at, spray.emitted++);
  }

  draw(ctx, at, front, floor = Infinity) {
    if (!this.sprays.length && !this.drops.length) return;
    if (!front) {
      // A pointer event can have a slightly later timestamp than the current frame.
      this.sprays = this.sprays.filter(s => at + .04 >= (s.last ?? s.at) && at - (s.last ?? s.at) < .29);
      this.drops = this.drops.filter(p => at + .04 >= p.at && at - p.at < p.life);
      if (this.drops.length > 112) this.drops.splice(0, this.drops.length - 112);
    }
    ctx.save();
    ctx.lineJoin = 'round';
    for (const s of this.sprays) {
      const age = Math.max(0, at - s.at);
      const fall = Math.max(0, at - (s.last ?? s.at));
      ctx.save();
      ctx.translate(s.x, s.y);
      ctx.scale(s.size, s.size);
      ctx.globalAlpha *= Math.min(1, (.29 - fall) / .13);
      if (front) streams(ctx, s, age, fall);
      else splat(ctx, s, age);
      ctx.restore();
    }
    for (const p of this.drops) {
      if (p.front !== front) continue;
      ctx.save();
      drawDrop(ctx, p, Math.max(0, at - p.at), floor);
      ctx.restore();
    }
    ctx.restore();
  }
}
