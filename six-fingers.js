// Santa’s Got Six Fingers. Twelve slots follow the swung bell and bass figures.
export const timing = { secondsPerBeat: 60 / 145, offset: .060 };

// Both shouts start one beat before the drop. Keep the same pickup even
// when the solo changes. On hard, catch the short syllable in the middle.
const shout = ['r..', 'r..', 'lr.'];
const wait = ['r..', 'r..', 'l..'];
const join = (phrase, ending) => phrase.map((part, i) => part + ending[i]);

// A low landing, three high calls, then a syncopated answer. The last
// beat belongs to the next voice, including the isolated spoken cue.
const horns = ['l.r.l.r.', 'l.r.l.r.', 'l.r.x.r.'];
const reply = ['.l....l..', '.l....l..', '.r..r.l..'];
const descent = ['...r..l..', '.l.r..l..', '.r.lr.l..'];
const bells = ['l..r....r...', 'l..r....r...', 'r..r....lr..'];

// Count the words, leaving room for the bells. Only hard plays the bells
// on the other hand. The first six comes one beat later than the second.
const oneTwo = ['l...l...', 'l...l...', 'l.r.l.r.'];
const threeToFive = ['l.r.l.', 'l.r.l.', 'l.l.l.'];

export const bars = [
  // 0:00  Four clear bells, high pickups, then the two low growls.
  ['l.r.l.r.', 'l.r.l.r.', 'l.l.r.r.'],
  ['l..r....r.l.', 'l..r....r.l.', 'l.rl.rl.r.l.'],
  ['..l.r.l.', '..l.r.l.', 'r.lr..r..l..'],
  ['r.l.r...', 'r..l..r.l...', 'r.lr..r.l...'],

  // 0:06.68  Title line, breath, then the clipped reply.
  ['r.l.r.l.', 'l.r.l.r.', 'l.rl..l..r..'],
  ['..l.r...', 'l.r.l..l', 'l.rlr..r'],
  ['r.l.r.l.', 'r.l.r.l.', 'l.rl.rl.rl..'],
  ['r...R1..', 'r...R1..', 'l.rl.rL1....'],

  // 0:13.30  Two matching entrances. Sustain the higher second ending.
  ['l...l.r.', 'l...l.r.', 'l.rl.rl..r..'],
  ['l...L1..', 'l...L1..', 'l.rl.rL1....'],
  ['l.r.l.r.', 'l.r.l.r.', 'x..l.rl.rl..'],
  join(['l.....l..', 'l.....l..', 'l.rl..l..'], shout),

  // 0:19.92  First drop. Repeat the answer without flipping hands.
  horns,
  join(reply, shout),
  horns,
  join(reply, wait),

  // 0:26.54  Bell pair, spoken reply, then a short gap before the bass.
  bells,
  ['l...r.....r.l...', 'l...r..l..r.l...', 'l...r..l..r.l...'],

  // 0:29.85  The bass swells three times before the vocal pickup.
  ['R1..R1..', 'R1..R1..', 'X1..X1..'],
  ['R1..r.l.', 'R1..r.l.', 'X1..r.l.'],

  // 0:33.16  The offbeat on “wave” leads into the short vocal pairs.
  ['r...r..r', 'r..rl..l', 'l.rlr.rl'],
  ['..l.r.l.', '..r.l.r.', '..x.rlrl'],
  ['r.l.R1..', 'l.r.L1..', 'r..r.lR1....'],

  // 0:38.13  Let the snare pass before the close-up vocal.
  ['..r.L1..', '..l.R1..', '..r.L1..'],
  oneTwo,
  join(threeToFive, ['..', '..', '..']),
  join(['l.....l..', 'l.....l..', 'l.....x..'], shout),

  // 0:44.75  The same shouts, but the answer now descends in steps.
  ['l.R1..r.', 'l.R1..r.', 'l.r.x.r.'],
  join(descent, shout),
  ['l..r.....r..', 'l..r.l...l..', 'l..r.lr..l..'],
  join(descent, wait),

  // 0:51.37  Same bell pair and reply, then a shorter spoken line.
  bells,
  ['l..r..l.r...', 'l..r..l.r...', 'l..r..r.l.r.'],

  // 0:54.68  This time six leads straight into the tumbling triplets.
  oneTwo,
  join(threeToFive, ['r.', 'r.', 'l.']),
  ['l...l.r.', 'l.r...r..l..', 'r.l.r.lr.l..'],

  // 0:59.65  The seventh word on its own and both final stabs.
  ['l.r.l...', 'r.l.r...', 'l.r.r...'],
];
