// Seconds from the press to contact. A pair of targets can be hit independently.
export const travel = {
  hammer: .24, glove: .19, sword: .215, bomb: .325, axe: .26,
  shuriken: .205, mace: .26, rocket: .3, pan: .235, boomerang: .4,
  candycane: .235, bauble: .3, snowball: .215,
  chainsaw: .135, drill: .12, rifle: .085, flame: .095, tesla: .07, laser: .065,
  snowgun: .09, sparkler: .12, icemachine: .13,
};

const pi = Math.PI;
const mix = (a, b, t) => a + (b - a) * t;

// Screen coordinates, positive Y down. The sprites point up and to the right.
// Sampling the same path for the trail keeps it attached even after a slow frame.
export function flight(note, from, to, size, t) {
  const id = note.weapon;
  const side = note.lane ? 1 : -1;
  const dx = to.x - from.x, dy = to.y - from.y;
  const direction = Math.atan2(dy, dx);
  // Leave room for the turning sprite when two monsters split a narrow screen.
  const room = to.maxWidth / 2 + side * dx * .6;
  const arc = 4 * t * (1 - t);
  let x = from.x + dx * t, y = from.y + dy * t;
  let turn = direction + pi / 4, scale = 1;

  switch (id) {
    case 'snowball':
      // A quick, shallow throw with backspin, shrinking into the distance.
      x += side * Math.min(size * .34, room - size * .5) * arc;
      y += dy * .16 * arc;
      turn = -side * 2 * pi * t;
      scale = 1 - .36 * t;
      break;
    case 'bauble':
      x -= side * size * .35 * arc;
      y += dy * .43 * arc;
      turn = side * 2 * pi * t;
      scale = 1 - .12 * arc;
      break;
    case 'bomb':
      x += side * Math.min(size * .81, room - size * .5) * arc;
      y += dy * .57 * arc;
      turn = -side * 2 * pi * t;
      scale = 1 - .19 * arc;
      break;
    case 'rocket': {
      // Two steering corrections, with the nose tangent to the narrowing path.
      const wave = 4 * pi * t;
      const sway = side * Math.min(size * .59, room - size * .45);
      x += sway * arc * Math.sin(wave);
      const vx = dx + sway * (4 * pi * arc * Math.cos(wave) + (4 - 8 * t) * Math.sin(wave));
      turn = Math.atan2(dy, vx) + pi / 4;
      scale = 1 - .18 * t;
      break;
    }
    case 'boomerang': {
      // Round the outside of the face, crest above the head, then dive behind it.
      const radius = Math.min(to.size * .55, to.maxWidth / 2 - .5 * size);
      const top = Math.max(size * .4, to.y - to.size * .62);
      x = to.x - dx * (1 - t) ** 4 + side * radius * Math.sin(pi * t);
      y = top + mix(Math.sqrt(from.y - top), -Math.sqrt(to.y - to.size * .24 - top), t) ** 2;
      turn = -side * 5 * pi * t;
      scale = 1 - .43 * t;
      break;
    }
    case 'sword':
      x -= .39 * size * t * Math.cos(direction);
      y -= .39 * size * t * Math.sin(direction);
      break;
    case 'shuriken':
      x -= side * size * .36 * arc;
      turn = side * 4 * pi * t;
      scale = 1 - .29 * t;
      break;
    case 'axe':
      x += side * Math.min(size * .46, room - size * .5) * arc;
      y += dy * .21 * arc;
      turn += side * (2 * pi + .53) * t;
      break;
    case 'glove': {
      const jab = t * t * (1.6 - .6 * t);
      x = from.x + dx * jab;
      y = from.y + dy * jab + size * .24 * arc;
      scale = 1 + .32 * jab;
      break;
    }
    default: {
      // Heavy weapons wind back, then the head swings through the grip.
      const reach = id === 'mace' ? .93 : id === 'pan' ? .56 : .76;
      const swing = t ** (id === 'candycane' ? 2 : 1.6);
      x = from.x + dx * swing + side * Math.min(reach * size, room - size * .64) * arc;
      y = from.y + dy * swing;
      turn += side * (1.56 * arc - (id === 'hammer' ? 1 : .4) * swing);
      scale = 1 + .24 * t;
    }
  }

  const align = Math.min(1, t * 5);
  return { x, y, turn: mix(from.turn, turn, align), scale: mix(from.scale, scale, align) };
}
